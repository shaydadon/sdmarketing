<?php
// /sitemap.xml (see .htaccess): the generated sitemap.xml plus the articles approved in the hub.
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/articles-data.php';
require __DIR__ . '/includes/hub-articles.php';
header('Content-Type: application/xml; charset=utf-8');
$extra = '';
foreach (hub_articles(array_column($articles, 'slug')) as $a) {
    $extra .= '  <url><loc>https://' . $site['domain'] . '/articles/' . $a['slug'] . '</loc><lastmod>' . $a['updated'] . "</lastmod></url>\n";
}
echo str_replace('</urlset>', $extra . '</urlset>', (string) file_get_contents(__DIR__ . '/sitemap.xml'));
