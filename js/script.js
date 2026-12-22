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
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('PASTE_YOUR')) {
      console.warn('Apps Script URL is not configured. Answer was not saved.');
      return;
    }
    const callbackName = `hnyCallback_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => finish(false, 'หมดเวลารอการยืนยันจากระบบบันทึก'), 12000);
    function finish(ok, message) {
      window.clearTimeout(timeout);
      if (script.parentNode) script.parentNode.removeChild(script);
      try { delete window[callbackName]; } catch (_) { window[callbackName] = undefined; }
      if (message) console.info(message);
    }
    window[callbackName] = (result) => {
      finish(Boolean(result && result.ok), result && result.message ? result.message : 'ได้รับผลตอบกลับจากระบบ');
    };
    const params = new URLSearchParams({
      action: 'save', answer, clicks: String(clicks), sessionId,
      callback: callbackName
    });
    script.onerror = () => finish(false, 'เชื่อมต่อ Apps Script ไม่สำเร็จ');
    script.src = `${APPS_SCRIPT_URL}?${params.toString()}`;
    document.head.appendChild(script);
  }

  function chooseAnswer(answer) {
    if (answerSubmitted) return;
    answerSubmitted = true;
    clickCount += 1;
    jsonpSave(answer, clickCount);
    showScreen(answer === 'YES' ? 'yesEnding' : 'noEnding');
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
