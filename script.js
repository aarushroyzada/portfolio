/* ============================================================
   AARUSH ROYZADA — TECHNICAL MONOGRAPH INTERACTIONS
   Progressive enhancement: works cleanly without JS or CDNs.
   ============================================================ */

(function () {
    'use strict';

    /**
     * Single source of truth for URLs not yet supplied.
     * Fill in real URLs here to automatically activate live links.
     */
    const PORTFOLIO_LINKS = {
        email: 'aarushroyzada25@gmail.com',
        socials: {
            github: 'https://github.com/aarushroyzada',
            linkedin: 'https://www.linkedin.com/in/aarushroyzada/'
        }
    };

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const prefersReducedMotion = () => reducedMotionQuery.matches;

    /* ---------- 1. Hydrate Icons ---------- */
    function initIcons() {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }

    /* ---------- 2. Sync Social Links ---------- */
    function hydrateLinks() {
        const socialMeta = [
            { id: 'social-github', key: 'github' },
            { id: 'social-linkedin', key: 'linkedin' }
        ];

        socialMeta.forEach(({ id, key }) => {
            const url = PORTFOLIO_LINKS.socials[key];
            const el = document.getElementById(id);
            if (!el || !url || el.tagName !== 'A') return;
            el.href = url;
        });
    }

    /* ---------- 3. Mobile Navigation Sheet ---------- */
    function initMobileNav() {
        const toggle = document.getElementById('nav-toggle');
        const toggleLabel = document.getElementById('nav-toggle-label');
        const menu = document.getElementById('mobile-nav');
        const backdrop = document.getElementById('mobile-backdrop');
        if (!toggle || !menu || !backdrop) return;

        let closeTimer = null;

        function setOpen(open) {
            window.clearTimeout(closeTimer);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            if (toggleLabel) {
                toggleLabel.textContent = open ? 'Close' : 'Menu';
            }

            if (open) {
                backdrop.hidden = false;
                menu.removeAttribute('inert');
                requestAnimationFrame(() => {
                    backdrop.classList.add('is-open');
                    menu.classList.add('is-open');
                });
                document.body.style.overflow = 'hidden';
            } else {
                backdrop.classList.remove('is-open');
                menu.classList.remove('is-open');
                menu.setAttribute('inert', '');
                document.body.style.overflow = '';
                closeTimer = window.setTimeout(() => {
                    if (!menu.classList.contains('is-open')) {
                        backdrop.hidden = true;
                    }
                }, 280);
            }
        }

        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            setOpen(!isOpen);
        });

        backdrop.addEventListener('click', () => setOpen(false));

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                toggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth >= 768 && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
            }
        }, { passive: true });
    }

    /* ---------- 4. Header State & Active Nav Highlight ---------- */
    function initHeader() {
        const header = document.getElementById('site-header');
        const navLinks = Array.from(document.querySelectorAll('.nav-link'));
        const sections = navLinks
            .map((link) => {
                const href = link.getAttribute('href');
                if (!href || href.length < 2 || !href.startsWith('#')) return null;
                return document.getElementById(href.slice(1));
            })
            .filter(Boolean);

        if (header) {
            const onScroll = () => {
                header.classList.toggle('is-scrolled', window.scrollY > 12);
            };
            onScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
        }

        if (sections.length && 'IntersectionObserver' in window) {
            const spy = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = entry.target.id;
                        navLinks.forEach((link) => {
                            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
                        });
                    });
                },
                { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
            );
            sections.forEach((section) => spy.observe(section));
        }
    }

    /* ---------- 5. Copy Email Action ---------- */
    function initCopyEmail() {
        const btn = document.getElementById('copy-email-btn');
        const label = document.getElementById('copy-email-label');
        const feedback = document.getElementById('copy-feedback');
        if (!btn || !label || !feedback) return;

        const email = btn.dataset.email || PORTFOLIO_LINKS.email;
        let resetTimer = null;

        async function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
            const helper = document.createElement('textarea');
            helper.value = text;
            helper.style.position = 'fixed';
            helper.style.opacity = '0';
            document.body.appendChild(helper);
            helper.select();
            const ok = document.execCommand('copy');
            helper.remove();
            return ok;
        }

        btn.addEventListener('click', async () => {
            window.clearTimeout(resetTimer);
            try {
                await copyText(email);
                btn.classList.add('is-copied');
                label.textContent = 'Email copied';
                feedback.textContent = `Copied ${email} to clipboard.`;
            } catch {
                feedback.textContent = `Copy unavailable — email is ${email}.`;
            }

            resetTimer = window.setTimeout(() => {
                btn.classList.remove('is-copied');
                label.textContent = email;
                feedback.textContent = '';
            }, 2600);
        });
    }

    /* ---------- 6. Hero Name Letter-Zoom Hover Effect ---------- */
    function initHeroLetterZoom() {
        const heading = document.getElementById('hero-heading');
        if (!heading) return;

        const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!supportsHover || prefersReducedMotion()) return;

        // Preserve accessible reading as a single heading label before splitting glyphs
        const fullText = heading.textContent.replace(/\s+/g, ' ').trim();
        heading.setAttribute('aria-label', fullText);

        const letters = [];

        function splitTextNode(textNode, targetParent) {
            const parts = textNode.textContent.split(/(\s+)/);
            parts.forEach((part) => {
                if (!part) return;
                if (/^\s+$/.test(part)) {
                    targetParent.appendChild(document.createTextNode(' '));
                    return;
                }
                const wordSpan = document.createElement('span');
                wordSpan.className = 'hero-word';
                wordSpan.setAttribute('aria-hidden', 'true');
                for (const char of part) {
                    const letterSpan = document.createElement('span');
                    letterSpan.className = 'hero-letter';
                    letterSpan.textContent = char;
                    wordSpan.appendChild(letterSpan);
                    letters.push(letterSpan);
                }
                targetParent.appendChild(wordSpan);
            });
        }

        const fragment = document.createDocumentFragment();
        Array.from(heading.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                splitTextNode(node, fragment);
            } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
                const em = document.createElement('em');
                splitTextNode(node, em);
                fragment.appendChild(em);
            } else {
                fragment.appendChild(node.cloneNode(true));
            }
        });

        heading.textContent = '';
        heading.appendChild(fragment);

        if (!window.gsap) {
            document.documentElement.classList.add('no-gsap');
            return;
        }

        const maxScale = 1.38;
        const maxLift = -6;
        const maxPush = 8;
        const radius = 135;

        const items = letters.map((el) => ({
            el,
            cx: 0,
            cy: 0,
            restScrollY: 0
        }));

        let centersValid = false;

        function measureCenters() {
            const currentScrollY = window.scrollY;
            items.forEach((item) => {
                // Temporarily measure layout without fighting running tweens if called while idle
                const prev = item.el.style.transform;
                item.el.style.transform = 'none';
                const rect = item.el.getBoundingClientRect();
                item.cx = rect.left + rect.width / 2;
                item.cy = rect.top + rect.height / 2;
                item.restScrollY = currentScrollY;
                item.el.style.transform = prev;
            });
            centersValid = true;
        }

        function resetLetters() {
            items.forEach((item) => {
                item.el.classList.remove('is-focused');
                window.gsap.to(item.el, {
                    scale: 1,
                    x: 0,
                    y: 0,
                    duration: 0.42,
                    ease: 'power3.out',
                    overwrite: 'auto'
                });
            });
        }

        measureCenters();

        window.addEventListener('resize', () => {
            centersValid = false;
        }, { passive: true });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                centersValid = false;
            });
        }

        heading.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
            if (!centersValid) measureCenters();
        });

        heading.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
            if (!centersValid) measureCenters();

            const px = event.clientX;
            const py = event.clientY;
            const scrollDelta = window.scrollY;
            let closest = null;
            let closestDist = Infinity;

            items.forEach((item) => {
                const cx = item.cx;
                const cy = item.cy + (item.restScrollY - scrollDelta);
                const dx = px - cx;
                const dy = (py - cy) * 0.65;
                const dist = Math.hypot(dx, dy);

                if (dist < closestDist) {
                    closestDist = dist;
                    closest = item;
                }

                // Smooth raised-cosine magnification wave + subtle outward kerning push
                const t = Math.max(0, 1 - dist / radius);
                const weight = 0.5 * (1 - Math.cos(Math.PI * t));
                const nextScale = 1 + (maxScale - 1) * weight;
                const nextY = maxLift * weight;
                const pushDir = dx === 0 ? 0 : (dx > 0 ? -1 : 1);
                const nextX = pushDir * Math.sin(Math.PI * t) * maxPush;

                window.gsap.to(item.el, {
                    scale: nextScale,
                    x: nextX,
                    y: nextY,
                    duration: 0.24,
                    ease: 'power3.out',
                    overwrite: 'auto'
                });
            });

            items.forEach((item) => {
                item.el.classList.toggle('is-focused', item === closest && closestDist < radius * 0.72);
            });
        });

        heading.addEventListener('pointerleave', resetLetters);
        heading.addEventListener('pointercancel', resetLetters);
    }

    /* ---------- 7. Smooth Scroll & GSAP Choreography ---------- */
    function initMotionAndScroll() {
        const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
        const hasLenis = Boolean(window.Lenis);
        let lenis = null;

        if (hasGsap) {
            window.gsap.registerPlugin(window.ScrollTrigger);
        }

        if (hasLenis && !prefersReducedMotion()) {
            lenis = new window.Lenis({
                duration: 1.05,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smoothWheel: true,
                touchMultiplier: 1.5
            });

            if (hasGsap) {
                lenis.on('scroll', window.ScrollTrigger.update);
                window.gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                window.gsap.ticker.lagSmoothing(0);
            } else {
                const raf = (time) => {
                    lenis.raf(time);
                    requestAnimationFrame(raf);
                };
                requestAnimationFrame(raf);
            }
        }

        // Safe in-page anchor navigation (never throws on '#' or invalid selectors)
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;

            anchor.addEventListener('click', (event) => {
                const targetId = href.slice(1);
                if (!targetId) return;
                const target = document.getElementById(targetId);
                if (!target) return;

                event.preventDefault();
                if (lenis && !prefersReducedMotion()) {
                    lenis.scrollTo(target, { offset: targetId === 'top' ? 0 : -76 });
                } else {
                    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
                }
            });
        });

        if (!hasGsap || prefersReducedMotion()) return;

        const mm = window.gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            window.gsap.from('.hero-enter', {
                y: 18,
                opacity: 0,
                duration: 0.65,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity'
            });

            const progressBar = document.getElementById('scroll-progress-bar');
            if (progressBar) {
                window.gsap.to(progressBar, {
                    scaleX: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: document.body,
                        start: 'top top',
                        end: 'bottom bottom',
                        scrub: 0.15
                    }
                });
            }

            document.querySelectorAll('.section-rule').forEach((rule) => {
                window.gsap.fromTo(
                    rule,
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        duration: 0.45,
                        ease: 'power2.out',
                        scrollTrigger: {
                            trigger: rule,
                            start: 'top 96%',
                            once: true
                        }
                    }
                );
            });

            window.addEventListener('load', () => {
                window.ScrollTrigger.refresh();
            });
        });
    }

    /* ---------- Boot ---------- */
    hydrateLinks();
    initIcons();
    initMobileNav();
    initHeader();
    initCopyEmail();
    initHeroLetterZoom();
    initMotionAndScroll();
})();
