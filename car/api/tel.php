<?php
// Proxy zur tel.search.ch API – hält den API-Key serverseitig.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) fail(500, 'config.php fehlt (siehe config.sample.php).');
$cfg = require $cfgFile;
$key = $cfg['tel_search_key'] ?? '';
if ($key === '' || str_contains($key, 'HIER_')) fail(500, 'Kein tel.search.ch API-Key konfiguriert.');

$was = trim((string)($_GET['was'] ?? ''));
$wo  = trim((string)($_GET['wo'] ?? ''));
if ($was === '' || mb_strlen($was) > 100 || mb_strlen($wo) > 100) fail(400, 'Ungültige Suche.');

$url = ($cfg['api_url'] ?? 'https://tel.search.ch/api/') . '?' . http_build_query([
    'was' => $was, 'wo' => $wo, 'key' => $key, 'maxnum' => 10, 'lang' => 'de',
]);

$xml = false;
if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_USERAGENT => 'car-lookup/1.0']);
    $xml = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($status >= 400) $xml = false;
} else {
    $xml = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 10]]));
}
if ($xml === false || $xml === '') fail(502, 'tel.search.ch nicht erreichbar.');

libxml_use_internal_errors(true);
$feed = simplexml_load_string($xml);
if ($feed === false) fail(502, 'Unerwartete Antwort von tel.search.ch.');

$results = [];
foreach ($feed->entry as $entry) {
    $t = $entry->children('tel', true);
    $name = trim(implode(' ', array_filter([(string)$t->firstname, (string)$t->name])));
    if ($name === '') $name = (string)$entry->title;
    $street = trim((string)$t->street . ' ' . (string)$t->streetno);
    $city = trim((string)$t->zip . ' ' . (string)$t->city);
    $results[] = [
        'name'    => $name,
        'address' => trim($street . ($street && $city ? ', ' : '') . $city),
        'phone'   => (string)$t->phone,
    ];
}
echo json_encode(['results' => $results], JSON_UNESCAPED_UNICODE);
