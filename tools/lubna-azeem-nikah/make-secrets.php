<?php
/* Lubna & Azeem Nikah — writes the untracked secret files (never in git; listed in .git/info/exclude):
 *   php tools/lubna-azeem-nikah/make-secrets.php <label>
 *     public/admin/lubna-azeem-duas/auth.secret.php        bcrypt hash of a NEW random dashboard password
 *     public/lubna-azeem-nikah/store.secret.php            key for test-mode posts (header X-Test-Key), kept if present
 *     invites/src/lubna-azeem-nikah/<label>.secret.txt     the password itself, for the family (never deployed)
 * Running it again makes a new password and the old one stops working once the new auth.secret.php is uploaded. */
$label = preg_replace('/[^a-z0-9-]/', '', strtolower($argv[1] ?? 'dashboard-access'));
$root = dirname(__DIR__, 2);
$words = ['Rose', 'Amber', 'Pearl', 'Cedar', 'Saffron', 'Ivory', 'Garnet', 'Jasmine', 'Lantern', 'Crescent', 'Velvet', 'Orchid'];
$pw = $words[random_int(0, count($words) - 1)] . '-' . substr(strtr(base64_encode(random_bytes(12)), '+/=', 'xyz'), 0, 14) . '-' . random_int(10, 99);
@mkdir("$root/invites/src/lubna-azeem-nikah", 0755, true);
file_put_contents("$root/invites/src/lubna-azeem-nikah/$label.secret.txt",
    "Duas dashboard for the Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan\n" .
    "Address:  https://invitivals.com/admin/lubna-azeem-duas/\nPassword: $pw\n(made " . gmdate('c') . ")\n");
file_put_contents("$root/public/admin/lubna-azeem-duas/auth.secret.php",
    "<?php\n/* the Duas dashboard password (bcrypt hash only; never in git) */\nreturn ['hash' => " . var_export(password_hash($pw, PASSWORD_BCRYPT, ['cost' => 11]), true) . "];\n");
$key = "$root/public/lubna-azeem-nikah/store.secret.php";
if (!is_file($key)) file_put_contents($key, "<?php\n/* test-mode key for dua.php (header X-Test-Key); never in git */\nreturn " . var_export(bin2hex(random_bytes(20)), true) . ";\n");
echo "written: auth.secret.php, store.secret.php, invites/src/lubna-azeem-nikah/$label.secret.txt\n";
