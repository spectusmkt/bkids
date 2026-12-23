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
  // Reserva a altura do vídeo (proporção do código da VTurb) para a página não pular ao carregar.
  player.innerHTML = '<div class="vturb-player-placeholder" style="position:relative;width:100%;padding:166.6667% 0 0;z-index:0;background-color:black"></div>';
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
    if (pronto && !player.inSmartAutoPlay && player.currentTime >= cfg.segundoDoPreco) return abrir(true);
    // Segurança: se o player não carregar em 20 s, abre para não travar a compra.
    if (!pronto && Date.now() - inicio > 20000) abrir(false);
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
})();

// ===== Botão fixo no celular: só quando nenhum outro botão de compra está na tela =====
(function () {
  var barra = document.getElementById("barra");
  var principal = document.querySelector(".vsl-cta");
  var botoes = document.querySelectorAll("main .btn-compra");
  var naTela = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { naTela[e.isIntersecting ? "add" : "delete"](e.target); });
    var r = principal.getBoundingClientRect();
    barra.classList.toggle("on", !naTela.size && r.height > 0 && r.bottom < 0);
  });
  botoes.forEach(function (b) { io.observe(b); });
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
