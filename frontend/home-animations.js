/* ASAS Home: animations + mouse effects. Add-on only; no existing markup or IDs are changed. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var css = `
#scroll-progress{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#f97316,#fbbf24);z-index:100}
nav{transition:box-shadow .3s}
nav>div{transition:padding .3s}
nav.scrolled{box-shadow:0 10px 30px rgba(0,0,0,.35)}
nav.scrolled>div{padding-top:.35rem;padding-bottom:.35rem}

/* hero */
#home .container{position:relative;z-index:1}
#home .max-w-3xl>*{opacity:0;animation:heroIn .9s cubic-bezier(.2,.7,.2,1) forwards}
#home .max-w-3xl>*:nth-child(1){animation-delay:.1s}
#home .max-w-3xl>*:nth-child(2){animation-delay:.25s}
#home .max-w-3xl>*:nth-child(3){animation-delay:.4s}
#home .max-w-3xl>*:nth-child(4){animation-delay:.55s}
#home .max-w-3xl>*:nth-child(5){animation-delay:.7s}
@keyframes heroIn{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}
#homeHeroTitleHighlight{background:linear-gradient(90deg,#f97316,#fbbf24,#f97316);background-size:200% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shine 4s linear infinite}
@keyframes shine{to{background-position:200% center}}
.hero-glow{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(520px circle at var(--mx,50%) var(--my,40%),rgba(249,115,22,.22),transparent 60%)}
.blob{position:absolute;border-radius:9999px;filter:blur(70px);pointer-events:none;z-index:0;animation:floaty 9s ease-in-out infinite}
.blob.b1{width:320px;height:320px;top:12%;right:12%;background:rgba(249,115,22,.28);translate:calc(var(--px,0)*-1px) calc(var(--py,0)*-1px)}
.blob.b2{width:260px;height:260px;bottom:8%;left:6%;background:rgba(59,130,246,.22);animation-delay:-4s;translate:calc(var(--px,0)*1px) calc(var(--py,0)*1px)}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-28px)}}
#home svg{animation:spin 40s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.scroll-mouse{position:absolute;left:50%;bottom:26px;width:26px;height:42px;margin-left:-13px;border:2px solid rgba(255,255,255,.7);border-radius:14px;z-index:1}
.scroll-mouse:after{content:"";position:absolute;left:50%;top:8px;width:4px;height:8px;margin-left:-2px;border-radius:2px;background:#f97316;animation:wheel 1.6s ease-in-out infinite}
@keyframes wheel{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(16px)}}

/* scroll reveal */
.rv{opacity:0;transform:translateY(44px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.rv-l{transform:translateX(-60px)}
.rv-r{transform:translateX(60px)}
.rv.in{opacity:1;transform:none}

/* misc */
.side-chat a{position:relative}
.side-chat a:after{content:"";position:absolute;inset:0;border-radius:9999px;border:2px solid currentColor;opacity:.6;animation:ping 2s ease-out infinite}
@keyframes ping{to{transform:scale(1.6);opacity:0}}
.tilting{will-change:transform;transition:transform .15s ease-out!important}
#about img,#homeGalleryGrid img{transition:transform .6s ease}

/* cursor */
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

  /* hero extras */
  var hero = $("#home");
  if (hero) {
    hero.insertAdjacentHTML("afterbegin", '<div class="hero-glow"></div><div class="blob b1"></div><div class="blob b2"></div>');
    hero.insertAdjacentHTML("beforeend", '<div class="scroll-mouse" aria-hidden="true"></div>');
  }

  /* mouse state: spotlight, parallax, cursor */
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  var dot, ring;
  if (fine) {
    dot = document.createElement("div"); dot.className = "cur-dot";
    ring = document.createElement("div"); ring.className = "cur-ring";
    document.body.appendChild(dot); document.body.appendChild(ring);
  }
  addEventListener("mousemove", function (e) {
    mx = e.clientX; my = e.clientY;
    if (dot) {
      dot.style.opacity = ring.style.opacity = 1;
      ring.classList.toggle("hov", !!e.target.closest("a,button,input,textarea,.team-card,.project-card,.service-card"));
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

  /* scroll reveal (also catches content loaded later from the API) */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var t = en.target;
      t.classList.add("in");
      io.unobserve(t);
      setTimeout(function () { t.classList.remove("rv", "rv-l", "rv-r", "in"); t.style.transitionDelay = ""; }, 1500);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  function mark(el, cls, i) {
    if (el.dataset.rv) return;
    el.dataset.rv = "1";
    el.classList.add("rv");
    if (cls) el.classList.add(cls);
    el.style.transitionDelay = ((i || 0) % 6) * 90 + "ms";
    io.observe(el);
  }

  var counters = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
      counters.unobserve(el);
      if (!m) return;
      var end = parseFloat(m[1]), suffix = m[2], t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3));
        el.textContent = Math.round(v) + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });

  function scan() {
    $$("section .text-center.max-w-2xl, #projects .container>div:first-child").forEach(function (e) { mark(e); });
    $$("#about .container>.grid>*").forEach(function (e, i) { mark(e, i ? "rv-r" : "rv-l"); });
    $$("#contact .container>.grid>*").forEach(function (e, i) { mark(e, i ? "rv-r" : "rv-l"); });
    $$("section.py-16 .grid>*").forEach(function (e, i) { mark(e, i ? "rv-r" : "rv-l"); });
    ["#homeAboutHighlights", "#homeServicesGrid", "#homeGalleryGrid", "#homeProjectsGrid", "#homeTeamMembers", "#homeContactDetails"].forEach(function (s) {
      $$(s + ">*").forEach(function (e, i) { mark(e, "", i); });
    });
    $$("#homeStats .stat-number").forEach(function (e) {
      if (!e.dataset.cnt) { e.dataset.cnt = "1"; counters.observe(e); }
    });
    $$("#home a, nav a.bg-orange-custom, #contact a.inline-flex, #contact button[type=submit]").forEach(function (e) { e.classList.add("mag"); });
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
    function reset(el) { if (el) { el.style.transform = ""; el.classList.remove("tilting"); } }
    document.addEventListener("mousemove", function (e) {
      var card = e.target.closest(".service-card,.project-card,.team-card,#homeGalleryGrid>div");
      if (card !== tiltEl) { reset(tiltEl); tiltEl = card; }
      if (card && !card.classList.contains("rv")) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("tilting");
        card.style.transform = "perspective(800px) rotateX(" + (-y * 9).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-4px)";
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
