/* ================================================================
   script.js — Naman Chheda Portfolio
   Includes: full-page animated canvas (stars + shooting stars
   + nebula trails), GSAP hero entrance, AOS init, hamburger
   menu, active nav, skill bars, 3D tilt, contact form.
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────────────────────
     1. AOS init
  ───────────────────────────────────────────────────────── */
  AOS.init({ duration: 720, once: true, easing: 'ease-out-cubic', offset: 55 });


  /* ─────────────────────────────────────────────────────────
     2. Full-page canvas — stars, nebula, shooting stars
  ───────────────────────────────────────────────────────── */
  const bgCanvas = document.getElementById('bg-canvas');
  if (bgCanvas) {
    const ctx = bgCanvas.getContext('2d');
    let W, H;

    function resize() {
      W = bgCanvas.width  = window.innerWidth;
      H = bgCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    /* ── Stars ───────────────────────────────────────── */
    const STAR_COUNT = 200;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.4 + 0.2,
      alpha: Math.random() * 0.7 + 0.15,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleDir: Math.random() > 0.5 ? 1 : -1,
    }));

    /* ── Nebula particles (slow-drifting coloured dots) ─ */
    const NEBULA_COLS = ['rgba(58,134,255,', 'rgba(124,58,237,', 'rgba(6,182,212,', 'rgba(16,185,129,'];
    const nebulas = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.5 + 0.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.35 + 0.05,
      col: NEBULA_COLS[Math.floor(Math.random() * NEBULA_COLS.length)],
    }));

    /* ── Shooting stars ──────────────────────────────── */
    const shooters = [];
    function spawnShooter() {
      const angle = (Math.random() * 30 + 20) * Math.PI / 180; // 20–50°
      const speed = Math.random() * 10 + 8;
      shooters.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: Math.random() * 120 + 60,
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015,
        col: NEBULA_COLS[Math.floor(Math.random() * NEBULA_COLS.length)],
      });
    }
    // Spawn a shooter every 2.5 – 5 seconds
    function scheduleShooting() {
      spawnShooter();
      setTimeout(scheduleShooting, Math.random() * 2500 + 2500);
    }
    scheduleShooting();

    /* ── Draw connections between nebula particles ────── */
    function drawNebulaLines() {
      for (let i = 0; i < nebulas.length; i++) {
        for (let j = i + 1; j < nebulas.length; j++) {
          const dx = nebulas[i].x - nebulas[j].x;
          const dy = nebulas[i].y - nebulas[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(nebulas[i].x, nebulas[i].y);
            ctx.lineTo(nebulas[j].x, nebulas[j].y);
            ctx.strokeStyle = `${nebulas[i].col}${0.08 * (1 - d / 100)})`;
            ctx.lineWidth   = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    /* ── Main animation loop ─────────────────────────── */
    function draw() {
      ctx.clearRect(0, 0, W, H);

      /* Stars */
      stars.forEach(s => {
        s.alpha += s.twinkleSpeed * s.twinkleDir;
        if (s.alpha >= 0.9 || s.alpha <= 0.1) s.twinkleDir *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.fill();
      });

      /* Nebula particles */
      nebulas.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0) n.x = W; if (n.x > W) n.x = 0;
        if (n.y < 0) n.y = H; if (n.y > H) n.y = 0;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `${n.col}${n.alpha})`;
        ctx.fill();
      });
      drawNebulaLines();

      /* Shooting stars */
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        const angle = Math.atan2(s.vy, s.vx);
        const tail = ctx.createLinearGradient(
          s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len,
          s.x, s.y
        );
        tail.addColorStop(0, `${s.col}0)`);
        tail.addColorStop(1, `${s.col}${s.alpha})`);

        ctx.beginPath();
        ctx.moveTo(s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = tail;
        ctx.lineWidth   = 2;
        ctx.stroke();

        // Head glow
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `${s.col}${s.alpha})`;
        ctx.fill();

        s.x += s.vx; s.y += s.vy;
        s.alpha -= s.decay;
        if (s.alpha <= 0 || s.x > W + 100 || s.y > H + 100) shooters.splice(i, 1);
      }

      requestAnimationFrame(draw);
    }
    draw();
  }


  /* ─────────────────────────────────────────────────────────
     3. GSAP Hero entrance
  ───────────────────────────────────────────────────────── */
  const heroEls = ['#hero-badge','#hero-title','#hero-subtitle','#hero-desc','#hero-btns','#hero-social','#hero-card'];

  if (typeof gsap !== 'undefined') {
    gsap.set(heroEls, { y: 35, opacity: 0 });
    gsap.set('#nav-logo', { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('#nav-logo',      { opacity: 1, duration: 0.5, delay: 0.2 })
      .from('.nav-link',    { opacity: 0, y: -10, stagger: 0.07, duration: 0.4 }, '-=0.2')
      .to('#hero-badge',    { opacity: 1, y: 0, duration: 0.5 }, '-=0.1')
      .to('#hero-title',    { opacity: 1, y: 0, duration: 0.65 }, '-=0.3')
      .to('#hero-subtitle', { opacity: 1, y: 0, duration: 0.5 }, '-=0.4')
      .to('#hero-desc',     { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
      .to('#hero-btns',     { opacity: 1, y: 0, duration: 0.45 }, '-=0.25')
      .to('#hero-social',   { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
      .to('#hero-card',     { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.5)' }, '-=0.5');
  } else {
    // Fallback
    heroEls.concat(['#nav-logo']).forEach(sel => {
      const el = document.querySelector(sel);
      if (el) el.style.opacity = '1';
    });
  }


  /* ─────────────────────────────────────────────────────────
     4. Hamburger / mobile menu
  ───────────────────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  function closeMenu() {
    mobileMenu.classList.remove('open');
    const icon = hamburger.querySelector('i');
    icon.classList.replace('fa-xmark', 'fa-bars');
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      const icon = hamburger.querySelector('i');
      icon.classList.toggle('fa-bars',  !open);
      icon.classList.toggle('fa-xmark',  open);
    });
    document.querySelectorAll('.mob-link').forEach(l => l.addEventListener('click', closeMenu));
    document.addEventListener('click', e => {
      if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) closeMenu();
    });
  }


  /* ─────────────────────────────────────────────────────────
     5. Scroll: navbar + back-to-top + active nav link
  ───────────────────────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  function onScroll() {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    if (backToTop) backToTop.classList.toggle('visible', y > 300);

    sections.forEach(sec => {
      const top = sec.offsetTop - 130;
      const bot = top + sec.offsetHeight;
      const id  = sec.getAttribute('id');
      const lnk = document.querySelector(`.nav-link[href="#${id}"]`);
      if (lnk) lnk.classList.toggle('active', y >= top && y < bot);
    });

    animateSkillBars();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* ─────────────────────────────────────────────────────────
     6. Skill bars — animate when #skills enters viewport
  ───────────────────────────────────────────────────────── */
  let skillsDone = false;
  function animateSkillBars() {
    if (skillsDone) return;
    const sec = document.getElementById('skills');
    if (!sec) return;
    if (sec.getBoundingClientRect().top < window.innerHeight * 0.88) {
      document.querySelectorAll('.skill-bar').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });
      skillsDone = true;
    }
  }


  /* ─────────────────────────────────────────────────────────
     7. 3D tilt on project cards
  ───────────────────────────────────────────────────────── */
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const rx  = ((e.clientY - r.top  - r.height / 2) / (r.height / 2)) * -7;
      const ry  = ((e.clientX - r.left - r.width  / 2) / (r.width  / 2)) *  7;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });


  /* ─────────────────────────────────────────────────────────
     8. Contact form
  ───────────────────────────────────────────────────────── */
  const form      = document.getElementById('contact-form');
  const formAlert = document.getElementById('form-alert');
  const submitBtn = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';
      submitBtn.disabled  = true;

      setTimeout(() => {
        formAlert.classList.remove('hidden');
        form.reset();
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
        submitBtn.disabled  = false;
        setTimeout(() => formAlert.classList.add('hidden'), 5000);
      }, 1000);
    });
  }

});
