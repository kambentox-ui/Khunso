/* HNY Surprise – page flow, answer handling and Google Apps Script JSONP */
(function () {
  'use strict';

  // Replace this value after deploying apps-script/Code.gs as a Web App.
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzTyLFxGnIuMi90p4jTIDdTeEhfpoP2GtHfEAz6kzvHougy2wjgu0BJ02oEZZKV7S0yBw/exec';
  const screens = ['opening', 'greeting', 'proposal', 'yesEnding', 'noEnding'];
  const sessionId = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : `s-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  let clickCount = 0;
  let noMoves = 0;
  let answerSubmitted = false;
  let currentScreen = 'opening';

  function showScreen(id) {
    screens.forEach(screenId => {
      const node = document.getElementById(screenId);
      const active = screenId === id;
      node.hidden = !active;
      node.classList.toggle('active', active);
    });
    currentScreen = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'greeting') runGreetingText();
    if (id === 'yesEnding') window.HNYAnimation.showCelebration(document.getElementById('celebration'));
  }

  function runGreetingText() {
    const lines = Array.from(document.querySelectorAll('.typed-line'));
    lines.forEach(line => { line.classList.remove('shown'); line.textContent = ''; });
    if (window.HNYAnimation.reducedMotion) {
      lines.forEach(line => { line.textContent = line.dataset.line; line.classList.add('shown'); });
      return;
    }
    lines.forEach((line, index) => {
      const text = line.dataset.line || '';
      let i = 0;
      window.setTimeout(() => {
        line.classList.add('shown');
        const timer = window.setInterval(() => {
          line.textContent = text.slice(0, ++i);
          if (i >= text.length) window.clearInterval(timer);
        }, 48);
      }, index * 1350);
    });
  }

  function jsonpSave(answer, clicks) {
    return new Promise((resolve) => {
      if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('PASTE_YOUR')) {
        const message = 'ยังไม่ได้ตั้งค่า Apps Script URL';
        console.error(message);
        resolve({ ok: false, message });
        return;
      }

      const callbackName = `hnyCallback_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
      const script = document.createElement('script');
      let settled = false;
      const cleanup = () => {
        window.clearTimeout(timeout);
        script.onerror = null;
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[callbackName]; } catch (_) { window[callbackName] = undefined; }
      };
      const finish = (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (result.ok) {
          console.info('[HNY] บันทึกคำตอบสำเร็จ:', result);
        } else {
          console.error('[HNY] บันทึกคำตอบไม่สำเร็จ:', result.message || result);
        }
        const status = document.getElementById(answer === 'YES' ? 'yesSaveStatus' : 'noSaveStatus');
        if (status) {
          status.textContent = result.ok
            ? 'บันทึกคำตอบเรียบร้อยแล้ว 💗'
            : 'ยังบันทึกคำตอบไม่สำเร็จ กรุณาแจ้งผู้สร้างเว็บไซต์';
          status.dataset.state = result.ok ? 'success' : 'error';
        }
        resolve(result);
      };
      const timeout = window.setTimeout(() => finish({ ok: false, message: 'หมดเวลารอการยืนยันจาก Google Apps Script' }), 15000);

      window[callbackName] = (result) => finish(result && typeof result === 'object'
        ? result
        : { ok: false, message: 'รูปแบบผลตอบกลับไม่ถูกต้อง' });
      script.onerror = () => finish({ ok: false, message: 'โหลด JSONP จาก Apps Script ไม่สำเร็จ กรุณาตรวจสอบสิทธิ์ Anyone และ URL /exec' });

      const params = new URLSearchParams({
        action: 'save',
        answer,
        clicks: String(clicks),
        sessionId,
        callback: callbackName,
        _: String(Date.now())
      });
      script.src = `${APPS_SCRIPT_URL}?${params.toString()}`;
      script.async = true;
      document.head.appendChild(script);
    });
  }

  function playAnswerTransition(answer) {
    const overlay = document.getElementById('sceneTransition');
    const destination = answer === 'YES' ? 'yesEnding' : 'noEnding';
    if (!overlay || window.HNYAnimation.reducedMotion) {
      showScreen(destination);
      return;
    }

    overlay.classList.remove('curtain-closed', 'curtain-opening');
    overlay.classList.add('is-active', 'walkers-enter');
    // Let the companion bunny walk in and join the main bunny first.
    window.setTimeout(() => overlay.classList.add('curtain-closed'), 1050);
    // Switch the scene while the curtains fully cover the screen.
    window.setTimeout(() => {
      showScreen(destination);
      overlay.classList.add('curtain-opening');
    }, 1900);
    window.setTimeout(() => {
      overlay.classList.remove('is-active', 'walkers-enter', 'curtain-closed', 'curtain-opening');
    }, 3050);
  }

  function chooseAnswer(answer) {
    if (answerSubmitted) return;
    answerSubmitted = true;
    clickCount += 1;
    const status = document.getElementById(answer === 'YES' ? 'yesSaveStatus' : 'noSaveStatus');
    if (status) { status.textContent = 'กำลังบันทึกคำตอบ…'; status.dataset.state = 'pending'; }
    // Save immediately; the curtain animation runs independently.
    jsonpSave(answer, clickCount);
    playAnswerTransition(answer);
    document.getElementById('yesButton').disabled = true;
    document.getElementById('noButton').disabled = true;
  }

  function moveNoButton(countAsClick) {
    const button = document.getElementById('noButton');
    const area = document.getElementById('answerArea');
    if (noMoves >= 3) return;
    noMoves += 1;
    if (countAsClick) clickCount += 1;
    const maxX = Math.max(0, Math.min(95, (area.clientWidth - button.offsetWidth) / 2));
    const x = (Math.random() * 2 - 1) * maxX;
    const y = (Math.random() * 2 - 1) * 12;
    button.style.transform = `translate(${x}px, ${y}px)`;
    document.getElementById('questionHint').textContent =
      noMoves < 3 ? 'ลองเลือกอีกครั้งได้นะ 💗' : 'ตอนนี้สามารถเลือก NO ได้แล้วนะ';
  }

  document.getElementById('openGift').addEventListener('click', () => {
    window.HNYMusic.start();
    showScreen('greeting');
  });
  document.getElementById('toQuestion').addEventListener('click', () => showScreen('proposal'));
  document.getElementById('yesButton').addEventListener('click', () => chooseAnswer('YES'));
  document.getElementById('noButton').addEventListener('click', () => {
    if (noMoves < 3) { moveNoButton(true); return; }
    chooseAnswer('NO');
  });
  // Desktop: flee on approach. Touch: the first three taps move it, then it is selectable.
  document.getElementById('noButton').addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && noMoves < 3) moveNoButton(false);
  });
  document.getElementById('backHome').addEventListener('click', () => {
    answerSubmitted = false;
    noMoves = 0;
    clickCount = 0;
    const no = document.getElementById('noButton');
    no.style.transform = '';
    document.getElementById('questionHint').textContent = 'เลือกคำตอบที่อยู่ในใจได้เลยนะ 💕';
    showScreen('opening');
  });
  showScreen(currentScreen);
})();
