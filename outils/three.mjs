// Fabrique js/lib/three.js : uniquement les parties de Three.js utilisées par js/volume.js, en un seul fichier.
// À relancer seulement pour changer de version ou ajouter une classe à la liste.
// Usage : npm pack three, décompresser, puis  node outils/three.mjs <dossier package>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const UTILES = "BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DataTexture, DirectionalLight, DoubleSide, Group, HemisphereLight, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, PerspectiveCamera, RedFormat, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer";
const paquet = resolve(process.argv[2]), { version } = JSON.parse(readFileSync(`${paquet}/package.json`, "utf8"));
const code = execFileSync("npx", ["--yes", "esbuild@0.25", "--bundle", "--minify", "--format=esm", "--legal-comments=none", "--loader=js"], {
  input: `export { ${UTILES} } from "./build/three.module.js";`, cwd: paquet, shell: true, maxBuffer: 1e8,
});
writeFileSync(new URL("../js/lib/three.js", import.meta.url), `/* Three.js ${version}, licence MIT, © 2010-2026 three.js authors. Fabriqué par outils/three.mjs */\n${code}`);
