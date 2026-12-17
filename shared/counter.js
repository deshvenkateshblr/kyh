/* KYH visit counter: anonymous, cookie-free, and OFF until a site code is set below.

   What it sends (to GoatCounter, a hosted counter that stores no personal data): the page name (never the part after # or ?),
   the page title, the site you came from (its address only) and, for a few taps, an event name such as "share/whatsapp".
   What it never sends: answers, profile, symptoms, file contents, or anything typed. It does not use cookies or storage to follow anyone.
   It stays silent when the browser says Do Not Track or Global Privacy Control, and when the person turns it off with the button on the home page.

   To switch it on: create a free site at goatcounter.com, then put its code between the quotes below, e.g. 'kyh' for kyh.goatcounter.com.
   Add vividnova.com under Settings > Sites > "Domain"; the dashboard is at https://<code>.goatcounter.com. */
(function () {
  var CODE = 'vividnova';
  CODE = window.KYH_COUNTER_CODE || CODE;                 /* the tests set this; real visitors never do */
  window.KYH_COUNT = function () {};                       /* safe no-op until the counter is on */
  if (!CODE) return;
  function off() {
    try { if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true) return true; } catch (e) {}
    try { if (localStorage.getItem('kyh_nocount') === '1') return true; } catch (e) {}
    return false;
  }
  var host = location.hostname;
  var live = window.KYH_COUNTER_ANYHOST || host === 'vividnova.com' || host === 'www.vividnova.com';   /* not on localhost or previews */
  function send(path, title, isEvent) {
    if (!live || off()) return;
    var ref = ''; try { ref = document.referrer ? new URL(document.referrer).origin : ''; } catch (e) {}
    if (ref === location.origin) ref = '';
    var u = 'https://' + CODE + '.goatcounter.com/count?p=' + encodeURIComponent(path) + '&t=' + encodeURIComponent(title || '') +
      (isEvent ? '&e=true' : '') + (ref ? '&r=' + encodeURIComponent(ref) : '') + '&rnd=' + Math.random().toString(36).slice(2, 8);
    try { var img = new Image(); img.referrerPolicy = 'no-referrer'; img.src = u; } catch (e) {}
  }
  function clean(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\/-]/g, '').slice(0, 60); }
  window.KYH_COUNT = function (name) { var n = clean(name); if (n) send('event/' + n, n, true); };

  /* one page view per load: the path only */
  send(location.pathname || '/', document.title, false);
  /* arrivals from a shared fact carry ?ref=fact-<id>: count which fact brought them (the id is public text, not personal) */
  try {
    var ref = new URLSearchParams(location.search).get('ref');
    if (ref && /^fact-[a-z0-9-]{3,50}$/.test(ref) && !sessionStorage.getItem('kyh_ref_counted')) { sessionStorage.setItem('kyh_ref_counted', '1'); window.KYH_COUNT('came-from/' + ref); }
  } catch (e) {}
  /* home page: taps on a Start button */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="profile.html"]') : null;
    if (a && /index\.html$|\/$/.test(location.pathname)) window.KYH_COUNT('home/start');
  });
  /* the home-page switch: "Don't count my visits" */
  function mountSwitch() {
    var box = document.getElementById('count-opt'); if (!box) return;
    function paint() {
      var no = false; try { no = localStorage.getItem('kyh_nocount') === '1'; } catch (e) {}
      box.innerHTML = '';
      var b = document.createElement('button'); b.type = 'button'; b.id = 'count-toggle'; b.className = 'linkish';
      b.textContent = no ? 'Counting is off on this device. Turn it on' : 'Do not count my visits';
      b.addEventListener('click', function () { try { if (no) localStorage.removeItem('kyh_nocount'); else localStorage.setItem('kyh_nocount', '1'); } catch (e) {} paint(); });
      box.appendChild(b);
    }
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSwitch); else mountSwitch();
})();
