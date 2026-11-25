/* ASAS inner pages (about, services, gallery, contact, projects, learning, career):
   mouse animations + scroll reveal. Add-on only; no existing markup is changed.
   Do NOT add this to index.html (the home page uses home-animations.js). */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var css = `
#scroll-progress{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#f97316,#fbbf24);z-index:100}
nav{transition:box-shadow .3s}
nav>div{transition:padding .3s}
nav.scrolled{box-shadow:0 10px 30px rgba(0,0,0,.35)}
nav.scrolled>div{padding-top:.35rem;padding-bottom:.35rem}

.pa-hero-z{position:relative;z-index:1}
.pa-in{opacity:0;animation:paIn .9s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes paIn{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}
.pa-shine{background:linear-gradient(90deg,#f97316,#fbbf24,#f97316);background-size:200% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:paShine 4s linear infinite}
@keyframes paShine{to{background-position:200% center}}
.hero-glow{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(520px circle at var(--mx,50%) var(--my,40%),rgba(249,115,22,.22),transparent 60%)}
.blob{position:absolute;border-radius:9999px;filter:blur(70px);pointer-events:none;z-index:0;animation:floaty 9s ease-in-out infinite}
.blob.b1{width:300px;height:300px;top:10%;right:10%;background:rgba(249,115,22,.28);translate:calc(var(--px,0)*-1px) calc(var(--py,0)*-1px)}
.blob.b2{width:240px;height:240px;bottom:5%;left:5%;background:rgba(59,130,246,.22);animation-delay:-4s;translate:calc(var(--px,0)*1px) calc(var(--py,0)*1px)}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-26px)}}

.rv{opacity:0;transform:translateY(44px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.rv-l{transform:translateX(-60px)}
.rv-r{transform:translateX(60px)}
.rv.in{opacity:1;transform:none}
.tilting{will-change:transform;transition:transform .15s ease-out!important}

.cur-dot,.cur-ring{position:fixed;top:0;left:0;pointer-events:none;z-index:9999;border-radius:9999px;opacity:0;transition:opacity .3s}
.cur-dot{width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:#f97316}
.cur-ring{width:38px;height:38px;margin:-19px 0 0 -19px;border:2px solid rgba(249,115,22,.7);transition:opacity .3s,width .25s,height .25s,margin .25s,background .25s}
.cur-ring.hov{width:64px;height:64px;margin:-32px 0 0 -32px;background:rgba(249,115,22,.12)}
`;
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* scroll progress + navbar */
  var bar = document.createElement("div");
  bar.id = "scroll-progress";
  document.body.appendChild(bar);
  var nav = $("nav");
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
    if (nav) nav.classList.toggle("scrolled", scrollY > 30);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* hero: spotlight, blobs, entrance, shimmer */
  var hero = $("nav ~ section");
  if (hero) {
    if (getComputedStyle(hero).position === "static") hero.style.position = "relative";
    hero.style.overflow = "hidden";
    hero.insertAdjacentHTML("afterbegin", '<div class="hero-glow"></div><div class="blob b1"></div><div class="blob b2"></div>');
    $$(":scope > .container, :scope > .mx-auto", hero).forEach(function (c) { c.classList.add("pa-hero-z"); });
    var h1 = $("h1", hero);
    if (h1) {
      Array.prototype.forEach.call(h1.parentElement.children, function (el, i) {
        el.classList.add("pa-in");
        el.style.animationDelay = (0.1 + i * 0.15) + "s";
      });
      $$("span.text-orange-custom, span.text-orange-400", h1).forEach(function (s) { s.classList.add("pa-shine"); });
    }
  }

  /* mouse state: cursor + hero parallax */
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, dot, ring;
  if (fine) {
    dot = document.createElement("div"); dot.className = "cur-dot";
    ring = document.createElement("div"); ring.className = "cur-ring";
    document.body.appendChild(dot); document.body.appendChild(ring);
  }
  addEventListener("mousemove", function (e) {
    mx = e.clientX; my = e.clientY;
    if (dot) {
      dot.style.opacity = ring.style.opacity = 1;
      ring.classList.toggle("hov", !!e.target.closest("a,button,input,textarea,select,.gallery-item,.service-card,.project-card,.contact-card,.value-card"));
    }
  }, { passive: true });
  document.addEventListener("mouseleave", function () { if (dot) dot.style.opacity = ring.style.opacity = 0; });

  (function loop() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    if (dot) {
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    }
    if (hero) {
      var b = hero.getBoundingClientRect();
      if (b.bottom > 0 && b.top < innerHeight) {
        hero.style.setProperty("--mx", (rx - b.left) + "px");
        hero.style.setProperty("--my", (ry - b.top) + "px");
        hero.style.setProperty("--px", ((rx - innerWidth / 2) * 0.04).toFixed(1));
        hero.style.setProperty("--py", ((ry - innerHeight / 2) * 0.04).toFixed(1));
      }
    }
    requestAnimationFrame(loop);
  })();

  /* scroll reveal (also catches API-loaded content and filter re-renders) */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var t = en.target;
      t.classList.add("in");
      io.unobserve(t);
      setTimeout(function () { t.classList.remove("rv", "rv-l", "rv-r", "in"); t.style.transitionDelay = ""; }, 1500);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

  function mark(el, cls, i) {
    if (el.dataset.rv) return;
    if (el.parentElement && el.parentElement.closest("[data-rv]")) return; // child of an already-revealed block
    el.dataset.rv = "1";
    el.classList.add("rv");
    if (cls) el.classList.add(cls);
    el.style.transitionDelay = ((i || 0) % 6) * 90 + "ms";
    io.observe(el);
  }

  var TILT = ".service-card,.project-card,.team-card,.contact-card,.value-card,.approach-step,.gallery-item,section article," +
    "#teamBoard .rounded-xl,#teamArchitects .rounded-xl,#teamEngineers .rounded-xl,#teamOthers .rounded-xl,#legalDocsBox .rounded-xl";
  var MAG = "nav a.bg-orange-custom,section a[class*='rounded-full'],section a.rounded-lg.bg-orange-custom,button[type=submit],.service-enquire,.filter-btn";

  function scan() {
    $$("body > section").forEach(function (sec) {
      if (sec === hero) return;
      $$(".text-center.max-w-2xl", sec).forEach(function (e) { mark(e); });
      $$(".grid", sec).forEach(function (g) {
        var two = g.children.length === 2;
        Array.prototype.forEach.call(g.children, function (e, i) { mark(e, two ? (i ? "rv-r" : "rv-l") : "", i); });
      });
      $$(".flex-wrap.justify-center", sec).forEach(function (g) {
        Array.prototype.forEach.call(g.children, function (e, i) { mark(e, "", i); });
      });
      $$(".space-y-14 > div, .space-y-4 > *", sec).forEach(function (e, i) { mark(e, "", i); });
    });
    $$(MAG).forEach(function (e) { e.classList.add("mag"); });
  }
  scan();
  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; scan(); });
  }).observe(document.body, { childList: true, subtree: true });

  /* card tilt + magnetic buttons (mouse only) */
  if (fine) {
    var tiltEl = null, magEl = null;
    var reset = function (el) { if (el) { el.style.transform = ""; el.classList.remove("tilting"); } };
    document.addEventListener("mousemove", function (e) {
      var card = e.target.closest(TILT);
      if (card !== tiltEl) { reset(tiltEl); tiltEl = card; }
      if (card && !card.classList.contains("rv")) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("tilting");
        card.style.transform = "perspective(800px) rotateX(" + (-y * 8).toFixed(2) + "deg) rotateY(" + (x * 8).toFixed(2) + "deg) translateY(-4px)";
      }
      var mag = e.target.closest(".mag");
      if (mag !== magEl) { reset(magEl); magEl = mag; }
      if (mag) {
        var b = mag.getBoundingClientRect();
        mag.style.transform = "translate(" + ((e.clientX - b.left - b.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - b.top - b.height / 2) * 0.35).toFixed(1) + "px)";
      }
    }, { passive: true });
  }
})();
