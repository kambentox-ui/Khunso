/* One persistent YouTube iframe is created after the user's opening click. */
(function () {
  const VIDEO_ID = 'xMNnFGKv_Ck';
  let iframe = null;
  let playingRequested = false;
  let muted = false;

  function command(name) {
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage(JSON.stringify({
      event: 'command', func: name, args: []
    }), 'https://www.youtube-nocookie.com');
  }
  function setUI(isOn, message) {
    const icon = document.getElementById('musicIcon');
    const label = document.getElementById('musicLabel');
    const status = document.getElementById('musicStatus');
    if (icon) icon.textContent = isOn ? '♫' : '♪';
    if (label) label.textContent = isOn ? 'ปิดเพลง' : 'เปิดเพลง';
    if (status && message) status.textContent = message;
  }
  function start() {
    if (playingRequested) return;
    playingRequested = true;
    iframe = document.createElement('iframe');
    iframe.title = 'YouTube music player';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&enablejsapi=1&loop=1&playlist=${VIDEO_ID}`;
    document.getElementById('youtubeHost').appendChild(iframe);
    setUI(true, 'กำลังพยายามเล่นเพลงจาก YouTube');
  }
  function toggle() {
    if (!playingRequested) { start(); return; }
    muted = !muted;
    command(muted ? 'mute' : 'unMute');
    setUI(!muted, muted ? 'ปิดเสียงเพลงแล้ว' : 'เปิดเสียงเพลงแล้ว');
  }
  window.HNYMusic = { start, toggle };
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('musicToggle');
    if (button) button.addEventListener('click', toggle);
  });
})();
