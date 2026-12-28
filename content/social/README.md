# Social reels automation

When a new article goes live, this turns it into short vertical videos (reels) and posts them to
Facebook, Instagram and LinkedIn.

```
new article merged to main
  -> "Deploy to Hostinger" puts it live
  -> "Social reels" workflow starts (.github/workflows/social-reels.yml)
       1. finds the article files the release added (content/articles/, content/articles/en/)
       2. build-reels.py   writes 2 reel scripts per article, per language, from the article itself
                            reel 1: title + the article's main points (its ## headings)
                            reel 2: up to 3 questions and answers from its FAQ
       3. render-reel.js   renders each script to a 1080x1920 MP4 (brand design, Hebrew RTL / English LTR)
                            motion.js     animation engine (line reveals, checks, scene transitions, progress bar)
                            audio.js      music bed (audio_bed.py, generated, no licensed tracks) + whoosh/tick/pop,
                                          cut to the beat and mastered to -14 LUFS for Reels/LinkedIn
       4. previews uploaded as the run's "reels" artifact
       5. publish.js       puts the reels on the site (media/social/<run>/) and posts each one through
                            Windsor.ai with its caption and the article link
                            (optional approval step before this one, see below)
```

Everything a reel says comes from the article: no AI rewriting, nothing invented.

## Settings: `config.json`

| Key | Meaning |
|---|---|
| `languages` | Which language versions of an article get reels (`he`, `en`) |
| `reels_per_article` | 1 or 2 |
| `networks` | Which languages each network gets, e.g. `"linkedin": ["en"]` to post only English there |
| `hashtags` | Added to the end of every caption, per language |

Skip one article: add `social: off` to its front matter.

## Running by hand

GitHub > Actions > **Social reels** > Run workflow:
- `slugs`: e.g. `stop-losing-leads,whatsapp-chatbot`
- `languages`: empty = config.json
- `publish`: unticked renders previews only (download from the run page); ticked also posts.

Locally (previews only):

```
python3 content/social/build-reels.py /tmp/reels content/articles/en/02-stop-losing-leads.md
NODE_PATH=e2e/node_modules node content/social/render-reel.js /tmp/reels /tmp/reels/*.json
PREVIEW=0.5,6,12 node content/social/render-reel.js /tmp/reels /tmp/reels/en-*-1.json   # stills only, fast
DRY_RUN=1 node content/social/publish.js /tmp/reels
```

## Video styles

`styles/` holds six looks that share only the logo: `motion3d` (real 3D, see below), `chat` (a WhatsApp conversation), `type` (big poster type),
`notebook` (drawn by hand), `split` (before and after) and `screen` (a live computer screen). Each takes a short
script with one idea. `scripts/<slug>.json` holds the reels of an article, in Hebrew and English; every reel
listed there is made. `scripts/stop-losing-leads.json` shows the fields of every style. An article may not repeat
a style the article before it used. An article without a script file gets the older look described above.

```
CHECK=1 NODE_PATH=e2e/node_modules node content/social/render-style.js /tmp/styles content/social/scripts/stop-losing-leads.json
```

### motion3d: real 3D

Shay's choice for reels made in the hub. A copper ball travels through small studio sets, one per scene, in the site's
colours (paper, terracotta, ink) with vivid blocks. Soft shadows, depth of field and motion blur are real: every frame
is the average of 7 renders. Drawn with three.js (`vendor/three.min.js`) and `styles/motion3d.scene.js`; no credits, no
outside service. `scripts/business-app-or-pwa.json` is a full example.

Fields: `hook`, `scenes` (3 to 5), `end`, `cta`, `caption`, and `name` (written on the phone, default "העסק שלכם").
Every `text` is one short sentence in two lines, `\n` between them: the second line gets the accent colour.

| `view` | What happens | Fields |
|---|---|---|
| `gates` | the ball is stopped at one gate after another: obstacles, delays, stages | `items` 1-3, one word each |
| `layers` | a phone whose page floats out in layers and snaps together, then the ball taps it | `screen`: `site` (with `button`), `chat` (with `lines`, 2-4) or `search` |
| `home` | an icon lands on the phone's home screen, then benefits slide in with check marks | `items` 0-3, up to 2 words |
| `sort` | blocks drop onto two stands: a comparison, what belongs where | `left` and `right`, each `title` and `items` 1-3 |
| `stairs` | the ball bounces down numbered steps: questions, steps, tips | `items` 2-4, up to 3 words |

Pick the view that shows the idea of the sentence, and do not use the same one twice in a reel. The reel answers the
article's question, using only what the article says. Up to 32 seconds in all; if it is longer, drop an item or a scene.

The full render takes 35 to 45 minutes, so work in this order: `CHECK=1`, then stills of every scene
(`PREVIEW=1,4,8,...`; the check reads the headlines only, so look at the texts on the 3D objects yourself), then
`DRAFT=1` for the movement (about 3 minutes), and only then the full video. Run it in the background and wait for it.

A script fails when a text is too small, cut off, outside the safe area, or gone before it can be read.

## Nothing is posted twice

`ledger.js` keeps `posted.json` on the `social-log` branch (created on first use). A reel already posted to a
network is skipped there, also when a run is repeated. If it is unclear whether a post went out, it is not sent
again: check the network, and if it is missing delete its entry from the file and run again. If the list cannot be
read, nothing is posted. Test: `node --test content/social/ledger.test.js`

## One-time setup

Repository > Settings > Secrets and variables > Actions.

**Recommended: Windsor.ai, secret `WINDSOR_API_KEY`** (covers all three networks)

The Facebook Page, Instagram account and LinkedIn company page are already connected in Windsor.
1. windsor.ai > Team management: turn on **write actions** for the team (without it Windsor refuses to post).
2. Copy the team's API key (windsor.ai > account / API key) and save it as the secret `WINDSOR_API_KEY`.

Windsor needs each video at a public link, so the publish job first uploads the reels to the site with
the existing `HOSTINGER_API_TOKEN` (the same secret the site deploy uses). Runs from `main` upload to
sdmarketing.co.il, others to dev.sdmarketing.co.il.

With `WINDSOR_API_KEY` set, the tokens below are not needed. They are the fallback: posting straight
through each platform's own API.

**Fallback, Facebook + Instagram: secret `META_PAGE_TOKEN`**
1. developers.facebook.com > My Apps > Create app (type: Business). Development mode is enough
   while you are an admin of the Page.
2. Tools > Graph API Explorer: pick the app, "Get User Access Token" with
   `pages_show_list, pages_read_engagement, pages_manage_posts, publish_video, instagram_basic,
   instagram_content_publish, business_management`.
3. Exchange it for a long-lived token (Access Token Debugger > "Extend Access Token").
4. In the Explorer, with the long-lived token, call `me/accounts`: the `access_token` next to
   SD Marketing is the Page token. It does not expire. Save it as `META_PAGE_TOKEN`.

**Fallback, LinkedIn: secret `LINKEDIN_TOKEN`**
1. linkedin.com/developers > Create app, linked to the SDmarketing company page.
2. Products > request **Community Management API** (LinkedIn reviews this; it can take days).
3. Once approved: Auth > OAuth 2.0 tools > create a token with `w_organization_social`.
   It expires after 60 days, so replace the secret when it does.

**Variables** (defaults are already set in the workflow): `META_PAGE_ID`, `IG_USER_ID`,
`LINKEDIN_ORG_ID`; optional `META_API_VERSION` (default v23.0), `LINKEDIN_VERSION` (YYYYMM).

A network with neither Windsor nor its own token is skipped with a warning.

**Approval before posting (recommended at first):** Settings > Environments > New environment
`social` > Required reviewers > add yourself. Each run then renders the reels and waits; you watch
the previews in the run's artifacts and click Approve to post.
