<?php
/* Warm Wishes for Dr. Laya Bitla & Chi. Sandeep Kumar Pathi (bride side, 2026-12-03).
 *   POST wishes.php  JSON {invitation:"laya-sandeep-wedding", name (optional), message}
 *   → appends one row to data/wishes.php and answers {ok:true} (ok means STORED). Wishes are never shown publicly.
 * The family reads them, signed in, at /admin/laya-sandeep-wishes/ (its own dashboard; RSVP replies are elsewhere). */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$message = ls_clean($in['message'] ?? '', 600, false);
if (ls_len($message) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please write your blessing.']);

ls_append('wishes', ['name' => $name, 'message' => $message],
    fn($r) => ($r['name'] ?? '') === $name && ($r['message'] ?? '') === $message, 10);
