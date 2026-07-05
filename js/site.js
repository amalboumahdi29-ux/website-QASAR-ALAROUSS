/* ============================================================
   QASAR ALAROUSS — site.js
   Nav, langue FR/AR, animations GSAP + Lenis, catalogue,
   filtres, lightbox, formulaire WhatsApp.
   ============================================================ */
(function () {
  "use strict";

  var WA = "212670685818";

  /* ---------- Icônes SVG (contact) ---------- */
  var ICON_MAIL = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
  var ICON_INSTAGRAM = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>';
  var ICON_CHAT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  html.classList.remove("no-js");

  /* ---------- année ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Langue FR / AR ---------- */
  function applyLang(lang) {
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-fr]").forEach(function (el) {
      var v = el.getAttribute("data-" + lang);
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll("[data-fr-ph]").forEach(function (el) {
      var v = el.getAttribute("data-" + lang + "-ph");
      if (v !== null) el.setAttribute("placeholder", v);
    });
    try { localStorage.setItem("qa-lang", lang); } catch (e) {}
    renderCatalogue(); // re-rendu des libellés dynamiques
    renderCart();      // re-localise le panier
    if (typeof renderProduct === "function") renderProduct(); // re-localise la page produit
    if (typeof renderReviews === "function") renderReviews(); // re-localise les avis
  }
  function currentLang() { return html.lang === "ar" ? "ar" : "fr"; }
  var savedLang = "fr";
  try { savedLang = localStorage.getItem("qa-lang") || "fr"; } catch (e) {}

  /* ---------- WhatsApp ---------- */
  // Ouvre WhatsApp de façon fiable : nouvel onglet si possible,
  // sinon (popup bloqué / aperçu en sandbox) navigation dans le même onglet.
  function openWA(url) {
    var win = null;
    try { win = window.open(url, "_blank", "noopener"); } catch (e) {}
    if (!win || win.closed || typeof win.closed === "undefined") {
      window.location.href = url;
    }
  }
  // Capture tout clic sur un lien wa.me, où qu'il soit dans la page.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    e.preventDefault();
    openWA(a.getAttribute("href"));
  });

  function waHref(piece) {
    var msg = currentLang() === "ar"
      ? "السلام عليكم قصر العروس، أنا مهتمة بـ " + piece + "."
      : "Bonjour Qasar AlAROUSS, je suis intéressée par " + piece + ".";
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
  }
  /* Message détaillé pour une pièce du catalogue : nom, réf, prix, couleur, taille */
  function waHrefProduct(p, size) {
    var ar = currentLang() === "ar";
    var ref = (p.id || "").toUpperCase();
    var taille = (size && size.trim()) ? size.trim() : "＿＿＿";
    var lines = ar
      ? ["السلام عليكم قصر العروس 🌟", "أودّ طلب هذه القطعة:",
         "• القطعة: " + p.name_ar + (ref ? " (مرجع " + ref + ")" : ""),
         "• السعر: ابتداءً من " + fmtPrice(p.price) + " درهم",
         "• اللون / التفاصيل: " + p.desc_ar,
         "• مقاسي: " + taille,
         "الرجاء تأكيد التوفّر ومدّة الإنجاز. شكرًا 🌸"]
      : ["Bonjour Qasar AlAROUSS 🌟", "Je souhaite commander cette pièce :",
         "• Pièce : " + p.name_fr + (ref ? " (réf. " + ref + ")" : ""),
         "• Prix : à partir de " + fmtPrice(p.price) + " MAD",
         "• Couleur / détails : " + p.desc_fr,
         "• Ma taille : " + taille,
         "Merci de me confirmer la disponibilité et le délai. 🌸"];
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  function wireWa() {
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.href = waHref(el.getAttribute("data-wa") || "vos créations");
      el.target = "_blank"; el.rel = "noopener";
    });
  }

  /* ---------- Header solidify + burger ---------- */
  var header = document.querySelector(".site-header");
  var hasHero = !!document.querySelector(".hero"); // pages sans héros = header opaque d'emblée
  function onScroll() {
    if (!header) return;
    if (!hasHero || window.scrollY > 40) header.classList.add("is-solid");
    else header.classList.remove("is-solid");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav__link").forEach(function (l) {
      l.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    });
  }

  /* ---------- Devise (conversion depuis le MAD) ---------- */
  // ⚠️ Taux indicatifs — ajustez-les selon vos taux réels.
  var CUR_KEY = "qa-cur";
  var CURRENCIES = {
    MAD: { rate: 1,      sym: "DH", ar: "درهم" },
    EUR: { rate: 0.092,  sym: "€" },
    USD: { rate: 0.099,  sym: "$" },
    GBP: { rate: 0.079,  sym: "£" }
  };
  function currentCur() { try { return CURRENCIES[localStorage.getItem(CUR_KEY)] ? localStorage.getItem(CUR_KEY) : "MAD"; } catch (e) { return "MAD"; } }
  function setCur(c) { try { localStorage.setItem(CUR_KEY, c); } catch (e) {} rerenderPrices(); }
  // Format "2 200,00" — espace milliers, virgule décimale (style étiquette boutique)
  function fmtPrice(n) {
    return new Intl.NumberFormat(currentLang() === "ar" ? "ar-MA" : "fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }
  // Prix complet, converti + symbole de la devise active
  function money(mad) {
    var cur = currentCur(), c = CURRENCIES[cur];
    var label = (cur === "MAD" && currentLang() === "ar") ? c.ar : c.sym;
    return fmtPrice(mad * c.rate) + " " + label;
  }
  function rerenderPrices() {
    if (typeof renderCatalogue === "function") renderCatalogue();
    if (typeof renderCart === "function") renderCart();
    if (typeof renderProduct === "function") renderProduct();
  }
  function productCard(p) {
    var lang = currentLang();
    var ar = lang === "ar";
    var from = ar ? "ابتداءً من" : "À partir de";
    var add = ar ? "أضف إلى السلة" : "Ajouter au panier";
    var sizeHint = ar ? "المقاس؟" : "Taille ?";
    var custom = ar ? "على المقاس" : "Sur-mesure";
    var opts = '<option value="">' + sizeHint + "</option>" +
      ["S", "M", "L", "XL"].map(function (s) { return '<option value="' + s + '">' + s + "</option>"; }).join("") +
      '<option value="' + custom + '">' + custom + "</option>";
    var a = document.createElement("article");
    a.className = "pcard reveal";
    a.setAttribute("data-cat", p.cat);
    var href = "produit.html?id=" + encodeURIComponent(p.id);
    a.innerHTML =
      '<a class="pcard__media" href="' + href + '">' +
        '<span class="pcard__tag">' + (ar ? p.tag_ar : p.tag_fr) + "</span>" +
        '<img src="' + p.img + '" alt="' + (ar ? p.name_ar : p.name_fr) + '" loading="lazy" />' +
      "</a>" +
      '<div class="pcard__body">' +
        '<a class="pcard__namelink" href="' + href + '"><h3 class="pcard__name">' + (ar ? p.name_ar : p.name_fr) + "</h3></a>" +
        '<p class="pcard__desc">' + (ar ? p.desc_ar : p.desc_fr) + "</p>" +
        '<div class="pcard__foot">' +
          '<span class="pcard__price"><small>' + from + "</small>" + money(p.price) + "</span>" +
          '<select class="pcard__size" aria-label="' + sizeHint + '">' + opts + "</select>" +
        "</div>" +
        '<button type="button" class="btn btn--gold pcard__add" data-add="' + p.id + '">' + add + "</button>" +
      "</div>";
    return a;
  }
  function renderCatalogue() {
    var data = window.QA_PRODUCTS || [];
    // grille complète (page collections)
    var full = document.getElementById("catalogue");
    if (full) {
      var active = full.getAttribute("data-filter") || "all";
      full.innerHTML = "";
      data.filter(function (p) { return active === "all" || p.cat === active; })
          .forEach(function (p) { full.appendChild(productCard(p)); });
    }
    // sélection (accueil) — 3 premiers de chaque
    var feat = document.getElementById("featured");
    if (feat) {
      feat.innerHTML = "";
      var pick = data.filter(function (p) { return p.cat === "caftan"; }).slice(0, 2)
        .concat(data.filter(function (p) { return p.cat === "djellaba"; }).slice(0, 1));
      pick.forEach(function (p) { feat.appendChild(productCard(p)); });
    }
    wireWa();
    bindZoom();
    if (window.__refreshReveals) window.__refreshReveals();
  }

  /* ---------- Filtres ---------- */
  var filterBar = document.querySelector(".filters");
  if (filterBar) {
    filterBar.addEventListener("click", function (e) {
      var b = e.target.closest(".filter");
      if (!b) return;
      filterBar.querySelectorAll(".filter").forEach(function (f) { f.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      var full = document.getElementById("catalogue");
      if (full) { full.setAttribute("data-filter", b.getAttribute("data-cat")); renderCatalogue(); }
    });
  }

  /* ---------- Lightbox (galerie : flèches + clavier) ---------- */
  var lb, lbImg, lbList = [], lbIdx = 0;
  function ensureLb() {
    if (lb) return;
    lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML =
      '<button class="lightbox__close" aria-label="Fermer">✕</button>' +
      '<button class="lightbox__nav lightbox__prev" aria-label="Précédent">‹</button>' +
      '<img alt="" />' +
      '<button class="lightbox__nav lightbox__next" aria-label="Suivant">›</button>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector("img");
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lightbox__close")) closeLb();
    });
    lb.querySelector(".lightbox__prev").addEventListener("click", function (e) { e.stopPropagation(); lbStep(-1); });
    lb.querySelector(".lightbox__next").addEventListener("click", function (e) { e.stopPropagation(); lbStep(1); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") lbStep(-1);
      else if (e.key === "ArrowRight") lbStep(1);
    });
  }
  function lbShow() { lbImg.src = lbList[lbIdx]; lb.classList.toggle("has-nav", lbList.length > 1); }
  function lbStep(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; lbShow(); }
  function openGallery(list, i) {
    ensureLb();
    lbList = (list && list.length) ? list : [list];
    lbIdx = i || 0;
    lbShow(); lb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  function closeLb() { if (lb) { lb.classList.remove("open"); document.body.style.overflow = ""; } }
  function bindZoom() {
    document.querySelectorAll("[data-zoom]").forEach(function (el) {
      if (el.__z) return; el.__z = 1;
      el.addEventListener("click", function () { openGallery([el.getAttribute("data-zoom")], 0); });
    });
  }

  /* ---------- Formulaire → WhatsApp ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ar = currentLang() === "ar";
      var n = form.name.value.trim(), ph = form.phone.value.trim(),
          pc = form.piece.value, ms = form.msg.value.trim();
      var lines = ar
        ? ["السلام عليكم، أنا " + n, "الهاتف: " + ph, "القطعة: " + pc, ms]
        : ["Bonjour, je suis " + n, "Téléphone : " + ph, "Pièce : " + pc, ms];
      openWA("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.filter(Boolean).join("\n")));
    });
  }

  /* ---------- Reveals (IntersectionObserver — robuste, indépendant de GSAP/Lenis) ---------- */
  var revealIO = null;
  function showAll() {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in-view"); });
  }
  function observeReveals() {
    if (reduce || !("IntersectionObserver" in window)) { showAll(); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("in-view"); revealIO.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    }
    document.querySelectorAll(".reveal").forEach(function (el) {
      if (el.__obs) return; el.__obs = 1;
      var sibs = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.transitionDelay = (Math.min(sibs, 4) * 70) + "ms"; // cascade légère
      revealIO.observe(el);
    });
  }
  // appelé par renderCatalogue après (re)génération des cartes
  window.__refreshReveals = observeReveals;

  /* ---------- Animations décoratives (GSAP + Lenis) ---------- */
  function initMotion() {
    var hasGSAP = window.gsap && window.ScrollTrigger;
    document.body.classList.add("is-ready");

    // Reveals : toujours, qu'il y ait GSAP ou non
    observeReveals();

    // Lenis smooth scroll (confort) — n'affecte jamais la visibilité du contenu
    if (window.Lenis && !reduce) {
      try {
        var lenis = new window.Lenis({ duration: 1.1, easing: function (t) { return 1 - Math.pow(1 - t, 3); } });
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
        requestAnimationFrame(raf);
        if (hasGSAP) lenis.on("scroll", window.ScrollTrigger.update);
      } catch (e) {}
    }

    if (!hasGSAP || reduce) return;
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Héros : lignes du titre + sous-titre + cta
    var heroLines = document.querySelectorAll(".hero h1 .ln > span");
    if (heroLines.length) {
      gsap.set(heroLines, { yPercent: 115 });
      var tl = gsap.timeline({ delay: .2 });
      tl.to(heroLines, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: .12 })
        .from(".hero__eyebrow", { autoAlpha: 0, y: 14, duration: .6 }, .2)
        .from(".hero__sub", { autoAlpha: 0, y: 18, duration: .7 }, "-=.5")
        .from(".hero__cta > *", { autoAlpha: 0, y: 18, duration: .6, stagger: .1 }, "-=.4")
        .from(".scroll-cue", { autoAlpha: 0, duration: .6 }, "-=.3");
    }
    // Parallaxe fond héros
    var heroImg = document.querySelector(".hero__bg img");
    if (heroImg) {
      gsap.to(heroImg, { yPercent: 14, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
    // Marquee patrimoine
    var track = document.querySelector(".marquee__track");
    if (track) gsap.to(track, { xPercent: -50, repeat: -1, duration: 28, ease: "none" });
  }

  /* ============================================================
     PANIER — état (localStorage) + tiroir + commande WhatsApp
     (catalogue sans paiement : la commande part sur WhatsApp)
     ============================================================ */
  var CART_KEY = "qa-cart";
  function findProduct(id) {
    var d = window.QA_PRODUCTS || [];
    for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i];
    return null;
  }
  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateBadge(); }
  function cartCount() { return getCart().reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartTotal() { return getCart().reduce(function (s, i) { var p = findProduct(i.id); return s + (p ? p.price : 0) * i.qty; }, 0); }
  function addToCart(id, size) {
    var c = getCart(), key = id + "|" + (size || ""), hit = null;
    for (var i = 0; i < c.length; i++) if ((c[i].id + "|" + (c[i].size || "")) === key) { hit = c[i]; break; }
    if (hit) hit.qty++; else c.push({ id: id, size: size || "", qty: 1 });
    saveCart(c); renderCart();
  }
  function setQty(idx, delta) {
    var c = getCart(); if (!c[idx]) return;
    c[idx].qty += delta; if (c[idx].qty < 1) c.splice(idx, 1);
    saveCart(c); renderCart();
  }
  function removeAt(idx) { var c = getCart(); c.splice(idx, 1); saveCart(c); renderCart(); }

  function updateBadge() {
    var n = cartCount();
    document.querySelectorAll(".cart-btn").forEach(function (b) {
      var s = b.querySelector(".cart-btn__count"); if (s) s.textContent = n;
      b.classList.toggle("has-items", n > 0);
    });
  }
  function cartWA() {
    var ar = currentLang() === "ar", c = getCart();
    var head = ar ? ["السلام عليكم قصر العروس 🌟", "أودّ طلب هذه القطع:"]
                  : ["Bonjour Qasar AlAROUSS 🌟", "Je souhaite commander :"];
    var lines = c.map(function (i) {
      var p = findProduct(i.id); if (!p) return "";
      var nm = ar ? p.name_ar : p.name_fr, ref = (p.id || "").toUpperCase();
      var sz = i.size ? (ar ? " • المقاس " + i.size : " • Taille " + i.size) : "";
      return "• " + nm + " (réf. " + ref + ")" + sz + " ×" + i.qty + " — " + money(p.price * i.qty);
    }).filter(Boolean);
    var total = (ar ? "المجموع التقريبي: " : "Total indicatif : ") + money(cartTotal());
    var foot = ar ? "الرجاء تأكيد التوفّر والمقاسات والمدّة. شكرًا 🌸"
                  : "Merci de me confirmer la disponibilité, les tailles et le délai. 🌸";
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(head.concat(lines, [total, foot]).join("\n"));
  }
  function renderCart() {
    var wrap = document.querySelector(".cart__items"), foot = document.querySelector(".cart__foot"),
        headH = document.querySelector(".cart__head h3");
    if (!wrap) return;
    var ar = currentLang() === "ar", c = getCart();
    if (headH) headH.textContent = ar ? "السلة" : "Panier";
    if (!c.length) {
      wrap.innerHTML = '<div class="cart__empty">' + (ar ? "سلّتك فارغة." : "Votre panier est vide.") + "</div>";
      foot.innerHTML = ""; updateBadge(); return;
    }
    wrap.innerHTML = c.map(function (i, idx) {
      var p = findProduct(i.id); if (!p) return "";
      var nm = ar ? p.name_ar : p.name_fr;
      var sz = i.size ? ((ar ? "المقاس: " : "Taille : ") + i.size) : (ar ? "على المقاس" : "Sur-mesure");
      return '<div class="citem">' +
        '<img class="citem__img" src="' + p.img + '" alt="" />' +
        "<div>" +
          '<div class="citem__name">' + nm + "</div>" +
          '<div class="citem__meta">' + sz + "</div>" +
          '<div class="qty"><button type="button" data-dec="' + idx + '" aria-label="-">−</button>' +
            "<span>" + i.qty + "</span>" +
            '<button type="button" data-inc="' + idx + '" aria-label="+">+</button></div>' +
        "</div>" +
        '<div class="citem__right">' +
          '<button type="button" class="citem__rm" data-rm="' + idx + '" aria-label="Retirer">✕</button>' +
          '<span class="citem__price">' + money(p.price * i.qty) + "</span>" +
        "</div>" +
      "</div>";
    }).join("");
    var totalLbl = ar ? "المجموع التقريبي" : "Total indicatif";
    var note = ar ? "أسعار تقريبية، تُحسم عبر واتساب حسب القماش والطرز."
                  : "Prix indicatifs — finalisés sur WhatsApp selon le tissu & la broderie.";
    var cta = ar ? "إتمام الطلب عبر واتساب" : "Commander sur WhatsApp";
    foot.innerHTML =
      '<div class="cart__total"><span>' + totalLbl + "</span><b>" + money(cartTotal()) + "</b></div>" +
      '<p class="cart__note">' + note + "</p>" +
      '<a class="btn btn--gold" href="' + cartWA() + '">' + cta + "</a>";
    updateBadge();
  }

  function openCart() { var c = document.querySelector(".cart"); if (c) { renderCart(); c.classList.add("open"); document.body.style.overflow = "hidden"; } }
  function closeCart() { var c = document.querySelector(".cart"); if (c) { c.classList.remove("open"); document.body.style.overflow = ""; } }

  function injectCartUI() {
    var header = document.querySelector(".site-header");
    if (header && !document.querySelector(".cart-btn")) {
      var btn = document.createElement("button");
      btn.className = "cart-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Panier");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">' +
        '<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>' +
        '<span class="cart-btn__count">0</span>';
      var brand = header.querySelector(".brand");
      header.insertBefore(btn, brand ? brand.nextSibling : header.firstChild);
      btn.addEventListener("click", openCart);
    }
    if (!document.querySelector(".cart")) {
      var d = document.createElement("div");
      d.className = "cart";
      d.innerHTML =
        '<div class="cart__scrim"></div>' +
        '<aside class="cart__panel" role="dialog" aria-modal="true" aria-label="Panier">' +
          '<div class="cart__head"><h3>Panier</h3><button type="button" class="cart__close" aria-label="Fermer">✕</button></div>' +
          '<div class="cart__items"></div>' +
          '<div class="cart__foot"></div>' +
        "</aside>";
      document.body.appendChild(d);
      d.querySelector(".cart__scrim").addEventListener("click", closeCart);
      d.querySelector(".cart__close").addEventListener("click", closeCart);
      d.querySelector(".cart__items").addEventListener("click", function (e) {
        var t = e.target;
        if (t.dataset.inc != null) setQty(+t.dataset.inc, 1);
        else if (t.dataset.dec != null) setQty(+t.dataset.dec, -1);
        else if (t.dataset.rm != null) removeAt(+t.dataset.rm);
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCart(); });
    }
    updateBadge(); renderCart();
  }

  // Ajouter au panier (délégué) + retour visuel
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pcard__add");
    if (!b) return;
    var scope = b.closest(".pcard") || b.closest(".pdp__buy") || document;
    var sel = scope.querySelector(".pcard__size");
    addToCart(b.getAttribute("data-add"), sel ? sel.value : "");
    var ar = currentLang() === "ar";
    b.textContent = ar ? "أُضيف ✓" : "Ajouté ✓";
    b.classList.add("is-added");
    var cb = document.querySelector(".cart-btn");
    if (cb) { cb.classList.remove("pulse"); void cb.offsetWidth; cb.classList.add("pulse"); }
    setTimeout(function () {
      b.textContent = currentLang() === "ar" ? "أضف إلى السلة" : "Ajouter au panier";
      b.classList.remove("is-added");
    }, 1200);
  });

  /* ============================================================
     AVIS CLIENTS — étoiles SVG, grille façon Pinterest,
     cartes façon Google Reviews, formulaire "écrire un avis"
     ============================================================ */
  // ⚠️ Remplacez par l'URL réelle de votre fiche Google Business
  // (Google My Business → "Obtenir plus d'avis" → copier le lien).
  var GOOGLE_REVIEW_URL = "https://g.page/r/VOTRE-ID-GOOGLE/review";
  var STAR_PATH = "M10 1.6l2.36 4.79 5.29.77-3.83 3.73.9 5.27L10 13.7l-4.72 2.48.9-5.27L2.35 7.16l5.29-.77L10 1.6Z";
  function starSVG(filled) {
    return '<svg viewBox="0 0 20 20" class="star ' + (filled ? "is-filled" : "is-empty") + '" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg>';
  }
  function starsHTML(rating, cls) {
    var r = Math.round(rating);
    var label = rating.toFixed(1).replace(".", ",") + " / 5";
    var s = '<span class="stars' + (cls ? " " + cls : "") + '" role="img" aria-label="' + label + '">';
    for (var i = 1; i <= 5; i++) s += starSVG(i <= r);
    return s + "</span>";
  }

  var REVIEWS = [
    { name_fr: "Salma Idrissi", name_ar: "سلمى الإدريسي", city_fr: "Casablanca", city_ar: "الدار البيضاء",
      rating: 5, date_fr: "il y a 2 semaines", date_ar: "قبل أسبوعين",
      piece_fr: "Caftan sur-mesure", piece_ar: "قفطان على المقاس", verified: true,
      text_fr: "Mon caftan de mariée était une œuvre d'art. La broderie, d'une finesse rare. Je recommande les yeux fermés.",
      text_ar: "كان قفطان عرسي تحفة فنية. الطرز في غاية الدقّة. أنصح به بكل ثقة." },
    { name_fr: "Imane Bennis", name_ar: "إيمان بنّيس", city_fr: "Paris", city_ar: "باريس",
      rating: 5, date_fr: "il y a 1 mois", date_ar: "قبل شهر",
      piece_fr: "Caftan Yasmine", piece_ar: "قفطان ياسمين", verified: true,
      text_fr: "Commandée depuis Paris, livrée à temps, parfaitement à mes mesures. Un service impeccable du début à la fin.",
      text_ar: "طلبتُه من باريس، وصل في وقته وعلى مقاسي تمامًا. خدمة لا تشوبها شائبة من البداية للنهاية." },
    { name_fr: "Khadija El Amrani", name_ar: "خديجة العمراني", city_fr: "Marrakech", city_ar: "مراكش",
      rating: 5, date_fr: "il y a 3 semaines", date_ar: "قبل ثلاثة أسابيع",
      piece_fr: "Djellaba Warda", piece_ar: "جلابة وردة", verified: true,
      text_fr: "Un accompagnement précieux et une djellaba que l'on me complimente partout où je vais.",
      text_ar: "مرافقة ثمينة وجلابة أنال عليها الإعجاب أينما ذهبت." },
    { name_fr: "Nawal Rahmouni", name_ar: "نوال الرحموني", city_fr: "Bruxelles", city_ar: "بروكسل",
      rating: 4, date_fr: "il y a 2 mois", date_ar: "قبل شهرين",
      piece_fr: "Djellaba Zahra", piece_ar: "جلابة زهرة", verified: true,
      text_fr: "Très belle pièce, légèrement en retard à la livraison mais la maison m'a tenue informée tout du long.",
      text_ar: "قطعة جميلة جدًا، تأخّر بسيط في التوصيل لكن الدار أبقتني على اطّلاع طوال الوقت." },
    { name_fr: "Fatima-Zahra Ouazzani", name_ar: "فاطمة الزهراء الوزاني", city_fr: "Fès", city_ar: "فاس",
      rating: 5, date_fr: "il y a 1 semaine", date_ar: "قبل أسبوع",
      piece_fr: "Caftan Salma", piece_ar: "قفطان سلمى", verified: true,
      text_fr: "La broderie sqalli est exactement comme celle de ma grand-mère. Un vrai savoir-faire préservé.",
      text_ar: "طرز الصقلي مطابق تمامًا لما كانت تصنعه جدّتي. حرفة أصيلة محفوظة بحق." },
    { name_fr: "Amal Chraibi", name_ar: "أمل الشرايبي", city_fr: "Montréal", city_ar: "مونتريال",
      rating: 5, date_fr: "il y a 5 jours", date_ar: "قبل خمسة أيام",
      piece_fr: "Caftan sur-mesure", piece_ar: "قفطان على المقاس", verified: true,
      text_fr: "J'ai pris mes mesures en visio, tout s'est passé sans stress. La robe est magnifique.",
      text_ar: "أخذتُ مقاساتي عبر مكالمة فيديو، وسار كل شيء دون أي توتر. الفستان رائع." },
    { name_fr: "Sara Benjelloun", name_ar: "سارة بنجلون", city_fr: "Rabat", city_ar: "الرباط",
      rating: 5, date_fr: "il y a 1 mois", date_ar: "قبل شهر",
      piece_fr: "Caftan Nour", piece_ar: "قفطان نور", verified: true,
      text_fr: "Le fil d'or capte vraiment la lumière comme elles le disent. Une pièce que je garderai toute ma vie.",
      text_ar: "خيط الذهب يعكس الضوء فعلاً كما يُقال. قطعة سأحتفظ بها طوال حياتي." },
    { name_fr: "Houda Lamrani", name_ar: "هدى لمراني", city_fr: "Tanger", city_ar: "طنجة",
      rating: 4, date_fr: "il y a 3 mois", date_ar: "قبل ثلاثة أشهر",
      piece_fr: "Djellaba Hiba", piece_ar: "جلابة هبة", verified: true,
      text_fr: "Superbe djellaba, juste un peu ample pour moi — l'atelier a proposé une reprise gratuite.",
      text_ar: "جلابة رائعة، كانت واسعة قليلاً عليّ — اقترحت الورشة تعديلها مجانًا." },
    { name_fr: "Meryem Alaoui", name_ar: "مريم العلوي", city_fr: "Casablanca", city_ar: "الدار البيضاء",
      rating: 5, date_fr: "il y a 6 jours", date_ar: "قبل ستة أيام",
      piece_fr: "Caftan Rita", piece_ar: "قفطان ريتا", verified: true,
      text_fr: "Essayage à l'atelier très chaleureux, on se sent chouchoutée. Merci Qasar AlAROUSS !",
      text_ar: "جلسة القياس في الورشة كانت دافئة جدًا، تشعرين بالاهتمام الكامل. شكرًا قصر العروس!" },
    { name_fr: "Widad Sefrioui", name_ar: "وداد الصفريوي", city_fr: "Dubaï", city_ar: "دبي",
      rating: 5, date_fr: "il y a 2 mois", date_ar: "قبل شهرين",
      piece_fr: "Djellaba Inès", piece_ar: "جلابة إيناس", verified: true,
      text_fr: "Livraison internationale rapide et pièce conforme aux photos, voire plus belle en vrai.",
      text_ar: "الشحن الدولي كان سريعًا والقطعة مطابقة للصور، بل أجمل في الواقع." }
  ];

  var USER_REV_KEY = "qa-reviews-user";
  function loadUserReviews() { try { return JSON.parse(localStorage.getItem(USER_REV_KEY) || "[]"); } catch (e) { return []; } }
  function saveUserReview(r) {
    var list = loadUserReviews(); list.unshift(r);
    try { localStorage.setItem(USER_REV_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function reviewsAggregate() {
    var list = loadUserReviews().concat(REVIEWS);
    var sum = list.reduce(function (s, r) { return s + r.rating; }, 0);
    return { avg: list.length ? sum / list.length : 5, count: list.length };
  }
  function reviewCard(r, ar, pending) {
    var name = ar ? (r.name_ar || r.name_fr) : r.name_fr;
    var city = ar ? r.city_ar : r.city_fr;
    var date = ar ? r.date_ar : r.date_fr;
    var piece = ar ? r.piece_ar : r.piece_fr;
    var text = ar ? (r.text_ar || r.text_fr) : r.text_fr;
    var initials = (r.name_fr || "??").trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
    return '<article class="review-card' + (pending ? " review-card--pending" : "") + ' reveal">' +
      (pending ? '<span class="review-card__pending">' + (ar ? "قيد المراجعة" : "En attente de vérification") + "</span>" : "") +
      '<div class="review-card__top">' +
        '<span class="review-card__avatar" aria-hidden="true">' + initials + "</span>" +
        "<div>" +
          '<div class="review-card__name">' + name +
            (r.verified && !pending ? ' <svg class="verified" viewBox="0 0 20 20" aria-label="' + (ar ? "موثّق" : "Vérifié") + '"><path d="M7.6 13.4 3.8 9.6l1.4-1.4 2.4 2.4 6-6 1.4 1.4z"/></svg>' : "") +
          "</div>" +
          '<div class="review-card__meta">' + (city ? city + " · " : "") + date + "</div>" +
        "</div>" +
      "</div>" +
      starsHTML(r.rating, "stars--sm") +
      (piece ? '<div class="review-card__piece">' + piece + "</div>" : "") +
      '<p class="review-card__text">' + text + "</p>" +
    "</article>";
  }
  function renderReviews() {
    var ar = currentLang() === "ar";
    var agg = reviewsAggregate();
    var user = loadUserReviews();

    document.querySelectorAll("[data-rating-num]").forEach(function (el) { el.textContent = agg.avg.toFixed(1).replace(".", ","); });
    document.querySelectorAll("[data-rating-stars]").forEach(function (el) { el.innerHTML = starsHTML(agg.avg, el.getAttribute("data-rating-stars") || ""); });
    document.querySelectorAll("[data-rating-count]").forEach(function (el) {
      el.textContent = ar ? ("بناءً على " + agg.count + " تقييم") : ("Basé sur " + agg.count + " avis");
    });
    document.querySelectorAll("[data-google-review]").forEach(function (el) {
      el.setAttribute("href", GOOGLE_REVIEW_URL); el.target = "_blank"; el.rel = "noopener";
    });

    var grid = document.getElementById("reviewsGrid");
    if (grid) {
      grid.innerHTML = user.map(function (r) { return reviewCard(r, ar, true); }).join("") +
                        REVIEWS.map(function (r) { return reviewCard(r, ar, false); }).join("");
    }
    observeReveals();
  }
  function wireReviewForm() {
    var f = document.getElementById("reviewForm");
    if (!f) return;
    var picker = f.querySelector(".star-picker");
    var success = document.getElementById("reviewSuccess");
    function paint(n) {
      picker.querySelectorAll(".star-picker__btn").forEach(function (b, i) { b.classList.toggle("is-on", i < n); });
    }
    function commit(n) {
      picker.setAttribute("data-value", n);
      picker.querySelectorAll(".star-picker__btn").forEach(function (b, i) { b.setAttribute("aria-checked", i < n ? "true" : "false"); });
      paint(n);
    }
    picker.querySelectorAll(".star-picker__btn").forEach(function (b, i) {
      b.addEventListener("click", function () { commit(i + 1); });
      b.addEventListener("mouseenter", function () { paint(i + 1); });
      b.addEventListener("focus", function () { paint(i + 1); });
    });
    picker.addEventListener("mouseleave", function () { paint(+picker.getAttribute("data-value") || 0); });

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ar = currentLang() === "ar";
      var rating = +picker.getAttribute("data-value") || 0;
      if (!rating) {
        picker.classList.remove("shake"); void picker.offsetWidth; picker.classList.add("shake");
        return;
      }
      var name = f.name.value.trim(), city = f.city.value.trim(), text = f.text.value.trim();
      if (!name || !text) return;
      var when = ar ? "الآن" : "à l'instant";
      saveUserReview({
        name_fr: name, name_ar: name, city_fr: city, city_ar: city,
        rating: rating, date_fr: when, date_ar: when,
        piece_fr: "", piece_ar: "", text_fr: text, text_ar: text, verified: false
      });
      f.reset(); commit(0);
      renderReviews();
      if (success) { success.hidden = false; success.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });
  }

  /* ============================================================
     NAV + FOOTER — source unique (mêmes onglets sur toutes les pages)
     ============================================================ */
  var NAV = [
    ["index.html", "Accueil", "الرئيسية"],
    ["collections.html", "Collections", "المجموعات"],
    ["lookbook.html", "Lookbook", "المعرض"],
    ["heritage.html", "Héritage", "التراث"],
    ["sur-mesure.html", "Sur-mesure", "على المقاس"],
    ["contact.html", "Contact", "اتصلي بنا"]
  ];
  function currentPage() {
    var p = (location.pathname.split("/").pop() || "index.html");
    return p === "" ? "index.html" : p;
  }
  function buildNav() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var page = currentPage(), out = "";
    NAV.forEach(function (l) {
      var cur = l[0] === page ? ' aria-current="page"' : "";
      out += '<a class="nav__link" href="' + l[0] + '"' + cur + ' data-fr="' + l[1] + '" data-ar="' + l[2] + '">' + l[1] + "</a>";
    });
    out += '<a class="nav__cta" href="rendez-vous.html" data-fr="Rendez-vous" data-ar="حجز موعد">Rendez-vous</a>';
    out += '<span class="switchers">' +
      '<select class="cur" id="curSel" aria-label="Devise">' +
        '<option value="MAD">MAD</option><option value="EUR">EUR €</option>' +
        '<option value="USD">USD $</option><option value="GBP">GBP £</option>' +
      "</select>" +
      '<button class="lang" id="langToggle" aria-label="Changer de langue"><span data-lang-fr>عربية</span><span data-lang-ar>Français</span></button>' +
    "</span>";
    nav.innerHTML = out;
    var cs = nav.querySelector("#curSel");
    if (cs) { cs.value = currentCur(); cs.addEventListener("change", function () { setCur(cs.value); }); }
  }
  function buildFooter() {
    var f = document.querySelector(".site-footer");
    if (!f) return;
    f.innerHTML =
      '<div class="wrap footer-grid">' +
        '<div class="footer-brand">' +
          '<span class="brand__ar" lang="ar" dir="rtl">قصر العروس</span>' +
          "<h4>Qasar AlAROUSS</h4>" +
          '<p class="muted" data-fr="Création & broderie de caftans de mariée et djellabas marocains. Le tarz, fil d\'or après fil d\'or." data-ar="تصميم وطرز قفاطين العروس والجلابات المغربية. الطرز، خيطَ ذهبٍ تلو الآخر.">Création &amp; broderie de caftans de mariée et djellabas marocains. Le tarz, fil d\'or après fil d\'or.</p>' +
        "</div>" +
        "<div>" +
          '<h4 data-fr="Explorer" data-ar="استكشفي">Explorer</h4>' +
          '<ul class="footer-links">' +
            '<li><a href="collections.html" data-fr="Collections" data-ar="المجموعات">Collections</a></li>' +
            '<li><a href="lookbook.html" data-fr="Lookbook" data-ar="المعرض">Lookbook</a></li>' +
            '<li><a href="avis.html" data-fr="Avis clients" data-ar="آراء العميلات">Avis clients</a></li>' +
            '<li><a href="heritage.html" data-fr="Héritage" data-ar="التراث">Héritage</a></li>' +
            '<li><a href="sur-mesure.html" data-fr="Sur-mesure" data-ar="على المقاس">Sur-mesure</a></li>' +
          "</ul>" +
        "</div>" +
        "<div>" +
          '<h4 data-fr="Aide" data-ar="مساعدة">Aide</h4>' +
          '<ul class="footer-links">' +
            '<li><a href="guide-tailles.html" data-fr="Guide des tailles" data-ar="دليل المقاسات">Guide des tailles</a></li>' +
            '<li><a href="faq.html" data-fr="Questions fréquentes" data-ar="الأسئلة الشائعة">Questions fréquentes</a></li>' +
            '<li><a href="faq.html#livraison" data-fr="Livraison & retours" data-ar="الشحن والإرجاع">Livraison &amp; retours</a></li>' +
            '<li><a href="rendez-vous.html" data-fr="Prendre rendez-vous" data-ar="حجز موعد">Prendre rendez-vous</a></li>' +
          "</ul>" +
        "</div>" +
        "<div>" +
          '<h4 data-fr="Contact" data-ar="اتصلي بنا">Contact</h4>' +
          '<ul class="footer-links footer-links--icons">' +
            '<li><a data-wa="vos créations" href="#" dir="ltr">' + ICON_CHAT + '<span>WhatsApp · +212 6 70 68 58 18</span></a></li>' +
            '<li><a href="mailto:amalboumahdi29@gmail.com" dir="ltr">' + ICON_MAIL + '<span>amalboumahdi29@gmail.com</span></a></li>' +
            '<li><a href="https://www.instagram.com/qasar.alarouss/" target="_blank" rel="noopener" dir="ltr">' + ICON_INSTAGRAM + '<span>Instagram · Qasar ALAROUSS</span></a></li>' +
          "</ul>" +
        "</div>" +
      "</div>" +
      '<div class="wrap footer-bottom">' +
        '<span>© <span data-year></span> Qasar AlAROUSS · ' +
          '<a href="mentions-legales.html" data-fr="Mentions légales" data-ar="إشعار قانوني">Mentions légales</a> · ' +
          '<a href="mentions-legales.html#confidentialite" data-fr="Confidentialité" data-ar="الخصوصية">Confidentialité</a> · ' +
          '<a href="mentions-legales.html#cgv" data-fr="CGV" data-ar="شروط البيع">CGV</a></span>' +
        '<span data-fr="Fait main au Maroc." data-ar="صناعة يدوية في المغرب.">Fait main au Maroc.</span>' +
      "</div>";
    f.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }
  // fermer le menu mobile quand on clique un lien (délégué : survit au rebuild)
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".nav__link")) document.body.classList.remove("nav-open");
  });

  /* ---------- Formulaire rendez-vous → WhatsApp ---------- */
  function wireRdvForm() {
    var rdv = document.getElementById("rdvForm");
    if (!rdv) return;
    rdv.addEventListener("submit", function (e) {
      e.preventDefault();
      var ar = currentLang() === "ar";
      var get = function (n) { return rdv[n] ? rdv[n].value.trim() : ""; };
      var lines = ar
        ? ["السلام عليكم قصر العروس 🌟 أودّ حجز موعد:",
           "الاسم: " + get("name"), "الهاتف: " + get("phone"),
           "المدينة/البلد: " + get("city"), "نوع الموعد: " + get("type"),
           "التاريخ المفضّل: " + get("date"), get("msg")]
        : ["Bonjour Qasar AlAROUSS 🌟 Je souhaite prendre rendez-vous :",
           "Nom : " + get("name"), "Téléphone : " + get("phone"),
           "Ville / pays : " + get("city"), "Type : " + get("type"),
           "Date souhaitée : " + get("date"), get("msg")];
      openWA("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.filter(Boolean).join("\n")));
    });
  }

  /* ============================================================
     PAGE PRODUIT (produit.html?id=...) — galerie multi-photos,
     achat, rappel (callback) et showroom (carte + avis)
     ============================================================ */
  function showroomHTML(ar) {
    // ⚠️ Remplacez la requête "Maroc" par l'adresse réelle du showroom.
    var q = encodeURIComponent("Maroc");
    var agg = reviewsAggregate();
    return '<div class="showroom">' +
      '<div class="showroom__map"><iframe loading="lazy" title="Carte" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + q + '&z=6&output=embed"></iframe></div>' +
      '<div class="showroom__body">' +
        '<div class="showroom__stars">' + starsHTML(agg.avg, "stars--sm") +
          ' <span>' + agg.avg.toFixed(1).replace(".", ",") + " · " + (ar ? "تقييمات موثّقة" : "Avis vérifiés") + "</span></div>" +
        "<h3>" + (ar ? "الورشة / الشو روم" : "Le showroom") + "</h3>" +
        '<p class="muted">' + (ar ? "الورشة بالمغرب · بموعد مسبق فقط" : "Atelier au Maroc · sur rendez-vous") + "</p>" +
        '<p><a class="link-underline" data-wa="une visite à l\'atelier" href="#">' + (ar ? "احجزي زيارة" : "Réserver une visite") + "</a>" +
        ' · <a class="link-underline" href="avis.html">' + (ar ? "قراءة الآراء" : "Lire les avis") + "</a></p>" +
      "</div>" +
    "</div>";
  }
  function pdpGallery(p, ar) {
    var imgs = (p.images && p.images.length) ? p.images : [p.img];
    var thumbs = imgs.map(function (src, i) {
      return '<button type="button" class="pdp__thumb' + (i === 0 ? " is-active" : "") + '" data-i="' + i + '"><img src="' + src + '" alt="" loading="lazy"></button>';
    }).join("");
    var arrows = imgs.length > 1 ?
      '<button type="button" class="pdp__arrow pdp__arrow--prev" aria-label="Précédent">‹</button>' +
      '<button type="button" class="pdp__arrow pdp__arrow--next" aria-label="Suivant">›</button>' : "";
    return '<div class="pdp__media">' +
      '<figure class="pdp__main frame">' + arrows + '<img id="pdpMain" src="' + imgs[0] + '" alt="' + (ar ? p.name_ar : p.name_fr) + '"></figure>' +
      (imgs.length > 1 ? '<div class="pdp__thumbs">' + thumbs + "</div>" : "") +
    "</div>";
  }
  function wireCallback() {
    var f = document.getElementById("callbackForm");
    if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ar = currentLang() === "ar";
      var piece = f.getAttribute("data-piece") || "";
      var n = f.name.value.trim(), ph = f.phone.value.trim();
      var lines = ar
        ? ["السلام عليكم قصر العروس 🌟 أرجو أن تتصلوا بي.", "الاسم: " + n, "الهاتف: " + ph, "بخصوص: " + piece]
        : ["Bonjour Qasar AlAROUSS 🌟 Merci de me rappeler.", "Nom : " + n, "Téléphone : " + ph, "Au sujet de : " + piece];
      openWA("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.filter(Boolean).join("\n")));
    });
  }
  function renderProduct() {
    var host = document.getElementById("product");
    if (!host) return;
    var ar = currentLang() === "ar";
    var id = new URLSearchParams(location.search).get("id");
    var p = findProduct(id) || (window.QA_PRODUCTS || [])[0];
    if (!p) { host.innerHTML = '<div class="wrap"><p>' + (ar ? "القطعة غير موجودة." : "Pièce introuvable.") + "</p></div>"; return; }
    var name = ar ? p.name_ar : p.name_fr, desc = ar ? p.desc_ar : p.desc_fr, tag = ar ? p.tag_ar : p.tag_fr;
    document.title = name + " — Qasar AlAROUSS";
    var from = ar ? "ابتداءً من" : "À partir de";
    var sizeHint = ar ? "المقاس؟" : "Taille ?";
    var custom = ar ? "على المقاس" : "Sur-mesure";
    var opts = '<option value="">' + sizeHint + "</option>" +
      ["S", "M", "L", "XL"].map(function (s) { return '<option value="' + s + '">' + s + "</option>"; }).join("") +
      '<option value="' + custom + '">' + custom + "</option>";
    var addLbl = ar ? "أضف إلى السلة" : "Ajouter au panier";
    var orderLbl = ar ? "اطلبي عبر واتساب" : "Commander sur WhatsApp";
    var bc1 = ar ? "الرئيسية" : "Accueil", bc2 = ar ? "المجموعات" : "Collections";
    var callTitle = ar ? "تفضّلين أن نتّصل بكِ؟" : "Vous préférez être rappelée ?";
    var callBtn = ar ? "اتصلوا بي" : "Rappelez-moi";

    host.innerHTML =
      '<div class="wrap">' +
        '<nav class="breadcrumb"><a href="index.html">' + bc1 + '</a> · <a href="collections.html">' + bc2 + "</a> · <span>" + name + "</span></nav>" +
        '<div class="pdp">' +
          pdpGallery(p, ar) +
          '<div class="pdp__info">' +
            '<span class="pdp__tag">' + tag + "</span>" +
            '<h1 class="pdp__name">' + name + "</h1>" +
            '<div class="pdp__price"><small>' + from + "</small> " + money(p.price) + "</div>" +
            '<p class="pdp__desc">' + desc + "</p>" +
            '<div class="pdp__buy">' +
              '<select class="pcard__size" aria-label="' + sizeHint + '">' + opts + "</select>" +
              '<button type="button" class="btn btn--gold pcard__add" data-add="' + p.id + '">' + addLbl + "</button>" +
            "</div>" +
            '<a class="btn btn--ghost pdp__wa" data-wa="' + name + '" href="#">' + orderLbl + "</a>" +
            '<p class="pdp__note muted">' + (ar ? "سعر تقريبي يُحسم حسب القماش والطرز. كل قطعة تُعدّل على مقاسكِ." : "Prix indicatif, finalisé selon le tissu & la broderie. Chaque pièce est ajustée à vos mesures.") + "</p>" +
            '<form class="callback" id="callbackForm" data-piece="' + name + '">' +
              "<h3>" + callTitle + "</h3>" +
              '<div class="callback__row">' +
                '<input name="name" type="text" placeholder="' + (ar ? "الاسم" : "Nom") + '" aria-label="Nom" required>' +
                '<input name="phone" type="tel" dir="ltr" placeholder="' + (ar ? "الهاتف" : "Téléphone") + '" aria-label="Téléphone" required>' +
                '<button class="btn btn--gold" type="submit">' + callBtn + "</button>" +
              "</div>" +
            "</form>" +
            showroomHTML(ar) +
          "</div>" +
        "</div>" +
        '<div class="pdp-related"><h2 class="center">' + (ar ? "قد يعجبكِ أيضًا" : "Vous aimerez aussi") + '</h2><div id="related" class="grid-products"></div></div>' +
      "</div>";

    var imgs = (p.images && p.images.length) ? p.images : [p.img];
    var main = document.getElementById("pdpMain");
    var curImg = 0;
    function setMain(i) {
      curImg = (i + imgs.length) % imgs.length;
      main.src = imgs[curImg];
      host.querySelectorAll(".pdp__thumb").forEach(function (x, k) { x.classList.toggle("is-active", k === curImg); });
    }
    host.querySelectorAll(".pdp__thumb").forEach(function (t) {
      t.addEventListener("click", function () { setMain(+t.getAttribute("data-i")); });
    });
    var pv = host.querySelector(".pdp__arrow--prev"), nx = host.querySelector(".pdp__arrow--next");
    if (pv) pv.addEventListener("click", function () { setMain(curImg - 1); });
    if (nx) nx.addEventListener("click", function () { setMain(curImg + 1); });
    if (main) main.addEventListener("click", function () { openGallery(imgs, curImg); });
    var rel = document.getElementById("related");
    if (rel) {
      rel.innerHTML = "";
      (window.QA_PRODUCTS || []).filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 3)
        .forEach(function (x) { rel.appendChild(productCard(x)); });
    }
    wireWa(); bindZoom(); wireCallback(); observeReveals();
  }

  /* ---------- Boot ---------- */
  function boot() {
    buildNav();
    buildFooter();
    injectCartUI();
    if (savedLang === "ar") applyLang("ar"); else { renderCatalogue(); renderProduct(); renderReviews(); }
    wireWa();
    wireRdvForm();
    wireReviewForm();
    var lt = document.getElementById("langToggle");
    if (lt) lt.addEventListener("click", function () { applyLang(currentLang() === "ar" ? "fr" : "ar"); });
    initMotion();
    updateBadge();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
