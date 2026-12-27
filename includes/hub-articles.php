<?php
// Articles approved in the SD Marketing hub (the control center) go live from here, without a deploy.
// The hub saves each one as <slug>.json in hub-articles/, a folder next to the web root (never served,
// never touched by a deploy). Hebrew only. An article in content/articles/ with the same slug wins.
// To take one off the site, delete its file.
//
// Fields: slug, title, meta_title, description, keyword, topic, published, image, image_alt, markdown.
// The Markdown is the same subset as in content/build-articles.py; everything is escaped, no raw HTML.

function hub_inline(string $text): string
{
    $out = e($text);
    $out = preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/u', function ($m) {
        $href = $m[2];
        if (preg_match('#^https?://#', $href)) {
            return '<a href="' . $href . '" target="_blank" rel="noopener">' . $m[1] . '</a>';
        }
        // Internal links: a plain path on this site. Anything else stays as text.
        return preg_match('#^/?[a-z0-9/-]*(\#[a-z0-9-]+)?$#', $href)
            ? '<a href="{BASE}' . ltrim($href, '/') . '">' . $m[1] . '</a>' : $m[1];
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
                $in_faq = $text === 'שאלות נפוצות';
            }
            if ($in_faq) {
                $q = $text === 'שאלות נפוצות' ? null : $text;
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

/** @return array<int, array> the hub's articles, in the shape of includes/articles-data.php */
function hub_articles(array $taken = []): array
{
    $dir = getenv('HUB_ARTICLES_DIR') ?: dirname(__DIR__, 2) . '/hub-articles';
    $topics = [
        'seo'         => ['services#seo', 'seo-for-small-business'],
        'automations' => ['services#automations', 'small-business-automations'],
        'websites'    => ['services#websites', 'landing-page'],
        'pwa'         => ['services#pwa', 'pwa-vs-app-store'],
        'campaigns'   => ['services#campaigns', 'conversion-tracking'],
    ];
    $out = [];
    foreach (glob($dir . '/*.json') ?: [] as $file) {
        $a = json_decode((string) @file_get_contents($file), true);
        if (!is_array($a)) {
            continue;
        }
        $s = fn(string $k): string => is_string($a[$k] ?? null) ? trim($a[$k]) : '';
        $slug = $s('slug');
        if (!preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/', $slug) || in_array($slug, $taken, true) || $s('title') === ''
            || $s('markdown') === '' || !preg_match('/^\d{4}-\d\d-\d\d$/', $s('published'))) {
            continue;
        }
        $topic = isset($topics[$s('topic')]) ? $s('topic') : 'websites';
        [$service, $cover] = $topics[$topic];
        $image = $s('image');
        if (!preg_match('#^media/articles/[a-z0-9-]+\.(webp|jpg|png)$#', $image)) {
            $image = "assets/img/articles/$cover.webp";
        }
        [$html, $toc, $faq] = hub_render($a['markdown']);
        $out[] = [
            'slug' => $slug,
            'title' => $s('title'),
            'meta_title' => $s('meta_title') ?: $s('title'),
            'description' => $s('description'),
            'keyword' => $s('keyword'),
            'type' => 'מדריך',
            'service' => $service,
            'topic' => $topic,
            'published' => $s('published'),
            'updated' => preg_match('/^\d{4}-\d\d-\d\d$/', $s('updated')) ? $s('updated') : $s('published'),
            'image' => $image,
            'image_alt' => $s('image_alt') ?: $s('title'),
            'minutes' => max(2, (int) round(count(preg_split('/\s+/u', $a['markdown'])) / 170)),
            'html' => $html,
            'toc' => $toc,
            'faq' => $faq,
            'cta_html' => '<strong>רוצים לבדוק מה מתאים לעסק שלכם?</strong> שלחו לי הודעה קצרה בוואטסאפ, ואחזור עם רעיון אחד שאפשר להתחיל ממנו. <a href="{BASE}' . $service . '">לפרטים על השירות</a>.',
            'translated' => false,
        ];
    }
    return $out;
}
