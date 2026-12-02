<?php
/* Sign-in for one private dashboard of the Laya & Sandeep invitation (same file in /admin/laya-sandeep-rsvp/ and
 * /admin/laya-sandeep-wishes/; each dashboard defines LS_BASE and LS_SESSION first, and has its OWN credentials).
 *   - the sign-in name and the password's bcrypt hash are in auth.secret.php next to this file (not in git, closed to
 *     the web); the plain password is never stored on the server
 *   - a PHP session cookie (HttpOnly, Secure on https, SameSite=Lax) scoped to this dashboard's path only, 12 hours
 *   - every form carries a CSRF token; 8 failed sign-ins from one address in 15 minutes lock that address out
 *   - pages are noindex, never cached, never framed */
if (!defined('LS_BASE')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

define('LS_AUTH', __DIR__ . '/auth.secret.php');
define('LS_ADATA', __DIR__ . '/data');
const LS_SESSION_HOURS = 12;
const LS_MAX_FAILS = 8;
const LS_FAIL_WINDOW = 900;

function ls_e($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function ls_session() {
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name(LS_SESSION);
    session_set_cookie_params(['lifetime' => 0, 'path' => LS_BASE, 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    if (session_status() !== PHP_SESSION_ACTIVE) session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
function ls_authed() { return !empty($_SESSION['ok']) && ($_SESSION['dash'] ?? '') === LS_BASE && (int)($_SESSION['exp'] ?? 0) > time(); }
function ls_csrf_ok() { return is_string($_POST['csrf'] ?? null) && hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf']); }
function ls_creds() {
    $c = is_file(LS_AUTH) ? (include LS_AUTH) : null;
    return is_array($c) && !empty($c['user']) && !empty($c['hash']) ? $c : null;
}
function ls_admin_data() {
    if (!is_dir(LS_ADATA)) @mkdir(LS_ADATA, 0755, true);
    $ht = LS_ADATA . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    return LS_ADATA;
}
function ls_fails($ip, $add = false) {
    $fh = @fopen(ls_admin_data() . '/fails.json', 'c+'); if (!$fh) return 0;
    flock($fh, LOCK_EX);
    $all = json_decode((string)stream_get_contents($fh), true); if (!is_array($all)) $all = [];
    $now = time();
    foreach ($all as $k => $list) { $all[$k] = array_values(array_filter((array)$list, fn($t) => $t > $now - LS_FAIL_WINDOW)); if (!$all[$k]) unset($all[$k]); }
    $key = hash('sha256', $ip);
    if ($add) $all[$key][] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($all));
    fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    return count($all[$key] ?? []);
}

/* handles sign-in / sign-out posts; returns an error message for the sign-in form ('' when none) */
function ls_handle_auth() {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') return '';
    $action = $_POST['action'] ?? '';
    if (!in_array($action, ['login', 'logout'], true)) return '';
    if (!ls_csrf_ok()) return 'The page had expired. Please try again.';
    if ($action === 'logout') {
        $_SESSION = []; session_destroy();
        header('Location: ' . LS_BASE, true, 303); exit;
    }
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    $creds = ls_creds();
    if (!$creds) return 'Sign-in is not set up on the server.';
    if (ls_fails($ip) >= LS_MAX_FAILS) return 'Too many attempts. Please wait 15 minutes and try again.';
    $user = trim((string)($_POST['user'] ?? ''));
    $pass = (string)($_POST['pass'] ?? '');
    if (hash_equals(strtolower($creds['user']), strtolower($user)) && password_verify($pass, $creds['hash'])) {
        session_regenerate_id(true);
        $_SESSION['ok'] = true; $_SESSION['dash'] = LS_BASE;
        $_SESSION['exp'] = time() + LS_SESSION_HOURS * 3600;
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
        header('Location: ' . LS_BASE, true, 303); exit;
    }
    ls_fails($ip, true);
    return 'The name or password is not correct.';
}

/* the shared look of both dashboards (the invitation's maroon, ivory and gold) */
function ls_head($title) { ?><!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title><?= ls_e($title) ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet">
<style>
:root{--maroon:#651522;--maroon2:#7a1c2b;--gold:#b88932;--goldd:#8c621d;--cream:#f3e2c0;--paper:#fffaf0;--ink:#3a2418;--soft:#6a4b35;--line:#e6d3ab;--green:#2f5d3a}
*{box-sizing:border-box}
body{margin:0;background:#f4e4ca;color:var(--ink);font:500 17px/1.45 'Cormorant Garamond',Georgia,serif}
a{color:var(--maroon)}
.top{background:linear-gradient(180deg,#5a1220,#3e0b15);color:var(--cream);border-bottom:2px solid var(--gold)}
.top .in{max-width:1160px;margin:0 auto;padding:16px 20px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.top h1{margin:0;font:600 clamp(17px,3.2vw,23px)/1.25 'Cinzel',serif;letter-spacing:.05em}
.top small{display:block;font:italic 500 16px 'Cormorant Garamond',serif;color:#e8cf95;letter-spacing:0}
.top .sp{flex:1}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 18px;border-radius:999px;border:1px solid var(--gold);font:600 12.5px/1 'Cinzel',serif;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;cursor:pointer;white-space:nowrap}
.btn.solid{background:linear-gradient(180deg,var(--maroon2),var(--maroon));color:#f3dcaa}
.btn.light{background:rgba(255,250,240,.1);color:var(--cream)}
.btn.line{background:var(--paper);color:var(--maroon)}
.btn.small{min-height:34px;padding:0 12px;font-size:11px}
main{max-width:1160px;margin:0 auto;padding:22px 20px 48px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.stat{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:0 4px 14px rgba(120,90,30,.06)}
.stat b{display:block;font:600 32px/1.1 'Cormorant Garamond',serif;color:var(--maroon)}
.stat span{font-size:16px;color:var(--soft)}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}
.tabs{display:flex;gap:6px;flex-wrap:wrap}
.tab{padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--paper);text-decoration:none;color:var(--ink);font-weight:700;font-size:16px}
.tab.on{background:var(--maroon);border-color:var(--maroon);color:#f3dcaa}
form.find{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.find input,.find select{min-height:42px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper);font:500 17px 'Cormorant Garamond',Georgia,serif;color:var(--ink)}
.find input[type=search]{width:240px}
.count{margin:0 0 10px;color:var(--soft)}
.note{margin:0 0 12px;padding:8px 12px;border-radius:10px;background:#fbefd5;border:1px dashed var(--gold);color:var(--soft)}
table{width:100%;border-collapse:collapse;background:var(--paper);border:1px solid var(--line);border-radius:14px;overflow:hidden}
th,td{padding:11px 12px;text-align:left;border-bottom:1px solid #f0e2c2;vertical-align:top}
th{background:#f7ead0;font:600 11.5px 'Cinzel',serif;letter-spacing:.08em;text-transform:uppercase;color:#5d3d22}
td.n{color:#8b7255;width:42px}
.st{display:inline-block;padding:2px 10px;border-radius:999px;font-weight:700;font-size:15.5px;white-space:nowrap}
.st.yes{background:#e4efe3;color:var(--green)}.st.no{background:#f6e1dc;color:var(--maroon)}.st.test{background:#ece6f6;color:#4d3a7a}.st.hid{background:#eee;color:#555}
.msg{white-space:pre-wrap;word-break:break-word;max-width:560px;line-height:1.5}
.muted{color:#8b7255;font-style:italic}
.empty{padding:28px;text-align:center;color:var(--soft);background:var(--paper);border:1px solid var(--line);border-radius:14px}
.login{max-width:400px;margin:8vh auto 0;background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:28px 26px;box-shadow:0 10px 30px rgba(80,40,20,.12)}
.login h2{margin:0 0 4px;font:600 21px 'Cinzel',serif;color:var(--maroon);text-align:center}
.login p{margin:0 0 18px;text-align:center;color:var(--soft)}
.login label{display:block;font-weight:700;margin:12px 0 6px}
.login input{width:100%;min-height:46px;padding:0 12px;border:1px solid var(--line);border-radius:10px;font:500 17px 'Cormorant Garamond',Georgia,serif;background:#fff}
.login .btn{width:100%;margin-top:18px}
.err{color:var(--maroon);font-weight:700;text-align:center;margin:12px 0 0}
@media (max-width:760px){
  .stats{grid-template-columns:repeat(2,1fr)}
  form.find{margin-left:0;width:100%}.find input[type=search]{flex:1;width:auto;min-width:0}
  table,thead,tbody,tr,td{display:block}thead{display:none}
  table{background:none;border:0}
  tr{background:var(--paper);border:1px solid var(--line);border-radius:14px;margin-bottom:10px;padding:8px 4px}
  td{border:0;padding:4px 12px;display:flex;gap:10px}
  td::before{content:attr(data-l);flex:0 0 96px;font:600 10.5px/2 'Cinzel',serif;letter-spacing:.08em;text-transform:uppercase;color:#8b7255}
  td.n{display:none}
}
</style></head><body>
<?php }

function ls_topbar($title, $sub, $authed, $extra = '') { ?>
<header class="top"><div class="in">
  <h1><?= ls_e($title) ?><small><?= ls_e($sub) ?></small></h1>
  <span class="sp"></span>
  <?php if ($authed): ?>
  <?= $extra ?>
  <form method="post" style="margin:0"><input type="hidden" name="csrf" value="<?= ls_e($_SESSION['csrf']) ?>"><button class="btn light" name="action" value="logout">Sign out</button></form>
  <?php endif; ?>
</div></header>
<?php }

function ls_login_form($what, $error) { ?>
  <form class="login" method="post" autocomplete="on">
    <h2>Sign in</h2>
    <p><?= ls_e($what) ?></p>
    <input type="hidden" name="csrf" value="<?= ls_e($_SESSION['csrf']) ?>">
    <label for="user">Name</label><input id="user" name="user" autocomplete="username" required>
    <label for="pass">Password</label><input id="pass" name="pass" type="password" autocomplete="current-password" required>
    <button class="btn solid" name="action" value="login">Sign in</button>
    <?php if ($error): ?><p class="err" role="alert"><?= ls_e($error) ?></p><?php endif; ?>
  </form>
<?php }

/* the invitation's stored rows (data/<file>.php of /laya-sandeep-wedding/), this invitation's id only, newest first */
function ls_read_rows($file) {
    $path = dirname(__DIR__, 2) . '/laya-sandeep-wedding/data/' . $file . '.php';
    $text = is_file($path) ? (string)file_get_contents($path) : '';
    $rows = [];
    foreach (preg_split('/\R/', $text) as $l) {
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (!is_array($r) || ($r['invitation'] ?? '') !== 'laya-sandeep-wedding') continue;
        $t = strtotime($r['at'] ?? '') ?: 0;
        $d = (new DateTime('@' . $t))->setTimezone(new DateTimeZone('Asia/Kolkata'));
        $r['ts'] = $t; $r['date'] = $d->format('d M Y'); $r['time'] = $d->format('h:i A'); $r['iso'] = $d->format('Y-m-d H:i');
        $r['test'] = !empty($r['test']);
        $rows[] = $r;
    }
    usort($rows, fn($a, $b) => $b['ts'] <=> $a['ts']);
    return $rows;
}
function ls_q() { return trim(mb_substr((string)($_GET['q'] ?? ''), 0, 60, 'UTF-8')); }
function ls_query($p, $over = []) {
    $q = array_filter(array_merge($p, $over), fn($v) => $v !== '' && $v !== 'all' && $v !== '0' && $v !== 0);
    return $q ? '?' . http_build_query($q) : '';
}
/* a cell a spreadsheet would read as a formula is written as plain text */
function ls_csv_text($s) { $s = (string)$s; return preg_match('/^[=+\-@\t\r]/', $s) ? "'" . $s : $s; }
