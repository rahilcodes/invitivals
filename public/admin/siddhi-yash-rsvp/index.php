<?php
/* Siddhi & Yash — private RSVP dashboard (client, 4 Dec 2026). Opens directly, without a sign-in, but ONLY with the
 * random key in its link (/admin/siddhi-yash-rsvp/?k=…); without it the page answers 404 and shows nothing.
 * Totals (responses, attending, declining), All / Joyfully Accept / Regretfully Decline, search by name, newest or
 * oldest first, every reply with its date and time (India time). Rows sent in test mode are left out unless ?tests=1.
 * Read only: replies are never edited or removed here. */
define('LS_BASE', '/admin/siddhi-yash-rsvp/');
define('LS_SESSION', 'sy_rsvp');
require __DIR__ . '/_lib.php';
ls_require_key();
header('Content-Type: text/html; charset=utf-8');

$p = [
    'k' => (string)$_GET['k'],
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
$acc = count(array_filter($all, fn($r) => ($r['attending'] ?? '') === 'yes'));
$stats = ['Total responses' => count($all), 'Attending' => $acc, 'Declining' => count($all) - $acc];

ls_head('RSVP Replies · Siddhi & Yash');
ls_topbar('Siddhi & Yash · RSVP Replies', 'The wedding celebrations · 5 – 9 January 2027');
?>
<main>
  <?php if ($p['tests'] === '1'): ?><p class="note">Showing test replies too (marked “Test”). <a href="<?= ls_e(LS_BASE . ls_query($p, ['tests' => ''])) ?>">Hide them</a></p><?php endif; ?>
  <section class="stats" style="grid-template-columns:repeat(3,1fr)">
    <?php foreach ($stats as $label => $n): ?><div class="stat"><b><?= (int)$n ?></b><span><?= ls_e($label) ?></span></div><?php endforeach; ?>
  </section>
  <div class="tools">
    <nav class="tabs" aria-label="Filter">
      <?php foreach (['all' => 'All responses', 'accepts' => 'Joyfully Accept', 'declines' => 'Regretfully Decline'] as $key => $label): ?>
      <a class="tab<?= $p['status'] === $key ? ' on' : '' ?>" href="<?= ls_e(LS_BASE . ls_query($p, ['status' => $key])) ?>"><?= ls_e($label) ?></a>
      <?php endforeach; ?>
    </nav>
    <form class="find" method="get" role="search">
      <input type="hidden" name="k" value="<?= ls_e($p['k']) ?>">
      <?php foreach (['status', 'tests'] as $f): if ($p[$f] !== '' && $p[$f] !== 'all'): ?><input type="hidden" name="<?= $f ?>" value="<?= ls_e($p[$f]) ?>"><?php endif; endforeach; ?>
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
    <thead><tr><th>#</th><th>Guest name</th><th>Attendance</th><th>Submitted</th></tr></thead>
    <tbody>
    <?php foreach ($rows as $i => $r): $yes = ($r['attending'] ?? '') === 'yes'; ?>
      <tr>
        <td class="n"><?= $i + 1 ?></td>
        <td data-l="Guest"><strong><?= ls_e($r['name'] ?? '') ?></strong><?= $r['test'] ? ' <span class="st test">Test</span>' : '' ?></td>
        <td data-l="Attendance"><span class="st <?= $yes ? 'yes' : 'no' ?>"><?= $yes ? 'Joyfully Accept' : 'Regretfully Decline' ?></span></td>
        <td data-l="Submitted"><?= ls_e($r['date']) ?>, <?= ls_e($r['time']) ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</main>
</body></html>
