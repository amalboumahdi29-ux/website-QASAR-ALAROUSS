/* Qasar AlAROUSS — boutique : langue FR/AR, galeries, WhatsApp */
(function () {
  "use strict";

  var WA_NUMBER = "212670685818"; // +212 6 70 68 58 18
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Année ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Langue FR / AR ---------- */
  var html = document.documentElement;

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
  }

  var saved = "fr";
  try { saved = localStorage.getItem("qa-lang") || "fr"; } catch (e) {}
  if (saved === "ar") applyLang("ar");

  var toggle = document.getElementById("langToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(html.lang === "ar" ? "fr" : "ar");
    });
  }

  /* ---------- Liens WhatsApp ---------- */
  function waLink(piece) {
    var fr = "Bonjour Qasar AlAROUSS, je suis intéressée par " + piece + ".";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(fr);
  }
  var heroWa = document.getElementById("heroWa");
  if (heroWa) heroWa.href = waLink("vos créations");
  var waContact = document.getElementById("waLink");
  if (waContact) waContact.href = waLink("vos créations");
  document.querySelectorAll(".wa-order").forEach(function (el) {
    el.href = waLink(el.getAttribute("data-piece") || "une pièce");
    el.target = "_blank";
    el.rel = "noopener";
  });

  /* ---------- Galeries : miniatures ---------- */
  function wireGallery(thumbsId, mainId) {
    var wrap = document.getElementById(thumbsId);
    var main = document.getElementById(mainId);
    if (!wrap || !main) return;
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest(".thumb");
      if (!btn) return;
      var src = btn.getAttribute("data-src");
      if (!src) return;
      main.style.opacity = "0";
      var img = new Image();
      img.onload = function () { main.src = src; main.style.opacity = "1"; };
      img.src = src;
      wrap.querySelectorAll(".thumb").forEach(function (t) { t.classList.remove("is-active"); });
      btn.classList.add("is-active");
    });
  }
  wireGallery("caftan-thumbs", "caftan-main");
  wireGallery("djellaba-thumbs", "djellaba-main");

  /* ---------- Formulaire → WhatsApp ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ar = html.lang === "ar";
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var piece = form.piece.value;
      var msg = form.msg.value.trim();
      var lines = ar
        ? ["السلام، أنا " + name, "الهاتف: " + phone, "القطعة: " + piece, msg]
        : ["Bonjour, je suis " + name, "Téléphone : " + phone, "Pièce : " + piece, msg];
      var text = lines.filter(Boolean).join("\n");
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
  }

  /* ---------- Reveal au scroll ---------- */
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
})();
