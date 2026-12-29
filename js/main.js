/* =============================================================================
   PORTFOLIO — Hugo Jimenez Barrasa
   Main JavaScript: Scroll Reveal, Navbar, Typing Effect, Hamburger Menu,
   Game Player, Screenshot Gallery
============================================================================= */

/* ===== SCROLL REVEAL ===== */
(function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal, .reveal-l, .reveal-r, .reveal-left, .reveal-right');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
})();

/* ===== NAVBAR SCROLL EFFECT ===== */
(function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    function onScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
})();

/* ===== HAMBURGER MENU ===== */
(function initHamburger() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links  = document.getElementById('navLinks');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
    });

    links.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
            links.classList.remove('open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (navbar && !navbar.contains(e.target)) {
            links.classList.remove('open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });
})();

/* ===== TYPING EFFECT ===== */
(function initTyping() {
    const el = document.getElementById('typedText');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const words   = ['games', 'worlds', 'experiences', 'software', 'stories'];
    let wIdx      = 0;
    let cIdx      = 0;
    let deleting  = false;

    function tick() {
        const word = words[wIdx];

        if (deleting) {
            el.textContent = word.slice(0, cIdx - 1);
            cIdx--;
        } else {
            el.textContent = word.slice(0, cIdx + 1);
            cIdx++;
        }

        let delay = deleting ? 55 : 95;

        if (!deleting && cIdx === word.length) {
            deleting = true;
            delay    = 2400;
        } else if (deleting && cIdx === 0) {
            deleting = false;
            wIdx     = (wIdx + 1) % words.length;
            delay    = 380;
        }

        setTimeout(tick, delay);
    }

    setTimeout(tick, 1300);
})();

/* ===== SMOOTH SCROLL FOR HASH LINKS ===== */
(function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const href   = a.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            window.scrollTo({ top: target.offsetTop - 80 });
        });
    });
})();

(function initGamePlayer() {
    const player = document.getElementById('gamePlayer');
    const start  = document.getElementById('playerStart');
    const full   = document.getElementById('playerFull');
    if (!player || !start) return;

    const phone = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    async function widen() {
        try {
            await player.requestFullscreen({ navigationUI: 'hide' });
            if (phone) await screen.orientation.lock('landscape').catch(() => {});
        } catch {
            if (phone) cover(true);
        }
        const frame = player.querySelector('iframe');
        if (frame) frame.contentWindow.focus();
    }

    function cover(on) {
        player.classList.toggle('is-wide', on);
        document.documentElement.style.overflow = on ? 'hidden' : '';
    }

    function shrink() {
        if (document.fullscreenElement) document.exitFullscreen();
        cover(false);
    }

    start.addEventListener('click', () => {
        const frame = document.createElement('iframe');
        frame.src   = player.dataset.src;
        frame.title = player.dataset.title;
        frame.allow = 'autoplay; fullscreen; gamepad';
        frame.addEventListener('load', () => frame.contentWindow.focus());
        player.replaceChildren(frame);
        if (full && (phone || player.requestFullscreen)) full.hidden = false;
        if (phone) {
            player.classList.add('is-phone');
            const close = document.createElement('button');
            close.type = 'button';
            close.className = 'player-close';
            close.setAttribute('aria-label', 'Close the game');
            close.innerHTML = '<i class="fas fa-xmark"></i>';
            close.addEventListener('click', shrink);
            player.append(close);
            widen();
            return;
        }
        const nav = document.getElementById('navbar');
        const top = player.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight : 0) - 12;
        window.scrollTo({ top, behavior: 'smooth' });
    });

    if (full) full.addEventListener('click', widen);
})();

(function initGallery() {
    const shots = [...document.querySelectorAll('[data-gallery] a')];
    if (!shots.length || !window.HTMLDialogElement) return;

    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', 'Screenshots');
    box.innerHTML = `
        <div class="lightbox-stage"><img alt=""></div>
        <p class="lightbox-text" aria-live="polite"><b></b><span></span></p>
        <button type="button" class="lightbox-prev" aria-label="Previous screenshot"><i class="fas fa-chevron-left"></i></button>
        <button type="button" class="lightbox-next" aria-label="Next screenshot"><i class="fas fa-chevron-right"></i></button>
        <button type="button" class="lightbox-close" aria-label="Close"><i class="fas fa-xmark"></i></button>`;
    document.body.append(box);

    const img     = box.querySelector('img');
    const caption = box.querySelector('b');
    const counter = box.querySelector('.lightbox-text span');
    let current   = 0;
    let startX    = null;

    function show(i) {
        current = (i + shots.length) % shots.length;
        const thumb = shots[current].querySelector('img');
        img.src             = shots[current].href;
        img.alt             = thumb.alt;
        caption.textContent = shots[current].textContent.trim();
        counter.textContent = `${current + 1} / ${shots.length}`;
        new Image().src     = shots[(current + 1) % shots.length].href;
    }

    shots.forEach((a, i) => a.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        show(i);
        box.showModal();
        document.documentElement.style.overflow = 'hidden';
    }));

    box.addEventListener('close', () => {
        document.documentElement.style.overflow = '';
        shots[current].focus({ preventScroll: true });
    });
    box.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') show(current + 1);
        else if (e.key === 'ArrowLeft') show(current - 1);
    });
    box.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
    box.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
    box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
    box.querySelector('.lightbox-stage').addEventListener('click', (e) => { if (e.target !== img) box.close(); });

    box.addEventListener('touchstart', (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => {
        if (startX === null) return;
        const move = e.changedTouches[0].clientX - startX;
        startX = null;
        if (Math.abs(move) > 50) show(current + (move < 0 ? 1 : -1));
    });
})();

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

(function initTrailer() {
    const video = document.getElementById('trailerVideo');
    const start = document.getElementById('trailerStart');
    if (!video || !start) return;

    video.controls = false;
    start.hidden = false;

    start.addEventListener('click', () => {
        start.hidden = true;
        video.controls = true;
        video.play().catch(() => {});
        video.focus({ preventScroll: true });
    });
    video.addEventListener('ended', () => {
        if (document.fullscreenElement === video) document.exitFullscreen();
    });
    document.getElementById('playerStart')?.addEventListener('click', () => video.pause());
})();
