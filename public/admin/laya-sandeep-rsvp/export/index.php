<?php
/* Laya & Sandeep — the RSVP replies as a CSV (Excel, Google Sheets), read live at every download. Open like its dashboard (no sign-in since
 * 2026-12-03, client). Accepts the dashboard's filters. */
define('LS_BASE', '/admin/laya-sandeep-rsvp/');
define('LS_SESSION', 'ls_rsvp');
require dirname(__DIR__) . '/_lib.php';
ls_session();

$status = in_array($_GET['status'] ?? '', ['accepts', 'declines'], true) ? $_GET['status'] : 'all';
$tests = ($_GET['tests'] ?? '') === '1';
$ql = mb_strtolower(ls_q(), 'UTF-8');
$rows = array_filter(ls_read_rows('rsvp'), function ($r) use ($status, $tests, $ql) {
    if ($r['test'] && !$tests) return false;
    if ($status === 'accepts' && ($r['attending'] ?? '') !== 'yes') return false;
    if ($status === 'declines' && ($r['attending'] ?? '') !== 'no') return false;
    return $ql === '' || mb_strpos(mb_strtolower((string)($r['name'] ?? ''), 'UTF-8'), $ql, 0, 'UTF-8') !== false;
});
if (($_GET['sort'] ?? '') === 'oldest') $rows = array_reverse($rows);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="laya-sandeep-rsvp-' . (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF");   // UTF-8 mark, so Excel shows every name correctly
fputcsv($out, ['Guest Name', 'Attendance', 'Guests Attending', 'Submitted (India time)']);
foreach ($rows as $r) {
    $yes = ($r['attending'] ?? '') === 'yes';
    fputcsv($out, [ls_csv_text($r['name'] ?? '') . ($r['test'] ? ' (test)' : ''), $yes ? 'Joyfully Accepts' : 'Regretfully Declines', $yes ? (int)($r['guests'] ?? 0) : 0, $r['iso']]);
}
fclose($out);
