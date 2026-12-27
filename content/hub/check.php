<?php
// Read-only check of sdmarketing.co.il, run on its own server from the web root: php ../hub-tools/check.php index|links|audit [base64 JSON]
// It changes nothing. Prints @@{json}@@. Installed next to the web root as hub-tools/check.php; used by the hub.
const SITE = 'https://sdmarketing.co.il';
error_reporting(0);
$mode = $argv[1] ?? 'index';
$arg = json_decode(base64_decode($argv[2] ?? ''), true) ?: [];
function out($v) { echo '@@' . json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . '@@'; exit; }
function fetch_all(array $urls, bool $follow, int $sec = 10): array {
    $res = []; $q = array_values(array_unique($urls)); $mh = curl_multi_init(); $live = []; $t0 = microtime(true);
    while ($q || $live) {
        while ($q && count($live) < 8) {
            $u = array_shift($q); $c = curl_init($u);
            curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => $follow, CURLOPT_MAXREDIRS => 4, CURLOPT_TIMEOUT => 7, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; SDmarketing link check)', CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS]);
            curl_multi_add_handle($mh, $c); $live[(int) $c] = [$c, $u];
        }
        curl_multi_exec($mh, $n); curl_multi_select($mh, 0.2);
        while ($i = curl_multi_info_read($mh)) {
            $c = $i['handle']; $u = $live[(int) $c][1];
            $res[$u] = ['code' => (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE), 'err' => $i['result'], 'to' => curl_getinfo($c, CURLINFO_REDIRECT_URL), 'body' => (string) curl_multi_getcontent($c)];
            curl_multi_remove_handle($mh, $c); unset($live[(int) $c]);
        }
        if (microtime(true) - $t0 > $sec) { break; }
    }
    return $res;
}
function inside(string $h): ?string {   // internal link -> path, else null
    if (str_starts_with($h, SITE)) { $h = substr($h, strlen(SITE)) ?: '/'; }
    return str_starts_with($h, '/') && !str_starts_with($h, '//') ? $h : null;
}
function ids(string $html): array { preg_match_all('/\sid="([^"]+)"/', $html, $m); return $m[1]; }
function hub(string $dir): array {
    $o = [];
    foreach (glob($dir . '/*.json') ?: [] as $f) { $a = json_decode(file_get_contents($f), true); if (is_array($a) && !empty($a['slug'])) { $o[] = $a; } }
    return $o;
}
function index_all(): array {
    $r = [];
    foreach (['he' => ['includes/articles-data.php', '../hub-articles'], 'en' => ['includes/en/articles-data.php', '../hub-articles/en']] as $l => [$file, $dir]) {
        $articles = []; include getcwd() . '/' . $file; $r[$l] = [];
        foreach ([[$articles, false], [hub($dir), true]] as [$list, $hub]) {
            foreach ($list as $a) {
                if (!in_array($a['slug'], array_column($r[$l], 'slug'), true)) {
                    $r[$l][] = ['slug' => $a['slug'], 'title' => $a['title'], 'keyword' => $a['keyword'] ?? '', 'description' => $a['description'] ?? '', 'topic' => $a['topic'] ?? '', 'published' => $a['published'] ?? '', 'hub' => $hub];
                }
            }
        }
    }
    return $r;
}
if ($mode === 'index') { out(index_all()); }
if ($mode === 'links') {
    $in = $ext = [];
    foreach (array_slice($arg, 0, 60) as $u) { $p = inside((string) $u); if ($p !== null) { $in[$u] = $p; } elseif (preg_match('#^https?://#', $u)) { $ext[] = $u; } }
    $a = fetch_all(array_map(fn($p) => SITE . strtok($p, '#'), $in), false, 7); $b = fetch_all($ext, true, 10); $bad = [];
    foreach ($in as $u => $p) {
        $x = $a[SITE . strtok($p, '#')] ?? null; $f = parse_url($p, PHP_URL_FRAGMENT);
        if (!$x) { continue; }
        if ($x['code'] !== 200) { $bad[] = [$u, $x['code'] >= 300 && $x['code'] < 400 ? 'redirect' : 'missing']; }
        elseif ($f && !in_array($f, ids($x['body']), true)) { $bad[] = [$u, 'anchor']; }
    }
    foreach ($b as $u => $x) { if (in_array($x['code'], [404, 410], true) || $x['err'] === CURLE_COULDNT_RESOLVE_HOST) { $bad[] = [$u, 'missing']; } }
    out(['bad' => $bad, 'checked' => count($a) + count($b)]);
}
// audit: every page in the sitemap, in both languages
$sm = fetch_all([SITE . '/sitemap.xml?t=' . time()], false); preg_match_all('#<loc>([^<]+)</loc>#', reset($sm)['body'], $m);
$pages = array_unique($m[1]); $got = fetch_all($pages, false, 9); $issues = []; $ext = []; $links = []; $twin = []; $titles = [];
$add = function (string $type, string $page, string $x = '') use (&$issues) { $issues[$type . $page . $x] = [$type, $page, $x]; };
foreach ($pages as $u) {
    $p = inside($u); $g = $got[$u] ?? null;
    if (!$g || !$g['code']) { $add('unchecked', $p); continue; }
    if ($g['code'] !== 200) { $add('down', $p, (string) $g['code']); continue; }
    $en = (bool) preg_match('#^/en(/|$)#', $p); $d = new DOMDocument(); $d->loadHTML('<?xml encoding="utf-8">' . $g['body']); $x = new DOMXPath($d);
    $L = $x->evaluate('string(/html/@lang)'); if ($L !== ($en ? 'en' : 'he')) { $add('lang', $p, $L); }
    $can = $x->evaluate('string(//link[@rel="canonical"]/@href)'); if (rtrim($can, '/') !== rtrim($u, '/')) { $add('canonical', $p, $can); }
    $twin[$p] = inside($x->evaluate('string(//link[@rel="alternate"][@hreflang="' . ($en ? 'he' : 'en') . '"]/@href)') ?: 'x');
    $t = trim($x->evaluate('string(//title)')); if (isset($titles[$t])) { $add('title', $p, $titles[$t]); } $titles[$t] = $p;
    $body = $x->query('//*[contains(concat(" ",@class," ")," post-body ")]')->item(0);
    if ($body) {
        $tx = $body->textContent; $h = preg_match_all('/\p{Hebrew}/u', $tx); $e = preg_match_all('/[A-Za-z]/', $tx);
        if (!$en && $h < $e) { $add('english_in_hebrew', $p); } if ($en && $h > $e * .1) { $add('hebrew_in_english', $p); }
        if (str_contains($x->evaluate('string(//article)'), 'להשלים')) { $add('placeholder', $p); }
    }
    foreach ($x->query('//a[@href]') as $a) {
        $h = trim($a->getAttribute('href')); $sw = str_contains($a->getAttribute('class'), 'lang-switch') || $a->hasAttribute('hreflang');
        if ($h === '' || preg_match('/^(mailto|tel|javascript):/', $h) || $h === '#') { continue; }
        $q = $h[0] === '#' ? $p . $h : inside($h);
        if ($q === null) { if (!str_contains($h, 'wa.me')) { $ext[$h] = $p; } continue; }
        $links[$q][$p] = 1;
        if (!$sw && !str_starts_with($q, '/assets/') && !str_starts_with($q, '/media/')) { $toEn = (bool) preg_match('#^/en(/|$|\#)#', $q); if ($toEn !== $en) { $add($en ? 'to_hebrew' : 'to_english', $p, $q); } }
    }
}
foreach ($twin as $p => $t) {
    if ($t === null) { if (preg_match('#/articles/#', $p)) { $add('no_twin', $p); } }
    elseif (($twin[$t] ?? null) !== $p) { $add('twin', $p, $t); }
}
$known = []; foreach ($pages as $u) { $known[inside($u)] = $got[$u] ?? null; }
$rest = []; foreach ($links as $q => $_) { $b = strtok($q, '#'); if (!array_key_exists($b, $known)) { $rest[] = SITE . $b; } }
$more = fetch_all($rest, false, 4); foreach ($more as $u => $g) { $known[inside($u)] = $g; }
foreach ($links as $q => $from) {
    $g = $known[strtok($q, '#')] ?? null; if (!$g || !$g['code']) { continue; } $f = parse_url($q, PHP_URL_FRAGMENT); $s = array_key_first($from);
    if ($g['code'] >= 400) { $add('broken', $s, $q); } elseif ($g['code'] >= 300) { $add('redirect', $s, $q); } elseif ($f && !in_array(rawurldecode($f), ids($g['body']), true)) { $add('anchor', $s, $q); }
}
out(['pages' => count($pages), 'links' => count($links), 'issues' => array_slice(array_values($issues), 0, 80), 'external' => $ext, 'index' => index_all()]);
