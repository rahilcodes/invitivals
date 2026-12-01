<?php
/* Duas for Shifa & Mohammad Umair (the family invitation's "Dua for the Couple", client 1 Dec 2026).
 *
 *   POST dua.php  (JSON {dua, couple, sentAt})  → appends one JSON line to data/duas.php, answers {ok:true} (ok means STORED)
 *   GET  dua.php?key=ADMIN_KEY                  → the family reads every dua, newest first
 *
 * data/ sits next to this file, is closed to the web by its own .htaccess, and the duas file is itself a .php that
 * exits on its first line. ADMIN_KEY comes from dua.secret.php (next to this file, never in git). Never truncate data/. */
$__k = is_file(__DIR__ . '/dua.secret.php') ? (include __DIR__ . '/dua.secret.php') : '';
define('ADMIN_KEY', is_string($__k) ? $__k : '');
const DATA_DIR = __DIR__ . '/data';
const DATA_FILE = DATA_DIR . '/duas.php';
const GUARD = "<?php exit; ?>\n";

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function reply($code, $body) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}
function rows() {
    $rows = [];
    $text = file_exists(DATA_FILE) ? file_get_contents(DATA_FILE) : '';
    foreach (preg_split('/\R/', (string)$text) as $l) {
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (is_array($r)) $rows[] = $r;
    }
    return $rows;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true);
    if (!is_array($in)) reply(400, ['ok' => false, 'error' => 'The dua could not be read']);
    $dua = is_string($in['dua'] ?? null) ? trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $in['dua']) ?? '') : '';
    $dua = function_exists('mb_substr') ? mb_substr($dua, 0, 500, 'UTF-8') : substr($dua, 0, 500);
    if ($dua === '') reply(422, ['ok' => false, 'error' => 'Please write a few words of dua first']);
    $test = ADMIN_KEY !== '' && hash_equals(ADMIN_KEY, (string)($_SERVER['HTTP_X_TEST_KEY'] ?? ''));
    $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);

    if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0755, true)) reply(500, ['ok' => false, 'error' => 'The dua could not be stored']);
    $ht = DATA_DIR . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    $fh = fopen(DATA_FILE, 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) reply(500, ['ok' => false, 'error' => 'The dua could not be stored']);
    /* the same dua twice within two minutes (a double tap) is kept once; a flood from one address is refused */
    rewind($fh); $recent = 0;
    foreach (preg_split('/\R/', (string)stream_get_contents($fh)) as $l) {
        $r = ($l !== '' && $l[0] === '{') ? json_decode($l, true) : null;
        if (!is_array($r)) continue;
        if (($r['dua'] ?? '') === $dua && strtotime($r['at'] ?? '') > time() - 120) { flock($fh, LOCK_UN); fclose($fh); reply(200, ['ok' => true, 'duplicate' => true]); }
        if (($r['ip'] ?? '') === $ip && strtotime($r['at'] ?? '') > time() - 3600) $recent++;
    }
    if ($recent >= 15 && !$test) { flock($fh, LOCK_UN); fclose($fh); reply(429, ['ok' => false, 'error' => 'Too many duas from this connection; please try later']); }
    $row = ['at' => gmdate('c'), 'dua' => $dua, 'ip' => $ip];
    if ($test) $row['test'] = true;
    fseek($fh, 0, SEEK_END);
    $ok = fwrite($fh, (ftell($fh) === 0 ? GUARD : '') . json_encode($row, JSON_UNESCAPED_UNICODE) . "\n");
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    if ($ok === false) reply(500, ['ok' => false, 'error' => 'The dua could not be stored']);
    reply(200, ['ok' => true]);
}

/* the family's page: every dua, newest first (only with the key) */
$key = (string)($_GET['key'] ?? '');
if ($key === '' || ADMIN_KEY === '' || !hash_equals(ADMIN_KEY, $key)) { http_response_code(404); exit; }
$list = array_reverse(array_filter(rows(), function ($r) { return empty($r['test']); }));
header('Content-Type: text/html; charset=utf-8');
$h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
   . '<title>Duas for Shifa &amp; Mohammad Umair</title><style>body{margin:0;background:#f6eadb;color:#3a0c12;font:17px/1.55 Georgia,serif}main{max-width:720px;margin:0 auto;padding:28px 18px}'
   . 'h1{font-weight:normal;font-size:28px;margin:0 0 4px}p.n{margin:0 0 22px;color:#7a4a26}article{background:#fffaf2;border:1px solid #e2c99b;border-radius:12px;padding:14px 16px;margin:0 0 12px;white-space:pre-wrap;word-wrap:break-word}'
   . 'time{display:block;font-size:13px;color:#8c5a22;margin-bottom:6px}</style></head><body><main><h1>Duas for Shifa &amp; Mohammad Umair</h1><p class="n">' . count($list) . ' dua' . (count($list) === 1 ? '' : 's') . ' received</p>';
foreach ($list as $r) {
    $t = strtotime($r['at'] ?? '');
    echo '<article><time>' . ($t ? $h(gmdate('j M Y, g:i A', $t + 19800)) . ' IST' : '') . '</time>' . $h($r['dua'] ?? '') . '</article>';
}
echo '</main></body></html>';
