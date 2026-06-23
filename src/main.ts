/* ═══════════════════════════════════════════════════════════════
   NOTHING PHONE (4a) — MAIN SCRIPT
   GSAP + ScrollTrigger + Lenis — Fullscreen Video Hero Edition
   ═══════════════════════════════════════════════════════════════ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// ─── Wait for everything to load ───
window.addEventListener('load', () => {
  initSmoothScroll();
  initLoader();
  initNavbar();
  initCursorGlow();
  initHeroAnimations();
  initVideoScrub();
  initBentoAnimations();
  initBatteryAnimation();
  initSpecsAnimations();
  initGlyphSection();
  initCTASection();
  initGlyphParticles();
  initColorSelector();
});

/* ═══════════════════════════════════════════════════════════════
   LENIS SMOOTH SCROLL — buttery, momentum-based scrolling
   Connected to GSAP's ticker so ScrollTrigger stays in sync.
   ═══════════════════════════════════════════════════════════════ */
function initSmoothScroll() {
  const lenis = new Lenis({
    duration: 1.4,           // scroll duration (higher = smoother/slower)
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo ease-out
    touchMultiplier: 1.5,    // mobile touch sensitivity
    infinite: false,
  });

  // Connect Lenis to GSAP's ticker for frame-perfect sync
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

/* ═══════════════════ LOADER ═══════════════════ */
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  gsap.to(loader, {
    delay: 1.2,
    duration: 0.6,
    opacity: 0,
    onComplete: () => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }
  });
}

/* ═══════════════════ NAVBAR ═══════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  ScrollTrigger.create({
    start: 'top -80px',
    onUpdate: (self) => {
      if (self.direction === 1 && self.scroll() > 80) {
        navbar.classList.add('scrolled');
      } else if (self.scroll() <= 80) {
        navbar.classList.remove('scrolled');
      }
    }
  });
}

/* ═══════════════════ CURSOR GLOW ═══════════════════ */
function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.innerWidth < 768) return;
  let mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
  function tick() {
    gsap.to(glow, { left: mx, top: my, duration: 0.8, ease: 'power2.out' });
    requestAnimationFrame(tick);
  }
  tick();
}

/* ═══════════════════════════════════════════════════════════════
   HERO ANIMATIONS — Title overlays on fullscreen video
   ═══════════════════════════════════════════════════════════════ */
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 1.5 });

  // Badge
  tl.to('#hero-badge', {
    opacity: 1, y: 0,
    duration: 0.8, ease: 'power3.out'
  });

  // Title lines — staggered cinematic reveal
  tl.to('.video-hero__title-line', {
    opacity: 1, y: 0,
    duration: 1.2, stagger: 0.2,
    ease: 'power3.out'
  }, '-=0.3');

  // Subtitle
  tl.to('#hero-subtitle', {
    opacity: 1, y: 0,
    duration: 0.8, ease: 'power3.out'
  }, '-=0.6');

  // CTA row
  tl.to('#hero-cta-row', {
    opacity: 1, y: 0,
    duration: 0.8, ease: 'power3.out'
  }, '-=0.5');

  // Scroll hint
  tl.to('#scroll-hint', {
    opacity: 1,
    duration: 0.8, ease: 'power2.out'
  }, '-=0.3');
}

/* ═══════════════════════════════════════════════════════════════
   SCROLL-SCRUBBED VIDEO (Apple-style)
   Maps video.currentTime to scroll progress.
   Also fades hero text out and reveals Exterior/Interior text.
   ═══════════════════════════════════════════════════════════════ */
function initVideoScrub() {
  const video = document.getElementById('scrub-video') as HTMLVideoElement | null;
  const heroContent = document.getElementById('hero-content');
  const scrollHint = document.getElementById('scroll-hint');
  const textTop = document.getElementById('wipe-text-top');
  const textBottom = document.getElementById('wipe-text-bottom');
  const progressFill = document.getElementById('wipe-progress-fill');

  if (!video || !heroContent || !textTop || !textBottom || !progressFill) return;

  let ready = false;

  function setup() {
    if (ready) return;
    ready = true;

    const vid = video!;
    const fill = progressFill!;
    const dur = vid.duration || 1;
    vid.pause();

    // Lerp-based video scrubbing for silky smooth frame interpolation
    let currentVideoTime = 0;
    let targetVideoTime = 0;

    function lerpVideo() {
      // Smooth interpolation — ease toward target (0.08 = very smooth)
      currentVideoTime += (targetVideoTime - currentVideoTime) * 0.08;
      if (Math.abs(currentVideoTime - vid.currentTime) > 0.005) {
        vid.currentTime = Math.max(0, Math.min(currentVideoTime, dur));
      }
      requestAnimationFrame(lerpVideo);
    }
    lerpVideo();

    ScrollTrigger.create({
      trigger: '.video-hero',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,  // higher = smoother lag behind scroll
      onUpdate: (self) => {
        const p = self.progress;

        // ─── Set target video time (lerp loop handles actual seeking) ───
        targetVideoTime = p * dur;

        // ─── Progress bar (also lerped via CSS transition) ───
        fill.style.width = `${p * 100}%`;

        // ─── Phase 1 (0% → 15%): Fade hero title out ───
        if (p < 0.15) {
          const fadeOut = p / 0.15;
          gsap.to(heroContent, { opacity: 1 - fadeOut, y: -50 * fadeOut, scale: 1 - fadeOut * 0.05, duration: 0.4, overwrite: 'auto', ease: 'power2.out' });
          if (scrollHint) gsap.to(scrollHint, { opacity: Math.max(1 - fadeOut * 4, 0), duration: 0.3, overwrite: 'auto' });
          gsap.to(textTop, { opacity: 0, duration: 0.3, overwrite: 'auto' });
          gsap.to(textBottom, { opacity: 0, duration: 0.3, overwrite: 'auto' });
        }
        // ─── Phase 2 (15% → 45%): Show EXTERIOR text ───
        else if (p < 0.45) {
          gsap.to(heroContent, { opacity: 0, duration: 0.3, overwrite: 'auto' });
          if (scrollHint) gsap.to(scrollHint, { opacity: 0, duration: 0.2, overwrite: 'auto' });

          const fadeIn = Math.min((p - 0.15) / 0.12, 1);
          const fadeOut = Math.max((p - 0.35) / 0.1, 0);
          gsap.to(textTop, { opacity: fadeIn * (1 - fadeOut), x: -25 * fadeOut, duration: 0.5, overwrite: 'auto', ease: 'power2.out' });
          gsap.to(textBottom, { opacity: 0, x: 30, duration: 0.3, overwrite: 'auto' });
        }
        // ─── Phase 3 (45% → 80%): Show INTERIOR text ───
        else if (p < 0.80) {
          gsap.to(heroContent, { opacity: 0, duration: 0.2, overwrite: 'auto' });
          gsap.to(textTop, { opacity: 0, x: -30, duration: 0.4, overwrite: 'auto', ease: 'power2.out' });

          const fadeIn = Math.min((p - 0.45) / 0.12, 1);
          const fadeOut = Math.max((p - 0.70) / 0.1, 0);
          gsap.to(textBottom, { opacity: fadeIn * (1 - fadeOut), x: 25 * (1 - fadeIn), duration: 0.5, overwrite: 'auto', ease: 'power2.out' });
        }
        // ─── Phase 4 (80% → 100%): Clean exit ───
        else {
          gsap.to(heroContent, { opacity: 0, duration: 0.2, overwrite: 'auto' });
          gsap.to(textTop, { opacity: 0, duration: 0.2, overwrite: 'auto' });
          gsap.to(textBottom, { opacity: Math.max(1 - (p - 0.80) / 0.15, 0), duration: 0.4, overwrite: 'auto', ease: 'power2.out' });
        }
      }
    });
  }

  if (video.readyState >= 1) {
    setup();
  } else {
    video.addEventListener('loadedmetadata', setup);
    video.addEventListener('canplay', setup);
  }
}

/* ═══════════════════ BENTO GRID ═══════════════════ */
function initBentoAnimations() {
  // Features intro
  const introElements = ['#features-label', '#features-title', '#features-desc'];
  introElements.forEach((sel, i) => {
    gsap.from(sel, {
      scrollTrigger: { trigger: '#features-intro', start: 'top 80%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 30 + i * 10,
      duration: 0.9, delay: i * 0.15, ease: 'power3.out'
    });
  });

  // Bento cards — staggered dramatic entrance
  const cards = gsap.utils.toArray('.bento__card') as HTMLElement[];
  cards.forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 80, scale: 0.92,
      duration: 1, delay: i * 0.06,
      ease: 'power3.out'
    });
  });
}

/* ═══════════════════ BATTERY RING ═══════════════════ */
function initBatteryAnimation() {
  const circle = document.getElementById('battery-circle');
  const percent = document.getElementById('battery-percent');
  if (!circle || !percent) return;
  const circ = 2 * Math.PI * 85;
  gsap.to(circle, {
    scrollTrigger: { trigger: '#bento-battery', start: 'top 75%', toggleActions: 'play none none reverse' },
    strokeDashoffset: 0, duration: 2, ease: 'power2.out',
    onUpdate: function () {
      const cur = parseFloat(gsap.getProperty(circle, 'strokeDashoffset') as string);
      percent.textContent = `${Math.round(((circ - cur) / circ) * 100)}%`;
    }
  });
}

/* ═══════════════════ SPECS ═══════════════════ */
function initSpecsAnimations() {
  gsap.from('#specs-label', { scrollTrigger: { trigger: '#specs', start: 'top 80%', toggleActions: 'play none none reverse' }, opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' });
  gsap.from('#specs-title', { scrollTrigger: { trigger: '#specs', start: 'top 75%', toggleActions: 'play none none reverse' }, opacity: 0, y: 40, duration: 1, ease: 'power3.out', delay: 0.15 });

  const items = gsap.utils.toArray('.specs__item') as HTMLElement[];
  items.forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: 'top 85%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 40, duration: 0.7, delay: i * 0.1, ease: 'power3.out'
    });
    const numEl = item.querySelector('.specs__item-number');
    if (numEl) {
      const text = numEl.textContent || '';
      const numMatch = text.match(/[\d.]+/);
      if (numMatch) {
        const target = parseFloat(numMatch[0]);
        const suffix = text.replace(numMatch[0], '');
        const obj = { val: 0 };
        gsap.to(obj, {
          scrollTrigger: { trigger: item, start: 'top 80%', toggleActions: 'play none none reverse' },
          val: target, duration: 1.5, delay: i * 0.1, ease: 'power2.out',
          onUpdate: () => { numEl.textContent = (target % 1 !== 0 ? obj.val.toFixed(1) : Math.round(obj.val).toString()) + suffix; }
        });
      }
    }
  });
}

/* ═══════════════════ GLYPH SECTION ═══════════════════ */
function initGlyphSection() {
  gsap.from('#glyph-visual', { scrollTrigger: { trigger: '.glyph-section', start: 'top 70%', toggleActions: 'play none none reverse' }, opacity: 0, x: -60, scale: 0.95, duration: 1, ease: 'power3.out' });
  gsap.from('#glyph-content .section-label', { scrollTrigger: { trigger: '.glyph-section', start: 'top 65%', toggleActions: 'play none none reverse' }, opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' });
  gsap.from('#glyph-content .section-title', { scrollTrigger: { trigger: '.glyph-section', start: 'top 60%', toggleActions: 'play none none reverse' }, opacity: 0, y: 40, duration: 1, ease: 'power3.out', delay: 0.1 });
  gsap.from('#glyph-content .section-desc', { scrollTrigger: { trigger: '.glyph-section', start: 'top 55%', toggleActions: 'play none none reverse' }, opacity: 0, y: 30, duration: 0.8, ease: 'power3.out', delay: 0.2 });

  const feats = gsap.utils.toArray('.glyph-section__feature') as HTMLElement[];
  feats.forEach((f, i) => {
    gsap.from(f, { scrollTrigger: { trigger: f, start: 'top 85%', toggleActions: 'play none none reverse' }, opacity: 0, x: 40, duration: 0.7, delay: i * 0.15, ease: 'power3.out' });
  });
}

/* ═══════════════════ CTA ═══════════════════ */
function initCTASection() {
  ['#cta-label', '#cta-title', '#cta-price', '#cta-buttons', '#cta-colors'].forEach((sel, i) => {
    gsap.from(sel, {
      scrollTrigger: { trigger: '.cta-section', start: 'top 70%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 40, duration: 0.8, delay: i * 0.12, ease: 'power3.out'
    });
  });
}

/* ═══════════════════ GLYPH PARTICLES ═══════════════════ */
function initGlyphParticles() {
  const container = document.getElementById('glyph-particles');
  if (!container || window.innerWidth < 768) return;
  for (let i = 0; i < 30; i++) {
    const d = document.createElement('div');
    d.style.cssText = `position:absolute;width:${Math.random()*3+1}px;height:${Math.random()*3+1}px;background:${Math.random()>0.5?'rgba(215,25,33,0.5)':'rgba(255,255,255,0.15)'};border-radius:50%;left:${Math.random()*100}%;top:${Math.random()*100}%;`;
    container.appendChild(d);
    gsap.to(d, { y: `random(-40,40)`, x: `random(-20,20)`, opacity: `random(0.2,0.8)`, duration: `random(3,6)`, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random()*2 });
  }
}

/* ═══════════════════ COLOR SELECTOR ═══════════════════ */
function initColorSelector() {
  const colors = document.querySelectorAll('.cta-section__color');
  colors.forEach(btn => {
    btn.addEventListener('click', () => { colors.forEach(c => c.classList.remove('active')); btn.classList.add('active'); });
  });
}
