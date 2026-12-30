(function () {
  "use strict";
  var KEY = "tte-version";
  var SNOOZE = "tte-upd-snooze";
  var shown = null;
  var lastCheck = 0;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* (loopfix) баннер только когда серверная версия СТРОГО новее принятой:
     откат из CDN-кэша GH Pages баннер больше не вызывает */
  function newer(server, accepted) {
    var a = parseInt(server, 10);
    var b = parseInt(accepted, 10);
    if (!isNaN(a) && !isNaN(b)) return a > b;
    return String(server) !== String(accepted);
  }

  /* (updaterfix) перепроверка: при возврате на вкладку, после bfcache и по таймеру */
  function check(force) {
    var now = Date.now();
    if (!force && now - lastCheck < 30000) return;
    lastCheck = now;
    fetch("VERSION.json?t=" + now, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { if (data && data.version !== undefined) maybeShow(data); })
      .catch(function () {});
  }
  check(true);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") check();
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) check(); });
  setInterval(check, 5 * 60 * 1000);

  function maybeShow(data) {
    /* (loopfix) первый визит или очистка хранилища: тихо принимаем
       текущую серверную версию как базу — без баннера */
    var accepted = get(KEY);
    if (accepted === null) { set(KEY, String(data.version)); return; }
    if (!newer(data.version, accepted)) return;
    if (shown && shown.dataset.version === data.version) return;
    if (shown) shown.remove();
    /* (loopfix) «Позже» — настоящая пауза на 12 часов, а не до следующей проверки */
    var snooze = parseInt(get(SNOOZE) || "0", 10);
    if (snooze && Date.now() < snooze) return;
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
        set(KEY, data.version);
        set(SNOOZE, "0");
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
        set(SNOOZE, String(Date.now() + 12 * 60 * 60 * 1000));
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