<?php
/* CSV of the Duas for /nikah-lubna-azeem/ (Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan): the same key link and the
   same filters (?q=, ?rel=, ?sort=) as the dashboard; opens in Excel / Google Sheets with Urdu, Arabic and emoji intact
   (UTF-8 BOM). Without the key: a plain 404. */
define('NL_ADMIN', 1);
require dirname(__DIR__) . '/_lib.php';
$key = nl_require_key();
$p = nl_params($key);
$rows = nl_filter(nl_rows($p['tests'] === '1'), $p);
/* a cell that starts with = + - @ could run as a formula in a spreadsheet: it is prefixed with an apostrophe */
$cell = fn($s) => preg_match('/^[=+\-@\t\r]/u', (string)$s) ? "'" . $s : (string)$s;
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="duas-lubna-azeem-' . date('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF");
fputcsv($out, ['No.', 'Guest name', 'Relation', 'Dua / Blessing', 'Date (India time)', 'Time (India time)']);
foreach ($rows as $i => $r) fputcsv($out, [$i + 1, $cell($r['name']), $cell($r['relation']), $cell($r['message']), $r['date'], $r['time']]);
fclose($out);
