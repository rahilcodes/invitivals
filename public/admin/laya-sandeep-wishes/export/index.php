<?php
/* Laya & Sandeep — the Warm Wishes as a CSV (Excel, Google Sheets), read live at every download. Same sign-in as the
 * Warm Wishes dashboard; signed out it sends no data and leads to the sign-in page. Accepts the dashboard's filters. */
define('LS_BASE', '/admin/laya-sandeep-wishes/');
define('LS_SESSION', 'ls_wishes');
require dirname(__DIR__) . '/_auth.php';
ls_session();
if (!ls_authed()) { header('Location: ' . LS_BASE, true, 303); exit; }

$hf = LS_ADATA . '/hidden.json';
$hidden = array_flip(is_file($hf) ? (array)json_decode((string)file_get_contents($hf), true) : []);
$view = in_array($_GET['view'] ?? '', ['hidden', 'all'], true) ? $_GET['view'] : '';
$tests = ($_GET['tests'] ?? '') === '1';
$ql = mb_strtolower(ls_q(), 'UTF-8');
$rows = array_filter(ls_read_rows('wishes'), function ($r) use ($hidden, $view, $tests, $ql) {
    $h = isset($hidden[$r['id'] ?? '']);
    if ($r['test'] && !$tests) return false;
    if ($view === '' && $h) return false;
    if ($view === 'hidden' && !$h) return false;
    return $ql === '' || mb_strpos(mb_strtolower(($r['name'] ?? '') . ' ' . ($r['message'] ?? ''), 'UTF-8'), $ql, 0, 'UTF-8') !== false;
});
if (($_GET['sort'] ?? '') === 'oldest') $rows = array_reverse($rows);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="laya-sandeep-wishes-' . (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF");
fputcsv($out, ['From', 'Wish', 'Received (India time)', 'Set aside']);
foreach ($rows as $r) {
    fputcsv($out, [ls_csv_text($r['name'] ?? '') . ($r['test'] ? ' (test)' : ''), ls_csv_text($r['message'] ?? ''), $r['iso'], isset($hidden[$r['id'] ?? '']) ? 'yes' : '']);
}
fclose($out);
