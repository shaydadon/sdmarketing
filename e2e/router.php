<?php
// Router for the PHP dev server used by the tests: mirrors the clean-URL rules in /.htaccess,
// which the built-in server does not read.  php -S localhost:8790 -t <root> e2e/router.php
$root = dirname(__DIR__);
$uri  = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$qs   = $_SERVER['QUERY_STRING'] ?? '';
$get  = in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true);
$pages = 'services|automations|projects|articles|about|contact|terms|privacy|accessibility';

function redirect(string $to): void
{
    header('Location: ' . $to, true, 301);
    exit;
}

function serve(string $script, string $root): void
{
    $_SERVER['SCRIPT_NAME'] = '/' . $script;
    $_SERVER['SCRIPT_FILENAME'] = $root . '/' . $script;
    chdir($root);
    require $root . '/' . $script;
    exit;
}

// Old addresses -> clean ones (301), like .htaccess
if (preg_match('#^/(en/)?demos(\.php)?/?$#', $uri, $m)) {
    redirect('/' . ($m[1] ?? '') . 'automations');
}
if ($get && $uri === '/index.php') {
    redirect('/' . ($qs !== '' ? '?' . $qs : ''));
}
if ($get && $uri === '/article.php' && preg_match('/^slug=([a-z0-9-]+)$/', $qs, $m)) {
    redirect('/articles/' . $m[1]);
}
if ($get && preg_match('#^/(' . $pages . ')\.php$#', $uri, $m)) {
    redirect('/' . $m[1] . ($qs !== '' ? '?' . $qs : ''));
}
if ($get && $uri === '/en/index.php') {
    redirect('/en/' . ($qs !== '' ? '?' . $qs : ''));
}
if ($get && $uri === '/en/article.php' && preg_match('/^slug=([a-z0-9-]+)$/', $qs, $m)) {
    redirect('/en/articles/' . $m[1]);
}
if ($get && preg_match('#^/en/(services|projects|articles|about|contact|terms|privacy|accessibility)\.php$#', $uri, $m)) {
    redirect('/en/' . $m[1] . ($qs !== '' ? '?' . $qs : ''));
}
if ($get && $uri === '/en') {
    redirect('/en/');   // Apache adds the slash to a directory (DirectorySlash)
}
if ($get && $uri !== '/' && str_ends_with($uri, '/') && !is_dir($root . $uri)) {
    redirect(rtrim($uri, '/'));
}

// Clean address -> PHP file
// Landing-page concepts are plain HTML: /concepts/<name> -> concepts/<name>.html
if (preg_match('#^/concepts/([a-z0-9-]+)$#', $uri, $m) && is_file("$root/concepts/{$m[1]}.html")) {
    header('Content-Type: text/html; charset=utf-8');
    readfile("$root/concepts/{$m[1]}.html");
    exit;
}
if (preg_match('#^/articles/([a-z0-9-]+)$#', $uri, $m)) {
    $_GET['slug'] = $m[1];
    serve('article.php', $root);
}
if (preg_match('#^/en/articles/([a-z0-9-]+)$#', $uri, $m)) {
    $_GET['slug'] = $m[1];
    serve('en/article.php', $root);
}
if (preg_match('#^/([a-z]+)$#', $uri, $m) && is_file("$root/{$m[1]}.php")) {
    serve($m[1] . '.php', $root);
}
if (preg_match('#^/en/([a-z]+)$#', $uri, $m) && is_file("$root/en/{$m[1]}.php")) {
    serve('en/' . $m[1] . '.php', $root);
}
if ($uri === '/en/') {
    serve('en/index.php', $root);
}
if ($uri === '/') {
    serve('index.php', $root);
}

// Real files (assets, .php called directly by POST) are served as they are
if (is_file($root . $uri)) {
    if (str_ends_with($uri, '.php')) {
        serve(ltrim($uri, '/'), $root);
    }
    return false;
}

http_response_code(404);
serve('404.php', $root);
