<?php
/* RSVP for the wedding of Ishmeet Kaur & Sukhbir Singh (client brief 2026-12-06): the guest's full name, whether they
 * will attend, and an optional message of blessings.
 *   POST rsvp.php  JSON {invitation:"ishmeet-sukhbir-wedding", name, attending:"yes"|"no", message?}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies at the private dashboard /admin/ishmeet-sukhbir-rsvp/?k=… (the key is in an untracked file).
 * The same reply sent again within two minutes is stored once; at most 15 replies an hour from one connection. */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$attending = $in['attending'] ?? '';
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your full name.']);
if (!in_array($attending, ['yes', 'no'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose whether you will attend.']);

$message = ls_clean($in['message'] ?? '', 500, false);

ls_append('rsvp', ['name' => $name, 'attending' => $attending, 'message' => $message],
    fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending, 15);
