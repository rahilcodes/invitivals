<?php
/* RSVP for the wedding of Siddhi & Yash (client, 4 Dec 2026): two answers only — the guest's name, and Joyfully Accept /
 * Regretfully Decline.
 *   POST rsvp.php  JSON {invitation:"siddhi-yash-wedding", name, attending:"yes"|"no"}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies at the private dashboard /admin/siddhi-yash-rsvp/?k=… (the key is in an untracked file). */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$attending = $in['attending'] ?? '';
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your name.']);
if (!in_array($attending, ['yes', 'no'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose Joyfully Accept or Regretfully Decline.']);

ls_append('rsvp', ['name' => $name, 'attending' => $attending],
    fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending, 15);
