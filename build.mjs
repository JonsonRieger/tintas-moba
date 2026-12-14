import { cpSync, copyFileSync, readdirSync } from "node:fs";

cpSync("site", "dist", { recursive: true });
copyFileSync("node_modules/three/build/three.module.min.js", "dist/three.js");
copyFileSync("node_modules/three/LICENSE", "dist/three-license.txt");

function installFont(packageName, pattern, family) {
  const folder = "node_modules/" + packageName;
  const font = readdirSync(folder + "/files").find(name => pattern.test(name));
  if (!font) throw new Error("Missing font for " + family);
  copyFileSync(folder + "/files/" + font, "dist/" + family + ".woff2");
  const license = readdirSync(folder).find(name => /^license/i.test(name));
  if (license) copyFileSync(folder + "/" + license, "dist/" + family + "-license.txt");
}

installFont("@fontsource/anton", /-latin-400-normal\.woff2$/, "anton");
installFont("@fontsource-variable/manrope", /-latin-wght-normal\.woff2$/, "manrope");
