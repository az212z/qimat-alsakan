/* قمة السكن للعقارات — main.js (vanilla, guarded) */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader (always resolves) ---------- */
  function hidePreloader() {
    var pre = document.getElementById("preloader");
    if (!pre || pre.classList.contains("hide")) return;
    pre.classList.add("hide");
    setTimeout(function () { pre.style.display = "none"; }, 520);
  }
  window.addEventListener("load", function () { setTimeout(hidePreloader, 700); });
  setTimeout(hidePreloader, 1500); // hard fallback

  document.addEventListener("DOMContentLoaded", function () {
    try { init(); } catch (e) { hidePreloader(); /* never trap content */ }
  });

  function init() {
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* ---------- Year ---------- */
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

    /* ---------- Header shadow on scroll ---------- */
    var header = $("#header");
    function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 12); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- Mobile menu ---------- */
    var burger = $("#burger");
    var menu = $("#mobile-menu");
    var closeBtn = $("#menu-close");

    function openMenu() {
      if (!menu) return;
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add("open"); });
      if (burger) burger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function closeMenu() {
      if (!menu) return;
      menu.classList.remove("open");
      if (burger) burger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      setTimeout(function () { menu.hidden = true; }, 320);
    }
    if (burger) burger.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    $$(".m-link", menu).forEach(function (l) { l.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu && menu.classList.contains("open")) closeMenu();
    });

    /* ---------- Signature motion triggers ---------- */
    var skyline = $(".skyline");
    var hero = $(".hero");
    setTimeout(function () {
      if (skyline) skyline.classList.add("rise");
      if (hero) hero.classList.add("pinned");
    }, reduceMotion ? 0 : 350);

    /* ---------- Reveal on scroll (IO + fallback) ---------- */
    var reveals = $$(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
      // safety: ensure everything shows after 2.5s
      setTimeout(function () { reveals.forEach(function (el) { el.classList.add("in"); }); }, 2500);
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }

    /* ---------- Count-up stats ---------- */
    function animateCount(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var suffix = el.getAttribute("data-suffix") || "";
      if (isNaN(target)) return;
      if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
      var dur = 1400, start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      }
      requestAnimationFrame(step);
    }
    var counters = $$("[data-count]");
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(animateCount);
    }

    /* ---------- Magnetic buttons (pointer, non-touch) ---------- */
    if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      $$(".magnetic").forEach(function (btn) {
        btn.addEventListener("pointermove", function (e) {
          var r = btn.getBoundingClientRect();
          var mx = e.clientX - r.left - r.width / 2;
          var my = e.clientY - r.top - r.height / 2;
          btn.style.transform = "translate(" + (mx * 0.12).toFixed(1) + "px," + (my * 0.18).toFixed(1) + "px)";
        });
        btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
      });
    }

    /* ---------- Hero parallax (pointer, subtle, non-touch) ---------- */
    if (!reduceMotion && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      var glow = $(".hero-glow"), sky = $(".skyline");
      if (hero && (glow || sky)) {
        hero.addEventListener("pointermove", function (e) {
          var r = hero.getBoundingClientRect();
          var dx = (e.clientX - r.left) / r.width - 0.5;
          var dy = (e.clientY - r.top) / r.height - 0.5;
          if (glow) glow.style.transform = "translateX(-50%) translate(" + (dx * 12).toFixed(1) + "px," + (dy * 10).toFixed(1) + "px)";
          if (sky) sky.style.transform = "translate(" + (dx * -8).toFixed(1) + "px,0)";
        });
        hero.addEventListener("pointerleave", function () {
          if (glow) glow.style.transform = "translateX(-50%)";
          if (sky) sky.style.transform = "";
        });
      }
    }

    /* ---------- Toast ---------- */
    var toast = $("#toast"), toastTimer;
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.hidden = false;
      requestAnimationFrame(function () { toast.classList.add("show"); });
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toast.classList.remove("show");
        setTimeout(function () { toast.hidden = true; }, 320);
      }, 4200);
    }

    /* ---------- Inquiry form ---------- */
    var form = $("#inquiry-form");
    if (form) {
      var WA = "966551009129";
      function setErr(id, msg) {
        var input = $("#" + id);
        var box = $('.err[data-for="' + id + '"]');
        if (input) input.classList.toggle("invalid", !!msg);
        if (box) box.textContent = msg || "";
      }
      function validPhone(v) { return /^(05\d{8}|5\d{8}|9665\d{8})$/.test(v.replace(/[\s-]/g, "")); }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = $("#f-name").value.trim();
        var phone = $("#f-phone").value.trim();
        var ptype = $("#f-type").value;
        var city = $("#f-city").value.trim();
        var notes = $("#f-notes").value.trim();
        var ok = true;

        if (!name) { setErr("f-name", "الرجاء كتابة الاسم"); ok = false; } else setErr("f-name", "");
        if (!phone) { setErr("f-phone", "الرجاء كتابة رقم الجوال"); ok = false; }
        else if (!validPhone(phone)) { setErr("f-phone", "رقم جوال غير صحيح (مثال: 05XXXXXXXX)"); ok = false; }
        else setErr("f-phone", "");
        if (!ptype) { setErr("f-type", "اختر نوع العقار"); ok = false; } else setErr("f-type", "");
        if (!city) { setErr("f-city", "اكتب المدينة أو الحي"); ok = false; } else setErr("f-city", "");

        if (!ok) {
          var firstInvalid = form.querySelector(".invalid");
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var btn = $("#submit-btn"), label = $(".btn-label", btn);
        var prev = label ? label.textContent : "";
        if (label) label.textContent = "جارٍ الإرسال…";
        if (btn) btn.disabled = true;

        // localStorage demo
        try {
          var store = JSON.parse(localStorage.getItem("qimat_inquiries") || "[]");
          store.push({ name: name, phone: phone, ptype: ptype, city: city, notes: notes, at: new Date().toISOString() });
          localStorage.setItem("qimat_inquiries", JSON.stringify(store));
        } catch (err) {}

        var msg =
          "السلام عليكم، أرغب باستشارة عقارية من قمة السكن.%0a" +
          "الاسم: " + encodeURIComponent(name) + "%0a" +
          "الجوال: " + encodeURIComponent(phone) + "%0a" +
          "نوع العقار: " + encodeURIComponent(ptype) + "%0a" +
          "المدينة/الحي: " + encodeURIComponent(city) +
          (notes ? "%0aملاحظات: " + encodeURIComponent(notes) : "");

        setTimeout(function () {
          window.open("https://wa.me/" + WA + "?text=" + msg, "_blank");
          showToast("تم تجهيز رسالتك، يُفتح واتساب الآن");
          form.reset();
          if (label) label.textContent = prev;
          if (btn) btn.disabled = false;
        }, 500);
      });

      // clear error on input
      ["f-name", "f-phone", "f-type", "f-city"].forEach(function (id) {
        var el = $("#" + id);
        if (el) el.addEventListener("input", function () { setErr(id, ""); });
        if (el && el.tagName === "SELECT") el.addEventListener("change", function () { setErr(id, ""); });
      });
    }
  }
})();
