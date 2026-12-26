/* Camp Kanga clay icons: swaps emoji in the page for the matching picture from games/art/ui/icons.webp.
   Add <script src="../lib/ftg-icons.js"></script> before the game's own script. Emoji with no picture are left alone.
   Put data-noicon on anything that should keep its emoji. The sheet is made by scripts/art/icons.py. */
(function () {
  "use strict";
  var ORDER = "spark coin book lock tick cup cap swords star medal scroll heart heartgold burst berry egg bus school tower sound mute note tree scooter goldbook train swap gear bolt abacus save map globe bag key target books help isle run clock sun moon team no party plus".split(" "),
    FACE = { spark: "✨", coin: "🪙", book: "📖", lock: "🔒🔐", tick: "✅✔", cup: "🏆", cap: "🎓", swords: "⚔🤺", star: "⭐🌟", medal: "🏅🥇🎖", scroll: "📜📋", heart: "❤💗💖💕", heartgold: "💛", burst: "💥", berry: "🫐", egg: "🥚", bus: "🚌", school: "🏫", tower: "🗼🏰", sound: "🔊", mute: "🔇", note: "🎵🎶", tree: "🌳", scooter: "🛴", goldbook: "📒📔", train: "🚆🚄", swap: "🔁🔄", gear: "⚙", bolt: "⚡", abacus: "🧮", save: "💾", map: "🗺", globe: "🌐🌏🌍🌎", bag: "🎒", key: "🔑🗝", target: "🎯", books: "📚", help: "❓❔", isle: "🏝", run: "🏃", clock: "⏰⏱⏳⌛", sun: "☀🌞", moon: "🌙", team: "👥", no: "❌", party: "🎉🎊", plus: "➕" },
    N = {}, all = "", here = document.currentScript ? document.currentScript.src : "", sheet = new URL("../art/ui/icons.webp", here || location.href).href;
  Object.keys(FACE).forEach(function (k) { Array.from(FACE[k]).forEach(function (e) { N[e] = ORDER.indexOf(k); all += e; }); });
  var RE = new RegExp("([" + all + "])\\uFE0F?", "u"), RG = new RegExp("([" + all + "])\\uFE0F?", "gu"), SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, CANVAS: 1 };
  var st = document.createElement("style"); st.textContent = '.fic{display:inline-block;width:1.32em;height:1.32em;vertical-align:-.3em;font-style:normal;background:url("' + sheet + '") no-repeat;background-size:800% 600%;filter:drop-shadow(0 .05em .04em rgba(0,0,0,.35))}'; (document.head || document.documentElement).insertBefore(st, (document.head || document.documentElement).firstChild);
  function make(n) { var i = document.createElement("i"); i.className = "fic"; i.setAttribute("aria-hidden", "true"); i.style.backgroundPosition = (n % 8) / 7 * 100 + "% " + (n >> 3) / 5 * 100 + "%"; return i; }
  function text(t) {
    if (!t.parentNode || !RE.test(t.data)) return; for (var p = t.parentNode; p && p.nodeType === 1; p = p.parentNode) if (SKIP[p.nodeName] || p.namespaceURI !== "http://www.w3.org/1999/xhtml" || p.hasAttribute("data-noicon") || p.isContentEditable) return;
    var f = document.createDocumentFragment(), at = 0, m; RG.lastIndex = 0; while ((m = RG.exec(t.data))) { if (m.index > at) f.appendChild(document.createTextNode(t.data.slice(at, m.index))); f.appendChild(make(N[m[1]])); at = m.index + m[0].length; } if (at < t.data.length) f.appendChild(document.createTextNode(t.data.slice(at))); t.parentNode.replaceChild(f, t);
  }
  function scan(n) { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || !RE.test(n.textContent)) return; var w = document.createTreeWalker(n, 4), L = [], t; while ((t = w.nextNode())) L.push(t); L.forEach(text); }
  new MutationObserver(function (R) { R.forEach(function (r) { if (r.type === "characterData") text(r.target); else r.addedNodes.forEach(scan); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.FTGIcons = { make: function (k) { return make(ORDER.indexOf(k)); }, html: function (k) { return make(ORDER.indexOf(k)).outerHTML; } }; if (document.body) scan(document.body);
})();
