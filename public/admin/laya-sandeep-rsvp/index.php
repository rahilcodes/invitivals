<?php
/* Dr. Laya Bitla & Chi. Sandeep Kumar Pathi — RSVP dashboard. RSVP replies ONLY (the Warm Wishes have their own
 * dashboard, /admin/laya-sandeep-wishes/). OPEN ACCESS since 2026-12-03 at the client's request: no sign-in, the
 * replies show directly to anyone who has this link (it is not on the invitation; noindex/nofollow).
 * Totals, All / Joyfully Accepts / Regretfully Declines, search by name, sort, every reply with its number of guests
 * and date and time (India time), CSV (export/). Rows sent in test mode are left out unless ?tests=1.
 * Read only: replies are never edited or removed here. */
define('LS_BASE', '/admin/laya-sandeep-rsvp/');
define('LS_SESSION', 'ls_rsvp');
require __DIR__ . '/_lib.php';
header('Content-Type: text/html; charset=utf-8');

$p = [
    'status' => in_array($_GET['status'] ?? '', ['accepts', 'declines'], true) ? $_GET['status'] : 'all',
    'q' => ls_q(),
    'sort' => ($_GET['sort'] ?? '') === 'oldest' ? 'oldest' : '',
    'tests' => ($_GET['tests'] ?? '') === '1' ? '1' : '',
];
$all = array_values(array_filter(ls_read_rows('rsvp'), fn($r) => $p['tests'] === '1' || !$r['test']));
$ql = mb_strtolower($p['q'], 'UTF-8');
$rows = array_values(array_filter($all, function ($r) use ($p, $ql) {
    if ($p['status'] === 'accepts' && ($r['attending'] ?? '') !== 'yes') return false;
    if ($p['status'] === 'declines' && ($r['attending'] ?? '') !== 'no') return false;
    return $ql === '' || mb_strpos(mb_strtolower((string)($r['name'] ?? ''), 'UTF-8'), $ql, 0, 'UTF-8') !== false;
}));
if ($p['sort'] === 'oldest') $rows = array_reverse($rows);
$acc = array_filter($all, fn($r) => ($r['attending'] ?? '') === 'yes');
$stats = [
    'Total responses' => count($all),
    'Joyfully accepted' => count($acc),
    'Regretfully declined' => count($all) - count($acc),
    'Guests attending' => array_sum(array_map(fn($r) => (int)($r['guests'] ?? 0), $acc)),
];

ls_head('RSVP Replies · Laya & Sandeep');
ls_topbar('Laya & Sandeep · RSVP Replies', 'Wedding · Sunday, 13th December 2026',
    '<a class="btn solid" href="export/' . ls_e(ls_query($p)) . '">Download CSV</a>');
?>
<main>
  <?php if ($p['tests'] === '1'): ?><p class="note">Showing test replies too (marked “Test”). <a href="<?= ls_e(LS_BASE . ls_query($p, ['tests' => ''])) ?>">Hide them</a></p><?php endif; ?>
  <section class="stats">
    <?php foreach ($stats as $label => $n): ?><div class="stat"><b><?= (int)$n ?></b><span><?= ls_e($label) ?></span></div><?php endforeach; ?>
  </section>
  <div class="tools">
    <nav class="tabs" aria-label="Filter">
      <?php foreach (['all' => 'All responses', 'accepts' => 'Joyfully Accepts', 'declines' => 'Regretfully Declines'] as $k => $label): ?>
      <a class="tab<?= $p['status'] === $k ? ' on' : '' ?>" href="<?= ls_e(LS_BASE . ls_query($p, ['status' => $k])) ?>"><?= ls_e($label) ?></a>
      <?php endforeach; ?>
    </nav>
    <form class="find" method="get" role="search">
      <?php foreach (['status', 'tests'] as $k): if ($p[$k] !== '' && $p[$k] !== 'all'): ?><input type="hidden" name="<?= $k ?>" value="<?= ls_e($p[$k]) ?>"><?php endif; endforeach; ?>
      <input type="search" name="q" value="<?= ls_e($p['q']) ?>" placeholder="Search by guest name" aria-label="Search by guest name">
      <select name="sort" aria-label="Order"><option value="">Newest first</option><option value="oldest"<?= $p['sort'] === 'oldest' ? ' selected' : '' ?>>Oldest first</option></select>
      <button class="btn line">Apply</button>
    </form>
  </div>
  <p class="count"><?= count($rows) ?> of <?= count($all) ?> responses shown<?= $p['q'] !== '' ? ' for “' . ls_e($p['q']) . '”' : '' ?>. Times are India time.</p>
  <?php if (!$rows): ?>
    <div class="empty"><?= $all ? 'No responses match this filter.' : 'No responses yet.' ?></div>
  <?php else: ?>
  <table>
    <thead><tr><th>#</th><th>Guest name</th><th>Attendance</th><th>Guests</th><th>Submitted</th></tr></thead>
    <tbody>
    <?php foreach ($rows as $i => $r): $yes = ($r['attending'] ?? '') === 'yes'; ?>
      <tr>
        <td class="n"><?= $i + 1 ?></td>
        <td data-l="Guest"><strong><?= ls_e($r['name'] ?? '') ?></strong><?= $r['test'] ? ' <span class="st test">Test</span>' : '' ?></td>
        <td data-l="Attendance"><span class="st <?= $yes ? 'yes' : 'no' ?>"><?= $yes ? 'Joyfully Accepts' : 'Regretfully Declines' ?></span></td>
        <td data-l="Guests"><?= $yes ? (int)($r['guests'] ?? 0) : '–' ?></td>
        <td data-l="Submitted"><?= ls_e($r['date']) ?>, <?= ls_e($r['time']) ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</main>
</body></html>
