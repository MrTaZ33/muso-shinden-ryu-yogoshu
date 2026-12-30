// Télécharge les polices (licence SIL OFL) réduites aux seuls caractères utilisés.
// À relancer après tout ajout de texte : node outils/polices.mjs
import { readFileSync, writeFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "ÀÂÇÉÈÊËÎÏÔÙÛÜŒàâçéèêëîïôùûüœāēīōūŌ«»’“”…–°\u00a0";
const japonais = (lire("js/mots.js") + lire("js/app.js")).match(/[\u3000-\u30ff\u3400-\u9fff]/g).join("");
const texte = [...new Set(latin + japonais)].sort().join("");

const polices = [
  ["Shippori Mincho", 700, "shippori", texte],
  ["Zen Kaku Gothic New", 400, "zenkaku-400", latin],
  ["Zen Kaku Gothic New", 700, "zenkaku-700", latin],
];
await Promise.all(polices.map(async ([famille, graisse, fichier, t]) => {
  const url = `https://fonts.googleapis.com/css2?family=${famille.replaceAll(" ", "+")}:wght@${graisse}&text=${encodeURIComponent(t)}`;
  // Le service ne renvoie du woff2 qu'aux navigateurs récents.
  const css = await (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" } })).text();
  const source = css.match(/url\((.+?)\)/)?.[1];
  if (!source) throw new Error(`Police introuvable : ${famille}\n${css.slice(0, 300)}`);
  const octets = Buffer.from(await (await fetch(source)).arrayBuffer());
  if (octets.subarray(0, 4).toString() !== "wOF2") throw new Error(`${famille} : ce n'est pas du woff2`);
  writeFileSync(new URL(`../polices/${fichier}.woff2`, import.meta.url), octets);
  console.log(fichier, octets.length, "octets");
}));
