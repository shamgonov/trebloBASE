(function () {
  function show(msg) {
    var b = document.getElementById('tteErrBanner');
    if (!b) {
      b = document.createElement('div');
      b.id = 'tteErrBanner';
      b.setAttribute('style', 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483000;ckground:#7f1d1d;color:#fff;padding:10px;font:12px monospace;white-space:pre-wrap;border-radius:8px;max-height:40vh;overflow:auto;');
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent += msg + '\n';
  }
  window.addEventListener('error', function (e) {
    show('JS ОШИБКА: ' + (e.message || '?') + ' | строка ' + (e.lineno || '?'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    show('PROMISE: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)));
  });
})();