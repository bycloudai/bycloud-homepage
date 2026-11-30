#!/usr/bin/env node
// Refreshes the "Latest Videos" section of docs/index.html from the bycloud
// YouTube RSS feed, so the homepage (and its structured data) always shows
// the newest uploads as static, crawlable HTML.
//
//   node scripts/update-latest-videos.mjs            # fetch live feed
//   FEED_FILE=feed.xml node scripts/update-latest-videos.mjs   # test with a saved feed
//
// No dependencies; Node 18+.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const CHANNEL_ID = "UCgfe2ooZD3VJPB6aJAnuQng";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INDEX = path.join(root, "docs/index.html");
const SITEMAP = path.join(root, "docs/sitemap.xml");

const decode = (s) => s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1].trim()) : ""; };

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const parseFeed = (xml) => {
    const entries = xml.split("<entry>").slice(1).map((e) => e.split("</entry>")[0]);
    return entries.map((e) => {
        const link = (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || "";
        return {
            id: tag(e, "yt:videoId"),
            title: tag(e, "title"),
            published: tag(e, "published"),
            description: tag(e, "media:description"),
            link,
        };
    }).filter((v) => v.id && v.title && !/\/shorts\//.test(v.link) && !/#shorts?\b/i.test(v.title + " " + v.description));
};

const replaceBlock = (html, name, body) => {
    const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
    if (!re.test(html)) throw new Error(`marker ${name} not found in index.html`);
    return html.replace(re, `$1\n${body}\n            $2`);
};

const short = (s, n) => { const t = s.replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; };

// First real sentences of a YouTube description: skip links, sponsor lines,
// hashtags, timestamps and social plugs.
const blurb = (desc, n = 260) => {
    const lines = desc.split(/\n+/).map((l) => l.trim()).filter((l) =>
        l && !/https?:\/\/|www\.|sponsor|patreon|discord|newsletter|subscribe|twitter|^#|^\d{1,2}:\d{2}|^\[?\d+\]|affiliate|use code|promo/i.test(l));
    return short(lines.join(" "), n);
};

const GRID_COUNT = 6; // 3 per row x 2 rows

const render = async (videos) => {
    const shown = videos.slice(0, GRID_COUNT);
    const watch = (v) => `https://www.youtube.com/watch?v=${v.id}`;
    const cards = shown.map((v, i) => `                <li class="vcard"><a href="${watch(v)}" target="_blank" rel="noopener">
                    <span class="vthumb"><img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg'" alt="" loading="${i < 3 ? "eager" : "lazy"}" width="1280" height="720"><span class="vplay" aria-hidden="true"></span>${i === 0 ? '<span class="vnew mono">NEW</span>' : ""}</span>
                    <h3>${esc(v.title)}</h3>${v.published ? `
                    <time datetime="${v.published.slice(0, 10)}">${fmtDate(v.published)}</time>` : ""}
                </a></li>`).join("\n");
    const gridHtml = `            <ul class="video-grid">\n${cards}\n            </ul>`;

    const ld = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Latest bycloud videos",
        itemListElement: shown.map((v, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: Object.fromEntries(Object.entries({
                "@type": "VideoObject",
                "@id": watch(v),
                name: v.title,
                description: blurb(v.description || "", 280) || v.title,
                uploadDate: v.published || undefined,
                thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
                contentUrl: watch(v),
                embedUrl: `https://www.youtube.com/embed/${v.id}`,
                inLanguage: "en",
                creator: { "@id": "https://bycloud.ai/#bycloud" },
            }).filter(([, x]) => x !== undefined)),
        })),
    };
    const ldHtml = `    <script type="application/ld+json" id="ld-videos">\n${JSON.stringify(ld, null, 2).replace(/</g, "\\u003c")}\n    </script>`;
    return { gridHtml, ldHtml };
};

const main = async () => {
    const xml = process.env.FEED_FILE
        ? await readFile(process.env.FEED_FILE, "utf8")
        : await (await fetch(FEED_URL, { headers: { "user-agent": "bycloud.ai site updater" } })).text();
    const videos = parseFeed(xml);
    if (videos.length < 6) throw new Error(`feed returned only ${videos.length} long-form videos; refusing to update`);

    const { gridHtml, ldHtml } = await render(videos);
    const before = await readFile(INDEX, "utf8");
    let html = replaceBlock(before, "LATEST-VIDEOS", gridHtml);
    html = html.replace(/(<!-- LD-VIDEOS:START -->)[\s\S]*?(<!-- LD-VIDEOS:END -->)/, `$1\n${ldHtml}\n    $2`);

    if (html === before) { console.log("Latest videos already up to date."); return; }

    const today = new Date().toISOString().slice(0, 10);
    html = html.replace(/("dateModified":\s*")[^"]*(")/, `$1${today}$2`);
    await writeFile(INDEX, html);
    const sm = await readFile(SITEMAP, "utf8");
    await writeFile(SITEMAP, sm.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${today}</lastmod>`));
    console.log(`Updated: newest = "${videos[0].title}" (${videos[0].published})`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    main().catch((e) => { console.error(e.message); process.exit(1); });
}
