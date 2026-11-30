// General page behaviour: hero fade-in, glow flicker, nav state,
// "theory -> reality" swap, scroll reveals, footer bar.

const reduced = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const flicker = (el: HTMLElement, twice: boolean): void => {
    const off = (): void => { el.style.visibility = "hidden"; };
    const on = (): void => { el.style.visibility = "visible"; };
    off(); setTimeout(on, Math.random() * 200 + 200);
    if (twice) setTimeout(() => { off(); setTimeout(on, Math.random() * 200 + 200); }, Math.random() * 300 + 450);
};

const loop_flicker = (id: string, base: number, spread: number): void => {
    const el = document.getElementById(id);
    if (!el) return;
    const tick = (): void => {
        flicker(el, true);
        setTimeout(tick, Math.random() * spread + base);
    };
    setTimeout(tick, Math.random() * 1200 + 600);
};

export const init_ui = (): void => {
    // hero background fade-in
    const hero_img = document.querySelector<HTMLImageElement>(".hero-bg img");
    const mark_loaded = (): void => document.body.classList.add("loaded");
    if (hero_img && !hero_img.complete) hero_img.addEventListener("load", mark_loaded, { once: true });
    else mark_loaded();
    setTimeout(mark_loaded, 2500); // never leave the hero dark

    if (!reduced()) {
        loop_flicker("glo1", 5000, 3000);
        loop_flicker("glo2", 3000, 6000);
    }

    // nav background + footer bar
    const nav = document.getElementById("nav");
    const footer = document.getElementById("copyright");
    const end = document.getElementById("end");
    const on_scroll = (): void => {
        nav?.classList.toggle("scrolled", window.scrollY > 40);
        if (footer && end) footer.classList.toggle("show", end.getBoundingClientRect().top < window.innerHeight * 0.6);
    };
    window.addEventListener("scroll", on_scroll, { passive: true });
    on_scroll();

    // "From theory to reality" swap
    const theory = document.getElementById("title-theory");
    const reality = document.getElementById("title-reality");
    const frontier = document.getElementById("frontier");
    if (theory && reality && frontier && "IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            for (const e of entries) {
                const past = e.isIntersecting || e.boundingClientRect.top < 0;
                theory.classList.toggle("on", !past);
                reality.classList.toggle("on", past);
            }
        }, { rootMargin: "0px 0px -45% 0px" }).observe(frontier);
    }

    // scroll reveals
    const targets = document.querySelectorAll<HTMLElement>(
        ".section-head, .topics, .vcard, .project, .about-row, .faq details, .pat-tier-container, .page-title, .page-subtitle, .section-lede"
    );
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target as HTMLElement;
            el.classList.add("revealed");
            el.closest("section")?.classList.add("revealed");
            io.unobserve(el);
        }
    }, { threshold: 0.12 });
    targets.forEach((el, i) => {
        el.classList.add("reveal");
        if (el.classList.contains("vcard") || el.classList.contains("project")) el.style.transitionDelay = `${(i % 3) * 80}ms`;
        io.observe(el);
    });
};
