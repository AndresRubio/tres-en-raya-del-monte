// Saca el JavaScript en línea de index.html, para comprobarlo y probarlo con Node.
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) throw new Error("index.html no tiene un <script> en línea");

module.exports = match[1];
if (require.main === module) process.stdout.write(module.exports);
