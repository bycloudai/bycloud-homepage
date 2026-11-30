# bycloud.ai homepage refresh: what changed and why

## 1. Homepage content

| Area | Before | After |
|---|---|---|
| Hero | Old 2022 header strip, "Hands on with the latest AI tech" | New brand banner (cloud + reasoning-trace terminal), **"AI research, explained."**, keyword-bearing one-line description, YouTube + newsletter CTAs, subscriber count |
| Frontier section | Title only | Kept "Explore the AI Frontier: from theory → reality" and added a plain-language positioning paragraph and an 11-topic list (LLMs, Transformers, reasoning, RL/post-training, agents, MoE, efficiency, GPU, diffusion, mech interp) |
| Videos | 2 featured clips (2023 Attention Sink, NeRF) as 64 MB autoplay `.mov` files + **Instant-NGP tutorial (removed)** | "Latest Videos" gallery: the 6 newest uploads, 3 per row in 2 rows (2 per row on tablets, 1 on phones), each with thumbnail, title, date and a play badge on hover; the newest is tagged NEW. Cards link to YouTube (no embedded players). A GitHub Action refreshes it every 6 hours |
| What I'm Building | (none) | Cards for **Intuitive AI Academy** (new orange logo), **The AI Timeline** and **Nimbus Kernel** |
| About | Short generic bio, old avatar | Animated glitch-cloud avatar (from the Discord GIF, converted to 250 KB video), bio written around the topics people search for, links to every official profile |
| FAQ | (none) | 5 short, self-contained Q&As written the way people ask assistants ("Where can I follow the latest LLM research each week?") |
| Patreons | — | All 38 names and tiers kept exactly |
| Chibis | — | 10 bycloud chibis, one per section, peek in from the screen edge as you scroll; click one to make it hop and switch pose. Off for reduced-motion users; decorative (`aria-hidden`) so crawlers ignore them |
| Footer | © 2022, "Designed & Made by LemonOrange" | © 2026 + links to all three projects; designer credit removed |

## 2. Technical SEO fixes (things that were actually broken)

- **`robots` and `og:locale` meta tags used curly quotes (`”robots”`)**, so browsers and crawlers ignored them. Fixed.
- **`og:image` pointed to `lemonorangewastaken.github.io`**, a third-party domain. It now points to a 1200×630 card on bycloud.ai.
- **Inconsistent X/Twitter handle**: the footer linked `twitter.com/ytcloud` and the header linked `@bycloudai`. Everything now uses `x.com/bycloudai`. **Confirm `@bycloudai` is correct.**
- **The main content started hidden** (`opacity:0` until JS scroll triggers fired) inside a fixed-position scroll container. The page now uses normal document scrolling, and all content is visible without JavaScript. Animations only enhance it.
- Added `<link rel="canonical">`, a real meta description, `theme-color`, icons, a web manifest and `rel="me"` profile links.
- The 404 page had LemonOrange's template metadata. It's now rebranded and set to `noindex`.
- Page weight went from about 67 MB to about 1.5 MB (removed the `.mov` clips and unused images; images are now WebP; no YouTube iframe at all).

## 3. Entity and AI-discoverability signals

- **JSON-LD `@graph`**: `ProfilePage` → `Person` "bycloud" (alternate names, `knowsAbout` topics, `sameAs` → YouTube handle and channel-ID URLs, X, GitHub, Patreon, newsletter), plus `EducationalOrganization` (Intuitive AI Academy, described as a premium learning platform), `CreativeWorkSeries` (The AI Timeline), `Organization` (Nimbus Kernel), each linked back to bycloud with `founder`/`creator`.
- **`VideoObject` list** for the latest uploads, regenerated automatically along with the visible grid.
- **`robots.txt`** explicitly allows search and AI crawlers (OAI-SearchBot, ChatGPT-User, GPTBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended) and points to **`sitemap.xml`**.
- **`llms.txt`**: a plain-text summary of who bycloud is and where the official channels are.

### What's established vs. speculative

**Established** (documented by Google, Bing and OpenAI, or broadly verified):
- Crawlable server-rendered text, canonical URLs, sitemaps and correct robots meta.
- `ProfilePage` + `Person` structured data, which Google documents for creator profiles, and `VideoObject`.
- Consistent names and `sameAs` links across profiles help search engines merge them into one entity.
- AI search tools (ChatGPT search, Perplexity, Google AI Overviews) retrieve from live web indexes. If their crawlers are blocked or your pages aren't indexed, you can't be cited.

**Reasonable but unproven:**
- FAQ-style, self-contained answers being quoted more often by answer engines. (Google no longer shows FAQ rich results for most sites, so the value here is extractable text, not a SERP feature.)
- `llms.txt`: no major AI provider has confirmed they use it. It costs nothing, but expect no measurable effect.

**Not done on purpose:**
- Keyword stuffing, hidden text, or cramming "best AI YouTube channel" claims into the page. Assistants recommend channels mainly from what *other* sites say about them, so self-praise has little effect and is a spam risk.

## 4. What moves "best AI research YouTubers" answers the most (off-site, your action)

These mostly come from third-party mentions, which this site alone can't create:

1. **Get onto the lists assistants retrieve.** Search "best AI YouTube channels", "best ML research YouTube channels" and "best channels to learn LLMs", then pitch the authors of the top 10–20 pages, Reddit threads (r/MachineLearning, r/LocalLLaMA) and GitHub "awesome" lists to include bycloud.
2. **Wikidata item** for bycloud with official website, YouTube channel ID, X and GitHub IDs. This is one of the cleanest entity signals for Google's Knowledge Graph.
3. **Same description everywhere.** Paste the positioning sentence from `llms.txt` into the YouTube About tab, X bio, GitHub profile README, beehiiv publication description and Patreon. Link each back to bycloud.ai.
4. **Make the projects link back.** Add "by bycloud → bycloud.ai" to the footers of nimbuskernel.com (it currently doesn't mention you) and intuitiveai.academy, and add `founder`/`sameAs` markup there.
5. **Guest appearances** on podcasts and channels in the same category (Latent Space, MLST, Dwarkesh-style shows). Their show notes are exactly the kind of co-citation that puts you in the same answer as those names.
6. **Per-video landing pages** later (e.g. `bycloud.ai/videos/<slug>` with a summary, paper links and transcript). This gives each topic its own crawlable, citable page. It's the biggest on-site follow-up.
7. **Measure it.** Each month, ask ChatGPT, Perplexity, Gemini and Claude the 5 target questions and log whether bycloud appears. Also track referrals from chatgpt.com and perplexity.ai in Plausible.

## 5. Keeping it updated

- **Latest videos:** `.github/workflows/update-latest-videos.yml` runs `scripts/update-latest-videos.mjs` every 6 hours. It reads the YouTube RSS feed for channel `UCgfe2ooZD3VJPB6aJAnuQng`, skips Shorts, rewrites the 6-video gallery and `VideoObject` JSON-LD, and commits. **After pushing, run it once from the Actions tab.** The seeded grid includes some older videos.
- **Front-end:** `npm install && npm run build` (webpack → `docs/bundle/app.bundle.js`). Source is in `src/` (`ui.ts`, `chibi.ts`).
- **Patreons:** copy a `<p class="pat-member …">` line in `docs/index.html`, same as before.
- **Chibis:** change `src` / `data-react` on the `.chibi` images at the bottom of `index.html`. Unused poses (`pointer`, `point-coffee`) are already in `assets/img/chibi/`.
