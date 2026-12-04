<?php
/* RSVP for the wedding of Siddhi & Yash (client, 4 Dec 2026; wording of 5 Dec): the guest's name and "Are you coming?" —
 * "Yes, I am." (response "yes-i-am") or "Yes I will definitely be there" (response "definitely"). BOTH answers mean the
 * guest is attending: every new row is stored as attending "yes" plus the exact answer in "response". Rows sent before
 * 5 Dec (attending "yes"/"no", no response) stay as they are; the dashboard still reads them.
 *   POST rsvp.php  JSON {invitation:"siddhi-yash-wedding", name, response:"yes-i-am"|"definitely"}
 *   → appends one row to data/rsvp.php and answers {ok:true} (ok means STORED). No email is sent.
 * The family reads the replies at the private dashboard /admin/siddhi-yash-rsvp/?k=… (the key is in an untracked file). */
define('LS_STORE', 1);
require __DIR__ . '/_store.php';

$in = ls_input();
$name = ls_clean($in['name'] ?? '', 80);
$response = $in['response'] ?? '';
$attending = $in['attending'] ?? '';
if (ls_len($name) < 2) ls_reply(422, ['ok' => false, 'error' => 'Please enter your name.']);

/* a guest whose phone still shows the page from before 5 Dec sends the old {attending:"yes"|"no"} with no response:
   stored exactly as the old form did, so that reply is not lost (the dashboard marks it "earlier form") */
if ($response === '' && in_array($attending, ['yes', 'no'], true)) {
    ls_append('rsvp', ['name' => $name, 'attending' => $attending],
        fn($r) => ($r['name'] ?? '') === $name && ($r['attending'] ?? '') === $attending && !isset($r['response']), 15);
}
if (!in_array($response, ['yes-i-am', 'definitely'], true)) ls_reply(422, ['ok' => false, 'error' => 'Please choose one of the two answers.']);

ls_append('rsvp', ['name' => $name, 'attending' => 'yes', 'response' => $response],
    fn($r) => ($r['name'] ?? '') === $name && ($r['response'] ?? '') === $response, 15);
