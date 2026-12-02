<?php
/* Dr. Laya Bitla & Chi. Sandeep Kumar Pathi — private Warm Wishes dashboard (2026-12-03). Wishes ONLY (RSVP replies
 * have their own dashboard, /admin/laya-sandeep-rsvp/, with its own sign-in).
 * Signed out: the sign-in page only, no guest data. Signed in: totals, Showing / Set aside / All, search by name or
 * words, sort, every wish with its name and date and time (India time), CSV (export/).
 * Managing messages: "Set aside" moves a wish out of the main list (spam, a duplicate) and "Restore" brings it back.
 * Nothing is ever deleted: the guests' wishes file is only appended to; set-aside ids live in this dashboard's own
 * data/hidden.json (closed to the web). Rows sent in test mode are left out unless ?tests=1. */
define('LS_BASE', '/admin/laya-sandeep-wishes/');
define('LS_SESSION', 'ls_wishes');
require __DIR__ . '/_auth.php';
ls_session();
$error = ls_handle_auth();

function wish_hidden($change = null) {
    $fh = @fopen(ls_admin_data() . '/hidden.json', 'c+'); if (!$fh) return [];
    flock($fh, LOCK_EX);
    $ids = json_decode((string)stream_get_contents($fh), true); if (!is_array($ids)) $ids = [];
    if ($change) {
        [$id, $hide] = $change;
        $ids = array_values(array_diff($ids, [$id]));
        if ($hide) $ids[] = $id;
        ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($ids));
        fflush($fh);
    }
    flock($fh, LOCK_UN); fclose($fh);
    return $ids;
}
function wish_params() {
    return [
        'view' => in_array($_GET['view'] ?? '', ['hidden', 'all'], true) ? $_GET['view'] : '',
        'q' => ls_q(),
        'sort' => ($_GET['sort'] ?? '') === 'oldest' ? 'oldest' : '',
        'tests' => ($_GET['tests'] ?? '') === '1' ? '1' : '',
    ];
}

/* set aside / restore (signed in, CSRF-checked, back to the same view) */
if (ls_authed() && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && in_array($_POST['action'] ?? '', ['hide', 'show'], true)) {
    if (ls_csrf_ok() && preg_match('/^[a-f0-9]{16}$/', (string)($_POST['id'] ?? ''))) wish_hidden([$_POST['id'], $_POST['action'] === 'hide']);
    $back = (string)($_POST['back'] ?? '');
    header('Location: ' . LS_BASE . (preg_match('/^\?[\w=&%+.\-]*$/', $back) ? $back : ''), true, 303); exit;
}
header('Content-Type: text/html; charset=utf-8');
$authed = ls_authed();

if ($authed) {
    $p = wish_params();
    $hidden = array_flip(wish_hidden());
    $all = array_values(array_filter(ls_read_rows('wishes'), fn($r) => $p['tests'] === '1' || !$r['test']));
    foreach ($all as &$r) $r['hidden'] = isset($hidden[$r['id'] ?? '']); unset($r);
    $ql = mb_strtolower($p['q'], 'UTF-8');
    $rows = array_values(array_filter($all, function ($r) use ($p, $ql) {
        if ($p['view'] === '' && $r['hidden']) return false;
        if ($p['view'] === 'hidden' && !$r['hidden']) return false;
        if ($ql === '') return true;
        return mb_strpos(mb_strtolower(($r['name'] ?? '') . ' ' . ($r['message'] ?? ''), 'UTF-8'), $ql, 0, 'UTF-8') !== false;
    }));
    if ($p['sort'] === 'oldest') $rows = array_reverse($rows);
    $shown = array_filter($all, fn($r) => !$r['hidden']);
    $stats = [
        'Total wishes' => count($shown),
        'With a name' => count(array_filter($shown, fn($r) => trim($r['name'] ?? '') !== '')),
        'Received today' => count(array_filter($shown, fn($r) => $r['ts'] >= (new DateTime('today', new DateTimeZone('Asia/Kolkata')))->getTimestamp())),
        'Set aside' => count($all) - count($shown),
    ];
    $back = ls_query($p);
}
ls_head('Warm Wishes · Laya & Sandeep');
ls_topbar('Laya & Sandeep · Warm Wishes', 'Blessings from the wedding invitation · private, for the family only', $authed,
    $authed ? '<a class="btn solid" href="export/' . ls_e(ls_query($p)) . '">Download CSV</a>' : '');
?>
<main>
<?php if (!$authed): ls_login_form('The Warm Wishes sent from the wedding invitation of Dr. Laya Bitla & Chi. Sandeep Kumar Pathi.', $error); else: ?>
  <?php if ($p['tests'] === '1'): ?><p class="note">Showing test wishes too (marked “Test”). <a href="<?= ls_e(LS_BASE . ls_query($p, ['tests' => ''])) ?>">Hide them</a></p><?php endif; ?>
  <section class="stats">
    <?php foreach ($stats as $label => $n): ?><div class="stat"><b><?= (int)$n ?></b><span><?= ls_e($label) ?></span></div><?php endforeach; ?>
  </section>
  <div class="tools">
    <nav class="tabs" aria-label="Filter">
      <?php foreach (['' => 'Wishes', 'hidden' => 'Set aside', 'all' => 'All'] as $k => $label): ?>
      <a class="tab<?= $p['view'] === $k ? ' on' : '' ?>" href="<?= ls_e(LS_BASE . ls_query($p, ['view' => $k])) ?>"><?= ls_e($label) ?></a>
      <?php endforeach; ?>
    </nav>
    <form class="find" method="get" role="search">
      <?php foreach (['view', 'tests'] as $k): if ($p[$k] !== ''): ?><input type="hidden" name="<?= $k ?>" value="<?= ls_e($p[$k]) ?>"><?php endif; endforeach; ?>
      <input type="search" name="q" value="<?= ls_e($p['q']) ?>" placeholder="Search names or words" aria-label="Search names or words">
      <select name="sort" aria-label="Order"><option value="">Newest first</option><option value="oldest"<?= $p['sort'] === 'oldest' ? ' selected' : '' ?>>Oldest first</option></select>
      <button class="btn line">Apply</button>
    </form>
  </div>
  <p class="count"><?= count($rows) ?> shown<?= $p['q'] !== '' ? ' for “' . ls_e($p['q']) . '”' : '' ?>. Times are India time.</p>
  <?php if (!$rows): ?>
    <div class="empty"><?= $all ? 'No wishes match this view.' : 'No wishes yet.' ?></div>
  <?php else: ?>
  <table>
    <thead><tr><th>#</th><th>From</th><th>Wish</th><th>Received</th><th></th></tr></thead>
    <tbody>
    <?php foreach ($rows as $i => $r): ?>
      <tr>
        <td class="n"><?= $i + 1 ?></td>
        <td data-l="From"><?= trim($r['name'] ?? '') !== '' ? '<strong>' . ls_e($r['name']) . '</strong>' : '<span class="muted">No name given</span>' ?><?= $r['test'] ? ' <span class="st test">Test</span>' : '' ?><?= $r['hidden'] ? ' <span class="st hid">Set aside</span>' : '' ?></td>
        <td data-l="Wish"><div class="msg"><?= ls_e($r['message'] ?? '') ?></div></td>
        <td data-l="Received"><?= ls_e($r['date']) ?>, <?= ls_e($r['time']) ?></td>
        <td data-l="Manage">
          <form method="post" style="margin:0">
            <input type="hidden" name="csrf" value="<?= ls_e($_SESSION['csrf']) ?>"><input type="hidden" name="id" value="<?= ls_e($r['id'] ?? '') ?>"><input type="hidden" name="back" value="<?= ls_e($back) ?>">
            <?= $r['hidden'] ? '<button class="btn line small" name="action" value="show">Restore</button>' : '<button class="btn line small" name="action" value="hide">Set aside</button>' ?>
          </form>
        </td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
<?php endif; ?>
</main>
</body></html>
