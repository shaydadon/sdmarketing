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
       5. publish.js       posts each reel with its caption and the article link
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

## One-time setup

Repository > Settings > Secrets and variables > Actions.

**Facebook + Instagram: secret `META_PAGE_TOKEN`**
1. developers.facebook.com > My Apps > Create app (type: Business). Development mode is enough
   while you are an admin of the Page.
2. Tools > Graph API Explorer: pick the app, "Get User Access Token" with
   `pages_show_list, pages_read_engagement, pages_manage_posts, publish_video, instagram_basic,
   instagram_content_publish, business_management`.
3. Exchange it for a long-lived token (Access Token Debugger > "Extend Access Token").
4. In the Explorer, with the long-lived token, call `me/accounts`: the `access_token` next to
   SD Marketing is the Page token. It does not expire. Save it as `META_PAGE_TOKEN`.

**LinkedIn: secret `LINKEDIN_TOKEN`**
1. linkedin.com/developers > Create app, linked to the SDmarketing company page.
2. Products > request **Community Management API** (LinkedIn reviews this; it can take days).
3. Once approved: Auth > OAuth 2.0 tools > create a token with `w_organization_social`.
   It expires after 60 days, so replace the secret when it does.

**Variables** (defaults are already set in the workflow): `META_PAGE_ID`, `IG_USER_ID`,
`LINKEDIN_ORG_ID`; optional `META_API_VERSION` (default v23.0), `LINKEDIN_VERSION` (YYYYMM).

A network with no secret is skipped with a warning, so you can start with Facebook and Instagram only.

**Approval before posting (recommended at first):** Settings > Environments > New environment
`social` > Required reviewers > add yourself. Each run then renders the reels and waits; you watch
the previews in the run's artifacts and click Approve to post.
