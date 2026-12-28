import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env")) {
  const configurationText = readFileSync(".env.example", "utf8").replace(
    "replace-with-a-long-random-local-secret",
    randomBytes(32).toString("hex"),
  );
  writeFileSync(".env", configurationText, { mode: 0o600 });
  console.log(".env created with a random session secret.");
} else console.log("Existing .env preserved.");
console.log(
  "Next: docker compose up -d --wait, npm run db:init, npm run db:seed, npm run dev",
);
