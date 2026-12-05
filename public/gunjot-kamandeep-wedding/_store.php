<?php
/* Gunjot Singh & Kamandeep Kour (wedding 13 January 2027, reception 14 January) — storage for rsvp.php (2026-12-05),
 * the same helper as /siddhi-yash-wedding/ (only the invitation id differs).
 * Every row is stored with this invitation's own id, in this folder's own data/ files: nobody else's replies are read
 * or written here. data/ is closed to the web by its own .htaccess, and each data file is a .php that exits on its
 * first line, so even a server that ignores .htaccess never shows it. Files are only ever appended to (never
 * truncated). This file itself is closed to the web (../.htaccess) and exits when opened directly.
 * Test mode: a POST carrying the header X-Test-Key equal to the key returned by store.secret.php (next to this file,
 * not in git) is stored with "test": true; the dashboard leaves test rows out unless asked to show them. */
if (!defined('LS_STORE')) { http_response_code(404); exit; }

const LS_INVITATION = 'gunjot-kamandeep-wedding';
define('LS_DATA', __DIR__ . '/data');
const LS_GUARD = "<?php exit; ?>\n";

ini_set('display_errors', '0');                      // a PHP notice must never be printed into a JSON reply
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function ls_reply($code, $body) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}
function ls_clean($s, $max, $oneLine = true) {
    $s = is_string($s) ? $s : '';
    if (function_exists('mb_check_encoding') && !mb_check_encoding($s, 'UTF-8')) $s = '';
    $s = preg_replace($oneLine ? '/[\x00-\x1F\x7F]+/u' : '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', $oneLine ? ' ' : '', $s) ?? '';
    $s = preg_replace('/[ \t]+/u', ' ', trim($s)) ?? '';
    return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}
function ls_len($s) { return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s); }
function ls_rows_from($text) {
    $rows = [];
    foreach (preg_split('/\R/', (string)$text) as $l) {
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (is_array($r)) $rows[] = $r;
    }
    return $rows;
}
function ls_test_mode() {
    $k = is_file(__DIR__ . '/store.secret.php') ? (include __DIR__ . '/store.secret.php') : '';
    return is_string($k) && strlen($k) >= 16 && hash_equals($k, (string)($_SERVER['HTTP_X_TEST_KEY'] ?? ''));
}

/* read the posted JSON; refuses anything that is not a POST for this invitation */
function ls_input() {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(404); header('Content-Type: text/plain'); echo 'Not found'; exit; }
    $in = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true);
    if (!is_array($in)) ls_reply(400, ['ok' => false, 'error' => 'It could not be read. Please try again.']);
    if (($in['invitation'] ?? '') !== LS_INVITATION) ls_reply(400, ['ok' => false, 'error' => 'This form belongs to another invitation.']);
    if (ls_clean($in['website'] ?? '', 200) !== '') ls_reply(200, ['ok' => true]);   // the hidden field only robots fill
    return $in;
}

/* append one row to data/<file>.php under a lock. $same($old) → true for a duplicate within two minutes (stored once);
   more than $perHour rows from one address in an hour are refused */
function ls_append($file, $row, $same, $perHour) {
    $test = ls_test_mode();
    $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
    if (!is_dir(LS_DATA) && !@mkdir(LS_DATA, 0755, true)) ls_reply(500, ['ok' => false, 'error' => 'It could not be saved just now. Please try again.']);
    $ht = LS_DATA . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    $path = LS_DATA . '/' . $file . '.php';
    $fh = @fopen($path, 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) ls_reply(500, ['ok' => false, 'error' => 'It could not be saved just now. Please try again.']);
    rewind($fh);
    $recent = 0;
    foreach (ls_rows_from(stream_get_contents($fh)) as $r) {
        $t = strtotime($r['at'] ?? '') ?: 0;
        if ($t > time() - 120 && $same($r)) { flock($fh, LOCK_UN); fclose($fh); ls_reply(200, ['ok' => true, 'duplicate' => true]); }
        if (($r['ip'] ?? '') === $ip && $t > time() - 3600) $recent++;
    }
    if ($recent >= $perHour && !$test) { flock($fh, LOCK_UN); fclose($fh); ls_reply(429, ['ok' => false, 'error' => 'Too many messages from this connection. Please try again later.']); }
    $row = array_merge(['id' => bin2hex(random_bytes(8)), 'invitation' => LS_INVITATION, 'at' => gmdate('c')], $row, ['ip' => $ip]);
    if ($test) $row['test'] = true;
    fseek($fh, 0, SEEK_END);
    $ok = fwrite($fh, (ftell($fh) === 0 ? LS_GUARD : '') . json_encode($row, JSON_UNESCAPED_UNICODE) . "\n");
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    if ($ok === false) ls_reply(500, ['ok' => false, 'error' => 'It could not be saved just now. Please try again.']);
    ls_reply(200, ['ok' => true]);   // ok means STORED
}
