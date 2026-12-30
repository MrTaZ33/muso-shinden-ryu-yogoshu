// Estampes en SVG. Repère commun : 400 × 480. Le coin haut droit reste calme (cartouche).
// L'état dessiné est l'état FINAL : les animations CSS (classes a-*) ne définissent que le départ,
// donc sans animation l'image reste complète et juste.

const C = {
  papier: "#E8EAE0", brume: "#CBD6D3", eau: "#8FB0B8", bleu: "#3F6C88", indigo: "#1F3A5F",
  nuit: "#14263F", rouge: "#C22F17", paille: "#D8B566", ombre: "#A98842", peau: "#E9CDAE",
  mousse: "#8E9C74", blanc: "#F7F7F0",
};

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

function goutte(x, y, r, a) {
  return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${-r * 2}Q${r * 1.3} 0 0 ${r}Q${-r * 1.3} 0 0 ${-r * 2}Z" fill="${C.rouge}"/></g>`;
}

export const DESSINS = {
  seiza: (id) => `${fond(id, C.brume, C.papier)}
    <g stroke="${C.ombre}" stroke-width="5" fill="${C.blanc}"><rect x="28" y="70" width="112" height="270"/><rect x="140" y="70" width="112" height="270"/></g>
    <path d="M65 70V340M102 70V340M177 70V340M215 70V340M28 137H252M28 205H252M28 272H252" stroke="${C.ombre}" stroke-width="2"/>
    <rect y="340" width="400" height="140" fill="${C.mousse}"/><path d="M0 340H400M0 372H400M0 404H400M0 436H400M0 468H400" stroke="#7C8A63" stroke-width="2"/>
    <ellipse cx="212" cy="418" rx="142" ry="13" fill="#6F7D57"/>
    <g class="a-pose">
      <path d="M60 322L296 268" stroke="${C.nuit}" stroke-width="11" stroke-linecap="round"/>
      <path d="M96 414Q72 408 84 392Q104 356 150 336L240 330Q312 350 326 396Q330 416 314 418H100Z" fill="${C.nuit}"/>
      <path d="M150 384Q222 366 312 392M132 398Q210 386 300 408" fill="none" stroke="${C.bleu}" stroke-width="2.5"/>
      <path d="M142 346L152 226Q160 192 198 190Q232 194 236 230L244 344Z" fill="${C.indigo}"/>
      <path d="M190 190L222 250L226 194Z" fill="${C.blanc}"/><path d="M196 190L224 252L240 300" fill="none" stroke="${C.nuit}" stroke-width="3"/>
      <path d="M143 322L244 318L245 340L141 344Z" fill="${C.rouge}"/>
      ${tete(200, 156)}
      <path d="M184 222Q160 280 196 312L262 364" fill="none" stroke="${C.nuit}" stroke-width="42" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M184 222Q160 280 196 312L262 364" fill="none" stroke="${C.indigo}" stroke-width="37" stroke-linejoin="round" stroke-linecap="round"/>
      <ellipse cx="278" cy="374" rx="17" ry="10" transform="rotate(24 278 374)" fill="${C.peau}"/>
      <g transform="translate(296 268) rotate(-13)"><rect x="-4" y="-13" width="7" height="26" rx="3" fill="${C.ombre}"/><rect x="3" y="-6" width="56" height="12" rx="4" fill="${C.nuit}"/><path d="M12 0l5-3 5 3-5 3zM28 0l5-3 5 3-5 3zM44 0l5-3 5 3-5 3z" fill="${C.papier}"/></g>
    </g>`,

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
};

/** `titre` décrit l'image aux lecteurs d'écran ; vide = image décorative. */
export function dessiner(mot, titre = mot.dessin) {
  const id = `d${++compteur}`; // identifiants uniques : le même dessin peut apparaître deux fois
  const a11y = titre ? `role="img" aria-label="${titre}"` : `aria-hidden="true"`;
  return `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" ${a11y}>${DESSINS[mot.id](id)}</svg>`;
}
