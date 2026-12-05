<?php
/* RSVP for the wedding of Gunjot Singh & Kamandeep Kour (client brief 2026-12-05): the guest's full name and whether they
 * will attend.
 *   POST rsvp.php  JSON {invitation:"gunjot-kamandeep-wedding", name, attending:"yes"|"no"}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies at the private dashboard /admin/gunjot-kamandeep-rsvp/?k=… (the key is in an untracked file).
 * The same reply sent again within two minutes is stored once; at most 15 replies an hour from one connection. */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$attending = $in['attending'] ?? '';
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your full name.']);
if (!in_array($attending, ['yes', 'no'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose whether you will attend.']);

ls_append('rsvp', ['name' => $name, 'attending' => $attending],
    fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending, 15);
