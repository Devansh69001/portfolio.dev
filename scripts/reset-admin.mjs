#!/usr/bin/env node
// Creates the owner account or sets a new password for it, signs out every device and lifts
// login limits. The password is hashed here and never leaves this computer.
//
//   npm run admin:reset                local database
//   npm run admin:reset -- --remote    live site (sign in first: npx cf auth login)
import { spawnSync } from "node:child_process";
import { webcrypto } from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";
import readline from "node:readline";

const DATABASE_NAME = "portfolio-db";
const LOCAL_DATABASE_ID = "00000000-0000-4000-8000-000000000001";
const isRemote = process.argv.includes("--remote");

// Runs the CLI without a shell, because Windows shells strip the quotes inside the JSON.
const cfPackage = createRequire(import.meta.url).resolve("cf/package.json");
function cf(...args) {
  const command = [path.join(path.dirname(cfPackage), "bin/cf"), ...args, ...(isRemote ? [] : ["--local"])];
  const result = spawnSync(process.execPath, command, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  // Never print the command itself, because it contains the password hash.
  if (result.status !== 0) throw new Error(`Cloudflare refused the request: ${(result.stderr || result.stdout).slice(0, 600)}`);
  return JSON.parse(result.stdout);
}

const toHex = (bytes) => Buffer.from(bytes).toString("hex");

/** Must match hashPassword in src/worker/lib/crypto.ts. */
async function hashPassword(password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const key = await webcrypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  return { hash: toHex(bits), salt: toHex(salt) };
}

const input = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = input[Symbol.asyncIterator]();
async function ask(question, { hidden = false } = {}) {
  process.stdout.write(question);
  const write = input._writeToOutput;
  if (hidden) input._writeToOutput = () => {};
  const { value = "" } = await lines.next();
  input._writeToOutput = write;
  if (hidden) process.stdout.write("\n");
  return value;
}

try {
  console.log(`Owner account for the ${isRemote ? "LIVE site" : "local test database"}.`);
  const email = (await ask("Email: ")).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("A valid email address is required.");
  const password = await ask("New password, at least 12 characters (typing stays hidden): ", { hidden: true });
  if (password.length < 12) throw new Error("The password must have at least 12 characters.");
  if (password !== (await ask("Repeat the password: ", { hidden: true }))) throw new Error("The passwords differ.");

  let databaseId = LOCAL_DATABASE_ID;
  if (isRemote) {
    databaseId = cf("d1", "list").find((database) => database.name === DATABASE_NAME)?.uuid;
    if (!databaseId) throw new Error(`No database called ${DATABASE_NAME} in this Cloudflare account.`);
  }
  const { hash, salt } = await hashPassword(password);
  const statements = [
    // There is one owner, so the account is replaced even when the email address changes.
    { sql: "DELETE FROM admin_sessions" },
    { sql: "DELETE FROM login_attempts" },
    { sql: "DELETE FROM admin_users" },
    {
      sql: "INSERT INTO admin_users (id, email, password_hash, password_salt) VALUES (?, ?, ?, ?)",
      params: [webcrypto.randomUUID(), email, hash, salt],
    },
  ];
  const results = cf("d1", "raw", databaseId, "--batch", JSON.stringify(statements));
  if (!results.every((result) => result.success)) throw new Error("The database did not accept the change.");
  console.log("Done. Sign in at /admin/login with the new password.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  input.close();
}
