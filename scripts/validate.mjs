import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("index.html", "utf8");
const users = JSON.parse(fs.readFileSync("users.json", "utf8"));
if (!users || !Array.isArray(users.users)) {
  throw new Error("users.json must contain a users array");
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attributes]) => !/\bsrc\s*=/.test(attributes))
  .map(([, , source]) => source.trim())
  .filter(Boolean);

if (scripts.length === 0) throw new Error("No inline application script found");
scripts.forEach((source, index) => new vm.Script(source, {
  filename: "index.html:inline-script-" + (index + 1)
}));
console.log("PASS: users.json valid; parsed " + scripts.length + " inline script(s).");
