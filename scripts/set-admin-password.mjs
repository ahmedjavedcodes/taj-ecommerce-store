// Sets a new password for a TAJ admin account (for when the password is forgotten).
//
// Run in Terminal, from the project folder:
//   node --env-file=.env scripts/set-admin-password.mjs
//
// It asks for the admin email and the new password (typed twice, hidden), checks the account
// is in the admins table, then updates it with the server key in .env. Nothing is printed or saved.
import { createClient } from "@supabase/supabase-js";
import readline from "node:readline";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run it with: node --env-file=.env scripts/set-admin-password.mjs");
  process.exit(1);
}

/** Ask a question; with hidden=true nothing you type is shown on screen. */
function ask(question, hidden = false) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = () => {}; // swallow the echo of each typed character
    rl.question("", (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const email = (await ask("Admin email: ")).toLowerCase();

// Find the account and make sure it is an admin.
let user = null;
for (let page = 1; !user; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
  if (error) {
    console.error("Could not read accounts:", error.message);
    process.exit(1);
  }
  user = data.users.find((u) => u.email?.toLowerCase() === email) ?? null;
  if (data.users.length < 200) break;
}
if (!user) {
  console.error(`No account with the email ${email}.`);
  process.exit(1);
}
const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
if (!admin) {
  console.error(`${email} exists but is not an admin, so its password was not changed.`);
  process.exit(1);
}

const pass = await ask("New password (at least 10 characters): ", true);
if (pass.length < 10) {
  console.error("Too short: use at least 10 characters.");
  process.exit(1);
}
const again = await ask("Type it again: ", true);
if (again !== pass) {
  console.error("The two passwords were different. Nothing was changed.");
  process.exit(1);
}

const { error } = await supabase.auth.admin.updateUserById(user.id, { password: pass });
if (error) {
  console.error("Could not set the password:", error.message);
  process.exit(1);
}
console.log(`Done. Sign in at /admin/login with ${email} and your new password.`);
