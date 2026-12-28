import { readdir, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import ejs from "ejs";
async function checkDirectory(directoryPath) {
  for (const fileEntry of await readdir(directoryPath, {
    withFileTypes: true,
  })) {
    if (["node_modules", ".git", "uploads"].includes(fileEntry.name)) continue;
    const filePath = directoryPath + "/" + fileEntry.name;
    if (fileEntry.isDirectory()) await checkDirectory(filePath);
    else if (filePath.endsWith(".js"))
      execFileSync(process.execPath, ["--check", filePath]);
    else if (filePath.endsWith(".ejs"))
      ejs.compile(await readFile(filePath, "utf8"), { filename: filePath });
  }
}
await checkDirectory(".");
console.log("All JavaScript syntax and EJS templates passed.");
