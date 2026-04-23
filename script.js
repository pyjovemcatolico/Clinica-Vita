/* ================================================
   CLÍNICA VITA — script.js
   Features: Header, reveal, count-up, slider,
   FAQ, active nav, mobile menu, form, back-top
   ================================================ */

(function () {
  "use strict";

  /* ===== SELECTORS ===== */
  const header    = document.getElementById("header");
  const floatBar  = document.getElementById("floatBar");
  const backTop   = document.getElementById("backTop");
  const burger    = document.getElementById("burger");
  const mobMenu   = document.getElementById("mobileMenu");

  /* ===== SCROLL HANDLER ===== */
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 60);
    floatBar?.classList.toggle("visible", y > 500);
    backTop?.classList.toggle("visible", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ===== MOBILE MENU ===== */
  let menuOpen = false;
  function toggleMenu(force) {
    menuOpen = typeof force === "boolean" ? force : !menuOpen;
    mobMenu?.classList.toggle("open", menuOpen);
    burger?.setAttribute("aria-expanded", String(menuOpen));
    mobMenu?.setAttribute("aria-hidden", String(!menuOpen));
    const spans = burger?.querySelectorAll("span");
    if (!spans) return;
    if (menuOpen) {
      spans[0].style.transform = "translateY(6.5px) rotate(45deg)";
      spans[1].style.opacity   = "0";
      spans[2].style.transform = "translateY(-6.5px) rotate(-45deg)";
    } else {
      spans.forEach(s => { s.style.transform = ""; s.style.opacity = ""; });
    }
  }
  burger?.addEventListener("click", () => toggleMenu());
  mobMenu?.querySelectorAll(".mob-link").forEach(a =>
    a.addEventListener("click", () => toggleMenu(false))
  );

  /* ===== SMOOTH SCROLL ===== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const sel = a.getAttribute("href");
      if (!sel || sel === "#") return;
      const target = document.querySelector(sel);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h")
      ) || 76;
      window.scrollTo({ top: target.offsetTop - navH, behavior: "smooth" });
    });
  });

  /* ===== REVEAL ON SCROLL ===== */
  function initReveal() {
    const items = document.querySelectorAll(
      ".section-label, .section-title, .section-desc, " +
      ".about-text > *, .about-visual, " +
      ".spec-card, .doc-card, .conv-card, " +
      ".nb-item, .struct-list li, .structure-text > *, .structure-gallery, " +
      ".testi-card, .faq-item, " +
      ".booking-info > *, .booking-form-wrap, " +
      ".hero-content > *, .hero-card-stack"
    );

    items.forEach(el => el.classList.add("reveal"));

    if (!("IntersectionObserver" in window)) {
      items.forEach(el => el.classList.add("in"));
      return;
    }

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const parent = entry.target.parentElement;
        const siblings = parent
          ? [...parent.querySelectorAll(".reveal:not(.in)")]
          : [];
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => entry.target.classList.add("in"), Math.min(idx * 70, 350));
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.09, rootMargin: "0px 0px -16px 0px" });

    items.forEach(el => obs.observe(el));
  }
  initReveal();

  // Hero reveals immediately
  window.addEventListener("load", () => {
    document.querySelectorAll(".hero .reveal").forEach((el, i) =>
      setTimeout(() => el.classList.add("in"), i * 100 + 80)
    );
  });

  /* ===== COUNT-UP ===== */
  function animateCount(el) {
    const target   = parseInt(el.dataset.target, 10);
    const suffix   = el.dataset.suffix || "";
    const duration = target > 1000 ? 2400 : 1600;
    const start    = performance.now();

    function step(now) {
      const pct  = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - pct, 3);
      el.textContent = Math.floor(ease * target).toLocaleString("pt-BR") + (pct < 1 ? "" : suffix);
      if (pct < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".count-up").forEach(el => obs.observe(el));
  }

  /* ===== TESTIMONIALS SLIDER ===== */
  function initSlider() {
    const track  = document.getElementById("testiTrack");
    const prev   = document.getElementById("testiPrev");
    const next   = document.getElementById("testiNext");
    const dotsEl = document.getElementById("testiDots");
    if (!track) return;

    const slides = [...track.querySelectorAll(".testi-slide")];
    const N = slides.length;
    let cur = 0, timer;

    // Build dots
    slides.forEach((_, i) => {
      const d = document.createElement("button");
      d.className = "testi-dot" + (i === 0 ? " active" : "");
      d.setAttribute("aria-label", `Depoimento ${i + 1}`);
      d.setAttribute("role", "tab");
      d.setAttribute("aria-selected", i === 0);
      d.addEventListener("click", () => goTo(i, true));
      dotsEl?.appendChild(d);
    });

    function goTo(idx, manual = false) {
      cur = ((idx % N) + N) % N;
      track.style.transform = `translateX(-${cur * 100}%)`;
      dotsEl?.querySelectorAll(".testi-dot").forEach((d, i) => {
        d.classList.toggle("active", i === cur);
        d.setAttribute("aria-selected", String(i === cur));
      });
      if (manual) { clearInterval(timer); timer = setInterval(() => goTo(cur + 1), 6000); }
    }

    prev?.addEventListener("click", () => goTo(cur - 1, true));
    next?.addEventListener("click", () => goTo(cur + 1, true));

    // Touch swipe
    let sx = 0;
    track.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend",   e => {
      const dx = sx - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 44) goTo(dx > 0 ? cur + 1 : cur - 1, true);
    });

    timer = setInterval(() => goTo(cur + 1), 6000);
  }
  initSlider();

  /* ===== FAQ ACCORDION ===== */
  document.querySelectorAll(".faq-item").forEach(item => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(i => {
        i.classList.remove("open");
        i.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ===== ACTIVE NAV LINK ===== */
  if ("IntersectionObserver" in window) {
    const sections = [...document.querySelectorAll("main section[id]")];
    const links    = [...document.querySelectorAll(".nav-link")];
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => {
            l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`);
          });
        }
      });
    }, { rootMargin: "-40% 0px -40% 0px" });
    sections.forEach(s => obs.observe(s));
  }

  /* ===== BACK TO TOP ===== */
  backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ===== BOOKING FORM ===== */
  function initForm() {
    const form   = document.getElementById("bookingForm");
    const btn    = document.getElementById("bfSubmit");
    const btnTxt = document.getElementById("bfBtnTxt");
    if (!form) return;

    // Phone mask
    const ph = document.getElementById("bf-phone");
    ph?.addEventListener("input", e => {
      let v = e.target.value.replace(/\D/g, "").slice(0, 11);
      if      (v.length > 7) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      e.target.value = v;
    });

    function markErr(el, msg) {
      el.classList.add("field-error");
      let p = el.nextElementSibling;
      if (!p?.classList.contains("error-msg")) {
        p = document.createElement("p");
        p.className = "error-msg";
        el.parentNode.insertBefore(p, el.nextSibling);
      }
      p.textContent = msg;
    }
    function clearErr(el) {
      el.classList.remove("field-error");
      const p = el.nextElementSibling;
      if (p?.classList.contains("error-msg")) p.remove();
    }

    form.querySelectorAll("input,select,textarea").forEach(f =>
      f.addEventListener("input", () => clearErr(f))
    );

    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("bf-name");
      const phone= document.getElementById("bf-phone");
      const spec = document.getElementById("bf-spec");
      const lgpd = document.getElementById("bf-lgpd");
      let ok = true;

      if (!name.value.trim())  { markErr(name,  "Informe seu nome."); ok = false; }
      if (!phone.value.trim()) { markErr(phone, "Informe seu WhatsApp."); ok = false; }
      if (!spec.value)         { markErr(spec,  "Selecione a especialidade."); ok = false; }
      if (!lgpd.checked)       { markErr(lgpd,  "Aceite a política de privacidade."); ok = false; }

      if (!ok) { form.querySelector(".field-error")?.focus(); return; }

      btn.disabled = true;
      btnTxt.textContent = "Aguarde...";
      btn.style.opacity = ".7";

      setTimeout(() => {
        const msg = document.getElementById("bf-msg")?.value || "";
        const waText = [
          `Olá! Vim pelo site da Clínica Vita.`,
          `*Nome:* ${name.value.trim()}`,
          `*Especialidade:* ${spec.value}`,
          msg ? `*Motivo:* ${msg}` : ""
        ].filter(Boolean).join("\n");

        const waUrl = `https://wa.me/5511999991234?text=${encodeURIComponent(waText)}`;

        document.querySelector(".booking-form-wrap").innerHTML = `
          <div class="booking-form form-success">
            <span class="si">✅</span>
            <h3>Solicitação recebida!</h3>
            <p>Nossa equipe confirmará seu agendamento em até 2 horas.</p>
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn-primary" style="margin-top:10px">
              💬 Confirmar pelo WhatsApp
            </a>
          </div>`;
      }, 1500);
    });
  }
  initForm();

  /* ===== SPEC CARD KEYBOARD NAV ===== */
  document.querySelectorAll(".spec-card[tabindex]").forEach(card => {
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.querySelector(".spec-link, .btn-primary")?.click();
      }
    });
  });

  /* ===== SUBTLE HOVER TILT (desktop only) ===== */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".spec-card, .doc-card, .hcard, .testi-card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width  - 0.5) * 4;
        const y = ((e.clientY - r.top)  / r.height - 0.5) * 4;
        card.style.transform = `translateY(-3px) rotateX(${-y}deg) rotateY(${x}deg)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  console.log("%cClínica Vita ✚", "color:#2a7a8c;font-size:16px;font-weight:bold;");
  console.log("%cSite carregado com sucesso ✓", "color:#5a8a6e;");

})();
