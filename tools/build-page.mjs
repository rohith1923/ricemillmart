// Pack any page template into one HTML file with the real logo inside it.
// Use: node tools/build-page.mjs <template> <output>
import { readFile, writeFile } from "node:fs/promises";

const [, , templatePath, outputPath] = process.argv;
if (!templatePath || !outputPath) {
  throw new Error("Use: node tools/build-page.mjs <template> <output>");
}

const logo = (await readFile("assets/logo.jpg")).toString("base64");
let html = await readFile(templatePath, "utf8");

if ((html.match(/\{\{LOGO\}\}/g) || []).length === 0) {
  throw new Error("The logo placeholder is missing.");
}
html = html.split("{{LOGO}}").join("data:image/jpeg;base64," + logo);

if (/src="assets\/|href="styles\.css"|src="[a-z-]+\.js"/.test(html)) {
  throw new Error("A file reference is still left in the page.");
}

await writeFile(outputPath, html, "utf8");
console.log(outputPath + " written:", html.length, "bytes");
