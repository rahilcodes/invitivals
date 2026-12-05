<?php
/* /nikah-lubna-azeem/ — Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan (24 December 2026), on the nikah-rayees-2
 * design (client brief 2026-12-05) — storage of the guests' Duas. This invitation's OWN store: nothing is shared with
 * /lubna-azeem-nikah/ or any other page.
 *
 * Every Dua is one JSON line appended to data/duas.php (this folder's own data/, closed to the web by its own .htaccess;
 * each data file is a .php that exits on its first line, so even a server that ignores .htaccess never shows it).
 * The file is only ever appended to, never rewritten or truncated. When the family removes a Dua in the dashboard
 * (/admin/nikah-lubna-azeem-duas/?k=…), its id is appended to data/removed.php and the dashboard stops listing it.
 * This file is closed to the web (.htaccess) and exits when opened directly.
 * Test mode: a POST with the header X-Test-Key equal to the key in store.secret.php (next to this file, never in git)
 * is stored with "test": true; the dashboard hides test rows unless asked to show them. */
if (!defined('LA_STORE')) { http_response_code(404); exit; }

const LA_INVITATION = 'nikah-lubna-azeem';
define('LA_DATA', __DIR__ . '/data');
const LA_GUARD = "<?php exit; ?>\n";

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function la_reply($code, $body) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}
/* trimmed text of at most $max characters; control characters removed (new lines kept when $oneLine is false) */
function la_clean($s, $max, $oneLine = true) {
    $s = is_string($s) ? $s : '';
    if (!mb_check_encoding($s, 'UTF-8')) $s = '';
    $s = str_replace("\r\n", "\n", $s);
    $s = preg_replace($oneLine ? '/[\x00-\x1F\x7F]+/u' : '/[\x00-\x09\x0B-\x1F\x7F]/u', $oneLine ? ' ' : '', $s) ?? '';
    $s = preg_replace('/[ \t]+/u', ' ', $s) ?? '';
    if (!$oneLine) $s = preg_replace("/\n{3,}/u", "\n\n", $s) ?? '';
    return mb_substr(trim($s), 0, $max, 'UTF-8');
}
function la_len($s) { return mb_strlen($s, 'UTF-8'); }
function la_rows_from($text) {
    $rows = [];
    foreach (explode("\n", (string)$text) as $l) {   // never preg_split('/\R/'): without /u it also splits at byte 0x85, inside Arabic letters such as م
        $l = rtrim($l, "\r");
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (is_array($r)) $rows[] = $r;
    }
    return $rows;
}
function la_test_mode() {
    $k = is_file(__DIR__ . '/store.secret.php') ? (include __DIR__ . '/store.secret.php') : '';
    return is_string($k) && strlen($k) >= 16 && hash_equals($k, (string)($_SERVER['HTTP_X_TEST_KEY'] ?? ''));
}
function la_data_dir() {
    if (!is_dir(LA_DATA) && !@mkdir(LA_DATA, 0755, true)) return false;
    $ht = LA_DATA . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    return true;
}

/* append one row to data/<file>.php under an exclusive lock. $same($old) → true for a duplicate sent within ten minutes
   (stored once, answered ok); more than $perHour rows from one connection in an hour are refused */
function la_append($file, $row, $same, $perHour) {
    $test = la_test_mode();
    $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
    if (!la_data_dir()) la_reply(500, ['ok' => false, 'error' => 'Your Dua could not be saved just now. Please try again.']);
    $fh = @fopen(LA_DATA . '/' . $file . '.php', 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) la_reply(500, ['ok' => false, 'error' => 'Your Dua could not be saved just now. Please try again.']);
    rewind($fh);
    $recent = 0;
    foreach (la_rows_from(stream_get_contents($fh)) as $r) {
        $t = strtotime($r['at'] ?? '') ?: 0;
        if ($t > time() - 600 && $same($r)) { flock($fh, LOCK_UN); fclose($fh); la_reply(200, ['ok' => true, 'duplicate' => true]); }
        if (($r['ip'] ?? '') === $ip && $t > time() - 3600) $recent++;
    }
    if ($recent >= $perHour && !$test) { flock($fh, LOCK_UN); fclose($fh); la_reply(429, ['ok' => false, 'error' => 'Many Duas have been sent from this connection. Please try again a little later.']); }
    $row = array_merge(['id' => bin2hex(random_bytes(8)), 'invitation' => LA_INVITATION, 'at' => gmdate('c')], $row, ['ip' => $ip]);
    if ($test) $row['test'] = true;
    fseek($fh, 0, SEEK_END);
    $ok = fwrite($fh, (ftell($fh) === 0 ? LA_GUARD : '') . json_encode($row, JSON_UNESCAPED_UNICODE) . "\n");
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    if ($ok === false) la_reply(500, ['ok' => false, 'error' => 'Your Dua could not be saved just now. Please try again.']);
    la_reply(200, ['ok' => true]);   // ok means STORED
}
