<?php
/* Guests' Duas for /nikah-lubna-azeem/ — the Nikah of Lubna Kauser & Sahebzada Mir Azeem Ali Khan (client brief 2026-12-05).
 *   POST dua.php  JSON {invitation:"nikah-lubna-azeem", name, relation, message, website:""}
 *   → appends one row to data/duas.php and answers {ok:true} only once it is STORED. Nothing else is collected
 *     (no phone, no email). The family reads them in the private dashboard /admin/nikah-lubna-azeem-duas/ (opens directly with its key link; no sign-in).
 * The same Dua sent again within ten minutes is stored once; at most 12 Duas an hour from one connection. */
define('LA_STORE', 1);
require __DIR__ . '/_store.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(404); header('Content-Type: text/plain'); echo 'Not found'; exit; }
$in = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($in)) la_reply(400, ['ok' => false, 'error' => 'Your Dua could not be read. Please try again.']);
if (($in['invitation'] ?? '') !== LA_INVITATION) la_reply(400, ['ok' => false, 'error' => 'This form belongs to another invitation.']);
if (la_clean($in['website'] ?? '', 200) !== '') la_reply(200, ['ok' => true]);   // the hidden field only robots fill

$name = la_clean($in['name'] ?? '', 80);
$relation = la_clean($in['relation'] ?? '', 60);
$message = la_clean($in['message'] ?? '', 1500, false);
if (la_len($name) < 2) la_reply(422, ['ok' => false, 'field' => 'name', 'error' => 'Please enter your name.']);
if (la_len($relation) < 2) la_reply(422, ['ok' => false, 'field' => 'relation', 'error' => 'Please tell us your relation to the family or the couple.']);
if (la_len($message) < 3) la_reply(422, ['ok' => false, 'field' => 'message', 'error' => 'Please write your Dua or blessing.']);

la_append('duas', ['name' => $name, 'relation' => $relation, 'message' => $message],
    fn($r) => ($r['name'] ?? '') === $name && ($r['message'] ?? '') === $message, 12);
