/* ============================================================
   ROYAL WEDDING STUDIO — Interactions
   Theme engine · Navigation · Lightbox · Builder · Booking
   ============================================================ */
(function () {
  "use strict";
  var WA_NUMBER = "919709088302";

  /* ---------- THEME ENGINE ---------- */
  var root = document.documentElement;
  var THEME_KEY = "rws-theme";
  var themes = ["red", "white", "black", "yellow"];

  function applyTheme(name, save) {
    if (themes.indexOf(name) === -1) name = "white"; // first visit opens in Pure White
    root.setAttribute("data-theme", name);
    document.querySelectorAll(".theme-dot").forEach(function (d) {
      d.classList.toggle("is-active", d.getAttribute("data-theme-choice") === name);
    });
    if (save) { try { localStorage.setItem(THEME_KEY, name); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(saved || "white", false); // default = Pure White on first open

  document.addEventListener("click", function (e) {
    var dot = e.target.closest(".theme-dot");
    if (!dot) return;
    applyTheme(dot.getAttribute("data-theme-choice"), true);
  });

  /* ---------- NAVBAR SCROLL STATE ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 40); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- MOBILE MENU ---------- */
  var burger = document.getElementById("burger");
  var mmenu = document.getElementById("mmenu");
  function openMenu() {
    mmenu.classList.add("open");
    burger.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    mmenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
  }
  function closeMenu() {
    mmenu.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    mmenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  }
  burger.addEventListener("click", function () {
    mmenu.classList.contains("open") ? closeMenu() : openMenu();
  });
  document.getElementById("mmenu-close").addEventListener("click", closeMenu);
  mmenu.querySelectorAll(".mmenu-link").forEach(function (a) {
    a.addEventListener("click", closeMenu); // close after selecting an item
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mmenu.classList.contains("open")) closeMenu();
  });

  /* ---------- ACTIVE SECTION HIGHLIGHT ---------- */
  var sectionIds = ["home", "about", "services", "packages", "gallery", "contact"];
  var navMap = {};
  document.querySelectorAll("[data-section]").forEach(function (a) {
    var id = a.getAttribute("data-section");
    (navMap[id] = navMap[id] || []).push(a);
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      sectionIds.forEach(function (id) {
        (navMap[id] || []).forEach(function (a) {
          a.classList.toggle("is-active", id === en.target.id);
        });
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sectionIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  /* ---------- SCROLL REVEALS ---------- */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealObs.observe(el); });

  /* ---------- LIGHTBOX ---------- */
  var GALLERY = Array.prototype.map.call(
    document.querySelectorAll("#gal-grid img"), function (img) { return img.src; });
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCount = document.getElementById("lb-count");
  var lbIndex = 0;

  function showLb(i) {
    lbIndex = (i + GALLERY.length) % GALLERY.length;
    lbImg.src = GALLERY[lbIndex];
    lbImg.alt = "Royal Wedding Studio wedding photograph " + (lbIndex + 1);
    lbCount.textContent = (lbIndex + 1) + " / " + GALLERY.length;
  }
  function openLb(i) {
    showLb(i);
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
  }
  function closeLb() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
  }
  document.querySelectorAll(".gal-item").forEach(function (fig) {
    fig.addEventListener("click", function () {
      openLb(parseInt(fig.getAttribute("data-index"), 10) || 0);
    });
  });
  document.getElementById("lb-close").addEventListener("click", closeLb);
  document.getElementById("lb-prev").addEventListener("click", function () { showLb(lbIndex - 1); });
  document.getElementById("lb-next").addEventListener("click", function () { showLb(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    if (e.key === "ArrowRight") showLb(lbIndex + 1);
  });
  /* mobile swipe */
  var touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) showLb(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ---------- SMART ENQUIRY BUILDER ---------- */
  var builder = document.getElementById("builder");
  if (builder) {
    var sumPkg = document.getElementById("sum-pkg");
    var sumSvc = document.getElementById("sum-svc");
    var sumDet = document.getElementById("sum-det");
    var sumCustom = document.getElementById("sum-custom");
    var sumPrice = document.getElementById("sum-price");
    var sumPriceLabel = document.getElementById("sum-price-label");
    var customTa = document.getElementById("builder-custom");
    var sendBtn = document.getElementById("builder-send");

    function builderState() {
      var pkg = builder.querySelector('input[name="pkg"]:checked');
      var svcs = Array.prototype.filter.call(
        builder.querySelectorAll('.builder-chip input:checked'),
        function (c) { return true; }).map(function (c) { return c.value; });
      return {
        pkg: pkg ? pkg.value : null,
        svcs: svcs,
        custom: customTa.value.trim()
      };
    }

    function refreshBuilder() {
      var st = builderState();
      var pkgName = st.pkg ? st.pkg.split(" — ")[0] : null;

      sumPkg.textContent = st.pkg || "—";
      sumSvc.textContent = st.svcs.length ? st.svcs.join(", ") : "—";
      sumDet.textContent = st.pkg
        ? (st.pkg.indexOf("Royal") !== -1
            ? "Photography, Videography, Drone, 20-Sheet Album, Pendrive, Highlights, Video Mixing"
            : "Photography, Videography, 20-Sheet Album, Pendrive, Highlights, Video Mixing")
        : "—";
      sumCustom.textContent = st.custom || "—";

      if (st.pkg) {
        sumPriceLabel.textContent = "Confirmed Package Price";
        sumPrice.textContent = st.pkg.match(/₹[\d,]+/)[0];
        sumPrice.classList.add("confirmed");
      } else {
        sumPriceLabel.textContent = "Estimated Price";
        sumPrice.textContent = "CUSTOM QUOTE REQUIRED";
        sumPrice.classList.remove("confirmed");
      }

      /* WhatsApp message */
      var lines = ["Hello Royal Wedding Studio, I would like to request a quote.", ""];
      if (st.pkg) lines.push("Package: " + st.pkg);
      if (st.svcs.length) lines.push("Individual Services: " + st.svcs.join(", "));
      if (st.custom) lines.push("Custom Requirements: " + st.custom);
      lines.push("", st.pkg
        ? "Please share availability and booking details."
        : "This combination requires a custom quote — please share pricing.");
      sendBtn.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      sendBtn.textContent = st.pkg && !st.svcs.length && !st.custom ? "Enquire Now" : "Request Custom Quote";
    }

    builder.addEventListener("change", refreshBuilder);
    customTa.addEventListener("input", refreshBuilder);
    refreshBuilder();
  }

  /* ---------- BOOKING FORM → WHATSAPP ---------- */
  var form = document.getElementById("booking-form");
  if (form) {
    function fieldWrap(input) { return input.closest(".form-field"); }
    function validate() {
      var ok = true;
      var name = form.querySelector("#bf-name");
      var phone = form.querySelector("#bf-phone");
      var date = form.querySelector("#bf-date");
      var loc = form.querySelector("#bf-location");
      var svc = form.querySelector("#bf-services");

      var checks = [
        [name, name.value.trim().length >= 2],
        [phone, /^[+\d][\d\s-]{8,14}$/.test(phone.value.trim())],
        [date, !!date.value],
        [loc, loc.value.trim().length >= 2],
        [svc, !!svc.value]
      ];
      checks.forEach(function (pair) {
        var valid = pair[1];
        fieldWrap(pair[0]).classList.toggle("invalid", !valid);
        if (!valid) ok = false;
      });
      return ok;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstBad = form.querySelector(".form-field.invalid input, .form-field.invalid select");
        if (firstBad) firstBad.focus();
        return;
      }
      var v = function (sel) { return form.querySelector(sel).value.trim(); };
      var lines = [
        "Hello Royal Wedding Studio, I would like to book my wedding.",
        "",
        "Name: " + v("#bf-name"),
        "Phone: " + v("#bf-phone"),
        "Wedding Date: " + v("#bf-date"),
        "Wedding Location: " + v("#bf-location"),
        "Required Services: " + v("#bf-services"),
        "Selected Package: " + (v("#bf-package") || "None yet")
      ];
      if (v("#bf-message")) lines.push("Message: " + v("#bf-message"));
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });

    /* live re-validation */
    form.addEventListener("input", function (e) {
      var f = fieldWrap(e.target);
      if (f && f.classList.contains("invalid")) {
        e.target.dispatchEvent(new Event("blur"));
        f.classList.remove("invalid");
      }
    });
  }

  /* ---------- CURRENT YEAR ---------- */
})();
