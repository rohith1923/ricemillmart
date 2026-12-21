// Pack the login template into one HTML file with the real pictures inside it.
// Use: node tools/build-login.mjs <template> <output>
import { readFile, writeFile } from "node:fs/promises";

const [, , templatePath, outputPath] = process.argv;
if (!templatePath || !outputPath) {
  throw new Error("Use: node tools/build-login.mjs <template> <output>");
}

const toDataUrl = async (path) => "data:image/jpeg;base64," + (await readFile(path)).toString("base64");

let html = await readFile(templatePath, "utf8");

if (!html.includes("{{LOGO}}") || !html.includes("{{PADDY_BG}}")) {
  throw new Error("A picture placeholder is missing.");
}
html = html.split("{{LOGO}}").join(await toDataUrl("assets/logo.jpg"));
html = html.split("{{PADDY_BG}}").join(await toDataUrl("assets/paddy.jpg"));

if (/src="assets\/|href="styles\.css"|src="[a-z-]+\.js"/.test(html)) {
  throw new Error("A file reference is still left in the page.");
}

await writeFile(outputPath, html, "utf8");
console.log(outputPath + " written:", html.length, "bytes");
