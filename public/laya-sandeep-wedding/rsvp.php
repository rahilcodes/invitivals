<?php
/* RSVP for the wedding of Dr. Laya Bitla & Chi. Sandeep Kumar Pathi (bride side, 2026-12-03).
 *   POST rsvp.php  JSON {invitation:"laya-sandeep-wedding", name, attending:"yes"|"no", guests}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies, signed in, at /admin/laya-sandeep-rsvp/ (its own dashboard; wishes are elsewhere). */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';
const LS_MAX_GUESTS = 12;

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$attending = $in['attending'] ?? '';
$guests = (int)($in['guests'] ?? 0);
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your name.']);
if (!in_array($attending, ['yes', 'no'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose whether you will attend.']);
if ($attending === 'yes' && ($guests < 1 || $guests > LS_MAX_GUESTS)) ls_reply(422, ['ok' => false, 'error' => 'The number of guests must be from 1 to ' . LS_MAX_GUESTS . '.']);
if ($attending === 'no') $guests = 0;

ls_append('rsvp', ['name' => $name, 'attending' => $attending, 'guests' => $guests],
    fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending && (int)($r['guests'] ?? 0) === $guests, 15);
