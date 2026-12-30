(function () {
  "use strict";
  var KEY = "tte-version";
  var shown = null;
  var lastCheck = 0;

  function ver(v) { try { return localStorage.getItem(v); } catch (e) { return null; } }

  /* (updaterfix) перепроверка: при возврате на вкладку, после bfcache и по таймеру */
  function check(force) {
    var now = Date.now();
    if (!force && now - lastCheck < 30000) return;
    lastCheck = now;
    fetch("VERSION.json?t=" + now, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { if (data) maybeShow(data); })
      .catch(function () {});
  }
  check(true);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") check();
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) check(); });
  setInterval(check, 5 * 60 * 1000);

  function maybeShow(data) {
    var cur = ver(KEY);
    if (cur === data.version) return;
    if (shown && shown.dataset.version === data.version) return;
    if (shown) shown.remove();
    build(data);
  }

  function build(data) {
    var b = document.createElement("div");
    b.id = "ttx-update";
    b.dataset.version = data.version;
    shown = b;
    var items = (data.changes || []).map(function (c) { return "<li>" + c + "</li>"; }).join("");
    b.innerHTML =
      '<div class="ttx-upd-top"><strong>Приехало обновление ' + data.version + '</strong>' +
      '<span class="ttx-upd-date">' + (data.date || "") + '</span></div>' +
      '<div class="ttx-upd-list" hidden><ul>' + items + '</ul></div>' +
      '<div class="ttx-upd-btns">' +
      '<button type="button" data-act="upd">Обновить сейчас</button>' +
      '<button type="button" data-act="more">Что нового</button>' +
      '<button type="button" data-act="later">Позже</button></div>';

    function act(name) {
      if (name === "upd") {
        try { localStorage.setItem(KEY, data.version); } catch (e) {}
        var done = false;
        function go() { if (done) return; done = true;
          location.href = location.pathname + "?v=" + Date.now();
        }
        if (window.caches && caches.keys) {
          caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          }).then(go, go);
        } else { go(); }
      } else if (name === "more") {
        var l = b.querySelector(".ttx-upd-list");
        l.hidden = !l.hidden;
      } else {
        if (shown === b) shown = null;
        b.parentNode.removeChild(b);
      }
    }
    b.addEventListener("click", function (e) {
      var t = e.target.closest("[data-act]");
      if (t) act(t.getAttribute("data-act"));
    });
    document.body.appendChild(b);
  }
})();