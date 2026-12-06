<?php
/* RSVP for the wedding of Priya Kumari & Archis Welankar (client brief, 6 Dec 2026): the guest's name, Accept / Regret,
 * the number of guests (1–10, when accepting) and an optional message.
 *   POST rsvp.php  JSON {invitation:"priya-archis-wedding", name, attending:"yes"|"no", guests, message}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies at the private dashboard /admin/priya-archis-rsvp/?k=… (the key is in an untracked file). */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$attending = $in['attending'] ?? '';
$message = ls_clean($in['message'] ?? '', 500, false);
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your name.']);
if (!in_array($attending, ['yes', 'no'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose Accept or Regret.']);
$guests = 0;
if ($attending === 'yes') {
    $guests = filter_var($in['guests'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10]]);
    if ($guests === false) ls_reply(422, ['ok' => false, 'error' => 'Please choose the number of guests (1 to 10).']);
}
ls_append('rsvp', ['name' => $name, 'attending' => $attending, 'guests' => $guests, 'message' => $message],
    fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending && (int)($r['guests'] ?? 0) === $guests, 15);
