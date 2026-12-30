// Estampes en SVG. Repère commun : 400 × 480. Le coin haut droit reste calme (cartouche).
// L'état dessiné est l'état FINAL : les animations CSS (classes a-*) ne définissent que le départ,
// donc sans animation l'image reste complète et juste.

import { C } from "./couleurs.js";
import { dessinerFigure, VUES } from "./figure.js";
import { K, POSES } from "./poses.js";

let compteur = 0;

/** Fond avec dégradé « bokashi » en haut, comme sur les estampes de paysage. */
function fond(id, ciel, base) {
  return `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${ciel}"/><stop offset=".22" stop-color="${ciel}" stop-opacity=".5"/>
    <stop offset=".42" stop-color="${ciel}" stop-opacity=".12"/><stop offset=".62" stop-color="${ciel}" stop-opacity="0"/></linearGradient></defs>
    <rect width="400" height="480" fill="${base}"/><rect width="400" height="480" fill="url(#${id}b)"/>`;
}

/** Sabre vers la droite, origine à la garde, tranchant en bas (donc côté horaire quand on tourne). */
function sabre(L = 180, lame = C.blanc) {
  const t = L * 0.35;
  return `<path d="M0-5Q${L * .5}-4 ${L}-22Q${L * .96}-9 ${L * .87}-5Q${L * .45} 9 0 5Z" fill="${lame}" stroke="${C.nuit}" stroke-width="1.5"/>
    <path d="M4 2Q${L * .45} 5 ${L * .87}-8" fill="none" stroke="${C.eau}" stroke-width="1.5"/>
    ${poignee(t)}`;
}
function poignee(t = 62) {
  const n = Math.max(2, Math.round(t / 14));
  const losanges = Array.from({ length: n }, (_, i) => {
    const x = -10 - (i + .5) * ((t - 6) / n);
    return `<path d="M${x - 4} 0l4-3 4 3-4 3z" fill="${C.papier}"/>`;
  }).join("");
  return `<rect x="${-t - 6}" y="-5.5" width="${t}" height="11" rx="4" fill="${C.nuit}"/>${losanges}
    <rect x="-7" y="-13" width="7" height="26" rx="3" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="1.5"/>`;
}

/** Sabre tenu devant soi, vu de dessus : la courbure ne se voit pas. */
function sabreDessus(L) {
  return `<path d="M0-3.5H${L - 10}L${L} 0L${L - 10} 3.5H0Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="1.5"/>${poignee(40)}`;
}

/** Tatamis vus de dessus. */
function tatami() {
  let joncs = "";
  for (let y = 8; y < 480; y += 8) joncs += `M0 ${y}H400`;
  return `<rect width="400" height="480" fill="#C9CDA6"/><path d="${joncs}" stroke="#BCC196" stroke-width="1.5"/>
    <path d="M200 0V480" stroke="${C.indigo}" stroke-width="12"/>`;
}

/** Pratiquant vu de dessus, regardant vers le haut. Origine : la tête. */
function dessus(veste = C.indigo) {
  return `<path d="M-34 20Q-44 62 0 66Q44 62 34 20Z" fill="${C.nuit}"/>
    <path d="M-56 12Q-54-18 0-20Q54-18 56 12Q30 30 0 30Q-30 30-56 12Z" fill="${veste}"/>
    <circle r="19" fill="${C.nuit}"/><ellipse cy="5" rx="5" ry="9" fill="${C.bleu}"/>`;
}

/** Empreinte de tabi (chaussette à orteil séparé), pied gauche, orteils vers le haut. */
function pied(couleur) {
  return `<path d="M-20-34Q-22-56-6-58Q6-59 8-44L9-32Q12-34 12-44Q14-56 22-52Q28-46 24-28Q18-4 19 22Q20 52 2 53Q-16 52-15 24Q-14 0-20-34Z" fill="${couleur}" stroke="${C.nuit}" stroke-width="3"/>`;
}

const tete = (x, y) => `<g transform="translate(${x} ${y})">
  <path d="M-10 14h18v22h-18z" fill="${C.peau}"/>
  <path d="M-18-14Q-16-32 4-31Q22-29 21-8L25 1L20 4Q21 20 8 22Q-10 22-16 8Z" fill="${C.peau}"/>
  <path d="M-20 6Q-28-32 4-36Q24-34 22-16Q8-20 2-12L-2 0L-8-2L-10 12Z" fill="${C.nuit}"/>
  <path d="M-16-26Q-30-34-26-20L-18-14Z" fill="${C.nuit}"/><path d="M11-7l8-1" stroke="${C.nuit}" stroke-width="2.5"/></g>`;

/** Goutte (sang, eau) : pointe orientée par `a`, en degrés. */
function goutte(x, y, r, a, couleur = C.rouge) {
  return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${-r * 2}Q${r * 1.3} 0 0 ${r}Q${-r * 1.3} 0 0 ${-r * 2}Z" fill="${couleur}"/></g>`;
}

/** Membre épais avec contour (manche). */
const manche = (d, couleur = C.indigo, l = 34) => `<path d="${d}" fill="none" stroke="${C.nuit}" stroke-width="${l + 5}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${couleur}" stroke-width="${l}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** Pratiquant debout, de profil vers la droite, pieds à y = 438. `buste` pivote à part. */
const jambes = () => `<path d="M156 296L112 424H168L204 344L236 424H292L240 296Z" fill="${C.nuit}"/><path d="M180 312L144 420M212 312L262 420M196 312L188 370" stroke="${C.bleu}" stroke-width="2.5"/>
  <path d="M110 424H172V438H106ZM236 424H296Q312 430 310 438H236Z" fill="${C.blanc}"/>`;
const buste = () => `<path d="M152 300L156 204Q164 178 198 176Q234 180 236 208L242 300Z" fill="${C.indigo}"/>
  <path d="M194 176L222 232L226 182Z" fill="${C.blanc}"/><path d="M198 176L224 236L238 280" fill="none" stroke="${C.nuit}" stroke-width="3"/>
  <path d="M152 276L241 276L242 298L151 298Z" fill="${C.rouge}"/>${tete(198, 142)}`;
const sabreCeinture = () => `<path d="M74 326L236 286" stroke="${C.nuit}" stroke-width="11" stroke-linecap="round"/>
  <g transform="translate(240 285) rotate(-13)"><rect x="-4" y="-13" width="7" height="26" rx="3" fill="${C.ombre}"/><rect x="3" y="-6" width="56" height="12" rx="4" fill="${C.nuit}"/></g>`;

/** Personne à genoux vue de dos, base à l'origine. */
const dos = () => `<path d="M-92 0Q-96-34-48-58H48Q96-34 92 0Z" fill="${C.nuit}"/><path d="M-50-50Q-74-128-22-146H22Q74-128 50-50Z" fill="${C.indigo}"/>
  <path d="M-51-66H51V-48H-51Z" fill="${C.rouge}"/><path d="M0-146V-68" stroke="${C.nuit}" stroke-width="2.5"/>
  <path d="M-10-160H10V-140H-10Z" fill="${C.peau}"/><circle cy="-176" r="25" fill="${C.nuit}"/><circle cy="-203" r="9" fill="${C.nuit}"/>`;

/** Petit voyageur au chapeau de paille, pieds à l'origine, marchant vers la droite. */
const voyageur = (robe = C.indigo) => `<path d="M-9-20L-13 0H-3L0-16L6 0H16L9-20Z" fill="${C.nuit}"/><path d="M-15-14L-11-50Q0-62 11-50L16-14Z" fill="${robe}"/>
  <path d="M8-46L20-28" stroke="${robe}" stroke-width="7" stroke-linecap="round"/><path d="M21-52V0" stroke="${C.ombre}" stroke-width="2.5"/>
  <path d="M-6-62H8V-52H-6Z" fill="${C.peau}"/><path d="M-22-58Q0-68 1-78Q4-68 24-58Q0-52-22-58Z" fill="${C.paille}" stroke="${C.nuit}" stroke-width="1.5"/>`;
const place = (x, y, s, contenu) => `<g transform="translate(${x} ${y}) scale(${s})">${contenu}</g>`;

/** Flèche droite. */
function fleche(x1, y1, x2, y2, couleur = C.rouge, w = 9) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (d) => `${(x2 - 24 * Math.cos(a + d)).toFixed(1)} ${(y2 - 24 * Math.sin(a + d)).toFixed(1)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(.65)}L${x2} ${y2}L${p(-.65)}" fill="none" stroke="${couleur}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const bambou = (x, l, couleur = C.mousse) => `<rect x="${x}" y="-10" width="${l}" height="500" fill="${couleur}" stroke="${C.nuit}" stroke-width="2"/>
  <path d="${[60, 170, 290, 400].map((y) => `M${x - 2} ${y + (x % 40)}h${l + 4}`).join("")}" stroke="${C.nuit}" stroke-width="4"/>`;
const sapin = (x, y, s, couleur) => `<path d="M${x} ${y - 190 * s}L${x + 34 * s} ${y - 110 * s}H${x + 18 * s}L${x + 50 * s} ${y - 50 * s}H${x + 26 * s}L${x + 62 * s} ${y}H${x - 62 * s}L${x - 26 * s} ${y - 50 * s}H${x - 50 * s}L${x - 18 * s} ${y - 110 * s}H${x - 34 * s}Z" fill="${couleur}"/>`;
const repete = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

/** Le personnage articulé dans un dessin fixe, pieds en (x, y). `miroir` : tourné vers la gauche. */
const perso = (pose, x, y, s = 1, miroir = false) => `<g transform="translate(${x} ${y}) scale(${miroir ? -s : s} ${s}) translate(-208 -412)">${dessinerFigure(pose, VUES.profil)}</g>`;

/** Le même, vu de face. */
const face = (pose) => ({ ...pose, cap: 66 });
/** Deux personnes en garde, face à face. */
const duel = (x1, x2, y, s) => perso(POSES.gardeMoyenne, x1, y, s) + perso(POSES.gardeMoyenne, x2, y, s, true);
const plancher = `<rect y="392" width="400" height="88" fill="#C9CDA6"/><path d="M0 392H400" stroke="${C.ombre}" stroke-width="6"/>`;
const nuage = (x, y, s, couleur) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${couleur}"><rect width="170" height="30" rx="15"/><rect x="34" y="-20" width="90" height="34" rx="17"/><rect x="-26" y="16" width="120" height="22" rx="11"/></g>`;
const oie = (x, y, s, couleur = C.nuit) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${couleur}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M-20-12Q-6-14 0 0Q8-14 22-12M0 0L16 5"/></g>`;
const lanterne = (x, y, s, couleur = C.rouge) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-58V-40" stroke="${C.ombre}" stroke-width="4"/><ellipse rx="38" ry="42" fill="${couleur}"/><path d="M-36-14H36M-38 2H38M-35 18H35" stroke="${C.nuit}" stroke-width="2" opacity=".45"/><path d="M-18-42H18V-34H-18ZM-18 34H18V42H-18Z" fill="${C.nuit}"/></g>`;
const bambouLibre = (h) => `<rect x="-17" y="${-h / 2}" width="34" height="${h}" rx="6" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="4"/><path d="M-19 ${-h / 4}H19M-19 ${h / 4}H19" stroke="${C.nuit}" stroke-width="6"/>`;
const erable = (x, y, s, couleur) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-52L10-26L34-40L28-14L54-10L32 6L42 26L16 20L4 28L6 54H-6L-4 28L-16 20L-42 26L-32 6L-54-10L-28-14L-34-40L-10-26Z" fill="${couleur}" stroke="${C.nuit}" stroke-width="3" stroke-linejoin="round"/>`;
const poing = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0H76Q102 8 100 48Q98 88 70 94H0Z" fill="${C.peau}" stroke="${C.nuit}" stroke-width="4"/>${repete(4, (i) => `<rect x="${34 + (i % 3) * 2}" y="${-2 + i * 24}" width="66" height="25" rx="12" fill="${C.peau}" stroke="${C.nuit}" stroke-width="3"/>`)}</g>`;
/** Pieds vus de dessus, à placer sous `dessus()` ; le pied avancé est rouge. */
const pieds = (devant) => `${place(-28, devant === "g" ? -50 : 62, .62, pied(devant === "g" ? C.rouge : C.blanc))}${place(28, devant === "d" ? -50 : 62, "-.62 .62", pied(devant === "d" ? C.rouge : C.blanc))}`;
const mur = (x, l) => `<rect x="${x}" y="-10" width="${l}" height="500" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="6"/><path d="M${x + l / 2}-10V490M${x} 120H${x + l}M${x} 250H${x + l}M${x} 380H${x + l}" stroke="${C.nuit}" stroke-width="3" opacity=".5"/>`;
const cloison = (x, l) => `<rect x="${x}" y="40" width="${l}" height="390" fill="${C.papier}" stroke="${C.nuit}" stroke-width="7"/><path d="${[1, 2].map((i) => `M${x + l * i / 3} 40V430`).join("")}${[1, 2, 3, 4].map((i) => `M${x} ${40 + i * 78}H${x + l}`).join("")}" stroke="${C.ombre}" stroke-width="4"/>`;
const paume = `<path d="M128 480V400H262V480Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="4"/>
    <path d="M136 404V360Q92 322 66 268Q58 246 76 240Q92 238 102 256L134 296V136Q134 116 150 116Q166 116 166 136V230H172V104Q172 84 188 84Q204 84 204 104V230H210V116Q210 98 225 98Q240 98 240 116V236H246V152Q246 136 259 136Q272 136 272 152V312Q272 362 252 404Z" fill="${C.peau}" stroke="${C.nuit}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M134 296Q152 318 150 350M160 262Q200 246 258 262M168 300Q210 284 258 296" fill="none" stroke="${C.ombre}" stroke-width="4" stroke-linecap="round"/>`;

/** Vu de dessus, quatre directions dont une en rouge : devant, droite, gauche, derrière. */
const directions = (choix) => `${tatami()}<g transform="translate(200 250)">${[[0, -80, 0, -156], [84, 0, 160, 0], [-84, 0, -160, 0], [0, 90, 0, 166]].map((f, i) => (i === choix ? `<g class="a-fin">${fleche(...f, C.rouge, 20)}</g>` : fleche(...f, C.blanc, 12))).join("")}${dessus()}</g>`;

export const DESSINS = {
  hajime: (id) => `${fond(id, C.bleu, C.papier)}
    <circle class="a-lever" cx="196" cy="214" r="84" fill="${C.rouge}"/>
    <path d="M0 262H120M250 244H400M40 236H150" stroke="${C.papier}" stroke-width="9" stroke-linecap="round"/>
    <path d="M0 356Q70 330 128 268Q160 222 186 214L214 214Q240 224 276 274Q330 334 400 350V480H0Z" fill="${C.indigo}"/>
    <path d="M160 232Q174 216 186 214H214Q228 218 240 232L226 246L214 236L200 256L186 238L174 248Z" fill="${C.blanc}"/>
    <path d="M0 392Q60 372 120 388T240 386T400 380V480H0Z" fill="${C.brume}"/>
    <path d="M0 424Q80 406 170 422T400 414V480H0Z" fill="${C.mousse}"/>
    <g class="a-envol" fill="none" stroke="${C.nuit}" stroke-width="4" stroke-linecap="round"><path d="M58 150q10-12 18 0q8-12 18 0"/><path d="M100 118q8-10 14 0q6-10 14 0"/><path d="M36 108q7-9 12 0q6-9 12 0"/></g>`,

  ichi: (id) => `${fond(id, C.eau, C.papier)}
    <path class="a-trait" pathLength="1" d="M66 172Q130 154 206 162T326 156" fill="none" stroke="${C.rouge}" stroke-width="30" stroke-linecap="round"/>
    <rect y="400" width="400" height="80" fill="${C.ombre}"/><path d="M0 400H400" stroke="${C.nuit}" stroke-width="3"/>
    <path d="M84 392H316V410H84Z" fill="${C.nuit}"/>
    <path d="M118 392V292Q118 280 106 274V262Q136 266 136 290V392ZM282 392V292Q282 280 294 274V262Q264 266 264 290V392Z" fill="${C.nuit}"/>
    <path d="M136 356H264V368H136Z" fill="${C.nuit}"/>
    <g class="a-poser"><g transform="translate(142 278) scale(1 -1)">${sabre(222)}</g></g>`,

  nukitsuke: (id) => `${tatami()}
    <g transform="translate(200 338) scale(.84)">
      <path class="a-eventail" d="M0 0L-201-116A232 232 0 0 1 178-149Z" fill="${C.rouge}" opacity=".82"/>
      <path class="a-eventail" d="M0 0L-201-116A232 232 0 0 1 178-149" fill="none" stroke="${C.papier}" stroke-width="3" stroke-dasharray="2 10"/>
      <path d="M-34 6L-92 116" stroke="${C.nuit}" stroke-width="12" stroke-linecap="round"/>
      ${dessus()}
      <g class="a-balayer"><g transform="rotate(-40)">
        <path d="M8-12L78-9V9L8 14Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="2"/><circle cx="84" r="10" fill="${C.peau}"/>
        <g transform="translate(118 0)">${sabre(150)}</g></g></g>
    </g>`,

  kesagiri: (id) => `${fond(id, C.indigo, C.brume)}
    <defs><clipPath id="${id}h"><path d="M0 0H400V322L0 122Z"/></clipPath><clipPath id="${id}l"><path d="M0 122L400 322V480H0Z"/></clipPath>
    <g id="${id}p"><rect x="146" y="112" width="96" height="300" rx="10" fill="${C.paille}" stroke="${C.nuit}" stroke-width="3"/>
      <path d="M164 114V410M182 114V410M206 114V410M224 114V410" stroke="${C.ombre}" stroke-width="3"/>
      <path d="M146 146H242M146 198H242M146 292H242M146 346H242" stroke="${C.nuit}" stroke-width="7"/></g></defs>
    <rect y="424" width="400" height="56" fill="${C.nuit}"/>
    <path d="M188 400H200V440H188ZM138 436H250V450H138Z" fill="${C.ombre}"/>
    <use href="#${id}p" clip-path="url(#${id}l)"/>
    <path d="M146 195L242 243" stroke="${C.blanc}" stroke-width="9"/>
    <g transform="translate(26 13)"><g class="a-glisser"><use href="#${id}p" clip-path="url(#${id}h)"/></g></g>
    <path class="a-trait" pathLength="1" d="M20 126L372 302" stroke="${C.rouge}" stroke-width="10" stroke-linecap="round"/>
    <path class="a-fin" d="M392 312L352 308L368 278Z" fill="${C.rouge}"/>
    <g class="a-fin" stroke="${C.ombre}" stroke-width="4" stroke-linecap="round"><path d="M270 214l18-10M282 236l22 0M104 224l-16 12M116 250l-10 18"/></g>`,

  chiburi: (id) => `${fond(id, C.eau, C.papier)}
    <path class="a-trait" pathLength="1" d="M78 74Q318 92 336 366" fill="none" stroke="${C.brume}" stroke-width="62"/>
    <path class="a-trait" pathLength="1" d="M66 116Q272 130 300 350" fill="none" stroke="${C.blanc}" stroke-width="6"/>
    <g class="a-abattre"><g transform="translate(168 262) rotate(40)">${sabre(214)}</g></g>
    <path d="M0 176Q70 176 146 222L128 278Q60 270 0 300Z" fill="${C.indigo}"/><path d="M0 204Q64 204 130 244" fill="none" stroke="${C.bleu}" stroke-width="3"/>
    <path d="M136 216L154 226L136 284L116 278Z" fill="${C.blanc}"/><ellipse cx="146" cy="246" rx="20" ry="15" transform="rotate(40 146 246)" fill="${C.peau}" stroke="${C.nuit}" stroke-width="1.5"/>
    <g class="a-gicler">${goutte(352, 420, 10, 155)}${goutte(376, 372, 7, 125)}${goutte(318, 446, 7, 175)}${goutte(362, 454, 5, 150)}${goutte(386, 424, 5, 130)}${goutte(284, 440, 4, 190)}</g>`,

  jodan: (id) => `<rect width="400" height="480" fill="${C.papier}"/>
    <rect class="a-fin" width="400" height="172" fill="${C.paille}"/><rect y="172" width="400" height="130" fill="${C.brume}"/><rect y="302" width="400" height="136" fill="${C.papier}"/>
    <path d="M0 172H400M0 302H400" stroke="${C.blanc}" stroke-width="4"/><rect y="438" width="400" height="42" fill="${C.nuit}"/>
    <path d="M156 296L112 424H168L204 344L236 424H292L240 296Z" fill="${C.nuit}"/><path d="M180 312L144 420M212 312L262 420M196 312L188 370" stroke="${C.bleu}" stroke-width="2.5"/>
    <path d="M110 424H172V438H106ZM236 424H296Q312 430 310 438H236Z" fill="${C.blanc}"/>
    <path d="M152 300L156 204Q164 178 198 176Q234 180 236 208L242 300Z" fill="${C.indigo}"/>
    <path d="M194 176L222 232L226 182Z" fill="${C.blanc}"/><path d="M198 176L224 236L238 280" fill="none" stroke="${C.nuit}" stroke-width="3"/>
    <path d="M152 276L241 276L242 298L151 298Z" fill="${C.rouge}"/>
    ${tete(198, 142)}
    <g class="a-armer"><g transform="translate(208 72) rotate(-158)">${sabre(158)}</g>
      <path d="M192 206Q250 190 248 138L226 92" fill="none" stroke="${C.nuit}" stroke-width="38" stroke-linejoin="round"/>
      <path d="M192 206Q250 190 248 138L226 92" fill="none" stroke="${C.indigo}" stroke-width="33" stroke-linejoin="round"/>
      <circle cx="221" cy="84" r="12" fill="${C.peau}"/><circle cx="238" cy="99" r="12" fill="${C.peau}"/></g>`,

  "tsugi-ashi": () => `${tatami()}
    <g opacity=".3"><g transform="translate(272 292) scale(-1.15 1.15)">${pied(C.papier)}</g><g transform="translate(118 402) scale(1.15)">${pied(C.papier)}</g></g>
    <g fill="none" stroke="${C.rouge}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path class="a-fin" d="M334 306V176M320 192L334 174L348 192"/><path class="a-fin a-tard" d="M56 410V280M42 296L56 278L70 296"/></g>
    <g class="a-pas1"><g transform="translate(272 156) scale(-1.15 1.15)">${pied(C.blanc)}</g></g>
    <g class="a-pas2"><g transform="translate(118 266) scale(1.15)">${pied(C.blanc)}</g></g>`,

  "issoku-itto": () => `${tatami()}
    <g transform="translate(196 78) rotate(180) scale(.86)">${dessus(C.bleu)}<path d="M-40-6L0-52L40-6" fill="none" stroke="${C.bleu}" stroke-width="20" stroke-linejoin="round"/><g transform="translate(0 -72) rotate(-90)">${sabreDessus(122)}</g></g>
    <g class="a-approcher"><g transform="translate(204 402) scale(.86)">${dessus()}<path d="M-40-6L0-52L40-6" fill="none" stroke="${C.indigo}" stroke-width="20" stroke-linejoin="round"/><g transform="translate(0 -72) rotate(-90)">${sabreDessus(122)}</g></g></g>
    <g class="a-fin a-tard"><g transform="translate(292 268) scale(-.72 .72)"><path d="M-20-34Q-22-56-6-58Q6-59 8-44L9-32Q12-34 12-44Q14-56 22-52Q28-46 24-28Q18-4 19 22Q20 52 2 53Q-16 52-15 24Q-14 0-20-34Z" fill="${C.rouge}"/></g>
      <path d="M292 372V330M280 343L292 328L304 343" fill="none" stroke="${C.rouge}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`,

  iwanami: (id) => `${fond(id, C.indigo, C.papier)}
    <path d="M0 332Q90 312 200 326T400 316V480H0Z" fill="${C.eau}"/>
    <path d="M244 480L250 404L272 372L282 318L312 292L330 306L352 294L376 340L400 356V480Z" fill="${C.nuit}"/>
    <path d="M312 292L304 350L322 398M352 294L346 348L368 410M272 372L290 416" fill="none" stroke="${C.bleu}" stroke-width="4"/>
    <g class="a-vague">
      <path d="M-40 480V262Q18 128 142 122Q236 122 280 196Q286 212 274 220Q262 208 252 214Q258 232 244 238Q232 222 220 230Q222 248 206 250Q176 214 152 262Q134 330 190 388Q230 424 300 440V480Z" fill="${C.indigo}"/>
      <path d="M-40 330Q30 176 134 160M-40 390Q30 220 126 196M-30 440Q50 280 122 244M10 470Q76 350 128 304M70 476Q110 400 144 368" fill="none" stroke="${C.eau}" stroke-width="9" stroke-linecap="round"/>
      <path d="M96 128Q142 104 200 118Q262 134 292 190Q304 200 296 212Q288 206 284 214Q292 226 280 232Q270 222 262 228Q266 244 252 248Q240 236 230 242Q230 258 214 260Q206 252 208 240Q194 236 200 222Q214 226 216 214Q228 218 232 206Q246 212 250 198Q228 156 180 142Q138 130 96 128Z" fill="${C.blanc}" stroke="${C.indigo}" stroke-width="2.5"/>
    </g>
    <g class="a-embrun" fill="${C.blanc}"><circle cx="318" cy="250" r="7"/><circle cx="340" cy="226" r="5"/><circle cx="302" cy="270" r="5"/><circle cx="356" cy="258" r="6"/><circle cx="330" cy="276" r="4"/><circle cx="372" cy="236" r="4"/><circle cx="312" cy="222" r="4"/></g>
    <path d="M0 430Q50 408 104 426T214 428T316 424T400 430V480H0Z" fill="${C.bleu}"/><path d="M0 430Q50 408 104 426T214 428T316 424T400 430" fill="none" stroke="${C.blanc}" stroke-width="7"/>`,

  ukigumo: (id) => `${fond(id, C.nuit, C.eau)}
    <circle cx="180" cy="176" r="74" fill="${C.blanc}"/>
    <path d="M0 400L70 330L112 358L186 284L258 352L304 322L400 396V480H0Z" fill="${C.bleu}"/><path d="M0 440L90 392L170 428L270 384L400 440V480H0Z" fill="${C.indigo}"/>
    <g class="a-derive1"><path d="M-60 262H40Q58 262 58 246T78 230H150Q168 230 168 214T188 198H270Q288 198 288 214T270 230H246Q230 230 230 246T246 262H330Q346 262 346 278T330 294H-60Z" fill="${C.papier}" stroke="${C.indigo}" stroke-width="3"/><path d="M96 246H214M20 278H180M204 278H300" stroke="${C.eau}" stroke-width="4" stroke-linecap="round"/></g>
    <g class="a-derive2"><path d="M150 366H214Q230 366 230 352T246 338H330Q344 338 344 324T358 310H480V394H150Q136 394 136 380T150 366Z" fill="${C.brume}" stroke="${C.indigo}" stroke-width="3"/><path d="M262 354H380M180 380H330" stroke="${C.bleu}" stroke-width="4" stroke-linecap="round"/></g>`,

  zanshin: (id) => `<rect width="400" height="480" fill="${C.nuit}"/>
    <defs><radialGradient id="${id}r"><stop offset="0" stop-color="${C.paille}" stop-opacity=".75"/><stop offset="1" stop-color="${C.paille}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="200" cy="214" r="190" fill="url(#${id}r)"/>
    <path class="a-trait" pathLength="1" d="M-10 250Q190 176 410 236" fill="none" stroke="${C.eau}" stroke-width="5" opacity=".75"/>
    <g transform="translate(200 268)"><g class="a-vaciller"><path d="M0 0Q-42-20-32-66Q-24-98-4-142Q2-108 24-80Q46-34 0 0Z" fill="${C.rouge}"/><path d="M0-4Q-24-18-18-48Q-12-70-2-94Q4-70 14-52Q26-20 0-4Z" fill="${C.paille}"/><path d="M0-8Q-10-18-6-34L0-48L6-34Q10-18 0-8Z" fill="${C.blanc}"/></g></g>
    <path d="M200 262V286" stroke="${C.nuit}" stroke-width="5"/>
    <path d="M172 282Q200 270 228 282V404H172Z" fill="${C.papier}"/><path d="M172 282Q200 296 228 282M184 288V318Q184 326 190 318V291" fill="${C.blanc}" stroke="${C.brume}" stroke-width="3"/>
    <path d="M128 404H272L258 420H142ZM186 420H214V446H186ZM150 446H250V458H150Z" fill="${C.ombre}"/><rect y="458" width="400" height="22" fill="${C.indigo}"/>`,

  "shomen-ni-rei": (id) => `<rect width="400" height="480" fill="${C.brume}"/><path d="M70 40H330V320H70Z" fill="${C.papier}"/><path d="M56 0V326H76V40H324V326H344V0Z" fill="${C.ombre}"/>
    <rect x="70" y="300" width="260" height="26" fill="${C.nuit}"/>
    <path d="M146 62H254V262H146Z" fill="${C.blanc}" stroke="${C.indigo}" stroke-width="8"/><path d="M136 58H264M136 264H264" stroke="${C.nuit}" stroke-width="9" stroke-linecap="round"/><circle class="a-fin" cx="200" cy="140" r="36" fill="${C.rouge}"/>
    <path d="M284 300V276H308V300Z" fill="${C.bleu}"/><path d="M296 276Q290 240 304 214M296 256Q310 246 316 232" fill="none" stroke="${C.mousse}" stroke-width="5"/>
    <rect y="326" width="400" height="154" fill="${C.mousse}"/><path d="M0 362H400M0 402H400M0 446H400" stroke="#7C8A63" stroke-width="2"/>
    ${place(200, 462, 1, dos())}`,

  mokuso: (id) => `${fond(id, C.nuit, C.indigo)}<circle cx="150" cy="104" r="46" fill="${C.blanc}"/>
    <path d="M0 216L80 160L150 200L240 148L330 196L400 170V220H0Z" fill="${C.nuit}"/><rect y="216" width="400" height="264" fill="${C.bleu}"/>
    <g class="a-tard a-fin" stroke="${C.blanc}" stroke-linecap="round" stroke-width="11"><path d="M128 238H172M112 258H188M106 278H194M116 298H184M134 318H166"/></g>
    <path d="M230 250H330M20 300H80M250 330H380M30 360H120" stroke="${C.eau}" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 440Q200 402 400 440V480H0Z" fill="${C.nuit}"/>${place(262, 440, .95, dos())}`,

  migi: () => directions(1),

  sagatte: () => `${tatami()}<g opacity=".3">${place(272, 130, "-1.15 1.15", pied(C.papier))}${place(118, 210, 1.15, pied(C.papier))}</g>
    <g class="a-fin">${fleche(338, 200, 338, 340, C.rouge, 9)}</g><g class="a-fin a-tard">${fleche(52, 220, 52, 360, C.rouge, 9)}</g>
    <g class="a-recul">${place(272, 290, "-1.15 1.15", pied(C.blanc))}</g><g class="a-recul a-tard">${place(118, 370, 1.15, pied(C.blanc))}</g>`,

  kotai: () => `${tatami()}<g transform="translate(200 246)"><g class="a-tourner"><g transform="translate(0 -112) rotate(180)">${dessus(C.bleu)}</g><g transform="translate(0 112)">${dessus()}</g></g>
    <g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M84-104Q168 0 88 100M92 72L86 102L116 98"/><path d="M-84 104Q-168 0-88-100M-92-72L-86-102L-116-98"/></g></g>`,

  keiko: (id) => `${fond(id, C.bleu, C.papier)}<path d="M-10 58L210 84V112L-10 90Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="3"/><path d="M70 66V100M150 76V106" stroke="${C.nuit}" stroke-width="4"/>
    ${goutte(208, 154, 11, 0, C.bleu)}<g class="a-poser">${goutte(208, 224, 13, 0, C.bleu)}${goutte(208, 300, 15, 0, C.bleu)}</g>
    <path d="M36 440Q30 366 110 350Q210 330 310 352Q376 372 368 440Q200 476 36 440Z" fill="${C.nuit}"/><path d="M70 398Q90 372 130 366" fill="none" stroke="${C.bleu}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="208" cy="376" rx="78" ry="20" fill="${C.eau}"/><g class="a-fin" fill="none" stroke="${C.blanc}" stroke-width="3"><ellipse cx="208" cy="376" rx="22" ry="6"/><ellipse cx="208" cy="376" rx="50" ry="13"/></g>`,

  sensei: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 420Q140 380 400 412V480H0Z" fill="${C.mousse}"/>
    <path d="M150 416Q176 350 128 304Q92 262 146 210Q176 182 160 130L176 128Q200 188 170 224Q136 264 170 296Q214 344 200 416Z" fill="${C.nuit}"/><path d="M166 300Q230 290 262 250M130 270Q90 262 66 238M168 200Q210 190 226 168" fill="none" stroke="${C.nuit}" stroke-width="11" stroke-linecap="round"/>
    <g fill="${C.indigo}"><ellipse cx="160" cy="112" rx="82" ry="30"/><ellipse cx="240" cy="160" rx="54" ry="20"/><ellipse cx="64" cy="222" rx="58" ry="22"/><ellipse cx="274" cy="238" rx="62" ry="22"/></g>
    <path d="M100 108Q160 90 220 108M204 158Q240 146 276 158M26 220Q64 206 100 220M232 236Q274 222 316 236" fill="none" stroke="${C.eau}" stroke-width="3"/>
    <g class="a-fin"><path d="M316 414Q322 390 314 364" fill="none" stroke="${C.ombre}" stroke-width="6" stroke-linecap="round"/><g fill="${C.rouge}"><ellipse cx="314" cy="360" rx="20" ry="8"/><ellipse cx="302" cy="380" rx="14" ry="6"/><ellipse cx="332" cy="384" rx="14" ry="6"/></g></g>`,

  yudansha: (id) => `${fond(id, C.bleu, C.papier)}<path d="M0 420H70V370H140V320H210V270H280V220H350V170H400V480H0Z" fill="${C.indigo}"/>
    <path class="a-trait" pathLength="1" d="M0 420H70V370H140V320H210V270H280" fill="none" stroke="${C.rouge}" stroke-width="12"/><path d="M280 270V220H350V170H400" fill="none" stroke="${C.brume}" stroke-width="5"/>
    ${place(238, 264, 1.9, voyageur(C.bleu))}`,

  shidachi: (id) => `${fond(id, C.eau, C.papier)}<g class="a-fin" stroke="${C.rouge}" stroke-width="8" stroke-linecap="round"><path d="M200 172V120M158 188L126 150M242 188L274 150M148 228H104M252 228H296"/></g>
    <g class="a-gauche"><g transform="translate(92 366) rotate(-52)">${sabre(270)}</g></g><g class="a-droite"><g transform="translate(308 366) scale(-1 1) rotate(-52)">${sabre(270, C.brume)}</g></g>`,

  go: (id) => `${fond(id, C.eau, C.papier)}<path d="M-10 430Q120 400 180 300Q220 220 410 196" fill="none" stroke="${C.nuit}" stroke-width="16"/><path d="M120 384Q90 330 96 290M290 214Q320 160 312 120" fill="none" stroke="${C.nuit}" stroke-width="8" stroke-linecap="round"/><circle cx="96" cy="284" r="13" fill="${C.rouge}"/>
    <g transform="translate(196 256)">${repete(5, (i) => `<g transform="rotate(${i * 72})"><circle cy="-66" r="46" fill="${C.rouge}" stroke="${C.papier}" stroke-width="4"/></g>`)}
    <circle r="30" fill="${C.rouge}"/>${repete(10, (i) => `<g transform="rotate(${i * 36 + 18})"><path d="M0-8V-44" stroke="${C.paille}" stroke-width="3"/><circle cy="-46" r="5" fill="${C.paille}"/></g>`)}<circle r="12" fill="${C.paille}"/></g>`,

  hachi: (id) => `${fond(id, C.mousse, C.papier)}<g transform="translate(200 236)"><g class="a-vaciller"><path d="M-14-34Q-70-10-150 116Q-164 156-122 150Q-40 110-8 0Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="4"/><path d="M14-34Q70-10 150 116Q164 156 122 150Q40 110 8 0Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="4"/>
    <path d="M-20-10Q-76 50-124 128M20-10Q76 50 124 128" fill="none" stroke="${C.eau}" stroke-width="4"/></g>
    <path d="M0 168Q-46 130-42 66Q-38 14 0 10Q38 14 42 66Q46 130 0 168Z" fill="${C.paille}" stroke="${C.nuit}" stroke-width="4"/><path d="M-41 58H41M-42 88H42M-36 118H36M-22 144H22" stroke="${C.nuit}" stroke-width="14"/>
    <ellipse cy="-14" rx="38" ry="34" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="4"/><circle cy="-62" r="25" fill="${C.nuit}"/><path d="M-10-82Q-20-110-44-114M10-82Q20-110 44-114" fill="none" stroke="${C.nuit}" stroke-width="5" stroke-linecap="round"/></g>`,

  tsuki: (id) => `${fond(id, C.nuit, C.indigo)}<circle cx="258" cy="222" r="96" fill="${C.paille}"/><path d="M0 400Q100 372 200 396T400 388V480H0Z" fill="${C.nuit}"/>
    <g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M284 212L318 190L330 200L352 184M280 202L292 170L282 156L292 130M284 228L310 252L304 268L322 288"/></g>
    <g class="a-gauche"><g transform="translate(78 258) rotate(-7)">${sabre(206)}</g></g>`,

  "happo-giri": (id) => `${fond(id, C.nuit, C.indigo)}<g transform="translate(200 250)">${repete(8, (i) => `<g transform="rotate(${i * 45})"><path class="a-fin" d="M-9-26Q-13-110 0-178Q13-110 9-26Z" fill="${i ? C.blanc : C.rouge}"/></g>`)}<circle r="17" fill="${C.rouge}"/></g>`,

  kamae: (id) => `${fond(id, C.eau, C.papier)}<rect y="380" width="400" height="100" fill="${C.eau}"/>
    <path d="M182 330L176 430M206 330L210 430" stroke="${C.nuit}" stroke-width="6"/><g fill="none" stroke="${C.blanc}" stroke-width="4"><ellipse cx="176" cy="428" rx="26" ry="6"/><ellipse cx="211" cy="430" rx="26" ry="6"/></g>
    <path d="M238 288Q286 250 246 212Q218 182 244 148" fill="none" stroke="${C.nuit}" stroke-width="29" stroke-linecap="round"/>
    <path d="M84 358Q110 270 190 254Q250 250 264 292Q250 344 190 346Q140 346 84 358Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="4"/>
    <path d="M238 288Q286 250 246 212Q218 182 244 148" fill="none" stroke="${C.blanc}" stroke-width="22" stroke-linecap="round"/><circle cx="250" cy="142" r="18" fill="${C.blanc}"/>
    <path d="M264 134L336 152L262 152Z" fill="${C.rouge}"/><circle cx="256" cy="138" r="3.5" fill="${C.nuit}"/><path d="M246 126Q210 116 184 134" fill="none" stroke="${C.nuit}" stroke-width="6" stroke-linecap="round"/>
    <path d="M84 358Q120 320 190 322M104 334Q140 300 204 298" fill="none" stroke="${C.bleu}" stroke-width="5"/>
    <g fill="none" stroke="${C.mousse}" stroke-width="7" stroke-linecap="round"><path d="M40 470Q48 300 28 170M70 470Q70 340 92 230M340 470Q340 340 362 230M312 470Q316 400 300 320M374 470Q372 380 386 310"/></g><path d="M28 170V120M92 230L98 184M362 230L370 186" stroke="${C.ombre}" stroke-width="13" stroke-linecap="round"/>`,

  seigan: (id) => `${fond(id, C.eau, C.papier)}<path d="M20 480Q30 356 140 332H260Q370 356 380 480Z" fill="${C.indigo}"/><path d="M150 330L200 420L250 330Z" fill="${C.blanc}"/><path d="M168 280H232V346L200 380L168 346Z" fill="${C.peau}"/>
    <path d="M112 176Q112 90 200 88Q288 90 288 176Q290 260 240 296Q200 320 160 296Q110 260 112 176Z" fill="${C.peau}"/><path d="M106 190Q92 72 200 66Q308 72 294 190Q280 128 236 122Q180 138 126 140Z" fill="${C.nuit}"/><path d="M182 68Q200 34 218 68Z" fill="${C.nuit}"/>
    <path d="M136 176Q156 166 176 178M224 178Q244 166 264 176" stroke="${C.nuit}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M138 200Q157 188 176 200Q157 210 138 200ZM224 200Q243 188 262 200Q243 210 224 200Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="3"/><circle cx="160" cy="199" r="6" fill="${C.nuit}"/><circle cx="240" cy="199" r="6" fill="${C.nuit}"/>
    <g class="a-approcher"><path d="M170 480L192 226L200 204L208 226L230 480Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="3"/><path d="M200 210V480" stroke="${C.eau}" stroke-width="4"/></g><circle class="a-fin" cx="200" cy="202" r="8" fill="${C.rouge}"/>`,

  taito: (id) => `<rect width="400" height="480" fill="${C.brume}"/><path d="M60 0H340L326 230H74Z" fill="${C.indigo}"/><path d="M74 320H326L372 480H28Z" fill="${C.nuit}"/><path d="M130 330L104 480M200 330V480M270 330L296 480" stroke="${C.bleu}" stroke-width="4"/>
    <path d="M140 0L214 226L250 0Z" fill="${C.blanc}"/><path d="M132 0L216 230M258 0L196 176" stroke="${C.nuit}" stroke-width="5"/>
    <path d="M72 226H328V326H72Z" fill="${C.rouge}"/><path d="M72 258H328M72 292H328" stroke="${C.nuit}" stroke-width="2.5"/>
    <g class="a-glisser"><path d="M236 268L410 338" stroke="${C.nuit}" stroke-width="25"/><g transform="translate(230 266) rotate(22) scale(1.9)">${poignee(82)}</g></g>
    <path d="M262 226H328V326H284Z" fill="${C.rouge}"/><path d="M269 258H328M277 292H328" stroke="${C.nuit}" stroke-width="2.5"/>`,

  honte: (id) => `${fond(id, C.eau, C.papier)}<path d="M184 100V-10H222V100Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="3"/><path d="M194-10V100" stroke="${C.eau}" stroke-width="4"/>
    <rect x="180" y="112" width="42" height="350" rx="14" fill="${C.nuit}"/>${repete(9, (i) => `<path d="M201 ${134 + i * 36}l14 13-14 13-14-13z" fill="${C.papier}"/>`)}<rect x="146" y="96" width="110" height="20" rx="8" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="3"/>
    ${[["a-gauche", 142], ["a-droite", 312]].map(([a, y]) => `<g class="${a}"><path d="M410 ${y + 20}L250 ${y + 6}V${y + 92}L410 ${y + 128}Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="3"/>
      <path d="M160 ${y}H246Q278 ${y + 10} 274 ${y + 52}Q272 ${y + 92} 240 ${y + 98}H166Z" fill="${C.peau}" stroke="${C.nuit}" stroke-width="3"/>${repete(4, (i) => `<rect x="${150 + i * 3}" y="${y - 2 + i * 25}" width="88" height="25" rx="12" fill="${C.peau}" stroke="${C.nuit}" stroke-width="3"/>`)}</g>`).join("")}`,

  hanmi: () => `${tatami()}<path d="M200 20V466" stroke="${C.rouge}" stroke-width="7" stroke-dasharray="20 14"/><g transform="translate(200 262) scale(1.55)"><g class="a-pivoter"><g transform="rotate(52)">${dessus()}</g></g></g>
    <g class="a-fin" fill="none" stroke="${C.blanc}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M244 122Q318 146 340 216M316 200L342 220L352 190"/></g>`,

  "mawari-ashi": () => `${tatami()}<g transform="translate(200 246)"><circle r="150" fill="${C.papier}" opacity=".6"/><g class="a-tourner"><g transform="rotate(24)">${place(-50, -14, 1.2, pied(C.blanc))}${place(50, 14, "-1.2 1.2", pied(C.blanc))}</g></g>
    <g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M-104-104A148 148 0 0 1 128-74M94-78L130-72L134-108M104 104A148 148 0 0 1-128 74M-94 78L-130 72L-134 108"/></g></g>`,

  "tai-sabaki": () => `${tatami()}<path d="M142 40V470" stroke="${C.rouge}" stroke-width="7" stroke-dasharray="20 14"/><g transform="translate(142 70) rotate(180) scale(.86)">${dessus(C.bleu)}<path d="M-40-6L0-52L40-6" fill="none" stroke="${C.bleu}" stroke-width="20" stroke-linejoin="round"/><g transform="translate(0 -72) rotate(-90)">${sabreDessus(190)}</g></g>
    <g opacity=".28">${place(142, 372, .95, dessus())}</g><g class="a-gauche"><g transform="translate(282 326) rotate(-38) scale(.95)">${dessus()}</g></g><path class="a-fin" d="M162 424Q236 452 282 400M250 406L284 396L292 430" fill="none" stroke="${C.blanc}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,

  "uke-nagashi": (id) => `${fond(id, C.indigo, C.brume)}<g stroke="${C.bleu}" stroke-width="4" stroke-linecap="round">${repete(26, (i) => { const x = (i * 67) % 400, y = (i * 89) % 190; return `<path d="M${x} ${y}l-9 34"/>`; })}</g>
    <path d="M0 440H400V480H0Z" fill="${C.bleu}"/><g transform="translate(206 270) rotate(-20)"><path d="M0-10V176" stroke="${C.ombre}" stroke-width="10"/><path d="M-160 0Q-110-112 0-122Q110-112 160 0Q0-26-160 0Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="4"/>
    <path d="M0-122Q-70-90-100-8M0-122Q-26-80-34-15M0-122Q26-80 34-15M0-122Q70-90 100-8" fill="none" stroke="${C.nuit}" stroke-width="3"/><path d="M-7-134H7V-116H-7Z" fill="${C.nuit}"/>
    <path class="a-trait" pathLength="1" d="M4-132Q-118-120-172-2" fill="none" stroke="${C.blanc}" stroke-width="8"/></g>
    <g class="a-gicler">${goutte(42, 364, 10, 0, C.blanc)}${goutte(36, 406, 8, 0, C.blanc)}${goutte(58, 434, 6, 0, C.blanc)}${goutte(22, 442, 6, 0, C.blanc)}</g>`,

  "kiri-otoshi": (id) => `${fond(id, C.eau, C.papier)}<g><g transform="translate(348 236) scale(-1 1) rotate(28)">${sabre(236, C.brume)}</g></g>
    <g class="a-poser"><g transform="translate(66 196) rotate(20)">${sabre(262)}</g></g><g class="a-fin">${fleche(150, 352, 150, 436, C.rouge, 13)}</g><g class="a-fin" stroke="${C.rouge}" stroke-width="7" stroke-linecap="round"><path d="M250 214L262 178M280 226L312 204M222 210L214 176"/></g>`,

  "de-ai": (id) => `${fond(id, C.bleu, C.papier)}<path d="M0 270L90 196L170 250L250 206L400 280V330H0Z" fill="${C.brume}"/><rect y="372" width="400" height="108" fill="${C.eau}"/><path d="M30 440H130M180 456H300M250 420H360" stroke="${C.blanc}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-10 420Q200 220 410 420V446Q200 262-10 446Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="3"/><path d="M92 362V470M308 362V470M160 338V440M240 338V440" stroke="${C.rouge}" stroke-width="12"/>
    <g class="a-gauche">${place(132, 338, 1.55, voyageur())}</g><g class="a-droite">${place(268, 338, "-1.55 1.55", voyageur(C.nuit))}</g>`,

  sen: (id) => `${fond(id, C.eau, C.papier)}<g class="a-fin" stroke="${C.paille}" stroke-width="11" stroke-linecap="round">${repete(10, (i) => i % 5 ? `<path transform="translate(200 250) rotate(${i * 36 - 90})" d="M46 0H${i % 2 ? 108 : 84}"/>` : "")}</g>
    ${[["a-gauche", 1, C.indigo], ["a-droite", -1, C.rouge]].map(([a, s, c]) => `<g class="${a}"><g transform="translate(200 250) scale(${s} 1)"><path d="M-182 0H-30" stroke="${C.ombre}" stroke-width="9"/><path d="M0 0L-46-18L-34 0L-46 18Z" fill="${c}"/><path d="M-196-26H-152L-126 0L-152 26H-196L-172 0Z" fill="${c}" stroke="${C.nuit}" stroke-width="2"/></g></g>`).join("")}`,

  shohatto: (id) => `${fond(id, C.brume, C.papier)}<path d="M-10 400Q110 380 170 290Q216 220 330 200L410 160" fill="none" stroke="${C.nuit}" stroke-width="17"/><path d="M90 366Q70 300 84 240M170 290Q160 210 190 150M286 210Q330 260 380 266" fill="none" stroke="${C.nuit}" stroke-width="9" stroke-linecap="round"/>
    <g fill="${C.mousse}" stroke="${C.nuit}" stroke-width="3"><ellipse cx="85" cy="226" rx="11" ry="18"/><ellipse cx="386" cy="266" rx="18" ry="11"/><ellipse cx="124" cy="330" rx="10" ry="16"/><ellipse cx="256" cy="204" rx="10" ry="16"/></g>
    <g transform="translate(192 138)"><g class="a-grandir">${repete(5, (i) => `<g transform="rotate(${i * 72})"><path d="M0 0Q-38-30-14-68L0-58L14-68Q38-30 0 0Z" fill="${C.rouge}" stroke="${C.papier}" stroke-width="3"/></g>`)}<circle r="10" fill="${C.paille}"/></g></g>`,

  "inyo-shintai": (id) => `${fond(id, C.eau, C.papier)}<g transform="translate(200 254)"><g class="a-tourner"><circle r="138" fill="${C.blanc}"/><path d="M0-138A138 138 0 0 1 0 138A69 69 0 0 1 0 0A69 69 0 0 0 0-138Z" fill="${C.indigo}"/><circle cy="-69" r="19" fill="${C.indigo}"/><circle cy="69" r="19" fill="${C.blanc}"/><circle r="138" fill="none" stroke="${C.nuit}" stroke-width="7"/></g></g>`,

  ryuto: (id) => `${fond(id, C.indigo, C.mousse)}<path d="M150-10Q330 90 180 170Q40 240 210 310Q350 370 210 490H20Q200 390 70 330Q-90 240 70 150Q190 90 60-10Z" fill="${C.bleu}" stroke="${C.nuit}" stroke-width="4"/>
    <path class="a-trait" pathLength="1" d="M108-10Q262 90 126 160Q-20 234 140 316Q264 380 130 490" fill="none" stroke="${C.blanc}" stroke-width="8"/><path d="M84-10Q220 90 96 156Q-50 236 104 322Q220 384 82 490M130-10Q300 90 154 166Q14 234 176 312Q310 372 172 490" fill="none" stroke="${C.eau}" stroke-width="5"/>
    <g fill="${C.nuit}"><path d="M224 262Q236 218 284 220Q324 226 330 268Q276 284 224 262Z"/><path d="M4 372Q14 346 40 352Q58 362 58 384Q26 394 4 372Z"/></g>
    <g class="a-derive1"><g transform="translate(140 316) rotate(-30)">${repete(5, (i) => `<g transform="rotate(${i * 50 - 100})"><path d="M0 6Q-15-22 0-44Q15-22 0 6Z" fill="${C.rouge}"/></g>`)}<path d="M0 0V26" stroke="${C.rouge}" stroke-width="4"/></g></g>`,

  koranto: (id) => `${fond(id, C.indigo, C.brume)}<g fill="none" stroke="${C.bleu}" stroke-width="5" stroke-linecap="round"><path d="M54 330Q20 180 140 120M340 180Q380 330 250 392M90 400Q30 350 40 260M300 100Q372 150 366 240"/></g>
    <g transform="translate(204 336) rotate(-90)">${sabre(262)}</g><g class="a-tourbillon">${[[80, 150, 20], [130, 90, 70], [300, 150, 120], [340, 260, 170], [300, 360, 220], [120, 400, 280], [60, 280, 330], [120, 230, 10], [280, 250, 150], [260, 430, 250], [50, 400, 40], [360, 400, 190]].map(([x, y, a], i) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0-22Q17 0 0 22Q-17 0 0-22Z" fill="${i % 3 ? C.rouge : C.paille}"/>`).join("")}</g>`,

  "tora-issoku": (id) => `${fond(id, C.eau, C.papier)}${bambou(24, 26)}${bambou(330, 30)}${bambou(368, 18)}<rect y="424" width="400" height="56" fill="${C.nuit}"/>
    <g class="a-pose"><path d="M84-60Q128 150 130 316Q92 356 100 412Q104 432 128 432H290Q322 430 318 396Q314 350 274 328Q260 160 292-60Z" fill="${C.paille}" stroke="${C.nuit}" stroke-width="5"/>
    <g fill="${C.nuit}"><path d="M108 40Q160 40 186 66Q150 70 112 62ZM124 128Q176 128 200 156Q160 160 127 150ZM130 220Q178 220 198 246Q164 250 131 242ZM280 84Q232 88 212 112Q246 118 276 106ZM270 176Q224 180 206 202Q240 210 269 198ZM270 270Q232 272 214 292Q244 300 271 292Z"/></g>
    <path d="M156 432V386M208 432V380M262 432V386" stroke="${C.nuit}" stroke-width="5" stroke-linecap="round"/><path d="M116 424L108 444L130 432ZM172 428L178 448L192 430ZM226 428L234 448L246 430ZM284 428L300 446L304 424Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="2"/></g>`,

  kasumi: (id) => `${fond(id, C.eau, C.papier)}${sapin(90, 260, 1, C.eau)}${sapin(200, 250, 1.1, C.eau)}${sapin(310, 280, .9, C.eau)}<rect class="a-derive2" x="-90" y="226" width="680" height="70" fill="${C.papier}"/>
    ${sapin(36, 366, 1.1, C.bleu)}${sapin(166, 356, 1, C.bleu)}${sapin(344, 366, 1.2, C.bleu)}<path class="a-derive1" d="M-90 340H60Q90 340 96 322H250Q276 322 282 340H560V420H-90Z" fill="${C.blanc}"/>
    ${sapin(104, 490, 1.15, C.indigo)}${sapin(274, 490, 1.3, C.nuit)}<path class="a-derive2" d="M-90 446H130Q150 446 156 428H330Q350 428 356 446H560V500H-90Z" fill="${C.papier}"/>`,

  tozume: (id) => `<rect width="400" height="480" fill="${C.nuit}"/><rect x="120" y="40" width="160" height="392" fill="${C.bleu}"/>
    <circle cx="200" cy="160" r="29" fill="${C.nuit}"/><circle cx="200" cy="128" r="10" fill="${C.nuit}"/><path d="M146 226Q160 190 200 188Q240 190 254 226L262 432H138Z" fill="${C.nuit}"/><path d="M144 292H258V312H143Z" fill="${C.rouge}"/>
    ${[["a-gauche", 0], ["a-droite", 246]].map(([a, x]) => `<g class="${a}"><rect x="${x + 4}" y="44" width="146" height="386" fill="${C.blanc}" stroke="${C.ombre}" stroke-width="10"/><path d="M${x + 52} 48V340M${x + 101} 48V340M${x + 6} 120H${x + 148}M${x + 6} 194H${x + 148}M${x + 6} 268H${x + 148}M${x + 6} 340H${x + 148}" stroke="${C.ombre}" stroke-width="4"/><rect x="${x + 9}" y="342" width="136" height="83" fill="${C.brume}"/></g>`).join("")}
    <path d="M0 30H400M0 440H400" stroke="${C.ombre}" stroke-width="18"/><rect y="449" width="400" height="31" fill="${C.mousse}"/>`,

  yukizure: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 300Q100 220 210 280T400 250V480H0Z" fill="${C.mousse}"/><path d="M0 392H400V480H0Z" fill="${C.paille}"/><path d="M0 392H400" stroke="${C.nuit}" stroke-width="3"/>
    ${sapin(46, 330, .8, C.indigo)}${sapin(350, 310, .7, C.indigo)}<g class="a-gauche">${place(96, 432, 2.3, voyageur())}${place(200, 442, 2.5, voyageur(C.rouge))}${place(306, 432, 2.3, voyageur())}</g>`,

  shinobu: (id) => `${fond(id, C.nuit, C.indigo)}<circle cx="120" cy="96" r="42" fill="${C.brume}"/><path d="M50 480Q56 380 130 356H290Q362 380 370 480Z" fill="${C.nuit}"/><path d="M118 270Q112 160 208 156Q304 160 300 270Q296 366 208 372Q122 366 118 270Z" fill="${C.nuit}"/>
    <path d="M134 240Q208 226 284 240V284Q208 298 134 284Z" fill="${C.peau}"/><g class="a-fin"><path d="M150 264Q172 246 194 266Q172 278 150 264ZM224 266Q246 246 268 264Q246 278 224 266Z" fill="${C.blanc}"/><circle cx="178" cy="264" r="7" fill="${C.nuit}"/><circle cx="252" cy="264" r="7" fill="${C.nuit}"/></g><path d="M146 246L192 254M226 254L272 246" stroke="${C.nuit}" stroke-width="7" stroke-linecap="round"/>
    ${bambou(56, 34, C.bleu)}${bambou(196, 26, C.bleu)}${bambou(322, 38, C.bleu)}`,

  monnyu: (id) => `${fond(id, C.bleu, C.papier)}<path d="M0 330Q120 280 400 322V480H0Z" fill="${C.mousse}"/><path d="M128 330H272L330 480H70Z" fill="${C.paille}"/>
    <path d="M64 170H96V440H64ZM304 170H336V440H304Z" fill="${C.nuit}"/><path d="M40 206H360V236H40Z" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="3"/><path d="M96 236H142V428L96 440ZM304 236H258V428L304 440Z" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="3"/><path d="M96 300H142M96 370H142M258 300H304M258 370H304" stroke="${C.nuit}" stroke-width="3"/>
    <path d="M10 186Q60 170 80 128H320Q340 170 390 186L382 204H18Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="3"/><path d="M100 132L78 196M150 132L140 196M200 132V196M250 132L260 196M300 132L322 196" stroke="${C.bleu}" stroke-width="4"/><path d="M72 120H328V136H72Z" fill="${C.nuit}"/>
    <g class="a-approcher">${place(198, 438, 2.2, voyageur(C.rouge))}</g>`,

  awase: (id) => `${fond(id, C.bleu, C.papier)}<circle cx="110" cy="130" r="54" fill="${C.rouge}"/><path d="M0 420Q90 396 190 416T400 406V480H0Z" fill="${C.eau}"/>
    <g class="a-gauche">${[[166, 206], [232, 384]].map(([x, y]) => place(x, y, 1.25, `<path d="M-46 0Q-90 8-128 4M-46 6Q-88 18-124 18" stroke="${C.nuit}" stroke-width="4"/><path d="M-20-2Q-52-46-48-100Q-34-92-28-104Q-18-90-6-98Q-2-84 8-86Q32-40 34 0Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="3"/><path d="M-48-100Q-34-92-28-104Q-18-90-6-98Q-2-84 8-86L14-68Q-20-66-47-76Z" fill="${C.nuit}"/>
      <path d="M-56 2Q-10-18 40-6Q70-10 100-28L106-20Q74 8 40 12Q-10 24-56 2Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="3"/><path d="M104-30L134-34L108-20Z" fill="${C.nuit}"/><circle cx="101" cy="-27" r="6" fill="${C.rouge}"/>`)).join("")}</g>`,

  "ki-ken-tai": (id) => `${fond(id, C.eau, C.papier)}<g stroke="${C.nuit}" stroke-width="4"><circle class="a-fin" cx="200" cy="174" r="98" fill="${C.rouge}" fill-opacity=".8"/><circle class="a-fin" cx="130" cy="304" r="98" fill="${C.bleu}" fill-opacity=".8"/><circle class="a-fin" cx="270" cy="304" r="98" fill="${C.paille}" fill-opacity=".8"/></g>
    ${place(200, 190, .72, `<path d="M0 0Q-42-20-32-66Q-24-98-4-142Q2-108 24-80Q46-34 0 0Z" fill="${C.blanc}"/>`)}<g transform="translate(108 338) rotate(-62) scale(.62)">${sabre(150)}</g>
    <g fill="${C.nuit}"><circle cx="302" cy="276" r="15"/><path d="M276 312Q280 294 302 294Q324 294 328 312L336 366H268Z"/></g><circle class="a-fin a-tard" cx="200" cy="262" r="15" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="4"/>`,

  kata: (id) => `<rect width="400" height="480" fill="${C.papier}"/><g fill="none" stroke="${C.brume}" stroke-width="5">${repete(17, (i) => `<path d="M-10 ${i * 30 + 8}Q100 ${i * 30 - 20} 200 ${i * 30 + 8}T410 ${i * 30 + 8}"/>`)}</g>
    <path d="M-10-10H130Q120 60 50 70Q10 70-10 110ZM410 490H270Q280 420 340 410Q390 400 410 360Z" fill="${C.mousse}"/>
    ${[[96, 420, 62, 30], [200, 364, 56, 27], [276, 292, 50, 24], [226, 222, 46, 22], [140, 176, 42, 20], [186, 118, 36, 17], [254, 78, 32, 14]].map(([x, y, a, b], i) => `<g class="a-pierre" style="animation-delay:${(.3 + i * .25).toFixed(2)}s"><ellipse cx="${x}" cy="${y + 7}" rx="${a}" ry="${b}" fill="${C.nuit}"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${i ? C.bleu : C.rouge}"/></g>`).join("")}`,

  tanren: (id) => `<rect width="400" height="480" fill="${C.nuit}"/><path d="M0 480V330Q60 280 90 340Q120 400 70 480Z" fill="${C.rouge}"/><path d="M0 480V380Q40 350 54 400Q64 440 40 480Z" fill="${C.paille}"/>
    <path d="M96 326H330Q316 366 262 368V410H300V446H140V410H178V368Q110 366 96 326Z" fill="${C.bleu}" stroke="${C.eau}" stroke-width="3"/><path d="M54 316L330 300L356 308L330 324L54 328Z" fill="${C.rouge}"/><path d="M110 316L300 306V318L110 324Z" fill="${C.paille}"/>
    <g class="a-marteler"><path d="M230 240L410 196V216L230 262Z" fill="${C.ombre}"/><rect x="186" y="206" width="58" height="96" rx="5" fill="${C.eau}" stroke="${C.blanc}" stroke-width="3"/></g>
    <g class="a-gicler" fill="none" stroke="${C.paille}" stroke-width="6" stroke-linecap="round"><path d="M180 288L132 246M166 298L96 278M262 286L318 236M276 296L350 270M162 268L142 214"/></g>`,

  tameshigiri: (id) => `${fond(id, C.indigo, C.brume)}<rect y="424" width="400" height="56" fill="${C.nuit}"/><path d="M96 412H272V432H96Z" fill="${C.ombre}"/>
    <path d="M154 416V262L214 226V416Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="4"/><path d="M150 340H218" stroke="${C.nuit}" stroke-width="6"/><ellipse cx="184" cy="244" rx="35" ry="11" transform="rotate(-31 184 244)" fill="${C.papier}" stroke="${C.nuit}" stroke-width="4"/>
    <g class="a-basculer"><g transform="translate(20 -22) rotate(17 184 220)"><path d="M154 244V40H214V208Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="4"/><path d="M150 130H218" stroke="${C.nuit}" stroke-width="6"/><path d="M154 100Q110 90 84 52Q134 56 154 84Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="3"/></g></g>
    <path class="a-trait" pathLength="1" d="M322 149L30 324" stroke="${C.rouge}" stroke-width="8" stroke-linecap="round"/><path class="a-fin" d="M12 336L30 304L48 332Z" fill="${C.rouge}"/>`,

  shisei: (id) => `${fond(id, C.eau, C.papier)}${bambou(36, 26, C.brume)}${bambou(84, 18, C.brume)}${bambou(322, 28, C.brume)}<rect y="438" width="400" height="42" fill="${C.mousse}"/>${sabreCeinture()}${jambes()}${buste()}${manche("M184 212Q172 262 192 312")}<circle cx="195" cy="328" r="12" fill="${C.peau}"/>
    <path class="a-trait" pathLength="1" d="M200 30V446" stroke="${C.rouge}" stroke-width="7"/><circle cx="200" cy="30" r="9" fill="${C.rouge}"/>`,

  ki: (id) => `${fond(id, C.nuit, C.indigo)}<g fill="none" stroke="${C.papier}" stroke-width="13" stroke-linecap="round"><path class="a-trait" pathLength="1" d="M136 240Q96 200 136 160T132 80"/><path class="a-trait" pathLength="1" d="M200 226Q160 176 202 134T196 40"/><path class="a-trait" pathLength="1" d="M264 240Q224 200 264 160T262 96"/></g>
    <rect y="426" width="400" height="54" fill="${C.ombre}"/><path d="M88 312Q100 262 146 264Q166 240 204 246Q244 238 262 264Q304 266 312 312Z" fill="${C.blanc}"/><g stroke="${C.brume}" stroke-width="5" stroke-linecap="round"><path d="M140 284l10 5M180 268l10-4M220 286l11 2M256 280l8-6M196 296l10 2M116 302l9-3M280 300l9 3"/></g>
    <path d="M66 306H334Q328 396 246 416V432H154V416Q72 396 66 306Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="4"/><path d="M72 332H328" stroke="${C.paille}" stroke-width="5"/>`,

  "muga-mushin": () => `<rect width="400" height="480" fill="${C.papier}"/><path class="a-trait a-lent" pathLength="1" d="M150 386A140 140 0 1 1 226 392" fill="none" stroke="${C.nuit}" stroke-width="32" stroke-linecap="round"/><path class="a-fin a-tard" d="M226 392Q196 396 172 388" fill="none" stroke="${C.nuit}" stroke-width="7" stroke-linecap="round"/>
    <path d="M326 420H354V448H326Z" fill="${C.rouge}"/><circle cx="340" cy="434" r="7" fill="none" stroke="${C.papier}" stroke-width="2.5"/>`,

  /* Voisins de « Saluts et ordres ». Clé : page du mot. */
  suwariwaza: (id) => `${fond(id, C.eau, C.papier)}<rect y="400" width="400" height="80" fill="${C.mousse}"/><path class="a-trait" pathLength="1" d="M160 246Q250 218 372 262" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"/>${perso(POSES.coupeAssise, 170, 436, 1.35)}`,

  yoi: (id) => `${fond(id, C.nuit, C.papier)}<path d="M0 150H400V330H0Z" fill="${C.paille}" opacity=".55"/><ellipse class="a-lever" cx="200" cy="280" rx="190" ry="104" fill="${C.rouge}" opacity=".42"/><path d="M0 356Q70 330 128 268Q160 222 186 214L214 214Q240 224 276 274Q330 334 400 350V480H0Z" fill="${C.indigo}"/>
    <path d="M160 232Q174 216 186 214H214Q228 218 240 232L226 246L214 236L200 256L186 238L174 248Z" fill="${C.brume}"/><path d="M0 392Q60 372 120 388T240 386T400 380V480H0Z" fill="${C.bleu}"/><path d="M0 424Q80 406 170 422T400 414V480H0Z" fill="${C.nuit}"/>`,

  yame: (id) => `${fond(id, C.eau, C.papier)}<g class="a-approcher">${paume}</g><g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"><path d="M302 190Q322 240 306 296M334 166Q366 240 340 322"/></g>`,

  matte: (id) => `${fond(id, C.indigo, C.brume)}<path d="M0 408Q180 392 400 410V480H0Z" fill="${C.bleu}"/><path d="M296 420Q310 320 282 230" fill="none" stroke="${C.nuit}" stroke-width="18" stroke-linecap="round"/><g fill="${C.indigo}"><ellipse cx="270" cy="200" rx="104" ry="34"/><ellipse cx="318" cy="258" rx="66" ry="22"/><ellipse cx="226" cy="154" rx="60" ry="24"/></g>
    ${place(160, 432, 2.5, voyageur(C.rouge))}<g stroke="${C.papier}" stroke-width="3" stroke-linecap="round">${repete(34, (i) => `<path d="M${(i * 73) % 400} ${(i * 101) % 440}l-8 32"/>`)}</g>`,

  reishiki: () => `<rect width="400" height="480" fill="${C.ombre}"/><path d="M0 60H400M0 120H400" stroke="${C.nuit}" stroke-width="2" opacity=".4"/><path d="M0-10H400V150H0Z" fill="#C9CDA6"/><path d="M0 20H400M0 48H400M0 76H400M0 104H400" stroke="#BCC196" stroke-width="2"/><path d="M0 146H400V168H0Z" fill="${C.indigo}"/><path d="M0 250H400M0 340H400M0 430H400" stroke="${C.nuit}" stroke-width="2" opacity=".35"/>
    <g class="a-approcher">${[[142, 1], [258, -1]].map(([x, s]) => `<g transform="translate(${x} 318) scale(${s} 1)"><path d="M-40-90Q-34-124 4-122Q44-116 44-62Q34 0 40 60Q40 112 0 112Q-42 112-40 60Q-48-20-40-90Z" fill="${C.paille}" stroke="${C.nuit}" stroke-width="5"/><path d="M-28-84Q-22-110 4-108Q32-104 32-60Q22 0 28 58Q28 98 0 98Q-30 98-28 58Q-36-20-28-84Z" fill="none" stroke="${C.ombre}" stroke-width="3"/><path d="M10-86Q-34-50-40 20M10-86Q36-50 38 20" fill="none" stroke="${C.rouge}" stroke-width="13" stroke-linecap="round"/></g>`).join("")}</g>`,

  seiretsu: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 230H400V480H0Z" fill="#C9CDA6"/><path d="M0 230H400" stroke="${C.ombre}" stroke-width="7"/><path d="M0 270H400M0 310H400M0 420H400M0 450H400" stroke="#BCC196" stroke-width="2"/><path class="a-trait" pathLength="1" d="M0 398H400" stroke="${C.rouge}" stroke-width="7"/><g class="a-gauche">${[58, 153, 248, 343].map((x) => place(x, 390, .56, dos())).join("")}</g>`,

  senseinirei: (id) => `${fond(id, C.eau, C.papier)}<rect y="336" width="400" height="144" fill="#C9CDA6"/><path d="M0 336H400" stroke="${C.ombre}" stroke-width="6"/>${perso(POSES.salutAssis, 118, 420, 1.08)}${perso(POSES.assis, 292, 420, 1.08, true)}`,
  tagainirei: (id) => `${fond(id, C.bleu, C.papier)}<rect y="336" width="400" height="144" fill="#C9CDA6"/><path d="M0 336H400" stroke="${C.ombre}" stroke-width="6"/>${perso(POSES.salutAssis, 112, 420, 1.08)}${perso(POSES.salutAssis, 290, 420, 1.08, true)}`,
  onegaishimasu: (id) => `${fond(id, C.brume, C.papier)}<rect y="370" width="400" height="110" fill="#C9CDA6"/><path d="M0 370H400" stroke="${C.ombre}" stroke-width="6"/>${perso(POSES.salutDebout, 92, 436, 1.02)}${perso(POSES.salutDebout, 306, 436, 1.02, true)}`,

  sonomama: (id) => `${fond(id, C.bleu, C.papier)}<path d="M0 420Q200 396 400 420V480H0Z" fill="${C.mousse}"/><path d="M76 374H324V400H76ZM96 400H304V452H96Z" fill="${C.eau}" stroke="${C.nuit}" stroke-width="4"/>${perso(POSES.unGenou, 196, 362, 1.12)}
    <g transform="translate(-24 -32)"><path d="M196 92Q202 74 222 74Q236 74 240 84L254 88L240 92Q236 108 216 108Q204 108 178 122Q184 104 196 92Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="3"/><circle cx="234" cy="84" r="2.5" fill="${C.nuit}"/><path d="M212 108V118M222 107V118" stroke="${C.nuit}" stroke-width="3"/></g>`,

  tachiwaza: (id) => `${fond(id, C.eau, C.papier)}<rect y="404" width="400" height="76" fill="${C.mousse}"/>${perso(POSES.gardeMoyenne, 150, 434, 1.15)}`,

  motoe: () => `${tatami()}<circle cx="122" cy="330" r="30" fill="${C.rouge}"/><circle cx="122" cy="330" r="44" fill="none" stroke="${C.rouge}" stroke-width="6"/><path class="a-trait" pathLength="1" d="M122 270Q120 110 220 104Q330 110 326 230Q316 336 196 332" fill="none" stroke="${C.blanc}" stroke-width="15" stroke-linecap="round"/><path class="a-fin" d="M222 304L188 332L224 358" fill="none" stroke="${C.blanc}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`,

  hidari: () => directions(2),
  mae: () => directions(0),
  ushiro: () => directions(3),

  dame: (id) => `${fond(id, C.brume, C.papier)}<rect y="404" width="400" height="76" fill="${C.mousse}"/>${perso(POSES.voute, 180, 436, 1.15)}<g stroke="${C.rouge}" stroke-width="30" stroke-linecap="round" opacity=".9"><path class="a-trait" pathLength="1" d="M70 120L318 392"/><path class="a-trait a-tard" pathLength="1" d="M300 130L84 396"/></g>`,

  yamesoremade: (id) => `${fond(id, C.indigo, C.paille)}<circle cx="190" cy="276" r="92" fill="${C.rouge}"/><path d="M0 280H400V480H0Z" fill="${C.bleu}"/><g class="a-fin" stroke="${C.rouge}" stroke-width="11" stroke-linecap="round"><path d="M112 304H268M134 330H246M122 356H258M154 382H226M172 408H208"/></g><path d="M0 330H70M310 350H400M0 420H100M290 440H370" stroke="${C.eau}" stroke-width="4" stroke-linecap="round"/>
    <g class="a-envol" fill="none" stroke="${C.nuit}" stroke-width="5" stroke-linecap="round"><path d="M70 150q12-14 22 0q10-14 22 0M130 112q10-12 18 0q8-12 18 0M46 108q8-10 14 0q7-10 14 0"/></g>`,

  shiuchikotai: (id) => `${fond(id, C.eau, C.papier)}<g transform="translate(118 336) rotate(-90)">${sabre(200, C.rouge)}</g><g transform="translate(282 336) scale(-1 1) rotate(-90)">${sabre(200, C.bleu)}</g><g class="a-fin" fill="none" stroke="${C.nuit}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M158 178Q200 146 240 176M216 178L244 180L238 152"/><path d="M242 274Q200 306 160 276M184 274L156 272L162 300"/></g>`,

  sotai: (id) => `${fond(id, C.eau, C.papier)}<rect y="380" width="400" height="100" fill="#C9CDA6"/><path d="M0 380H400" stroke="${C.ombre}" stroke-width="6"/>${perso(POSES.gardeMoyenne, 66, 436, .92)}${perso(POSES.gardeMoyenne, 334, 436, .92, true)}`,

  taninzugake: () => `${tatami()}<g transform="translate(200 250)"><circle r="78" fill="${C.papier}" opacity=".6"/>${dessus(C.rouge)}${[40, 140, 220, 320].map((a) => `<g transform="rotate(${a})"><g class="a-approcher"><g transform="translate(0 168) scale(.78)">${dessus(C.bleu)}</g></g></g><g transform="rotate(${a})" class="a-fin">${fleche(0, 124, 0, 88, C.nuit, 7)}</g>`).join("")}</g>`,

  renshu: (id) => `${fond(id, C.brume, C.papier)}<rect y="404" width="400" height="76" fill="${C.mousse}"/><g opacity=".22">${perso(POSES.gardeHaute, 92, 436, .98)}</g><g opacity=".45">${perso(POSES.gardeHaute, 126, 436, .98)}</g><g opacity=".6">${perso(POSES.gardeMoyenne, 158, 436, .98)}</g>${perso(POSES.coupeFinie, 192, 436, .98)}`,

  mitorigeiko: (id) => `${fond(id, C.eau, C.papier)}<path d="M14 256Q110 128 206 130Q306 134 388 256Q300 372 200 374Q100 370 14 256Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="9"/><circle cx="201" cy="252" r="112" fill="${C.bleu}" stroke="${C.nuit}" stroke-width="6"/><circle cx="201" cy="252" r="86" fill="${C.papier}"/>${perso(POSES.gardeHaute, 200, 326, .43)}
    <path d="M22 206Q110 96 206 98Q310 102 382 206" fill="none" stroke="${C.nuit}" stroke-width="7" stroke-linecap="round"/><path d="M52 160L30 132M102 122L88 90M162 100L156 68M236 100L242 68M300 124L316 94" stroke="${C.nuit}" stroke-width="8" stroke-linecap="round"/><circle cx="262" cy="196" r="12" fill="${C.blanc}"/>`,

  tandokurenshu: (id) => `${fond(id, C.nuit, C.indigo)}<path d="M40 60H270V270H40Z" fill="${C.nuit}" stroke="${C.ombre}" stroke-width="11"/><circle cx="118" cy="138" r="38" fill="${C.blanc}"/><path d="M155 60V270M40 165H270" stroke="${C.ombre}" stroke-width="5"/><path d="M0 316H400V480H0Z" fill="${C.bleu}"/><path d="M0 316H400M60 316L-60 480M150 316L100 480M250 316L300 480M340 316L460 480" stroke="${C.nuit}" stroke-width="3"/><path d="M130 330H240L300 470H110Z" fill="${C.eau}" opacity=".45"/>${perso(POSES.gardeMoyenne, 180, 432, .62)}`,

  /* Chiffres */
  ni: (id) => `${fond(id, C.brume, C.papier)}<g class="a-gauche"><g transform="translate(120 210)">${sabre(180)}</g></g><g class="a-droite"><g transform="translate(110 320)">${sabre(240, C.rouge)}</g></g>`,
  san: (id) => `${fond(id, C.eau, C.papier)}${[[110, 170, 1], [150, 260, .7], [80, 350, 1.25]].map(([x, y, s], i) => `<g class="${i % 2 ? "a-droite" : "a-gauche"}">${nuage(x, y, s, i === 1 ? C.rouge : C.indigo)}</g>`).join("")}`,
  shi: () => `<rect width="400" height="480" fill="${C.ombre}"/><rect x="70" y="110" width="260" height="280" fill="${C.nuit}"/><circle class="a-lever" cx="255" cy="250" r="34" fill="${C.blanc}"/><path d="M70 110H330V390H70ZM200 110V390M70 250H330" fill="none" stroke="${C.paille}" stroke-width="16"/><path d="M78 118H192L170 216Q130 200 78 218ZM322 118H208L230 216Q270 200 322 218Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="3"/>`,
  roku: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 410Q200 380 400 410V480H0Z" fill="${C.mousse}"/>${place(120, 416, 3.1, voyageur())}<g class="a-gauche">${repete(6, (i) => oie(232 + (i % 3) * 52, 250 + Math.floor(i / 3) * 60 - (i % 3) * 16, .8))}</g>`,
  shichi: (id) => { const e = [[70, 210], [130, 180], [178, 206], [224, 232], [226, 300], [318, 316], [326, 246]]; return `${fond(id, C.nuit, C.indigo)}<path class="a-trait" pathLength="1" d="M${e.join("L")}L224 232" fill="none" stroke="${C.eau}" stroke-width="4"/>${e.map(([x, y]) => `<path d="M${x} ${y - 17}l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="${C.paille}"/>`).join("")}<path d="M0 420Q120 380 240 410T400 400V480H0Z" fill="${C.nuit}"/>`; },
  kyu: (id) => `${fond(id, C.nuit, C.indigo)}${repete(3, (l) => `<path d="M40 ${112 + l * 116}Q200 ${132 + l * 116} 360 ${112 + l * 116}" fill="none" stroke="${C.ombre}" stroke-width="4"/>${repete(3, (i) => lanterne(100 + i * 100, 164 + l * 116, .8))}`)}`,
  ju: (id) => `${fond(id, C.brume, C.papier)}<g transform="translate(200 250)">${bambouLibre(330)}<g transform="rotate(90)">${bambouLibre(290)}</g><g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="13" stroke-linecap="round"><path d="M-26-26L26 26M26-26L-26 26M-26-10L10 26M-10-26L26 10"/><path d="M20 26Q30 60 16 86M28 22Q56 50 52 78"/></g></g>`,

  /* Coupes et gardes */
  happo: () => `${tatami()}<g transform="translate(200 250)">${repete(8, (i) => `<g transform="rotate(${i * 45})" class="a-fin">${fleche(0, -44, 0, -146, i ? C.blanc : C.rouge, 13)}</g>`)}<circle r="22" fill="${C.indigo}"/></g>`,
  giri: (id) => `${fond(id, C.mousse, C.papier)}<path d="M150 480V286L250 226V480Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="5"/><path d="M150 380H250M150 390H250" stroke="${C.nuit}" stroke-width="4"/><path d="M150 286Q190 226 250 226Q222 288 150 286Z" fill="${C.papier}" stroke="${C.nuit}" stroke-width="4"/><g class="a-envol"><path d="M176 212V40H276V152Z" fill="${C.mousse}" stroke="${C.nuit}" stroke-width="5" transform="rotate(12 226 130)"/></g><path class="a-trait" pathLength="1" d="M60 318L346 146" stroke="${C.rouge}" stroke-width="8" stroke-linecap="round"/>`,
  henka: (id) => `${fond(id, C.eau, C.papier)}<path d="M-10 120Q160 150 300 260" fill="none" stroke="${C.nuit}" stroke-width="9"/><g class="a-poser">${erable(104, 200, 1, C.mousse)}${erable(196, 290, 1.1, C.paille)}${erable(290, 372, 1.25, C.rouge)}</g>`,
  tenouchi: (id) => `${fond(id, C.eau, C.papier)}${paume}<g class="a-droite"><g transform="translate(330 316) rotate(-14) scale(1.9)"><rect x="-150" y="-7" width="150" height="14" rx="5" fill="${C.nuit}"/>${repete(8, (i) => `<path d="M${-14 - i * 17} 0l5-4 5 4-5 4z" fill="${C.papier}"/>`)}<rect x="0" y="-17" width="8" height="34" rx="3" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="1.5"/></g></g>`,
  gyakute: (id) => `${fond(id, C.eau, C.papier)}<g transform="translate(186 250) rotate(98) scale(1.5)">${sabre(150)}</g><g class="a-gauche"><path d="M-10 100L130 138V222L-10 226Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="4"/>${poing(128, 132)}</g>`,
  katate: (id) => `${fond(id, C.eau, C.papier)}<g class="a-gauche"><path d="M-10 196L122 214V306L-10 340Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="4"/><g transform="translate(222 262) scale(1.25)">${sabre(150)}</g>${poing(118, 212)}</g>`,

  /* Déplacements */
  aihanmi: () => `${tatami()}${place(200, 356, 1.2, `${pieds("d")}${dessus()}`)}<g transform="translate(200 134) rotate(180) scale(1.2)">${pieds("d")}${dessus(C.bleu)}</g>`,
  gyakuhanmi: () => `${tatami()}${place(200, 356, 1.2, `${pieds("d")}${dessus()}`)}<g transform="translate(200 134) rotate(180) scale(1.2)">${pieds("g")}${dessus(C.bleu)}</g>`,
  sankakutai: () => `${tatami()}<path class="a-trait" pathLength="1" d="M236 150L110 344H290Z" fill="${C.papier}" fill-opacity=".6" stroke="${C.rouge}" stroke-width="9" stroke-linejoin="round"/>${place(236, 176, "-1.25 1.25", pied(C.blanc))}<g transform="translate(136 344) rotate(-72) scale(1.25)">${pied(C.blanc)}</g>`,

  /* Pratiquants */
  kyoshi: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 250H400V480H0Z" fill="#C9CDA6"/><path d="M0 250H400" stroke="${C.ombre}" stroke-width="7"/>${perso(face(POSES.assis), 200, 330, 1.05)}<g class="a-lever">${[74, 200, 326].map((x) => place(x, 470, .66, dos())).join("")}</g>`,
  soke: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 370Q200 340 400 366V480H0Z" fill="${C.mousse}"/><path d="M150 372Q172 280 136 200L176 190Q206 280 206 372Z" fill="${C.nuit}"/><path d="M150 366Q110 400 60 404M168 370Q160 420 130 450M190 370Q206 420 246 444M204 366Q250 384 290 420" fill="none" stroke="${C.nuit}" stroke-width="11" stroke-linecap="round"/><g fill="${C.indigo}"><ellipse cx="150" cy="140" rx="104" ry="36"/><ellipse cx="96" cy="206" rx="72" ry="26"/><ellipse cx="226" cy="204" rx="70" ry="26"/><ellipse cx="160" cy="92" rx="56" ry="24"/></g><g class="a-lever"><path d="M318 372V300" stroke="${C.nuit}" stroke-width="8"/><g fill="${C.rouge}"><ellipse cx="318" cy="300" rx="38" ry="14"/><ellipse cx="318" cy="276" rx="24" ry="11"/></g></g>`,
  dai: (id) => `${fond(id, C.eau, C.papier)}<g class="a-lever"><path d="M-10 420L110 350L150 400L20 490H-10Z" fill="${C.bleu}" stroke="${C.nuit}" stroke-width="4"/><path d="M104 352Q150 320 206 322Q226 326 214 340L240 342Q254 352 236 362L236 372Q220 396 150 400Z" fill="${C.peau}" stroke="${C.nuit}" stroke-width="4" stroke-linejoin="round"/></g><g class="a-droite"><path d="M410 70L286 146L320 206L410 170Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="4"/><g transform="translate(250 220) rotate(-8)"><path d="M-176 26Q-60-6 70 4" fill="none" stroke="${C.nuit}" stroke-width="14" stroke-linecap="round"/><path d="M80 5L146 12" stroke="${C.rouge}" stroke-width="13" stroke-linecap="round"/><ellipse cx="75" cy="4" rx="6" ry="17" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="2"/></g>${poing(226, 172, .8)}</g>`,
  mudansha: (id) => `${fond(id, C.brume, C.papier)}<path d="M400 90H350V130H310V170H270V210H230V250H190V290H150V330H110V370H70V410H0V480H400Z" fill="${C.eau}" stroke="${C.nuit}" stroke-width="4"/><path class="a-trait" pathLength="1" d="M70 410V370H110V330H150V290H190V250H230V210H270V170H310V130H350V90H400" fill="none" stroke="${C.blanc}" stroke-width="7"/>${place(40, 412, 1.4, voyageur(C.rouge))}`,
  shugyosha: (id) => `${fond(id, C.bleu, C.papier)}<path d="M-20 480L200 90L420 480Z" fill="${C.indigo}"/><path d="M200 90L140 196L172 184L198 210L228 180L262 200Z" fill="${C.blanc}"/><path class="a-trait" pathLength="1" d="M60 470Q240 450 250 400Q240 350 170 340Q130 320 178 280Q214 260 200 220" fill="none" stroke="${C.paille}" stroke-width="7" stroke-dasharray="1" />${place(236, 398, 1.7, voyageur(C.rouge))}`,
  shidosha: (id) => `${fond(id, C.nuit, C.indigo)}<path d="M0 400Q200 370 400 396V480H0Z" fill="${C.nuit}"/><path class="a-approcher" d="M250 330L60 440H400Z" fill="${C.paille}" opacity=".45"/>${place(120, 420, 2.2, voyageur(C.bleu))}${place(290, 412, 2.6, voyageur(C.rouge))}<g class="a-fin">${lanterne(236, 322, .7, C.paille)}</g>`,
  uchidachi: (id) => `${fond(id, C.eau, C.papier)}${plancher}${perso(POSES.gardeHaute, 128, 440, 1.08)}<g opacity=".45">${perso(POSES.gardeMoyenne, 318, 420, .84, true)}</g>`,
  ukedachi: (id) => `${fond(id, C.eau, C.papier)}${plancher}<g opacity=".5">${perso(K("D", "milieu"), 284, 424, .96, true)}</g>${perso(K("G", "bloc", { tronc: -4 }), 112, 438, 1.05)}`,

  /* Noms des katas, Shoden */
  sato: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 0H200V480H0Z" fill="${C.indigo}"/><g class="a-lever"><g transform="translate(104 350) rotate(-90)">${sabre(250, C.rouge)}</g></g>`,
  uto: (id) => `${fond(id, C.brume, C.papier)}<path d="M200 0H400V480H200Z" fill="${C.indigo}"/><g class="a-lever"><g transform="translate(286 410) rotate(-90)">${sabre(220, C.rouge)}</g></g>`,
  atarito: (id) => `${fond(id, C.eau, C.papier)}<path d="M120 400L90 480M280 400L310 480" stroke="${C.nuit}" stroke-width="10"/>${[[150, C.blanc], [112, C.nuit], [76, C.blanc], [38, C.rouge]].map(([r, c]) => `<circle cx="200" cy="270" r="${r}" fill="${c}" stroke="${C.nuit}" stroke-width="3"/>`).join("")}<g class="a-gauche"><path d="M200 270L64 178" stroke="${C.ombre}" stroke-width="8" stroke-linecap="round"/><path d="M64 178L30 176L56 200ZM64 178L58 144L88 170ZM84 192L50 192L76 214ZM84 192L78 160L108 184Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="2"/></g>`,
  gyakuteinyoshintai: (id) => `${fond(id, C.brume, C.papier)}<circle class="a-lever" cx="190" cy="160" r="70" fill="${C.rouge}"/><path d="M0 250H400V480H0Z" fill="${C.indigo}"/><circle cx="190" cy="344" r="70" fill="${C.blanc}"/><path d="M70 320H180M210 344H330M90 372H190M200 396H290" stroke="${C.indigo}" stroke-width="8" stroke-linecap="round"/><path d="M0 250H400" stroke="${C.nuit}" stroke-width="4"/>`,
  junto: (id) => `${fond(id, C.indigo, C.paille)}<g class="a-gauche">${repete(6, (i) => oie(322 - i * 52, 214 + i * 24, 1.05, i ? C.nuit : C.rouge))}</g><path d="M0 420Q100 380 210 406T400 394V480H0Z" fill="${C.indigo}"/>`,
  gyakuto: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 0H100Q120 240 90 480H0ZM400 0H310Q290 240 320 480H400Z" fill="${C.nuit}"/><path d="M100 0H310Q290 240 320 480H90Q120 240 100 0Z" fill="${C.bleu}"/><path d="M140 0Q150 240 134 480M270 0Q262 240 280 480M180 0Q186 90 180 150M226 330Q232 420 224 480" fill="none" stroke="${C.eau}" stroke-width="6"/><g class="a-lever"><path d="M204 150Q246 200 226 280Q222 306 256 344Q218 338 204 318Q186 342 150 340Q186 306 184 280Q160 200 204 150Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="4"/><circle cx="196" cy="190" r="5" fill="${C.nuit}"/><path d="M190 226Q206 236 222 226M188 250Q206 262 224 250" fill="none" stroke="${C.papier}" stroke-width="4"/></g>`,
  seichuto: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 260Q100 230 200 262T400 250V480H0Z" fill="${C.bleu}"/><g class="a-poser"><g transform="translate(200 178) rotate(90)">${sabre(230)}</g></g><path d="M0 360Q80 320 176 352Q200 330 226 352Q310 330 400 356V480H0Z" fill="${C.indigo}"/><path d="M20 300Q90 280 160 306M240 304Q310 286 386 304M160 356Q200 316 242 356M30 400Q120 376 190 404T380 396M40 440Q160 420 260 442" fill="none" stroke="${C.blanc}" stroke-width="6" stroke-linecap="round"/>`,
  batto: (id) => `${fond(id, C.nuit, C.indigo)}<g transform="rotate(-24 200 260)"><path d="M10 262H190" stroke="${C.ombre}" stroke-width="28" stroke-linecap="round"/><path d="M10 262H190" stroke="${C.nuit}" stroke-width="22" stroke-linecap="round"/><g class="a-droite"><path d="M190 254H296V270H190Z" fill="${C.blanc}"/><g transform="translate(296 262) scale(-1 1)">${poignee(88)}</g></g></g><path class="a-fin" d="M236 168l9 30 30 9-30 9-9 30-9-30-30-9 30-9z" fill="${C.paille}"/>`,

  /* Distances */
  toma: (id) => `${fond(id, C.eau, C.papier)}<path d="M90 390L200 190L310 390Z" fill="${C.bleu}"/><path d="M200 190L172 242L196 234L212 250L230 244Z" fill="${C.blanc}"/><rect y="388" width="400" height="92" fill="${C.mousse}"/>${duel(36, 364, 412, .42)}`,
  chikama: (id) => `${fond(id, C.eau, C.papier)}${plancher}${duel(56, 344, 436, .78)}<circle class="a-fin" cx="200" cy="262" r="15" fill="none" stroke="${C.rouge}" stroke-width="6"/>`,
  maai: (id) => `${fond(id, C.eau, C.papier)}${plancher}<circle class="a-grandir" cx="200" cy="292" r="82" fill="${C.papier}" stroke="${C.rouge}" stroke-width="9"/>${duel(46, 354, 436, .72)}`,
  chuma: (id) => `${fond(id, C.eau, C.papier)}${plancher}<path class="a-trait" pathLength="1" d="M200 160V470" stroke="${C.rouge}" stroke-width="7"/>${duel(78, 322, 436, .84)}`,
  uchima: (id) => `${fond(id, C.eau, C.papier)}${plancher}${perso(K("D", "chudan"), 118, 438, .96)}${perso(POSES.gardeHaute, 268, 438, .96, true)}`,

  /* Noms des katas, Chuden */
  inazuma: (id) => `${fond(id, C.nuit, C.indigo)}${nuage(70, 90, 1.1, C.bleu)}<path class="a-trait" pathLength="1" d="M190 110L130 230H196L150 356" fill="none" stroke="${C.rouge}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 390H400V480H0Z" fill="${C.nuit}"/><g fill="none" stroke="${C.paille}" stroke-width="6" stroke-linecap="round">${repete(13, (i) => `<path d="M${12 + i * 32} 480Q${14 + i * 32} 400 ${26 + i * 32} 366Q${34 + i * 32} 350 ${46 + i * 32} 362"/>`)}</g>`,
  nukiuchi: (id) => `${fond(id, C.indigo, C.brume)}<g class="a-fin" fill="${C.rouge}">${repete(10, (i) => `<path transform="translate(236 210) rotate(${i * 36})" d="M-11-40L0-${i % 2 ? 100 : 140}L11-40Z"/>`)}</g><path d="M-10 470L108 352" stroke="${C.nuit}" stroke-width="30" stroke-linecap="round"/><g class="a-lever"><g transform="translate(120 338) rotate(-46)">${sabre(230)}</g></g>`,
  yokogumo: (id) => `${fond(id, C.eau, C.papier)}<path d="M-20 480L190 120L420 480Z" fill="${C.indigo}"/><path d="M190 120L146 196L178 184L196 206L218 180L240 200Z" fill="${C.blanc}"/><g class="a-derive"><rect x="-40" y="272" width="480" height="38" rx="19" fill="${C.blanc}"/><rect x="60" y="300" width="250" height="30" rx="15" fill="${C.blanc}"/><rect x="150" y="250" width="200" height="30" rx="15" fill="${C.blanc}"/></g>`,
  yamaoroshi: (id) => `${fond(id, C.bleu, C.papier)}<path d="M-20 130Q120 190 220 330T420 430V480H-20Z" fill="${C.indigo}"/><path d="M-20 130Q50 156 104 204L70 206L52 230L20 200L-20 214Z" fill="${C.blanc}"/><g class="a-gauche" fill="none" stroke="${C.blanc}" stroke-width="8" stroke-linecap="round"><path d="M60 110Q190 150 270 270Q300 306 340 296M120 100Q230 140 300 230M160 210Q220 270 260 320"/></g><path d="M296 410Q300 340 350 320" fill="none" stroke="${C.nuit}" stroke-width="12"/><g fill="${C.rouge}"><ellipse cx="356" cy="312" rx="50" ry="16" transform="rotate(14 356 312)"/><ellipse cx="346" cy="348" rx="40" ry="13" transform="rotate(14 346 348)"/></g>`,
  namikaeshi: (id) => `${fond(id, C.brume, C.papier)}<circle cx="120" cy="150" r="46" fill="${C.rouge}" opacity=".75"/><g class="a-gauche"><path d="M-10 400Q70 380 130 280Q200 160 310 200Q384 232 366 306Q350 356 296 346Q256 334 264 296Q272 270 300 276Q280 248 246 270Q190 310 240 410L400 440V480H-10Z" fill="${C.bleu}" stroke="${C.nuit}" stroke-width="5"/><path d="M130 330Q200 200 300 220Q350 240 346 296M170 360Q180 280 250 250" fill="none" stroke="${C.blanc}" stroke-width="8" stroke-linecap="round"/></g><path d="M0 420Q100 400 200 424T400 416V480H0Z" fill="${C.indigo}"/>`,
  takiotoshi: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 90H140V430H0ZM400 110H252V430H400Z" fill="${C.nuit}"/><path class="a-glisser" d="M140 100Q196 84 252 110V430H140Z" fill="${C.bleu}"/><path d="M162 110V420M190 104V360M214 108V420M236 114V330" stroke="${C.blanc}" stroke-width="6" stroke-linecap="round"/><path d="M0 420Q200 396 400 420V480H0Z" fill="${C.indigo}"/><g fill="${C.blanc}"><circle cx="140" cy="424" r="22"/><circle cx="176" cy="434" r="28"/><circle cx="222" cy="432" r="26"/><circle cx="256" cy="424" r="20"/></g>`,
  urokogaeshi: () => `<rect width="400" height="480" fill="${C.nuit}"/>${repete(10, (l) => repete(6, (i) => { const x = i * 80 + (l % 2 ? 40 : 0), y = l * 50; return l === 5 && i === 2 ? "" : `<path d="M${x - 40} ${y}A40 46 0 0 0 ${x + 40} ${y}Z" transform="translate(0 0)" fill="${(l + i) % 3 ? C.bleu : C.eau}" stroke="${C.nuit}" stroke-width="4"/>`; }))}<g class="a-fin"><path d="M160 300A40 46 0 0 1 240 300Z" fill="${C.rouge}" stroke="${C.papier}" stroke-width="5"/></g>`,

  /* Noms des katas, Okuden */
  sunegakoi: (id) => `${fond(id, C.eau, C.papier)}${plancher}<path d="M70 60H210Q220 200 190 330L186 400H110Q96 220 70 60Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="5"/><path d="M112 392H186V416Q240 424 246 446H112Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="5"/><g class="a-poser"><g transform="translate(262 128) rotate(94)">${sabre(270)}</g></g><g class="a-droite"><g transform="translate(420 330) scale(-1 1) rotate(-6)"><path d="M0-6L134 0L0 8Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="3"/></g></g>`,
  shihogiri: () => `${tatami()}<g transform="translate(200 250)">${repete(4, (i) => `<g transform="rotate(${i * 90 - 90})"><g class="a-fin"><g transform="translate(64 0)">${sabreDessus(112)}</g></g></g>`)}<circle r="17" fill="${C.rouge}"/></g>`,
  torabashiri: (id) => `${fond(id, C.brume, C.blanc)}${repete(9, (i) => { const x = 60 + i * 34, y = 440 - i * 40; return `<g transform="translate(${x + (i % 2 ? 22 : -14)} ${y}) rotate(38) scale(${1.15 - i * .07})" fill="${i === 8 ? C.rouge : C.nuit}"><path d="M-17 8Q-20-8 0-10Q20-8 17 8Q8 20 0 12Q-8 20-17 8Z"/><ellipse cx="-20" cy="-14" rx="6" ry="8"/><ellipse cx="-7" cy="-23" rx="6" ry="9"/><ellipse cx="7" cy="-23" rx="6" ry="9"/><ellipse cx="20" cy="-14" rx="6" ry="8"/></g>`; })}`,
  towaki: () => `<rect width="400" height="480" fill="${C.ombre}"/>${cloison(20, 200)}<rect x="220" y="40" width="180" height="390" fill="${C.nuit}"/><g class="a-gauche">${place(296, 430, 4.6, voyageur(C.indigo))}</g><path d="M0 430H400V480H0Z" fill="#C9CDA6"/><path d="M0 40H400M0 430H400M220 40V430" stroke="${C.nuit}" stroke-width="10"/>`,
  ryozume: (id) => `${fond(id, C.brume, C.papier)}<rect y="430" width="400" height="50" fill="${C.mousse}"/>${perso(face(K("tate", "fourreau")), 200, 436, 1.15)}<g class="a-gauche">${mur(0, 104)}</g><g class="a-droite">${mur(296, 104)}</g>`,
  tanashita: () => `<rect width="400" height="480" fill="${C.brume}"/><rect y="420" width="400" height="60" fill="#C9CDA6"/>${perso(K("rampe", "saisie", { tete: -30 }), 190, 446, 1.2)}<path d="M0 210H400V236H0Z" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="4"/><path d="M40 236V430M360 236V430" stroke="${C.ombre}" stroke-width="14"/><g stroke="${C.nuit}" stroke-width="4"><path d="M60 210Q40 160 74 140H106Q140 160 120 210Z" fill="${C.bleu}"/><path d="M160 210V150H220V210Z" fill="${C.rouge}"/><path d="M250 210Q236 176 262 166H292Q318 176 304 210Z" fill="${C.paille}"/></g>`,
  tsuredachi: (id) => `${fond(id, C.eau, C.papier)}<path d="M150 480Q170 330 196 260H214Q250 340 300 480Z" fill="${C.paille}"/>${sapin(60, 330, 1.2, C.mousse)}${sapin(346, 320, 1, C.mousse)}<g class="a-approcher">${place(180, 440, 2.7, voyageur())}${place(256, 440, 2.7, voyageur(C.rouge))}</g>`,
  yukichigai: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 420H400V480H0Z" fill="${C.bleu}"/><path d="M-10 400Q200 270 410 400V424Q200 300-10 424Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="4"/><path d="M80 372V440M200 332V440M320 372V440" stroke="${C.nuit}" stroke-width="11"/><g class="a-gauche">${place(150, 340, 2.5, voyageur())}${fleche(96, 150, 176, 150, C.nuit, 8)}</g><g class="a-droite">${place(256, 342, 2.5, voyageur(C.bleu))}${fleche(306, 178, 226, 178, C.nuit, 8)}</g>`,
  somakuri: (id) => `${fond(id, C.brume, C.papier)}<g transform="translate(200 390) rotate(-90)">${sabre(270)}</g><g fill="none" stroke="${C.eau}" stroke-width="9" stroke-linecap="round"><path d="M90 340Q200 400 310 330M80 260Q200 320 320 240M110 180Q200 230 290 170"/></g><g class="a-tourner" style="transform-origin:200px 250px">${[[100, 330, .6], [300, 318, .7], [80, 238, .55], [322, 226, .6], [122, 158, .5], [262, 372, .55], [170, 292, .5]].map(([x, y, s]) => erable(x, y, s, C.rouge)).join("")}</g>`,
  sodome: (id) => `${fond(id, C.eau, C.papier)}<g class="a-droite">${repete(6, (i) => { const y = 180 + i * 46; return `<path d="M400 ${y}H176" stroke="${C.ombre}" stroke-width="6"/><path d="M148 ${y}L180 ${y - 11}V${y + 11}Z" fill="${C.nuit}"/>`; })}</g><g transform="translate(118 420) rotate(-90)">${sabre(300, C.rouge)}</g>`,
  sodesurigaeshi: (id) => `${fond(id, C.brume, C.papier)}<g class="a-gauche"><path d="M-10 130L170 170L204 390L90 404L70 270L-10 280Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="5" stroke-linejoin="round"/><path d="M170 170L204 390L182 393L148 166Z" fill="${C.blanc}"/><path d="M40 170l14 14-14 14-14-14zM100 220l14 14-14 14-14-14zM126 320l14 14-14 14-14-14z" fill="${C.eau}"/></g><g class="a-droite"><path d="M410 150L240 190L192 410L306 428L330 292L410 300Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="5" stroke-linejoin="round"/><path d="M240 190L192 410L214 413L262 186Z" fill="${C.blanc}"/><path d="M340 210l14 14-14 14-14-14zM290 260l14 14-14 14-14-14zM270 360l14 14-14 14-14-14z" fill="${C.paille}"/></g>`,
  kabezoe: (id) => `${fond(id, C.eau, C.papier)}<rect y="436" width="400" height="44" fill="${C.mousse}"/>${perso(face(K("pointes", "jodan")), 200, 440, 1.05)}${mur(0, 120)}${mur(280, 120)}`,
  ukenagashi: (id) => `${fond(id, C.indigo, C.brume)}<g stroke="${C.blanc}" stroke-width="5" stroke-linecap="round">${repete(22, (i) => { const x = (i * 71) % 390, y = (i * 47) % 150; return `<path d="M${x} ${y}l-7 34"/>`; })}</g><path d="M200 230V430Q200 456 176 450" fill="none" stroke="${C.nuit}" stroke-width="10" stroke-linecap="round"/><path d="M36 300Q90 170 200 160Q310 170 364 300Q330 280 296 300Q264 276 232 300Q200 276 168 300Q136 276 104 300Q70 280 36 300Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="5"/><path d="M200 160Q120 210 104 300M200 160Q176 220 168 300M200 160Q224 220 232 300M200 160Q280 210 296 300" fill="none" stroke="${C.nuit}" stroke-width="3"/><g class="a-fin">${[[30, 340], [18, 390], [370, 340], [384, 394]].map(([x, y]) => goutte(x, y, 10, 0, C.blanc)).join("")}</g>`,
  itomagoi: () => `<rect width="400" height="480" fill="${C.ombre}"/><rect x="150" y="70" width="250" height="330" fill="${C.paille}"/><circle class="a-lever" cx="270" cy="270" r="54" fill="${C.rouge}"/><path d="M150 330Q240 300 400 326V400H150Z" fill="${C.indigo}"/><path d="M146 66V400M0 66H400" stroke="${C.nuit}" stroke-width="12"/><rect x="-10" y="72" width="60" height="328" fill="${C.papier}"/><path d="M0 400H400V480H0Z" fill="#C9CDA6"/><path d="M0 400H400" stroke="${C.nuit}" stroke-width="8"/>${perso(POSES.salutAssis, 170, 452, 1.25)}`,

  /* Temps */
  kiawase: (id) => `${fond(id, C.brume, C.papier)}<path d="M80 300V390Q200 460 320 390V300Z" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="5"/><ellipse cx="200" cy="300" rx="120" ry="42" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="5"/>${repete(9, (i) => `<circle cx="${92 + i * 27}" cy="${340 + 34 * Math.sin((i + .5) / 9 * Math.PI)}" r="5" fill="${C.nuit}"/>`)}<g stroke="${C.nuit}" stroke-width="19" stroke-linecap="round"><path class="a-gauche" d="M40 130L168 288"/><path class="a-droite" d="M330 196L232 288"/></g><g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="7" stroke-linecap="round"><path d="M200 262V214M172 254L158 214M228 254L242 214"/></g>`,
  hazushi: (id) => `${fond(id, C.eau, C.papier)}<path d="M30 330H370" stroke="${C.nuit}" stroke-width="4"/>${repete(6, (i) => (i === 3 ? "" : `<circle cx="${50 + i * 60}" cy="330" r="20" fill="${C.indigo}"/>`))}<circle cx="230" cy="330" r="20" fill="${C.papier}" stroke="${C.nuit}" stroke-width="3" stroke-dasharray="6 6"/><g class="a-envol"><circle cx="256" cy="226" r="24" fill="${C.rouge}"/></g>`,
  kihazushi: (id) => `${fond(id, C.eau, C.papier)}<g class="a-gauche"><path d="M-10 190L70 206V290L-10 310Z" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="4"/>${poing(64, 206, .85)}<path d="M150 248Q176 246 184 270Q188 300 174 330M150 252Q170 262 166 300" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"/></g><g class="a-droite"><g transform="translate(400 0) scale(-1 1)"><path d="M-10 190L70 206V290L-10 310Z" fill="${C.bleu}" stroke="${C.nuit}" stroke-width="4"/>${poing(64, 206, .85)}<path d="M150 248Q172 246 178 280Q178 310 186 340M150 252Q162 270 158 310" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"/></g></g>`,
  kimusubi: (id) => `${fond(id, C.brume, C.papier)}<g fill="none" stroke-width="25"><g class="a-gauche"><path d="M-20 262H92M92 262A74 74 0 1 1 240 262A74 74 0 1 1 92 262" stroke="${C.nuit}" stroke-width="34"/><path d="M-20 262H92M92 262A74 74 0 1 1 240 262A74 74 0 1 1 92 262" stroke="${C.rouge}"/></g><g class="a-droite"><path d="M420 262H308M160 262A74 74 0 1 1 308 262A74 74 0 1 1 160 262" stroke="${C.nuit}" stroke-width="34"/><path d="M420 262H308M160 262A74 74 0 1 1 308 262A74 74 0 1 1 160 262" stroke="${C.bleu}"/></g><path d="M179 191A74 74 0 0 1 226 219" stroke="${C.nuit}" stroke-width="34"/><path d="M179 191A74 74 0 0 1 226 219" stroke="${C.rouge}"/></g>`,
  koboichi: (id) => `${fond(id, C.brume, C.papier)}<circle cx="200" cy="262" r="150" fill="${C.bleu}"/><path d="M200 112A150 150 0 0 0 200 412Z" fill="${C.rouge}"/><circle cx="200" cy="262" r="150" fill="none" stroke="${C.nuit}" stroke-width="6"/><g class="a-lever"><g transform="translate(206 372) rotate(-90)">${sabre(230)}</g></g>`,

  /* Notions */
  riai: (id) => `${fond(id, C.eau, C.papier)}<g class="a-gauche"><path d="M-10 190H190V230H250V310H190V350H-10Z" fill="${C.paille}" stroke="${C.nuit}" stroke-width="5"/><path d="M0 220H170M0 254H230M0 290H226M0 324H170" stroke="${C.ombre}" stroke-width="4"/></g><g class="a-droite"><path d="M410 190H202V218H264V322H202V350H410Z" fill="${C.ombre}" stroke="${C.nuit}" stroke-width="5"/><path d="M280 220H400M284 256H400M284 290H400M280 324H400" stroke="${C.nuit}" stroke-width="3" opacity=".5"/></g><circle class="a-fin" cx="226" cy="270" r="15" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="3"/>`,
  junjo: (id) => `${fond(id, C.brume, C.eau)}<path d="M0 170H400V480H0Z" fill="${C.bleu}"/><path d="M0 170Q100 130 200 160T400 150V176H0Z" fill="${C.mousse}"/>${[[190, 420, 76], [240, 340, 58], [180, 280, 44], [224, 232, 32], [190, 198, 22]].map(([x, y, r], i) => `<g class="a-fin"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .36}" fill="${i ? C.brume : C.rouge}" stroke="${C.nuit}" stroke-width="4"/></g>`).join("")}<path d="M30 260H100M310 300H380M40 400H90M320 420H370" stroke="${C.eau}" stroke-width="5" stroke-linecap="round"/>`,
  kihon: (id) => `${fond(id, C.eau, C.papier)}<g stroke="${C.nuit}" stroke-width="4"><path d="M200 60V110" stroke-width="7"/><path d="M160 150H240V390H160Z" fill="${C.papier}"/>${[[130, 52], [215, 70], [300, 88]].map(([y, l]) => `<path d="M200 ${y - 34}Q${200 + l * .7} ${y} ${200 + l + 24} ${y + 6}L${200 + l} ${y + 18}H${200 - l}L${200 - l - 24} ${y + 6}Q${200 - l * .7} ${y} 200 ${y - 34}Z" fill="${C.indigo}"/>`).join("")}</g><g class="a-lever" fill="${C.rouge}" stroke="${C.nuit}" stroke-width="4"><path d="M100 390H300V420H100ZM76 420H324V456H76Z"/><path d="M166 390V420M234 390V420M138 420V456M200 420V456M262 420V456"/></g>`,
  kantei: (id) => `${fond(id, C.brume, C.papier)}<g transform="rotate(-18 200 260)"><path d="M-40 240H440V292H-40Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="4"/><path d="M-40 274Q-20 262 0 274T40 274T80 274T120 274T160 274T200 274T240 274T280 274T320 274T360 274T400 274T440 274" fill="none" stroke="${C.eau}" stroke-width="5"/></g><g class="a-droite"><path d="M266 334L346 426" stroke="${C.ombre}" stroke-width="22" stroke-linecap="round"/><circle cx="204" cy="258" r="98" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="13"/><path d="M116 300Q134 248 156 280T200 258T244 246T292 224" fill="none" stroke="${C.eau}" stroke-width="13"/><path d="M116 300Q134 248 156 280T200 258T244 246T292 224" fill="none" stroke="${C.rouge}" stroke-width="4"/></g>`,
  shiken: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 270H400V480H0Z" fill="#C9CDA6"/><path d="M0 270H400" stroke="${C.ombre}" stroke-width="7"/>${perso(POSES.gardeMoyenne, 180, 356, .86)}<g class="a-lever">${[74, 200, 326].map((x) => place(x, 476, .66, dos())).join("")}</g>`,
  shizentai: (id) => `${fond(id, C.eau, C.papier)}${bambou(48, 26)}${bambou(330, 22)}<rect y="418" width="400" height="62" fill="${C.mousse}"/><g class="a-lever">${perso(POSES.debout, 196, 442, 1.12)}</g>`,
  yoyu: (id) => `${fond(id, C.brume, C.papier)}<path d="M0 390H400V480H0Z" fill="${C.ombre}"/><path d="M92 236H308Q304 392 236 402H164Q96 392 92 236Z" fill="${C.nuit}"/><ellipse cx="200" cy="238" rx="108" ry="28" fill="${C.indigo}" stroke="${C.nuit}" stroke-width="5"/><ellipse cx="200" cy="250" rx="76" ry="15" fill="${C.mousse}"/><path d="M100 290Q200 326 300 290" fill="none" stroke="${C.rouge}" stroke-width="6"/><g class="a-lever" fill="none" stroke="${C.eau}" stroke-width="8" stroke-linecap="round"><path d="M164 200Q144 170 166 142T160 90M206 196Q186 162 208 132T204 76M246 200Q228 172 248 146"/></g>`,
  kiai: (id) => `${fond(id, C.indigo, C.brume)}${plancher}${perso(POSES.gardeMoyenne, 128, 438, 1.05)}<g class="a-fin" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"><path d="M190 170Q216 220 190 272M228 146Q264 220 228 296M266 122Q312 220 266 320"/></g>`,
  kokyu: (id) => `${fond(id, C.eau, C.papier)}<path d="M0 170H400V480H0Z" fill="${C.bleu}"/><path d="M0 330Q120 280 210 340T400 320V480H0Z" fill="${C.paille}"/><path class="a-lever" d="M0 330Q120 280 210 340T400 320" fill="none" stroke="${C.blanc}" stroke-width="18" stroke-linecap="round"/><path d="M0 260Q100 226 200 262T400 250" fill="none" stroke="${C.eau}" stroke-width="9"/><g class="a-fin">${fleche(120, 250, 120, 400, C.rouge, 11)}${fleche(286, 410, 286, 226, C.nuit, 11)}</g>`,
  seikatanden: (id) => `${fond(id, C.brume, C.papier)}<rect y="400" width="400" height="80" fill="#C9CDA6"/>${perso(face(POSES.assis), 200, 440, 1.75)}<circle class="a-grandir" cx="200" cy="330" r="22" fill="${C.rouge}" stroke="${C.paille}" stroke-width="7"/>`,
  misogi: (id) => `${fond(id, C.indigo, C.eau)}<path d="M0 0H110V480H0ZM400 0H292V480H400Z" fill="${C.nuit}"/><path d="M110 0H292V420H110Z" fill="${C.eau}"/><path d="M136 0V260M168 0V200M200 0V190M232 0V200M264 0V260M136 300V420M264 300V420" stroke="${C.blanc}" stroke-width="8" stroke-linecap="round"/>${perso(face(POSES.assis), 200, 430, 1.3)}<path class="a-fin" d="M150 300Q160 256 200 246Q240 256 250 300" fill="none" stroke="${C.blanc}" stroke-width="7" stroke-linecap="round"/><path d="M0 424Q200 400 400 424V480H0Z" fill="${C.bleu}"/><path d="M60 446H170M220 456H330" stroke="${C.blanc}" stroke-width="5" stroke-linecap="round"/>`,
  seitodo: (id) => `${fond(id, C.brume, C.mousse)}<path d="M0 130Q200 170 400 120V430Q200 470 0 420Z" fill="${C.bleu}"/><g class="a-gauche" fill="none" stroke="${C.blanc}" stroke-width="7" stroke-linecap="round"><path d="M0 190Q110 170 200 178T400 176M0 250Q60 230 104 210Q200 150 300 214Q340 240 400 230M0 340Q70 350 110 376Q200 420 296 372Q340 346 400 350M0 392Q180 440 400 392"/></g><path d="M112 320Q104 230 180 216Q280 206 294 290Q300 350 210 354Q124 356 112 320Z" fill="${C.nuit}"/><path d="M150 262Q180 236 222 240" fill="none" stroke="${C.bleu}" stroke-width="8" stroke-linecap="round"/>`,
  kokoro: (id) => `${fond(id, C.nuit, C.indigo)}<circle cx="200" cy="290" r="170" fill="${C.paille}" opacity=".18"/><path d="M200 40V110" stroke="${C.ombre}" stroke-width="7"/><path d="M130 110H270L300 150H100Z" fill="${C.nuit}" stroke="${C.ombre}" stroke-width="5"/><path d="M112 150H288V400H112Z" fill="${C.papier}" stroke="${C.nuit}" stroke-width="9"/><path class="a-grandir" d="M200 210Q250 290 226 336Q200 366 174 336Q150 290 200 210Z" fill="${C.rouge}"/><path d="M200 270Q222 310 210 334Q200 344 190 334Q178 310 200 270Z" fill="${C.paille}"/><path d="M170 150V400M230 150V400" stroke="${C.nuit}" stroke-width="4" opacity=".35"/><path d="M96 400H304V424H96Z" fill="${C.nuit}" stroke="${C.ombre}" stroke-width="4"/>`,
  metsuke: (id) => `<rect width="400" height="480" fill="${C.peau}"/><path d="M0 0H400V96Q200 60 0 96Z" fill="${C.nuit}"/>${[104, 296].map((x) => `<path d="M${x - 72} 196Q${x} 150 ${x + 72} 196" fill="none" stroke="${C.nuit}" stroke-width="13" stroke-linecap="round"/><path d="M${x - 80} 270Q${x} 212 ${x + 80} 270Q${x} 314 ${x - 80} 270Z" fill="${C.blanc}" stroke="${C.nuit}" stroke-width="6"/><circle cx="${x}" cy="264" r="35" fill="${C.nuit}"/><path class="a-fin" d="M${x - 25} 280L${x} 242L${x + 25} 280Z" fill="${C.eau}"/><path d="M${x - 8} 254L${x} 242L${x + 8} 254Z" fill="${C.blanc}"/>`).join("")}<path d="M190 290Q176 356 188 366Q200 376 214 366" fill="none" stroke="${C.ombre}" stroke-width="6" stroke-linecap="round"/><path d="M150 426Q200 438 250 426" fill="none" stroke="${C.rouge}" stroke-width="9" stroke-linecap="round"/>`,
  kime: (id) => `${fond(id, C.ombre, C.ombre)}<path d="M50 60H350V480H50Z" fill="${C.papier}" stroke="${C.nuit}" stroke-width="4"/><path d="M110 120V300M150 120V250M190 120V280" stroke="${C.nuit}" stroke-width="10" stroke-linecap="round"/><g class="a-poser"><rect x="190" y="310" width="110" height="110" rx="8" fill="${C.rouge}"/><path d="M212 334H278V396H212ZM245 334V396M212 365H278" fill="none" stroke="${C.papier}" stroke-width="8"/></g><g class="a-fin" stroke="${C.nuit}" stroke-width="6" stroke-linecap="round"><path d="M172 296L158 282M318 296L332 282M172 434L158 448M318 434L332 448"/></g>`,
};

/** `titre` décrit l'image aux lecteurs d'écran ; vide = image décorative. */
export function dessiner(mot, titre = mot.dessin) {
  const id = `d${++compteur}`; // identifiants uniques : le même dessin peut apparaître deux fois
  const a11y = titre ? `role="img" aria-label="${titre}"` : `aria-hidden="true"`;
  return `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" ${a11y}>${DESSINS[mot.page ?? mot.id](id)}</svg>`;
}
