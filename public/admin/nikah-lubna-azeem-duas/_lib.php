<?php
/* /admin/nikah-lubna-azeem-duas/ — the family's Duas dashboard for /nikah-lubna-azeem/ (Nikah of Lubna Kauser & Sahebzada
 * Mir Azeem Ali Khan, client brief 2026-12-05), with the functions of /admin/lubna-azeem-duas/ (never edited).
 *   /admin/nikah-lubna-azeem-duas/?k=<key>          the dashboard, straight away (no sign-in page: the client's wish)
 *   /admin/nikah-lubna-azeem-duas/export/?k=<key>   CSV of the same Duas
 * Access: the long random key in the link must equal the one in key.secret.php next to this file (never in git, closed
 * to the web). Any visit without it gets a plain 404 and nothing else. The key also rides every form, so no other site
 * can make a browser delete a Dua. Pages are noindex, never cached, never framed, and send no referrer, so the key never
 * leaves in a Referer header. Data: ONLY /nikah-lubna-azeem/data/ (duas.php, removed.php), no other invitation's.
 * Removing a Dua appends its id to data/removed.php (the original row stays in the append-only file; the dashboard and
 * the CSV stop showing it). Rows sent in test mode are hidden unless ?tests=1. */
if (!defined('NL_ADMIN')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

const NL_BASE = '/admin/nikah-lubna-azeem-duas/';
define('NL_DATA', dirname(__DIR__, 2) . '/nikah-lubna-azeem/data');
define('NL_DUAS', NL_DATA . '/duas.php');
define('NL_REMOVED', NL_DATA . '/removed.php');
const NL_GUARD = "<?php exit; ?>\n";
const NL_TZ = 'Asia/Kolkata';

function nl_e($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

/* ------------------------------------------------------------ the key link */
function nl_key() {
    $k = is_file(__DIR__ . '/key.secret.php') ? (include __DIR__ . '/key.secret.php') : '';
    return is_string($k) && strlen($k) >= 32 ? $k : '';
}
/* the visitor's key (?k= in the link, or a form's k) must match; otherwise a plain 404 and nothing else */
function nl_require_key() {
    $k = nl_key();
    $given = (string)($_POST['k'] ?? $_GET['k'] ?? '');
    if ($k === '' || !hash_equals($k, $given)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Not found';
        exit;
    }
    return $k;
}
function nl_data_dir($dir) {
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) return false;
    if (!file_exists($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    return true;
}

/* ------------------------------------------------------------ the Duas */
function nl_lines($file) {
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
function nl_rows($withTests = false) {
    $removed = [];
    foreach (nl_lines(NL_REMOVED) as $r) $removed[(string)($r['id'] ?? '')] = true;
    $tz = new DateTimeZone(NL_TZ);
    $rows = [];
    foreach (nl_lines(NL_DUAS) as $r) {
        $id = (string)($r['id'] ?? '');
        if ($id === '' || isset($removed[$id])) continue;
        if (($r['invitation'] ?? '') !== 'nikah-lubna-azeem') continue;   // this invitation's Duas only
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
function nl_relations($rows) {
    $g = [];
    foreach ($rows as $r) {
        if (!isset($g[$r['relKey']])) $g[$r['relKey']] = [$r['relation'], 0];
        elseif (preg_match('/^\p{Ll}/u', $g[$r['relKey']][0]) && preg_match('/^\p{Lu}/u', $r['relation'])) $g[$r['relKey']][0] = $r['relation'];   // show the capitalised spelling
        $g[$r['relKey']][1]++;
    }
    uasort($g, fn($a, $b) => $b[1] <=> $a[1] ?: strcasecmp($a[0], $b[0]));
    return $g;
}
/* ?k=…&q=name&rel=<relation key>&sort=new|old&tests=1 */
function nl_params($key) {
    $q = trim(mb_substr((string)($_GET['q'] ?? ''), 0, 60, 'UTF-8'));
    $rel = mb_strtolower(trim(mb_substr((string)($_GET['rel'] ?? ''), 0, 60, 'UTF-8')), 'UTF-8');
    $sort = ($_GET['sort'] ?? '') === 'old' ? 'old' : 'new';
    $tests = ($_GET['tests'] ?? '') === '1' ? '1' : '';
    return ['k' => $key, 'q' => $q, 'rel' => $rel, 'sort' => $sort, 'tests' => $tests];
}
function nl_filter($rows, $p) {
    $ql = mb_strtolower($p['q'], 'UTF-8');
    $rows = array_values(array_filter($rows, function ($r) use ($p, $ql) {
        if ($p['rel'] !== '' && $r['relKey'] !== $p['rel']) return false;
        if ($ql !== '' && mb_strpos(mb_strtolower($r['name'], 'UTF-8'), $ql, 0, 'UTF-8') === false) return false;
        return true;
    }));
    usort($rows, fn($a, $b) => $p['sort'] === 'old' ? $a['ts'] <=> $b['ts'] : $b['ts'] <=> $a['ts']);
    return $rows;
}
/* the query string of a dashboard view (always with the key) */
function nl_query($p, $over = []) {
    $q = array_filter(array_merge($p, $over), fn($v) => $v !== '' && $v !== 'new');
    return '?' . http_build_query($q);
}
/* remove one Dua from the dashboard: its id is appended to removed.php (nothing is rewritten) */
function nl_remove($id) {
    if (!preg_match('/^[a-f0-9]{16}$/', $id)) return false;
    $found = false;
    foreach (nl_lines(NL_DUAS) as $r) if (($r['id'] ?? '') === $id) { $found = true; break; }
    if (!$found || !nl_data_dir(NL_DATA)) return false;
    $fh = @fopen(NL_REMOVED, 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) return false;
    fseek($fh, 0, SEEK_END);
    $ok = fwrite($fh, (ftell($fh) === 0 ? NL_GUARD : '') . json_encode(['id' => $id, 'at' => gmdate('c')]) . "\n");
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    return $ok !== false;
}
