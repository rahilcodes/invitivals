<?php
/* The family's Duas dashboard for the Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan (see _lib.php). */
define('LA_ADMIN', 1);
require __DIR__ . '/_lib.php';
header('Content-Type: text/html; charset=utf-8');
la_session();

$error = '';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $act = (string)($_POST['act'] ?? '');
    if ($act === 'signin') {
        $error = la_sign_in($_POST['password'] ?? '');
        if ($error === '') { header('Location: ' . LA_BASE, true, 303); exit; }
    } elseif (!la_signed_in() || !la_csrf_ok()) {
        header('Location: ' . LA_BASE, true, 303); exit;
    } elseif ($act === 'signout') {
        la_sign_out(); header('Location: ' . LA_BASE, true, 303); exit;
    } elseif ($act === 'remove') {
        $ok = la_remove((string)($_POST['id'] ?? ''));
        $back = (string)($_POST['back'] ?? '');
        header('Location: ' . LA_BASE . (preg_match('/^\?[A-Za-z0-9=&%+._~-]*$/', $back) ? $back : '') . (str_contains($back, '?') ? '&' : '?') . ($ok ? 'removed=1' : 'removed=0'), true, 303);
        exit;
    }
}

$fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet">';
$css = <<<CSS
:root{--wine:#561020;--maroon:#74182a;--gold:#b48c46;--goldl:#d8bb7c;--ivory:#fcf7ee;--paper:#fffdf8;--line:#e6d3ad;--ink:#3a1a16;--soft:#6b4a3c}
*{box-sizing:border-box}
body{margin:0;background:#f5ecdc;color:var(--ink);font:500 18px/1.5 'Cormorant Garamond',Georgia,serif;-webkit-font-smoothing:antialiased}
a{color:var(--maroon)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--gold);font:600 12px/1 'Cinzel',serif;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;cursor:pointer;white-space:nowrap;background:var(--paper);color:var(--maroon)}
.btn.solid{background:linear-gradient(180deg,#8e2236,var(--wine));color:var(--ivory)}
.btn.ghost{background:rgba(255,250,240,.1);color:var(--ivory);border-color:var(--goldl)}
.btn.danger{background:#fff;color:#9b1c28;border-color:#d9a3a3}
CSS;

if (!la_signed_in()) {
    http_response_code($error ? 401 : 200);
    ?><!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Sign in · Duas for Lubna &amp; Azeem</title><?= $fonts ?>
<style><?= $css ?>
body{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(90% 70% at 50% 30%,#7a1d30,#4a0d1b)}
.card{width:min(100%,400px);background:var(--paper);border:1px solid var(--gold);border-radius:18px;padding:34px 28px;text-align:center;box-shadow:inset 0 0 0 6px var(--paper),inset 0 0 0 7px rgba(180,140,70,.45),0 24px 50px rgba(0,0,0,.35)}
h1{margin:0;font:600 20px/1.3 'Cinzel',serif;letter-spacing:.1em;color:var(--maroon);text-transform:uppercase}
p{margin:8px 0 0;color:var(--soft);font-style:italic}
form{margin-top:22px;display:grid;gap:12px;text-align:left}
label{font:600 11px 'Cinzel',serif;letter-spacing:.16em;text-transform:uppercase;color:var(--maroon)}
input{width:100%;min-height:48px;padding:0 14px;border:1px solid var(--line);border-radius:10px;font:500 18px 'Cormorant Garamond',Georgia,serif;background:#fff}
input:focus{outline:none;border-color:var(--maroon);box-shadow:0 0 0 3px rgba(116,24,42,.12)}
.err{color:#9b1c28;font-style:normal;font-weight:700;margin-top:14px}
.btn{width:100%;margin-top:6px}
</style></head><body>
<main class="card">
  <h1>Duas &amp; Blessings</h1>
  <p>Nikah of Lubna Kaiser &amp; Sahebzada Mir Azeem Ali Khan · for the family only</p>
  <?php if ($error): ?><p class="err" role="alert"><?= la_e($error) ?></p><?php endif; ?>
  <form method="post" action="<?= LA_BASE ?>">
    <input type="hidden" name="act" value="signin">
    <label for="pw">Dashboard password</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
    <button class="btn solid" type="submit">Sign in</button>
  </form>
</main>
</body></html><?php
    exit;
}

$p = la_params();
$all = la_rows($p['tests'] === '1');
$rows = la_filter($all, $p);
$rels = la_relations($all);
$recent = array_slice(la_filter($all, ['q' => '', 'rel' => '', 'sort' => 'new', 'tests' => '']), 0, 5);
$day = count(array_filter($all, fn($r) => $r['ts'] > time() - 86400));
$week = count(array_filter($all, fn($r) => $r['ts'] > time() - 7 * 86400));
$backQ = la_query($p);
$notice = isset($_GET['removed']) ? ($_GET['removed'] === '1' ? 'The Dua was removed.' : 'That Dua could not be removed.') : '';
?><!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Duas &amp; Blessings · Lubna &amp; Azeem</title><?= $fonts ?>
<style><?= $css ?>
.top{background:radial-gradient(80% 140% at 50% 0%,#7a1d30,#4a0d1b);color:var(--ivory);border-bottom:2px solid var(--gold)}
.top .in{max-width:1180px;margin:0 auto;padding:16px 20px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.top h1{margin:0;font:600 clamp(17px,3.2vw,22px)/1.25 'Cinzel',serif;letter-spacing:.08em}
.top small{display:block;font:italic 500 16px 'Cormorant Garamond',serif;color:#ecd9ad;letter-spacing:0}
.top .sp{flex:1}
.top form{margin:0}
main{max-width:1180px;margin:0 auto;padding:22px 20px 60px}
.notice{margin:0 0 16px;padding:10px 16px;border-radius:12px;background:#fff;border:1px solid var(--line);font-weight:700;color:var(--maroon)}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px}
.stat{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.stat b{display:block;font:700 30px/1.1 'Cormorant Garamond',serif;color:var(--maroon)}
.stat span{font-size:16px;color:var(--soft)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px}
.tools input,.tools select{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff;font:500 17px 'Cormorant Garamond',Georgia,serif;color:var(--ink);max-width:100%}
.tools input{flex:1 1 200px}
.tools select{flex:0 1 220px}
.count{margin:0 0 10px;color:var(--soft)}
.list{display:grid;gap:12px}
.dua{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:0 4px 14px rgba(110,50,30,.05)}
.dua header{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px}
.dua h2{margin:0;font:700 21px/1.3 'Cormorant Garamond',serif;color:var(--ink)}
.rel{display:inline-block;padding:2px 10px;border-radius:999px;background:#f6e6d0;color:var(--maroon);font-weight:700;font-size:15px}
.when{margin-left:auto;color:var(--soft);font-size:15.5px;white-space:nowrap}
.msg{margin:10px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:19px;line-height:1.55}
.dua footer{margin-top:12px;display:flex;justify-content:flex-end;gap:8px}
.tag{font:600 10px 'Cinzel',serif;letter-spacing:.1em;color:#9b1c28;border:1px solid #d9a3a3;border-radius:6px;padding:2px 6px}
.side{display:grid;gap:14px;position:sticky;top:16px}
.box{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.box h3{margin:0 0 8px;font:600 12px 'Cinzel',serif;letter-spacing:.14em;text-transform:uppercase;color:var(--maroon)}
.box ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.box li{display:flex;justify-content:space-between;gap:10px;font-size:16.5px}
.box li a{text-decoration:none;color:var(--ink)}
.box li a.on{font-weight:700;color:var(--maroon)}
.box li span{color:var(--soft);white-space:nowrap}
.empty{padding:30px;text-align:center;color:var(--soft);background:var(--paper);border:1px solid var(--line);border-radius:14px}
dialog{border:1px solid var(--gold);border-radius:16px;padding:24px;max-width:min(92vw,420px);background:var(--paper);color:var(--ink);font:inherit}
dialog::backdrop{background:rgba(40,10,15,.55)}
dialog h2{margin:0;font:600 17px 'Cinzel',serif;letter-spacing:.08em;color:var(--maroon)}
dialog p{margin:10px 0 18px}
dialog .row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
@media (max-width:900px){.grid{grid-template-columns:1fr}.side{position:static;order:-1}.recent{display:none}}
@media (max-width:640px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.top .in{padding:14px 16px}main{padding:16px 14px 50px}.when{margin-left:0;width:100%}}
</style></head><body>
<header class="top"><div class="in">
  <h1>Duas &amp; Blessings<small>Nikah of Lubna Kaiser &amp; Sahebzada Mir Azeem Ali Khan · 24 December 2026</small></h1>
  <span class="sp"></span>
  <a class="btn ghost" href="<?= LA_BASE ?>export/<?= la_e($backQ) ?>">Export CSV</a>
  <form method="post" action="<?= LA_BASE ?>"><input type="hidden" name="act" value="signout"><input type="hidden" name="csrf" value="<?= la_e(la_csrf()) ?>"><button class="btn ghost" type="submit">Sign out</button></form>
</div></header>
<main>
  <?php if ($notice): ?><p class="notice" role="status"><?= la_e($notice) ?></p><?php endif; ?>
  <section class="stats" aria-label="Totals">
    <div class="stat"><b><?= count($all) ?></b><span>Total Duas</span></div>
    <div class="stat"><b><?= $day ?></b><span>In the last 24 hours</span></div>
    <div class="stat"><b><?= $week ?></b><span>In the last 7 days</span></div>
    <div class="stat"><b><?= count($rels) ?></b><span>Relations</span></div>
  </section>
  <div class="grid">
    <section aria-label="All Duas">
      <form class="tools" method="get" action="<?= LA_BASE ?>">
        <input type="search" name="q" value="<?= la_e($p['q']) ?>" placeholder="Search by guest name" aria-label="Search by guest name">
        <select name="rel" aria-label="Relation">
          <option value="">All relations</option>
          <?php foreach ($rels as $k => [$label, $n]): ?><option value="<?= la_e($k) ?>"<?= $p['rel'] === $k ? ' selected' : '' ?>><?= la_e($label) ?> (<?= $n ?>)</option><?php endforeach; ?>
        </select>
        <select name="sort" aria-label="Order">
          <option value="new"<?= $p['sort'] === 'new' ? ' selected' : '' ?>>Newest first</option>
          <option value="old"<?= $p['sort'] === 'old' ? ' selected' : '' ?>>Oldest first</option>
        </select>
        <?php if ($p['tests']): ?><input type="hidden" name="tests" value="1"><?php endif; ?>
        <button class="btn solid" type="submit">Apply</button>
        <?php if ($p['q'] !== '' || $p['rel'] !== '' || $p['sort'] !== 'new'): ?><a class="btn" href="<?= LA_BASE ?><?= $p['tests'] ? '?tests=1' : '' ?>">Clear</a><?php endif; ?>
      </form>
      <p class="count"><?= count($rows) ?> of <?= count($all) ?> Dua<?= count($all) === 1 ? '' : 's' ?> shown · times are India time</p>
      <?php if (!$rows): ?>
        <div class="empty"><?= $all ? 'No Dua matches this search.' : 'No Duas yet. They will appear here as soon as guests send them from the invitation.' ?></div>
      <?php else: ?>
      <div class="list">
        <?php foreach ($rows as $r): ?>
        <article class="dua" id="d-<?= la_e($r['id']) ?>">
          <header>
            <h2><?= la_e($r['name']) ?></h2>
            <span class="rel"><?= la_e($r['relation']) ?></span>
            <?php if ($r['test']): ?><span class="tag">TEST</span><?php endif; ?>
            <span class="when"><?= la_e($r['date']) ?> · <?= la_e($r['time']) ?></span>
          </header>
          <p class="msg"><?= la_e($r['message']) ?></p>
          <footer>
            <button class="btn danger" type="button" data-remove="<?= la_e($r['id']) ?>" data-name="<?= la_e($r['name']) ?>">Delete</button>
          </footer>
        </article>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </section>
    <aside class="side">
      <div class="box recent">
        <h3>Most recent</h3>
        <?php if (!$recent): ?><p style="margin:0;color:var(--soft)">None yet.</p><?php else: ?>
        <ul><?php foreach ($recent as $r): ?><li><a href="#d-<?= la_e($r['id']) ?>"><?= la_e($r['name']) ?></a><span><?= la_e($r['date']) ?></span></li><?php endforeach; ?></ul>
        <?php endif; ?>
      </div>
      <div class="box">
        <h3>By relation</h3>
        <?php if (!$rels): ?><p style="margin:0;color:var(--soft)">None yet.</p><?php else: ?>
        <ul>
          <li><a href="<?= LA_BASE . la_e(la_query($p, ['rel' => ''])) ?>"<?= $p['rel'] === '' ? ' class="on"' : '' ?>>All relations</a><span><?= count($all) ?></span></li>
          <?php foreach ($rels as $k => [$label, $n]): ?><li><a href="<?= LA_BASE . la_e(la_query($p, ['rel' => $k])) ?>"<?= $p['rel'] === $k ? ' class="on"' : '' ?>><?= la_e($label) ?></a><span><?= $n ?></span></li><?php endforeach; ?>
        </ul>
        <?php endif; ?>
      </div>
    </aside>
  </div>
</main>
<dialog id="confirm">
  <form method="post" action="<?= LA_BASE ?>">
    <h2>Delete this Dua?</h2>
    <p id="confirmText">It will no longer appear in the dashboard or in the CSV.</p>
    <input type="hidden" name="act" value="remove">
    <input type="hidden" name="csrf" value="<?= la_e(la_csrf()) ?>">
    <input type="hidden" name="id" id="confirmId" value="">
    <input type="hidden" name="back" value="<?= la_e($backQ) ?>">
    <div class="row">
      <button class="btn" type="button" id="confirmNo">Keep it</button>
      <button class="btn danger" type="submit">Yes, delete</button>
    </div>
  </form>
</dialog>
<script>
(function () {
  var dlg = document.getElementById('confirm'), id = document.getElementById('confirmId'), txt = document.getElementById('confirmText');
  document.querySelectorAll('[data-remove]').forEach(function (b) {
    b.addEventListener('click', function () {
      id.value = b.getAttribute('data-remove');
      txt.textContent = 'The Dua from ' + b.getAttribute('data-name') + ' will no longer appear in the dashboard or in the CSV.';
      if (dlg.showModal) dlg.showModal(); else if (confirm(txt.textContent)) dlg.querySelector('form').submit();
    });
  });
  document.getElementById('confirmNo').addEventListener('click', function () { dlg.close(); });
})();
</script>
</body></html>
