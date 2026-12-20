#!/usr/bin/env python3
"""Turn a published article into reel scripts and post captions.

    python3 content/social/build-reels.py <out-dir> <article.md> [<article.md> ...]

For every article it writes <out-dir>/<lang>-<slug>-<n>.json, one per reel (content/social/config.json
sets how many), each holding the scenes the renderer draws and the caption each network posts.
An article with content/social/scripts/<slug>.json gets the reels written there, each in its own look
(content/social/styles/). Without one, everything comes from the article itself (title, meta description,
## headings, FAQ, cover image), so a reel never says anything the article does not. Front matter `social: off` skips an article.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CFG = json.load(open(os.path.join(ROOT, 'content', 'social', 'config.json'), encoding='utf-8'))
STYLES = ('chat', 'type', 'notebook', 'split', 'screen')
SCRIPTS = os.path.join(ROOT, 'content', 'social', 'scripts')
SITE = CFG.get('site', 'https://sdmarketing.co.il').rstrip('/')

TOPICS = {
    'en': {'seo': 'SEO', 'automations': 'Automation and chatbots', 'websites': 'Websites and landing pages',
           'pwa': 'Apps', 'campaigns': 'Ads and measurement'},
    'he': {'seo': 'קידום אורגני', 'automations': 'אוטומציות וצ׳אטבוטים', 'websites': 'אתרים ודפי נחיתה',
           'pwa': 'אפליקציות', 'campaigns': 'קמפיינים ומדידה'},
}
TXT = {
    'en': {'faq': 'Frequently asked questions', 'skip': ('Sources', 'Frequently asked questions'),
           'inside': 'In the article', 'points_title': "What's inside:", 'qs_eyebrow': 'Questions I get asked',
           'qs_hook': '{n} questions about<br><em>{kw}</em>', 'qs_sub': 'Short answers. The full guide is on the site.',
           'cta_eyebrow': 'Read the full article', 'cta_title': 'The full guide<br><em>is on the site.</em>',
           'cta_btn': 'sdmarketing.co.il', 'more': 'Full article', 'q': 'Q', 'a': 'A'},
    'he': {'faq': 'שאלות נפוצות', 'skip': ('מקורות', 'שאלות נפוצות'),
           'inside': 'במאמר', 'points_title': 'מה תמצאו בפנים:', 'qs_eyebrow': 'שאלות שאני נשאל',
           'qs_hook': '{n} שאלות על<br><em>{kw}</em>', 'qs_sub': 'תשובות קצרות. המדריך המלא באתר.',
           'cta_eyebrow': 'למאמר המלא', 'cta_title': 'המדריך המלא<br><em>מחכה באתר.</em>',
           'cta_btn': 'sdmarketing.co.il', 'more': 'למאמר המלא', 'q': 'ש', 'a': 'ת'},
}


def plain(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    return s.replace('**', '').strip()


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def parse(path):
    raw = open(path, encoding='utf-8').read()
    _, fm, body = raw.split('---', 2)
    meta = {}
    for line in fm.strip().splitlines():
        if ':' in line:
            k, v = line.split(':', 1)
            meta[k.strip()] = v.strip()
    lang = 'en' if os.sep + 'en' + os.sep in path else 'he'
    t = TXT[lang]
    lines = body.splitlines()
    title = next((l[2:].strip() for l in lines if l.startswith('# ')), meta.get('title', ''))
    heads = [re.sub(r'^(Step|צעד)\s*\d+\s*[:.]\s*', '', plain(l[3:])) for l in lines
             if l.startswith('## ') and plain(l[3:]) not in t['skip']]
    faq = []
    if f'## {t["faq"]}' in lines:
        k = lines.index(f'## {t["faq"]}')
        rest = []
        for l in lines[k + 1:]:
            if l.strip() == '---':
                break
            if l.strip():
                rest.append(l.strip())
        for j in range(0, len(rest) - 1, 2):
            if rest[j].startswith('**'):
                faq.append({'q': plain(rest[j]), 'a': plain(rest[j + 1])})
    return lang, meta, title, heads, faq


def first_sentences(text, limit=150):
    out = ''
    for s in re.split(r'(?<=[.?!])\s+', text):
        if len(out) + len(s) > limit and out:
            break
        out = (out + ' ' + s).strip()
    return out


def short_sub(text, lang, title=''):
    # A hook has ~3 s: keep the sub only when it is short enough to read (14 words EN / 12 HE)
    # and says something the title does not
    s = first_sentences(text, 110)
    if s.rstrip('?.! ').lower() in title.lower():
        return ''
    return esc(s) if len(s.split()) <= (14 if lang == 'en' else 12) else ''


def hook_title(title):
    # "Main: second part" -> main line plus a highlighted second line
    if ':' in title:
        a, b = title.split(':', 1)
        return f'{esc(a.strip())}<br><em>{esc(b.strip())}</em>'
    return esc(title)


def script_for(slug):
    path = os.path.join(SCRIPTS, slug + '.json')
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else None


def previous_styles(path):
    """Styles used by the article numbered just before this one."""
    files = sorted(f for f in glob.glob(os.path.join(ROOT, 'content', 'articles', '[0-9][0-9]-*.md'))
                   if not os.path.basename(f).startswith('00-') and os.path.basename(f)[:2] < os.path.basename(path)[:2])
    script = script_for(parse(files[-1])[1]['slug']) if files else None
    return {r.get('style') for r in script['he']} if script else set()


def check_script(slug, script, before):
    """Problems that stop a script from being used."""
    bad = []
    styles = {l: [r.get('style') for r in script.get(l, [])] for l in ('he', 'en')}
    if not styles['he'] or styles['he'] != styles['en']:
        bad.append('Hebrew and English need the same styles in the same order')
    if len(set(styles['he'])) < len(styles['he']):
        bad.append('a style appears twice')
    for s in styles['he'] + styles['en']:
        if s not in STYLES:
            bad.append(f'unknown style {s}')
    if set(styles['he']) & before:
        bad.append(f"the article before this one already used {', '.join(sorted(set(styles['he']) & before))}")
    if any(not r.get('caption', '').strip() for l in ('he', 'en') for r in script.get(l, [])):
        bad.append('a caption is missing')
    if bad:
        sys.exit(f'content/social/scripts/{slug}.json:\n- ' + '\n- '.join(bad))


def reels_for(path):
    lang, meta, title, heads, faq = parse(path)
    if meta.get('social', '').lower() in ('off', 'no', 'false') or lang not in CFG.get('languages', ['he', 'en']):
        return []
    t = TXT[lang]
    slug = meta['slug']
    url = f"{SITE}/{'en/' if lang == 'en' else ''}articles/{slug}"
    cover = os.path.join(ROOT, 'assets', 'img', 'articles', *(['en'] if lang == 'en' else []), slug + '.webp')
    topic = TOPICS[lang].get(meta.get('topic', ''), '')
    tags = CFG.get('hashtags', {}).get(lang, '')
    # The pill shows the short domain; the full article link goes in the post caption.
    cta = {'eyebrow': t['cta_eyebrow'], 'title': t['cta_title'], 'url': SITE.replace('https://', ''),
           'cover': cover if os.path.exists(cover) else None}
    base = {'lang': lang, 'slug': slug, 'url': url, 'title': title}

    script = script_for(slug)
    if script:
        check_script(slug, script, previous_styles(path))
        return [dict(base, n=i + 1, style=r['style'], script={k: v for k, v in r.items() if k not in ('style', 'caption')},
                     caption=f"{r['caption']}\n\n{t['more']}: {url}" + (f"\n\n{tags}" if tags else ''))
                for i, r in enumerate(script[lang])]

    # Reel 1: the article's main points (its ## headings)
    points = heads[:4]
    r1 = dict(base, n=1, scenes=[
        {'type': 'hook', 'eyebrow': topic, 'title': hook_title(title), 'sub': short_sub(meta.get('meta_description', ''), lang, title)},
        {'type': 'list', 'eyebrow': t['inside'], 'title': esc(t['points_title']), 'items': [esc(p) for p in points]},
        dict(cta, type='cta'),
    ])
    r1['caption'] = f"{title}\n\n{meta.get('meta_description', '')}\n\n{t['more']}: {url}" + (f"\n\n{tags}" if tags else '')

    # Reel 2: questions and answers from the article's FAQ (falls back to the remaining headings)
    if len(faq) >= 2:
        qs = faq[:3]
        kw = meta.get('primary_keyword', title)
        r2_scenes = [{'type': 'hook', 'eyebrow': t['qs_eyebrow'],
                      'title': t['qs_hook'].format(n=len(qs), kw=esc(kw)), 'sub': esc(t['qs_sub'])}]
        r2_scenes += [{'type': 'qa', 'q': esc(x['q']), 'a': esc(first_sentences(x['a'], 140)), 'i': i + 1, 'of': len(qs)}
                      for i, x in enumerate(qs)]
        first = qs[0]
        cap = f"{first['q']}\n\n{first['a']}\n\n{t['more']}: {url}"
    else:
        rest = heads[4:8] or heads[:4]
        r2_scenes = [{'type': 'hook', 'eyebrow': topic, 'title': hook_title(title), 'sub': ''},
                     {'type': 'list', 'eyebrow': t['inside'], 'title': esc(t['points_title']), 'items': [esc(p) for p in rest]}]
        cap = f"{title}\n\n{t['more']}: {url}"
    r2 = dict(base, n=2, scenes=r2_scenes + [dict(cta, type='cta')])
    r2['caption'] = cap + (f"\n\n{tags}" if tags else '')
    return [r1, r2][:max(1, int(CFG.get('reels_per_article', 2)))]


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for path in sys.argv[2:]:
        for r in reels_for(path):
            f = os.path.join(out, f"{r['lang']}-{r['slug']}-{r['n']}.json")
            json.dump(r, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print(f)


if __name__ == '__main__':
    main()
