<?php
/* Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan — the family's private Duas dashboard (2026-12-05).
 *   /admin/lubna-azeem-duas/          sign-in page, then the dashboard
 *   /admin/lubna-azeem-duas/export/   CSV of the same Duas (same sign-in)
 * The Duas are the ones stored by /lubna-azeem-nikah/dua.php in lubna-azeem-nikah/data/duas.php (closed to the web).
 * Sign-in: one family password. Only its bcrypt hash is on the server, in auth.secret.php next to this file (never in
 * git, closed to the web). Wrong passwords are limited to 8 per 15 minutes per connection. The session cookie is
 * HttpOnly, SameSite=Strict, Secure on https, and only sent to this folder; it ends after 12 hours or on Sign out.
 * Removing a Dua appends its id to data/removed.php (the original row is kept in the append-only file; the dashboard
 * and the CSV stop showing it). Rows sent in test mode are hidden unless ?tests=1. */
if (!defined('LA_ADMIN')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');

const LA_BASE = '/admin/lubna-azeem-duas/';
define('LA_DATA', dirname(__DIR__, 2) . '/lubna-azeem-nikah/data');
define('LA_DUAS', LA_DATA . '/duas.php');
define('LA_REMOVED', LA_DATA . '/removed.php');
define('LA_ATTEMPTS', __DIR__ . '/data/attempts.php');
const LA_GUARD = "<?php exit; ?>\n";
const LA_TZ = 'Asia/Kolkata';

function la_e($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function la_https() { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'); }

/* ------------------------------------------------------------ session and sign-in */
function la_session() {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('la_duas');
    session_set_cookie_params(['lifetime' => 0, 'path' => LA_BASE, 'secure' => la_https(), 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
    if (!empty($_SESSION['la_ok']) && (time() - ($_SESSION['la_at'] ?? 0)) > 12 * 3600) { $_SESSION = []; session_regenerate_id(true); }
    if (empty($_SESSION['la_csrf'])) $_SESSION['la_csrf'] = bin2hex(random_bytes(16));
}
function la_signed_in() { la_session(); return !empty($_SESSION['la_ok']); }
function la_csrf() { la_session(); return $_SESSION['la_csrf']; }
function la_csrf_ok() { la_session(); return hash_equals($_SESSION['la_csrf'] ?? '', (string)($_POST['csrf'] ?? '')); }
function la_hash() {
    $a = is_file(__DIR__ . '/auth.secret.php') ? (include __DIR__ . '/auth.secret.php') : null;
    return is_array($a) && !empty($a['hash']) ? (string)$a['hash'] : '';
}
function la_ip() { return substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45); }
function la_data_dir($dir) {
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) return false;
    if (!file_exists($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    return true;
}
/* wrong passwords from this connection in the last 15 minutes */
function la_failures() {
    $n = 0; $ip = la_ip();
    foreach (la_lines(LA_ATTEMPTS) as $r) if (($r['ip'] ?? '') === $ip && ($r['t'] ?? 0) > time() - 900) $n++;
    return $n;
}
function la_note_failure() {
    if (!la_data_dir(dirname(LA_ATTEMPTS))) return;
    $keep = array_filter(la_lines(LA_ATTEMPTS), fn($r) => ($r['t'] ?? 0) > time() - 900);   // this small file only holds the last 15 minutes
    $keep[] = ['ip' => la_ip(), 't' => time()];
    @file_put_contents(LA_ATTEMPTS, LA_GUARD . implode("\n", array_map('json_encode', $keep)) . "\n", LOCK_EX);
}
/* returns an error message, or signs in and returns '' */
function la_sign_in($password) {
    $hash = la_hash();
    if ($hash === '') return 'The dashboard password has not been set up on the server yet.';
    if (la_failures() >= 8) return 'Too many wrong attempts. Please wait 15 minutes and try again.';
    if (!password_verify((string)$password, $hash)) { la_note_failure(); usleep(400000); return 'That password is not correct.'; }
    la_session(); session_regenerate_id(true);
    $_SESSION['la_ok'] = true; $_SESSION['la_at'] = time(); $_SESSION['la_csrf'] = bin2hex(random_bytes(16));
    return '';
}
function la_sign_out() {
    la_session(); $_SESSION = [];
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => LA_BASE, 'secure' => la_https(), 'httponly' => true, 'samesite' => 'Strict']);
    session_destroy();
}

/* ------------------------------------------------------------ the Duas */
function la_lines($file) {
    $out = [];
    if (!is_file($file)) return $out;
    foreach (explode("\n", (string)file_get_contents($file)) as $l) {   // never preg_split('/\R/'): without /u it also splits at byte 0x85, inside Arabic letters such as م
        $l = rtrim($l, "\r");
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (is_array($r)) $out[] = $r;
    }
    return $out;
}
function la_rows($withTests = false) {
    $removed = [];
    foreach (la_lines(LA_REMOVED) as $r) $removed[(string)($r['id'] ?? '')] = true;
    $tz = new DateTimeZone(LA_TZ);
    $rows = [];
    foreach (la_lines(LA_DUAS) as $r) {
        $id = (string)($r['id'] ?? '');
        if ($id === '' || isset($removed[$id])) continue;
        if (!empty($r['test']) && !$withTests) continue;
        $t = strtotime($r['at'] ?? '') ?: 0;
        $d = (new DateTime('@' . $t))->setTimezone($tz);
        $rel = trim((string)($r['relation'] ?? ''));
        $rows[] = [
            'id' => $id,
            'name' => (string)($r['name'] ?? ''),
            'relation' => $rel,
            'relKey' => mb_strtolower(preg_replace('/\s+/u', ' ', $rel), 'UTF-8'),
            'message' => (string)($r['message'] ?? ''),
            'test' => !empty($r['test']),
            'ts' => $t,
            'date' => $d->format('d M Y'),
            'time' => $d->format('h:i A'),
        ];
    }
    return $rows;
}
/* the relations as guests wrote them, grouped without regard to capitals/spaces: [key => [label, count]] */
function la_relations($rows) {
    $g = [];
    foreach ($rows as $r) {
        if (!isset($g[$r['relKey']])) $g[$r['relKey']] = [$r['relation'], 0];
        elseif (preg_match('/^\p{Ll}/u', $g[$r['relKey']][0]) && preg_match('/^\p{Lu}/u', $r['relation'])) $g[$r['relKey']][0] = $r['relation'];   // show the capitalised spelling
        $g[$r['relKey']][1]++;
    }
    uasort($g, fn($a, $b) => $b[1] <=> $a[1] ?: strcasecmp($a[0], $b[0]));
    return $g;
}
/* ?q=name&rel=<relation key>&sort=new|old&tests=1 */
function la_params() {
    $q = trim(mb_substr((string)($_GET['q'] ?? ''), 0, 60, 'UTF-8'));
    $rel = mb_strtolower(trim(mb_substr((string)($_GET['rel'] ?? ''), 0, 60, 'UTF-8')), 'UTF-8');
    $sort = ($_GET['sort'] ?? '') === 'old' ? 'old' : 'new';
    $tests = ($_GET['tests'] ?? '') === '1' ? '1' : '';
    return compact('q', 'rel', 'sort', 'tests');
}
function la_filter($rows, $p) {
    $ql = mb_strtolower($p['q'], 'UTF-8');
    $rows = array_values(array_filter($rows, function ($r) use ($p, $ql) {
        if ($p['rel'] !== '' && $r['relKey'] !== $p['rel']) return false;
        if ($ql !== '' && mb_strpos(mb_strtolower($r['name'], 'UTF-8'), $ql, 0, 'UTF-8') === false) return false;
        return true;
    }));
    usort($rows, fn($a, $b) => $p['sort'] === 'old' ? $a['ts'] <=> $b['ts'] : $b['ts'] <=> $a['ts']);
    return $rows;
}
function la_query($p, $over = []) {
    $q = array_filter(array_merge($p, $over), fn($v) => $v !== '' && $v !== 'new');
    return $q ? '?' . http_build_query($q) : '';
}
/* remove one Dua from the dashboard: its id is appended to removed.php (nothing is rewritten) */
function la_remove($id) {
    if (!preg_match('/^[a-f0-9]{16}$/', $id)) return false;
    $found = false;
    foreach (la_lines(LA_DUAS) as $r) if (($r['id'] ?? '') === $id) { $found = true; break; }
    if (!$found || !la_data_dir(LA_DATA)) return false;
    $fh = @fopen(LA_REMOVED, 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) return false;
    fseek($fh, 0, SEEK_END);
    $ok = fwrite($fh, (ftell($fh) === 0 ? LA_GUARD : '') . json_encode(['id' => $id, 'at' => gmdate('c')]) . "\n");
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    return $ok !== false;
}
