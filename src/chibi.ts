// Chibi bycloud characters that peek in from the screen edge.
// Each <img class="chibi" data-for="sectionId"> belongs to one section;
// whichever section fills most of the viewport gets its chibi.
// Clicking a chibi makes it hop and briefly switch to a reaction pose.

const CHIBI_DIR = "./assets/img/chibi/";

export const init_chibis = (): void => {
    const chibis = Array.from(document.querySelectorAll<HTMLImageElement>(".chibi"));
    if (!chibis.length || !("IntersectionObserver" in window)) return;

    const by_section = new Map<string, HTMLImageElement>();
    const ratios = new Map<string, number>();
    for (const c of chibis) {
        const sid = c.dataset.for;
        if (!sid || !document.getElementById(sid)) { c.remove(); continue; }
        by_section.set(sid, c);
        ratios.set(sid, 0);
        c.dataset.base = c.getAttribute("src") ?? "";
    }

    let active: string | null = null;
    let ready = false;
    let timer: number | undefined;

    const choose = (): void => {
        if (!ready) return;
        let best: string | null = null;
        let best_score = 0.18; // a section must cover at least ~18% of the viewport
        ratios.forEach((r, sid) => { if (r > best_score) { best_score = r; best = sid; } });
        if (best === active) return;
        if (active) by_section.get(active)?.classList.remove("peek");
        active = best;
        window.clearTimeout(timer);
        if (active) {
            const el = by_section.get(active)!;
            timer = window.setTimeout(() => el.classList.add("peek"), 220);
        }
    };

    // fraction of the *viewport* covered by each section
    const observer = new IntersectionObserver((entries) => {
        for (const e of entries) {
            const sid = (e.target as HTMLElement).id;
            const vh = e.rootBounds?.height || window.innerHeight;
            ratios.set(sid, e.isIntersecting ? e.intersectionRect.height / vh : 0);
        }
        choose();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });

    by_section.forEach((_, sid) => observer.observe(document.getElementById(sid)!));

    // let the hero breathe for a moment before the first chibi waves
    window.setTimeout(() => { ready = true; choose(); }, 1200);

    // interactions
    for (const c of chibis) {
        const react = c.dataset.react;
        let warmed = false;
        const warm = (): void => {
            if (warmed || !react) return;
            warmed = true;
            const pre = new Image();
            pre.src = `${CHIBI_DIR}${react}.webp`;
        };
        c.addEventListener("pointerenter", warm);
        c.addEventListener("click", () => {
            warm();
            c.classList.remove("hop");
            void c.offsetWidth; // restart animation
            c.classList.add("hop");
            if (react) {
                c.src = `${CHIBI_DIR}${react}.webp`;
                window.setTimeout(() => { c.src = c.dataset.base ?? c.src; }, 1400);
            }
        });
        c.addEventListener("animationend", () => c.classList.remove("hop"));
    }
};
