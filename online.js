/* FunKid Games: live "players online" bar.
   Sends an anonymous heartbeat (random id made in this tab, no names, no cookies)
   to /api/online and shows how many players are on funkid.app right now.
   Hub: a bar under the logo with the busiest games. Game pages: a small badge. */
(function () {
  if (window.FunKidOnline) return;
  var BEAT = 40000;
  var path = location.pathname;
  var m = path.match(/^\/games\/([a-z0-9-]+)/);
  var page = m ? m[1] : 'hub';
  var isHub = page === 'hub';

  var id;
  try { id = sessionStorage.getItem('fkOnlineId'); } catch (e) {}
  if (!id || !/^[a-z0-9]{8,24}$/.test(id)) {
    id = '';
    var a = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 16; i++) id += a[Math.floor(Math.random() * a.length)];
    try { sessionStorage.setItem('fkOnlineId', id); } catch (e) {}
  }

  var css = document.createElement('style');
  css.textContent =
    '#fkonline{display:none;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;max-width:1040px;margin:14px auto 0;padding:0 18px;font-family:"Trebuchet MS",Verdana,system-ui,sans-serif}' +
    '#fkonline .fko-main{display:inline-flex;align-items:center;gap:10px;background:rgba(20,16,44,.85);border:2px solid #7be36b88;color:#f4f0ff;' +
      'padding:9px 18px;border-radius:999px;font-weight:900;font-size:18px;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
    '#fkonline .fko-num{color:#7be36b;font-size:22px;min-width:1ch;text-align:center}' +
    '#fkonline .fko-top{display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:center}' +
    '#fkonline .fko-top a{font-size:13px;font-weight:bold;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.08);color:#d9d3ff;text-decoration:none}' +
    '#fkonline .fko-top a{display:inline-flex;align-items:center;gap:6px}' +
    '#fkonline .fko-pic{width:34px;height:22px;object-fit:cover;border-radius:5px;flex:none}' +
    '#fkonline .fko-top a:hover{background:rgba(255,210,63,.2);color:#ffd23f}' +
    '.fko-dot{width:12px;height:12px;border-radius:50%;background:#7be36b;box-shadow:0 0 0 0 #7be36baa;animation:fkoPulse 1.8s infinite;flex:none}' +
    '@keyframes fkoPulse{0%{box-shadow:0 0 0 0 #7be36baa}70%{box-shadow:0 0 0 10px #7be36b00}100%{box-shadow:0 0 0 0 #7be36b00}}' +
    '.fko-bump{animation:fkoBump .45s}@keyframes fkoBump{40%{transform:scale(1.35)}}' +
    '#fkonline-badge{position:fixed;left:8px;bottom:8px;z-index:9990;display:none;align-items:center;gap:6px;pointer-events:none;' +
      'background:rgba(10,8,24,.72);color:#f4f0ff;font:bold 12px "Trebuchet MS",Verdana,system-ui,sans-serif;padding:4px 10px 4px 8px;border-radius:999px;opacity:.85}' +
    '#fkonline-badge .fko-dot{width:8px;height:8px}' +
    '#fkonline-badge b{color:#7be36b}';
  document.head.appendChild(css);

  var names = {};
  var bar, numEl, topEl, badge, badgeNum, last = -1;

  function build() {
    if (isHub) {
      document.querySelectorAll('a.game[href^="/games/"]').forEach(function (a) {
        var s = (a.getAttribute('href').match(/^\/games\/([a-z0-9-]+)/) || [])[1];
        var h = a.querySelector('h2');
        if (s && h) names[s] = h.textContent.trim();
      });
      bar = document.createElement('div');
      bar.id = 'fkonline';
      bar.setAttribute('aria-live', 'polite');
      bar.innerHTML = '<span class="fko-main"><span class="fko-dot"></span><span class="fko-num">0</span><span class="fko-lbl">players online now</span></span><span class="fko-top"></span>';
      numEl = bar.querySelector('.fko-num');
      topEl = bar.querySelector('.fko-top');
      var header = document.querySelector('header');
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
      else document.body.insertBefore(bar, document.body.firstChild);
    } else {
      badge = document.createElement('div');
      badge.id = 'fkonline-badge';
      badge.innerHTML = '<span class="fko-dot"></span><b>0</b> online';
      badgeNum = badge.querySelector('b');
      document.body.appendChild(badge);
    }
  }

  function show(data) {
    if (navigator.onLine === false || (data && data.offline)) { // no internet: say the games still work
      if (badge) badge.style.display = 'none';
      if (bar) {
        numEl.style.display = 'none';
        bar.querySelector('.fko-dot').style.display = 'none';
        bar.querySelector('.fko-lbl').textContent = '📴 No internet? No problem! Your saved games still work.';
        topEl.innerHTML = '';
        bar.style.display = 'flex';
      }
      return;
    }
    if (bar) bar.querySelector('.fko-dot').style.display = '';
    if (!data || !data.ok) {
      if (badge) badge.style.display = 'none';
      if (bar) { // hub: show a friendly placeholder until the counter is switched on
        numEl.style.display = 'none';
        bar.querySelector('.fko-lbl').textContent = 'Players online: coming soon!';
        topEl.innerHTML = '';
        bar.style.display = 'flex';
      }
      return;
    }
    if (numEl) numEl.style.display = '';
    var n = Math.max(1, data.online | 0); // you are always online yourself
    if (isHub) {
      numEl.textContent = n;
      bar.querySelector('.fko-lbl').textContent = n === 1 ? 'player online now' : 'players online now';
      if (last !== -1 && n !== last) { numEl.classList.remove('fko-bump'); void numEl.offsetWidth; numEl.classList.add('fko-bump'); }
      var games = data.games || {};
      var list = Object.keys(games).filter(function (k) { return k !== 'hub' && names[k]; })
        .sort(function (x, y) { return games[y] - games[x]; }).slice(0, 3);
      topEl.innerHTML = '';
      list.forEach(function (k) {
        var a = document.createElement('a');
        a.href = '/games/' + k + '/';
        var pic = document.createElement('img');
        pic.src = '/thumbs/' + k + '.jpg?v=1'; pic.alt = ''; pic.className = 'fko-pic';
        pic.onerror = function () { pic.remove(); };
        a.appendChild(pic);
        a.appendChild(document.createTextNode(names[k] + ': ' + games[k]));
        topEl.appendChild(a);
      });
      bar.style.display = 'flex';
    } else {
      badgeNum.textContent = n;
      badge.style.display = 'inline-flex';
    }
    last = n;
  }

  var busy = false;
  function beat() {
    if (busy) return;
    if (navigator.onLine === false) { show(null); return; }
    busy = true;
    var url = '/api/online?id=' + id + '&page=' + encodeURIComponent(page) + (isHub ? '&detail=1' : '');
    fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(show)
      .catch(function () { show(null); })
      .then(function () { busy = false; });
  }

  function start() {
    build();
    beat();
    setInterval(beat, BEAT);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) beat(); });
    window.addEventListener('online', beat);
    window.addEventListener('offline', beat);
  }

  // Offline play: a service worker (/sw.js) saves the hub and every game on this device.
  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;background:#1f1a3f;color:#f4f0ff;' +
      'border:2px solid #7be36b;border-radius:14px;padding:10px 16px;font:bold 15px "Trebuchet MS",Verdana,system-ui,sans-serif;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.45);max-width:90vw;text-align:center';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 6000);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    var hadHelper = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'funkid-offline-ready' && !hadHelper && isHub) {
        toast('✅ All games saved! FunKid Games now works without internet.');
      }
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  window.FunKidOnline = { beat: beat, id: id, page: page };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
