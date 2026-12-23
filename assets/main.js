// ===== VSL e página fechada até o preço =====
(function () {
  var cfg = window.CONFIG || {};
  var body = document.body;
  var KEY = "bk_vsl_aberta_" + cfg.vturbPlayer;
  var player = null, timer;

  function abrir(lembrar) {
    clearInterval(timer);
    body.classList.remove("fechada");
    if (lembrar) { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  }

  // Quem já chegou no preço uma vez vê a página aberta nas próximas visitas.
  var jaViu = false;
  try { jaViu = localStorage.getItem(KEY) === "1"; } catch (e) {}
  // ?abrir=1 mostra a página inteira, para revisão.
  var revisar = new URLSearchParams(location.search).get("abrir") === "1";

  if (!cfg.vturbConta || !cfg.vturbPlayer) return; // sem VSL: página aberta

  var fechar = cfg.segundoDoPreco > 0 && !jaViu && !revisar;
  if (fechar) body.classList.add("fechada");

  player = document.createElement("vturb-smartplayer");
  player.id = "vid-" + cfg.vturbPlayer;
  var pronto = false;
  player.addEventListener("player:ready", function () {
    pronto = true;
    if (fechar && typeof player.displayHiddenElements === "function") {
      player.displayHiddenElements(cfg.segundoDoPreco, [".esconder"], { persist: true });
    }
  });
  var slot = document.getElementById("vsl");
  slot.textContent = "";
  slot.appendChild(player);

  var s = document.createElement("script");
  s.src = "https://scripts.converteai.net/" + cfg.vturbConta + "/players/" + cfg.vturbPlayer + "/v4/player.js";
  s.async = true;
  s.onerror = function () { abrir(false); };
  document.head.appendChild(s);

  if (!fechar) return;
  var inicio = Date.now();
  timer = setInterval(function () {
    // A VTurb libera os elementos mexendo no style deles; aqui a página acompanha.
    var el = document.querySelector(".esconder");
    if (el.style.display && el.style.display !== "none") return abrir(true);
    // Plano B: acompanhar o tempo do vídeo.
    var v = player.querySelector("video") || (player.shadowRoot && player.shadowRoot.querySelector("video"));
    if (v && !v.muted && v.currentTime >= cfg.segundoDoPreco) return abrir(true);
    // Segurança: se o player não carregar em 20 s, abre para não travar a compra.
    if (!pronto && !v && Date.now() - inicio > 20000) abrir(false);
  }, 500);
})();

// ===== Vídeos das seções: carregam e tocam só quando aparecem na tela =====
(function () {
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (!e.isIntersecting) return v.pause();
      if (!v.poster) v.poster = v.dataset.poster;
      if (reduz) return;
      if (!v.src) v.src = v.dataset.src;
      var p = v.play();
      if (p) p.catch(function () {});
    });
  }, { rootMargin: "200px 0px" });
  document.querySelectorAll("video[data-src]").forEach(function (v) { v.muted = true; io.observe(v); });

  document.querySelectorAll("[data-youtube]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube.com/embed/" + b.dataset.youtube + "?autoplay=1&rel=0&modestbranding=1&playsinline=1&color=white";
      f.title = "Ballet Kids — apresentação";
      f.className = "h-full w-full";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      b.replaceWith(f);
    });
  });
})();

// ===== Depoimentos: rolagem automática e contínua, pausa ao interagir =====
(function () {
  var jan = document.getElementById("depo");
  var lista = jan.firstElementChild.firstElementChild;
  var copia = lista.cloneNode(true);
  copia.setAttribute("aria-hidden", "true");
  lista.after(copia);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var VOLTA = 35.5 / 1.3; // segundos por volta, igual à página original
  var pos = 0, antes = 0, livreEm = 0, mouse = false, toque = false, foco = false, visivel = false, raf = 0;
  function pausa() { livreEm = performance.now() + 2500; }
  function passo(t) {
    var dt = antes ? Math.min((t - antes) / 1000, 0.1) : 0, h = lista.offsetHeight;
    antes = t;
    if (!mouse && !toque && !foco && t > livreEm && h) {
      pos = (pos + (h / VOLTA) * dt) % h;
      jan.scrollTop = pos;
    }
    raf = requestAnimationFrame(passo);
  }
  jan.addEventListener("scroll", function () {
    var h = lista.offsetHeight;
    if (h && jan.scrollTop >= h) jan.scrollTop -= h;
    else if (h && jan.scrollTop <= 0 && performance.now() < livreEm) jan.scrollTop += h;
    if (mouse || toque || foco || performance.now() < livreEm) pos = jan.scrollTop;
  }, { passive: true });
  jan.addEventListener("wheel", pausa, { passive: true });
  jan.addEventListener("keydown", pausa);
  jan.addEventListener("touchstart", function () { toque = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(function (n) {
    jan.addEventListener(n, function () { toque = false; pausa(); }, { passive: true });
  });
  jan.addEventListener("mouseenter", function () { mouse = true; });
  jan.addEventListener("mouseleave", function () { mouse = false; pausa(); });
  jan.addEventListener("focus", function () { foco = true; });
  jan.addEventListener("blur", function () { foco = false; pausa(); });
  new IntersectionObserver(function (es) {
    visivel = es[es.length - 1].isIntersecting;
    cancelAnimationFrame(raf);
    if (visivel) { antes = 0; raf = requestAnimationFrame(passo); }
  }).observe(jan);
})();

// ===== Checkout: repassa as UTMs para a Hotmart e marca InitiateCheckout =====
(function () {
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "fbclid", "gclid", "src", "sck", "xcod"];
  var STORE = "bk_tracking", dados = {}, novos = {}, qs = new URLSearchParams(location.search);
  try { dados = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) {}
  KEYS.forEach(function (k) { if (qs.get(k)) novos[k] = qs.get(k); });
  if (Object.keys(novos).length) {
    dados = novos;
    try { localStorage.setItem(STORE, JSON.stringify(dados)); } catch (e) {}
  }
  if (!dados.src && dados.utm_source) dados.src = dados.utm_source;
  if (!dados.sck) {
    var partes = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].map(function (k) { return dados[k]; }).filter(Boolean);
    if (partes.length) dados.sck = partes.join("|");
  }
  document.querySelectorAll('a[href*="pay.hotmart.com"]').forEach(function (a) {
    var u = new URL(a.href);
    Object.keys(dados).forEach(function (k) { u.searchParams.set(k, dados[k]); });
    a.href = u.toString();
    a.addEventListener("click", function () {
      if (window.fbq) fbq("track", "InitiateCheckout", { value: 192.45, currency: "BRL" });
    });
  });
})();
