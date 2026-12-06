<?php
/* Priya & Archis — private RSVP dashboard (client brief, 6 Dec 2026). Opens directly, without a sign-in, but ONLY with the
 * random key in its link (/admin/priya-archis-rsvp/?k=…); without it the page answers 404 and shows nothing.
 * Totals (responses, accepting, regrets, guests expected), All / Accept / Regret, search by name, newest or oldest
 * first, every reply with its guests, message, date and time (India time); ?csv=1 downloads the same list.
 * Rows sent in test mode are left out unless ?tests=1. Read only: replies are never edited or removed here. */
define('LS_BASE', '/admin/priya-archis-rsvp/');
define('LS_SESSION', 'pa_rsvp');
require __DIR__ . '/_lib.php';
ls_require_key();

$p = [
    'k' => (string)$_GET['k'],
    'status' => in_array($_GET['status'] ?? '', ['yes', 'no'], true) ? $_GET['status'] : 'all',
    'q' => ls_q(),
    'sort' => ($_GET['sort'] ?? '') === 'oldest' ? 'oldest' : '',
    'tests' => ($_GET['tests'] ?? '') === '1' ? '1' : '',
];
$all = array_values(array_filter(ls_read_rows('rsvp'), fn($r) => $p['tests'] === '1' || !$r['test']));
$ql = mb_strtolower($p['q'], 'UTF-8');
$rows = array_values(array_filter($all, function ($r) use ($p, $ql) {
    if ($p['status'] !== 'all' && ($r['attending'] ?? '') !== $p['status']) return false;
    return $ql === '' || mb_strpos(mb_strtolower((string)($r['name'] ?? ''), 'UTF-8'), $ql, 0, 'UTF-8') !== false;
}));
if ($p['sort'] === 'oldest') $rows = array_reverse($rows);
$yes = array_filter($all, fn($r) => ($r['attending'] ?? '') === 'yes');
$stats = ['Total responses' => count($all), 'Accepting' => count($yes), 'Regrets' => count($all) - count($yes),
    'Guests expected' => array_sum(array_map(fn($r) => (int)($r['guests'] ?? 0), $yes))];
const PA_LABEL = ['all' => 'All responses', 'yes' => 'Accept', 'no' => 'Regret'];

if (($_GET['csv'] ?? '') === '1') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="priya-archis-rsvp.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, ['Guest name', 'Response', 'Guests', 'Message', 'Submitted (India time)']);
    foreach ($rows as $r) fputcsv($out, [ls_csv_text($r['name'] ?? ''), ($r['attending'] ?? '') === 'yes' ? 'Accept' : 'Regret', (int)($r['guests'] ?? 0), ls_csv_text($r['message'] ?? ''), $r['iso']]);
    exit;
}
header('Content-Type: text/html; charset=utf-8');
ls_head('RSVP Replies · Priya & Archis');
ls_topbar('Priya & Archis · RSVP Replies', 'The wedding · 11 & 12 February 2027 · GCC Hotel, Mira Road',
    '<a class="btn line" href="' . ls_e(LS_BASE . ls_query($p, ['csv' => '1'])) . '">Download CSV</a>');
?>
<main>
  <?php if ($p['tests'] === '1'): ?><p class="note">Showing test replies too (marked “Test”). <a href="<?= ls_e(LS_BASE . ls_query($p, ['tests' => ''])) ?>">Hide them</a></p><?php endif; ?>
  <section class="stats">
    <?php foreach ($stats as $label => $n): ?><div class="stat"><b><?= (int)$n ?></b><span><?= ls_e($label) ?></span></div><?php endforeach; ?>
  </section>
  <div class="tools">
    <nav class="tabs" aria-label="Filter">
      <?php foreach (PA_LABEL as $key => $label): ?>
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
    <thead><tr><th>#</th><th>Guest name</th><th>Response</th><th>Guests</th><th>Message</th><th>Submitted</th></tr></thead>
    <tbody>
    <?php foreach ($rows as $i => $r): $y = ($r['attending'] ?? '') === 'yes'; ?>
      <tr>
        <td class="n"><?= $i + 1 ?></td>
        <td data-l="Guest"><strong><?= ls_e($r['name'] ?? '') ?></strong><?= $r['test'] ? ' <span class="st test">Test</span>' : '' ?></td>
        <td data-l="Response"><span class="st <?= $y ? 'yes' : 'no' ?>"><?= $y ? 'Accept' : 'Regret' ?></span></td>
        <td data-l="Guests"><?= $y ? (int)($r['guests'] ?? 0) : '—' ?></td>
        <td data-l="Message"><?= nl2br(ls_e($r['message'] ?? '')) ?: '—' ?></td>
        <td data-l="Submitted"><?= ls_e($r['date']) ?>, <?= ls_e($r['time']) ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</main>
</body></html>
