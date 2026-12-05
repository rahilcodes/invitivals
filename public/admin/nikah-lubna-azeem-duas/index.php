<?php
/* The family's Duas dashboard for /nikah-lubna-azeem/ (see _lib.php): opens straight away with its key link, no sign-in. */
define('NL_ADMIN', 1);
require __DIR__ . '/_lib.php';
$key = nl_require_key();

/* ?poll=1: the total and the newest id, so an open dashboard can show new Duas without the family reloading */
if (($_GET['poll'] ?? '') === '1') {
    $all = nl_rows(($_GET['tests'] ?? '') === '1');
    usort($all, fn($a, $b) => $b['ts'] <=> $a['ts']);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['total' => count($all), 'latest' => $all[0]['id'] ?? '']);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if ((string)($_POST['act'] ?? '') === 'remove') {
        $ok = nl_remove((string)($_POST['id'] ?? ''));
        $back = (string)($_POST['back'] ?? '');
        if (!preg_match('/^\?[A-Za-z0-9=&%+._~-]*$/', $back)) $back = nl_query(['k' => $key]);
        header('Location: ' . NL_BASE . $back . '&removed=' . ($ok ? '1' : '0'), true, 303);
        exit;
    }
    header('Location: ' . NL_BASE . nl_query(['k' => $key]), true, 303);
    exit;
}
header('Content-Type: text/html; charset=utf-8');

$p = nl_params($key);
$all = nl_rows($p['tests'] === '1');
$rows = nl_filter($all, $p);
$rels = nl_relations($all);
$recent = array_slice(nl_filter($all, ['q' => '', 'rel' => '', 'sort' => 'new', 'tests' => '']), 0, 5);
$day = count(array_filter($all, fn($r) => $r['ts'] > time() - 86400));
$week = count(array_filter($all, fn($r) => $r['ts'] > time() - 7 * 86400));
$backQ = nl_query($p);
$latest = $recent[0]['id'] ?? '';
$notice = isset($_GET['removed']) ? ($_GET['removed'] === '1' ? 'The Dua was removed.' : 'That Dua could not be removed.') : '';
?><!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Duas &amp; Blessings · Lubna &amp; Azeem</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Amiri&display=swap" rel="stylesheet">
<style>
/* the invitation's own palette (nikah-rayees-2 design): plum, rose, antique gold, paper */
:root{--plum:#7b2a4e;--plumd:#5a1c39;--rose:#a2536b;--gold:#a9812e;--goldl:#d8bb7c;--paper:#fffaf3;--cream:#f6ebdf;--line:#e6d3b6;--ink:#3e2a1e;--soft:#6d5637}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);color:var(--ink);font:500 18px/1.5 'Cormorant Garamond',Georgia,serif;-webkit-font-smoothing:antialiased;font-variant-numeric:lining-nums tabular-nums}
a{color:var(--plum)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--gold);font:400 12px/1 'Marcellus',serif;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;cursor:pointer;white-space:nowrap;background:var(--paper);color:var(--plum)}
.btn.solid{background:linear-gradient(180deg,#8f3460,var(--plumd));color:#fdf0f5;border-color:var(--plumd)}
.btn.ghost{background:rgba(255,250,240,.1);color:#fdf0f5;border-color:var(--goldl)}
.btn.danger{background:#fff;color:#9b1c28;border-color:#d9a3a3}
.top{background:radial-gradient(80% 140% at 50% 0%,#8b3560,#4a1530);color:#fdf0f5;border-bottom:2px solid var(--gold)}
.top .in{max-width:1180px;margin:0 auto;padding:16px 20px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.top h1{margin:0;font:400 clamp(17px,3.2vw,22px)/1.25 'Marcellus',serif;letter-spacing:.1em;text-transform:uppercase}
.top small{display:block;font:italic 500 16px 'Cormorant Garamond',serif;color:#f0d9b2;letter-spacing:0;text-transform:none}
.top .ar{font:400 20px/1 'Amiri',serif;color:var(--goldl)}
.top .sp{flex:1}
main{max-width:1180px;margin:0 auto;padding:22px 20px 60px}
.notice{margin:0 0 16px;padding:10px 16px;border-radius:12px;background:#fff;border:1px solid var(--line);font-weight:700;color:var(--plum)}
.fresh{display:none;margin:0 0 16px;padding:10px 16px;border-radius:12px;background:#fdf0f5;border:1px solid #dfc0cc;font-weight:700;color:var(--plum);align-items:center;gap:12px;flex-wrap:wrap}
.fresh.on{display:flex}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px}
.stat{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.stat b{display:block;font:700 30px/1.1 'Cormorant Garamond',serif;color:var(--plum)}
.stat span{font-size:16px;color:var(--soft)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px}
.tools input,.tools select{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:#fff;font:500 17px 'Cormorant Garamond',Georgia,serif;color:var(--ink);max-width:100%}
.tools input[type=search]{flex:1 1 200px}
.tools select{flex:0 1 220px}
.count{margin:0 0 10px;color:var(--soft)}
.list{display:grid;gap:12px}
.dua{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:0 4px 14px rgba(110,50,70,.05)}
.dua header{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px}
.dua h2{margin:0;font:700 21px/1.3 'Cormorant Garamond',serif;color:var(--ink);overflow-wrap:anywhere}
.rel{display:inline-block;padding:2px 10px;border-radius:999px;background:#f8e6ec;color:var(--plum);font-weight:700;font-size:15px;overflow-wrap:anywhere}
.when{margin-left:auto;color:var(--soft);font-size:15.5px;white-space:nowrap}
.msg{margin:10px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:19px;line-height:1.55}
.dua footer{margin-top:12px;display:flex;justify-content:flex-end;gap:8px}
.tag{font:400 10px 'Marcellus',serif;letter-spacing:.1em;color:#9b1c28;border:1px solid #d9a3a3;border-radius:6px;padding:2px 6px}
.side{display:grid;gap:14px;position:sticky;top:16px}
.box{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.box h3{margin:0 0 8px;font:400 12px 'Marcellus',serif;letter-spacing:.16em;text-transform:uppercase;color:var(--plum)}
.box ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.box li{display:flex;justify-content:space-between;gap:10px;font-size:16.5px}
.box li a{text-decoration:none;color:var(--ink);overflow-wrap:anywhere}
.box li a.on{font-weight:700;color:var(--plum)}
.box li span{color:var(--soft);white-space:nowrap}
.empty{padding:30px;text-align:center;color:var(--soft);background:var(--paper);border:1px solid var(--line);border-radius:14px}
dialog{border:1px solid var(--gold);border-radius:16px;padding:24px;max-width:min(92vw,420px);background:var(--paper);color:var(--ink);font:inherit}
dialog::backdrop{background:rgba(40,10,25,.55)}
dialog h2{margin:0;font:400 17px 'Marcellus',serif;letter-spacing:.1em;color:var(--plum)}
dialog p{margin:10px 0 18px}
dialog .row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
@media (max-width:900px){.grid{grid-template-columns:1fr}.side{position:static;order:-1}.recent{display:none}}
@media (max-width:640px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.top .in{padding:14px 16px}main{padding:16px 14px 50px}.when{margin-left:0;width:100%}.top .btn{flex:1 1 auto}.tools .btn{flex:1 1 auto}}
</style></head><body>
<header class="top"><div class="in">
  <span class="ar" lang="ar" dir="rtl">بارك الله</span>
  <h1>Duas &amp; Blessings<small>Nikah of Lubna Kaiser &amp; Sahebzada Mir Azeem Ali Khan · Thursday, 24 December 2026</small></h1>
  <span class="sp"></span>
  <a class="btn ghost" href="<?= nl_e(NL_BASE . $backQ) ?>">Refresh</a>
  <a class="btn ghost" href="<?= nl_e(NL_BASE . 'export/' . $backQ) ?>">Export CSV</a>
</div></header>
<main>
  <?php if ($notice): ?><p class="notice" role="status"><?= nl_e($notice) ?></p><?php endif; ?>
  <p class="fresh" id="fresh" role="status"><span id="freshText">New Duas have arrived.</span> <a class="btn" href="<?= nl_e(NL_BASE . $backQ) ?>">Show them</a></p>
  <?php if ($p['tests'] === '1'): ?><p class="notice">Showing test Duas too (marked “Test”). <a href="<?= nl_e(NL_BASE . nl_query($p, ['tests' => ''])) ?>">Hide them</a></p><?php endif; ?>
  <section class="stats" aria-label="Totals">
    <div class="stat"><b><?= count($all) ?></b><span>Total Duas</span></div>
    <div class="stat"><b><?= $day ?></b><span>In the last 24 hours</span></div>
    <div class="stat"><b><?= $week ?></b><span>In the last 7 days</span></div>
    <div class="stat"><b><?= count($rels) ?></b><span>Relations</span></div>
  </section>
  <div class="grid">
    <section aria-label="All Duas">
      <form class="tools" method="get" action="<?= NL_BASE ?>">
        <input type="hidden" name="k" value="<?= nl_e($key) ?>">
        <input type="search" name="q" value="<?= nl_e($p['q']) ?>" placeholder="Search by guest name" aria-label="Search by guest name">
        <select name="rel" aria-label="Relation">
          <option value="">All relations</option>
          <?php foreach ($rels as $k => [$label, $n]): ?><option value="<?= nl_e($k) ?>"<?= $p['rel'] === $k ? ' selected' : '' ?>><?= nl_e($label) ?> (<?= $n ?>)</option><?php endforeach; ?>
        </select>
        <select name="sort" aria-label="Order">
          <option value="new"<?= $p['sort'] === 'new' ? ' selected' : '' ?>>Newest first</option>
          <option value="old"<?= $p['sort'] === 'old' ? ' selected' : '' ?>>Oldest first</option>
        </select>
        <?php if ($p['tests']): ?><input type="hidden" name="tests" value="1"><?php endif; ?>
        <button class="btn solid" type="submit">Apply</button>
        <?php if ($p['q'] !== '' || $p['rel'] !== '' || $p['sort'] !== 'new'): ?><a class="btn" href="<?= nl_e(NL_BASE . nl_query(['k' => $key, 'tests' => $p['tests']])) ?>">Clear</a><?php endif; ?>
      </form>
      <p class="count"><?= count($rows) ?> of <?= count($all) ?> Dua<?= count($all) === 1 ? '' : 's' ?> shown · times are India time</p>
      <?php if (!$rows): ?>
        <div class="empty"><?= $all ? 'No Dua matches this search.' : 'No Duas yet. They will appear here as soon as guests send them from the invitation.' ?></div>
      <?php else: ?>
      <div class="list">
        <?php foreach ($rows as $r): ?>
        <article class="dua" id="d-<?= nl_e($r['id']) ?>">
          <header>
            <h2><?= nl_e($r['name']) ?></h2>
            <span class="rel"><?= nl_e($r['relation']) ?></span>
            <?php if ($r['test']): ?><span class="tag">TEST</span><?php endif; ?>
            <span class="when"><?= nl_e($r['date']) ?> · <?= nl_e($r['time']) ?></span>
          </header>
          <p class="msg"><?= nl_e($r['message']) ?></p>
          <footer>
            <button class="btn danger" type="button" data-remove="<?= nl_e($r['id']) ?>" data-name="<?= nl_e($r['name']) ?>">Delete</button>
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
        <ul><?php foreach ($recent as $r): ?><li><a href="#d-<?= nl_e($r['id']) ?>"><?= nl_e($r['name']) ?></a><span><?= nl_e($r['date']) ?></span></li><?php endforeach; ?></ul>
        <?php endif; ?>
      </div>
      <div class="box">
        <h3>By relation</h3>
        <?php if (!$rels): ?><p style="margin:0;color:var(--soft)">None yet.</p><?php else: ?>
        <ul>
          <li><a href="<?= nl_e(NL_BASE . nl_query($p, ['rel' => ''])) ?>"<?= $p['rel'] === '' ? ' class="on"' : '' ?>>All relations</a><span><?= count($all) ?></span></li>
          <?php foreach ($rels as $k => [$label, $n]): ?><li><a href="<?= nl_e(NL_BASE . nl_query($p, ['rel' => $k])) ?>"<?= $p['rel'] === $k ? ' class="on"' : '' ?>><?= nl_e($label) ?></a><span><?= $n ?></span></li><?php endforeach; ?>
        </ul>
        <?php endif; ?>
      </div>
    </aside>
  </div>
</main>
<dialog id="confirm">
  <form method="post" action="<?= NL_BASE ?>">
    <h2>Delete this Dua?</h2>
    <p id="confirmText">It will no longer appear in the dashboard or in the CSV.</p>
    <input type="hidden" name="act" value="remove">
    <input type="hidden" name="k" value="<?= nl_e($key) ?>">
    <input type="hidden" name="id" id="confirmId" value="">
    <input type="hidden" name="back" value="<?= nl_e($backQ) ?>">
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

  /* new Duas while the dashboard is open: checked every 30 seconds (only while the tab is in view) */
  var total = <?= count($all) ?>, latest = <?= json_encode($latest) ?>;
  var poll = <?= json_encode(NL_BASE . nl_query(['k' => $key, 'tests' => $p['tests'], 'poll' => '1'])) ?>;
  var fresh = document.getElementById('fresh'), freshText = document.getElementById('freshText');
  function check() {
    if (document.hidden) return;
    fetch(poll, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || (j.total === total && j.latest === latest)) return;
      var n = j.total - total;
      freshText.textContent = n > 0 ? (n === 1 ? '1 new Dua has arrived.' : n + ' new Duas have arrived.') : 'The Duas have changed.';
      fresh.classList.add('on');
    }).catch(function () {});
  }
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
</script>
</body></html>
