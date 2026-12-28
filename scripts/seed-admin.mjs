#!/usr/bin/env node
import { webcrypto } from "node:crypto";
import { execFileSync } from "node:child_process";
import readline from "node:readline/promises";

function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const key = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  return {
    hashHex: toHex(new Uint8Array(bits)),
    saltHex: toHex(salt),
  };
}

async function main() {
  const args = process.argv.slice(2);
  const isRemote = args.includes("--remote");
  const dbIdArgIdx = args.indexOf("--database-id");
  const databaseId =
    dbIdArgIdx !== -1 && args[dbIdArgIdx + 1]
      ? args[dbIdArgIdx + 1]
      : "00000000-0000-4000-8000-000000000001";
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    if (isRemote && dbIdArgIdx === -1) {
      throw new Error("Pass --database-id <REMOTE_D1_DATABASE_ID> when using --remote.");
    }
    const emailInput = (await rl.question("Admin email: ")).trim().toLowerCase();
    const passwordInput = await rl.question("Admin password (min 10 chars): ");

    if (!emailInput || !emailInput.includes("@")) {
      throw new Error("A valid email address is required.");
    }
    if (passwordInput.length < 10) {
      throw new Error("Password must be at least 10 characters.");
    }

    const { hashHex, saltHex } = await hashPassword(passwordInput);
    const id = webcrypto.randomUUID();
    const body = JSON.stringify({
      sql: `
        INSERT INTO admin_users (id, email, password_hash, password_salt)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET
          password_hash = excluded.password_hash,
          password_salt = excluded.password_salt,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
      `,
      params: [id, emailInput, hashHex, saltHex],
    });

    const cfArgs = ["cf", "d1", "raw", databaseId];
    if (!isRemote) {
      cfArgs.push("--local");
    }
    cfArgs.push("--body", body);

    execFileSync("npx", cfArgs, {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    console.log(`Admin user ${emailInput} seeded (${isRemote ? "remote" : "local"} D1).`);
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
