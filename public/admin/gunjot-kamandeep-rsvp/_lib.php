<?php
/* Gunjot Singh & Kamandeep Kour — helpers for the private RSVP dashboard (/admin/gunjot-kamandeep-rsvp/, 2026-12-05),
 * the Siddhi & Yash dashboard's helpers with this invitation's folder and id. No sign-in (the client's wish): the page opens only with the long random key in its link (?k=…), which is
 * kept in key.secret.php next to this file (not in git, closed to the web). Any other visit gets a plain 404, so the
 * replies are never shown without the key. Pages are noindex/nofollow, never cached, never framed. */
if (!defined('LS_BASE')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

define('LS_ADATA', __DIR__ . '/data');

/* the key: the visitor's ?k= must equal key.secret.php's; otherwise nothing is shown at all */
function ls_key_ok() {
    $k = is_file(__DIR__ . '/key.secret.php') ? (include __DIR__ . '/key.secret.php') : '';
    return is_string($k) && strlen($k) >= 32 && hash_equals($k, (string)($_GET['k'] ?? ''));
}
function ls_require_key() { if (!ls_key_ok()) { http_response_code(404); header('Content-Type: text/plain'); echo 'Not found'; exit; } }

function ls_e($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function ls_session() {
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name(LS_SESSION);
    session_set_cookie_params(['lifetime' => 0, 'path' => LS_BASE, 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
    if (session_status() !== PHP_SESSION_ACTIVE) session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
function ls_csrf_ok() { return is_string($_POST['csrf'] ?? null) && hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf']); }
function ls_admin_data() {
    if (!is_dir(LS_ADATA)) @mkdir(LS_ADATA, 0755, true);
    $ht = LS_ADATA . '/.htaccess';
    if (!file_exists($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
    return LS_ADATA;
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

function ls_topbar($title, $sub, $extra = '') { ?>
<header class="top"><div class="in">
  <h1><?= ls_e($title) ?><small><?= ls_e($sub) ?></small></h1>
  <span class="sp"></span>
  <?= $extra ?>
</div></header>
<?php }


/* the invitation's stored rows (data/<file>.php of /gunjot-kamandeep-wedding/), this invitation's id only, newest first */
function ls_read_rows($file) {
    $path = dirname(__DIR__, 2) . '/gunjot-kamandeep-wedding/data/' . $file . '.php';
    $text = is_file($path) ? (string)file_get_contents($path) : '';
    $rows = [];
    foreach (preg_split('/\R/', $text) as $l) {
        if ($l === '' || $l[0] !== '{') continue;
        $r = json_decode($l, true);
        if (!is_array($r) || ($r['invitation'] ?? '') !== 'gunjot-kamandeep-wedding') continue;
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
