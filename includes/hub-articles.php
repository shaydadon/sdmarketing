<?php
// Articles approved in the SD Marketing hub (the control center) go live from here, without a deploy.
// The hub saves each one as <slug>.json in hub-articles/, a folder next to the web root (never served,
// never touched by a deploy). English ones are in hub-articles/en/. An article in content/articles/ with the
// same slug and language wins. As with content/articles/, the same slug in both languages means a translation:
// both get hreflang and the language switcher links them.
// To take one off the site, delete its file.
//
// Fields: slug, title, meta_title, description, keyword, topic, published, image, image_alt, markdown.
// The Markdown is the same subset as in content/build-articles.py; everything is escaped, no raw HTML.

const HUB_FAQ = ['שאלות נפוצות', 'Frequently asked questions', 'FAQ'];

function hub_inline(string $text): string
{
    $prefix = $GLOBALS['hub_prefix'] ?? '';   // internal links always stay in the article's own language

    $out = e($text);
    $out = preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/u', function ($m) use ($prefix) {
        $href = preg_replace('#^https://sdmarketing\.co\.il(?=/|$)#', '', $m[2]);
        if (preg_match('#^https?://#', $href)) {
            return '<a href="' . $href . '" target="_blank" rel="noopener">' . $m[1] . '</a>';
        }
        // Internal links: a plain path on this site. Anything else stays as text.
        return preg_match('#^/?[a-z0-9/-]*(\#[a-z0-9-]+)?$#', $href)
            ? '<a href="{BASE}' . $prefix . preg_replace('#^/?(en(/|$))?/*#', '', $href) . '">' . $m[1] . '</a>' : $m[1];
    }, $out);
    return preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $out);
}

/** Markdown body to [html, toc, faq]. */
function hub_render(string $md): array
{
    $html = $toc = $faq = [];
    $list = null;      // [tag, items]
    $para = [];
    $in_faq = false;
    $q = null;
    $flush = function () use (&$html, &$list, &$para) {
        if ($para) {
            $html[] = '<p>' . hub_inline(implode(' ', $para)) . '</p>';
            $para = [];
        }
        if ($list) {
            $html[] = "<$list[0]><li>" . implode('</li><li>', array_map('hub_inline', $list[1])) . "</li></$list[0]>";
            $list = null;
        }
    };
    foreach (preg_split('/\R/u', $md) as $line) {
        $line = trim($line);
        if ($line === '' || preg_match('/^-{3,}$/', $line)) {
            $flush();
        } elseif (preg_match('/^# /', $line)) {
            continue;      // the title is its own field
        } elseif (preg_match('/^#{2,4}\s+(.+)$/u', $line, $m)) {
            $flush();
            $text = trim(str_replace('**', '', $m[1]));
            if (str_starts_with($line, '## ') || !$in_faq) {
                $in_faq = in_array($text, HUB_FAQ, true);
            }
            if ($in_faq) {
                $q = in_array($text, HUB_FAQ, true) ? null : $text;
            } elseif (str_starts_with($line, '## ')) {
                $id = 'part-' . (count($toc) + 1);
                $toc[] = ['id' => $id, 'text' => $text];
                $html[] = "<h2 id=\"$id\">" . hub_inline($text) . '</h2>';
            } else {
                $html[] = '<h3>' . hub_inline($text) . '</h3>';
            }
        } elseif ($in_faq) {
            if (preg_match('/^\*\*(.+?)\*\*$/u', $line, $m)) {
                $q = $m[1];
            } elseif ($q !== null) {
                $faq[] = ['q' => $q, 'a_html' => hub_inline($line),
                          'a_text' => str_replace('**', '', preg_replace('/\[([^\]]+)\]\([^)]+\)/u', '$1', $line))];
                $q = null;
            } elseif ($faq) {
                $k = count($faq) - 1;
                $faq[$k]['a_html'] .= ' ' . hub_inline($line);
                $faq[$k]['a_text'] .= ' ' . str_replace('**', '', preg_replace('/\[([^\]]+)\]\([^)]+\)/u', '$1', $line));
            }
        } elseif (preg_match('/^(?:([-*•])|\d+[.)])\s+(.+)$/u', $line, $m)) {
            $tag = $m[1] !== '' ? 'ul' : 'ol';
            if ($para || ($list && $list[0] !== $tag)) {
                $flush();
            }
            $list ??= [$tag, []];
            $list[1][] = $m[2];
        } else {
            if ($list) {
                $flush();
            }
            $para[] = $line;
        }
    }
    $flush();
    return [implode("\n", $html), $toc, $faq];
}

/** Slugs of the articles in content/articles/, per language (read as text: the data files both set $articles). */
function hub_site_slugs(string $lang): array
{
    preg_match_all("/^        'slug' => '([a-z0-9-]+)',$/m", (string) file_get_contents(__DIR__ . ($lang === 'en' ? '/en' : '') . '/articles-data.php'), $m);
    return $m[1];
}

function hub_files(string $lang): array
{
    $dir = getenv('HUB_ARTICLES_DIR') ?: dirname(__DIR__, 2) . '/hub-articles';
    return glob($dir . ($lang === 'en' ? '/en' : '') . '/*.json') ?: [];
}

/** @return array<int, array> the hub's articles in one language, in the shape of includes/articles-data.php */
function hub_articles(string $lang = 'he'): array
{
    $en = $lang === 'en';
    $GLOBALS['hub_prefix'] = $en ? 'en/' : '';
    $taken = hub_site_slugs($lang);
    $other = $en ? 'he' : 'en';
    $twins = array_merge(hub_site_slugs($other), array_map(fn($f) => basename($f, '.json'), hub_files($other)));
    $topics = [
        'seo'         => ['services#seo', 'seo-for-small-business'],
        'automations' => ['services#automations', 'small-business-automations'],
        'websites'    => ['services#websites', 'landing-page'],
        'pwa'         => ['services#pwa', 'pwa-vs-app-store'],
        'campaigns'   => ['services#campaigns', 'conversion-tracking'],
    ];
    $out = [];
    foreach (hub_files($lang) as $file) {
        $a = json_decode((string) @file_get_contents($file), true);
        if (!is_array($a)) {
            continue;
        }
        $s = fn(string $k): string => is_string($a[$k] ?? null) ? trim($a[$k]) : '';
        $slug = $s('slug');
        if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $slug) || $slug !== basename($file, '.json') || in_array($slug, $taken, true) || $s('title') === ''
            || $s('markdown') === '' || !preg_match('/^\d{4}-\d\d-\d\d$/', $s('published'))) {
            continue;
        }
        $topic = isset($topics[$s('topic')]) ? $s('topic') : 'websites';
        [$service, $cover] = $topics[$topic];
        $image = $s('image');
        if (!preg_match('#^media/articles/[a-z0-9-]+\.(webp|jpg|png)$#', $image)) {
            $image = 'assets/img/articles/' . ($en ? 'en/' : '') . "$cover.webp";
        }
        [$html, $toc, $faq] = hub_render($a['markdown']);
        $out[] = [
            'slug' => $slug,
            'title' => $s('title'),
            'meta_title' => $s('meta_title') ?: $s('title'),
            'description' => $s('description'),
            'keyword' => $s('keyword'),
            'type' => $en ? 'Guide' : 'מדריך',
            'service' => $service,
            'topic' => $topic,
            'published' => $s('published'),
            'updated' => preg_match('/^\d{4}-\d\d-\d\d$/', $s('updated')) ? $s('updated') : $s('published'),
            'image' => $image,
            'image_alt' => $s('image_alt') ?: $s('title'),
            'minutes' => max(2, (int) round(count(preg_split('/\s+/u', $a['markdown'])) / ($en ? 230 : 170))),
            'html' => $html,
            'toc' => $toc,
            'faq' => $faq,
            'cta_html' => $en
                ? '<strong>Want to know what fits your business?</strong> Send me a short WhatsApp message and I will reply with one idea you can start from. <a href="{BASE}en/' . $service . '">More about this service</a>.'
                : '<strong>רוצים לבדוק מה מתאים לעסק שלכם?</strong> שלחו לי הודעה קצרה בוואטסאפ, ואחזור עם רעיון אחד שאפשר להתחיל ממנו. <a href="{BASE}' . $service . '">לפרטים על השירות</a>.',
            'translated' => in_array($slug, $twins, true),
        ];
    }
    return $out;
}
