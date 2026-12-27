<?php
// /sitemap.xml (see .htaccess): the generated sitemap.xml plus the articles approved in the hub.
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/hub-articles.php';
header('Content-Type: application/xml; charset=utf-8');
$root  = 'https://' . $site['domain'] . '/';
$extra = '';
foreach (['he' => '', 'en' => 'en/'] as $l => $prefix) {
    foreach (hub_articles($l) as $a) {
        $alt = '';
        if ($a['translated']) {
            foreach (['he' => '', 'en' => 'en/', 'x-default' => ''] as $h => $p) {
                $alt .= '<xhtml:link rel="alternate" hreflang="' . $h . '" href="' . $root . $p . 'articles/' . $a['slug'] . '"/>';
            }
        }
        $extra .= "  <url><loc>{$root}{$prefix}articles/{$a['slug']}</loc><lastmod>{$a['updated']}</lastmod>$alt</url>\n";
    }
}
echo str_replace('</urlset>', $extra . '</urlset>', (string) file_get_contents(__DIR__ . '/sitemap.xml'));
