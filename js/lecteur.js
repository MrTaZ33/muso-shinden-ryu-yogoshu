// Lecteur de geste : lecture, pause, ralenti, étape par étape, de profil ou de face.
// Les gestes s'affichent en 3D (js/volume.js) ; le dessin à plat reste le secours.
import { C } from "./couleurs.js";
import { dessinerFigure, melanger, VUES } from "./figure.js";

const HAUTEUR = 13; // hauteur de la vue, en degrés (la même que le dessin)
const DUREE = 750, ARRET = 450; // par pose, et à la fin de chaque étape (ms)
/** Départ et arrivée en douceur, sans marquer d'arrêt aux poses intermédiaires. */
const doux = (k, debut, fin) => (debut && fin ? k * k * (3 - 2 * k) : debut ? k * k : fin ? 1 - (1 - k) ** 2 : k);

const DECOR = `<path d="M-800-400H1200V336H-800Z" fill="${C.papier}"/><path d="M-800-400H1200V96H-800Z" fill="${C.brume}" opacity=".6"/>
  <path d="M-800 336H1200V900H-800Z" fill="#C9CDA6"/><path d="M-800 336H1200" stroke="${C.ombre}" stroke-width="6"/><path d="M-800 356H1200M-800 378H1200M-800 402H1200M-800 428H1200M-800 456H1200" stroke="#BCC196" stroke-width="2"/>`;

/** Cadrage : pieds en bas de l'image ; `zoom` plus petit quand il faut de la place (deux personnes, déplacement). */
const repere = ({ zoom = 1.2 }) => `transform="translate(205 410) scale(${zoom}) translate(-208 -412)"`;

/** Image fixe d'un geste : sa pose la plus parlante. */
export const vignette = (geste, titre) => `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" ${titre ? `role="img" aria-label="${titre}"` : 'aria-hidden="true"'}>${DECOR}<g ${repere(geste)}>${dessinerFigure(geste.cle)}</g></svg>`;

/** Installe le lecteur : `scene` (image), `barre` (légende et commandes), `liste` (versions et étapes). */
export function monterGeste(scene, barre, liste, geste, titre) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let version = 0, etape = 0, pose, angle = VUES.profil, file = [], lecture = false, ralenti = false, boucle = 0;
  let vise = angle, hauteur = HAUTEUR, viseHaut = hauteur, zoom = 1, volume = null, attente = true, cadres = []; // `volume` : fonction qui dessine en 3D, une fois prête ; `attente` : on ne sait pas encore si elle l'est

  const dessin = `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${titre} : geste animé, décrit étape par étape">${DECOR}<g class="figure" ${repere(geste)}></g></svg>`;
  scene.innerHTML = dessin;
  // Toutes les légendes sont empilées, une seule visible : la plus longue fixe la hauteur, le bloc ne bouge jamais.
  barre.innerHTML = `<p class="legende">${geste.versions.map((v, i) => v.etapes.map((e, j) => `<span data-l="${i}-${j}"><b>${j + 1}/${v.etapes.length}</b> ${e.texte}</span>`).join("")).join("")}</p>
    <div class="commandes">
      <button type="button" data-a="avant" aria-label="Étape précédente">‹</button>
      <button type="button" data-a="lire" class="lire"></button>
      <button type="button" data-a="apres" aria-label="Étape suivante">›</button>
      <button type="button" data-a="ralenti" aria-pressed="false">Ralenti</button>
      <details><summary>Vue</summary><div class="vues">
      <button type="button" data-vue="${VUES.profil}">Profil</button><button type="button" data-vue="${VUES.face}">Face</button><button type="button" data-vue="90">Dos</button>
      <button type="button" data-vue="dessus">Dessus</button><button type="button" data-a="moins" aria-label="Éloigner">−</button><button type="button" data-a="plus" aria-label="Rapprocher">+</button>
      <button type="button" data-a="dessin" aria-pressed="false">Dessin à plat</button>
      </div></details>
    </div>`;
  const bouton = (a) => barre.querySelector(`[data-a=${a}]`);
  const etapes = () => geste.versions[version].etapes;
  const montrer = () => { if (attente) return; if (volume) volume(pose, angle, hauteur, zoom, cadres[version]); else scene.querySelector(".figure").innerHTML = dessinerFigure(pose, angle); };

  function legende() {
    barre.querySelectorAll(".legende span").forEach((s) => s.classList.toggle("vue", s.dataset.l === `${version}-${etape}`));
    liste.querySelectorAll("ol button").forEach((b, i) => (i === etape ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    bouton("avant").disabled = etape === 0;
    bouton("apres").disabled = etape === etapes().length - 1;
    bouton("lire").textContent = lecture ? "Pause" : "Lire";
  }

  /** Poses à parcourir pour rejouer les étapes `de` à `a` incluses. */
  const trajet = (de, a) => etapes().slice(de, a + 1).flatMap((e, i) => e.poses.map((p, j) => ({ pose: p, etape: de + i, debut: j === 0, fin: j === e.poses.length - 1 })));

  function animer() {
    cancelAnimationFrame(boucle);
    let depart = pose, debut = null;
    const image = (t) => {
      if (!scene.isConnected) return; // la page a changé
      debut ??= t;
      const tourne = Math.abs(vise - angle) + Math.abs(viseHaut - hauteur) > .5, part = tourne && !calme ? .16 : 1;
      angle += (vise - angle) * part; hauteur += (viseHaut - hauteur) * part;
      const but = file[0];
      if (but) {
        if (but.etape !== etape) { etape = but.etape; legende(); }
        const lenteur = ralenti ? 2.6 : 1, duree = DUREE * (but.pose.vite ? .45 : but.pose.lent ? 1.8 : 1), k = Math.min(1, (t - debut) / (duree * lenteur));
        pose = melanger(depart, but.pose, calme ? 1 : doux(k, but.debut, but.fin));
        if (calme || t - debut >= (duree + (but.fin ? ARRET : 0)) * lenteur) { file.shift(); depart = pose; debut = t; }
      } else if (lecture) { lecture = false; legende(); }
      montrer();
      if (file.length || lecture || tourne) boucle = requestAnimationFrame(image);
    };
    boucle = requestAnimationFrame(image);
  }

  function lire() {
    const derniere = etapes().length - 1;
    if (etape === derniere && !file.length) { etape = 0; pose = etapes()[0].poses.at(-1); }
    file = trajet(etape + (file.length ? 0 : 1), derniere);
    lecture = true; legende(); animer();
  }
  function aller(n) {
    // Vers l'avant d'un pas : on joue le geste. Sinon on rejoint directement la position.
    file = n === etape + 1 ? trajet(n, n) : [{ pose: etapes()[n].poses.at(-1), etape: n, debut: true, fin: true }];
    lecture = false; etape = n; legende(); animer();
  }
  function choisir(v) {
    version = v; etape = 0; file = []; pose = etapes()[0].poses.at(-1);
    liste.innerHTML = `<h2>Le geste, étape par étape</h2>
      ${geste.versions.length > 1 ? `<div class="choix" role="group" aria-label="Version du geste">${geste.versions.map((x, i) => `<button type="button" aria-pressed="${i === v}">${x.nom}</button>`).join("")}</div>` : ""}
      <ol class="etapes">${etapes().map((e) => `<li><button type="button">${e.texte}</button></li>`).join("")}</ol>`;
    liste.querySelectorAll(".choix button").forEach((b, i) => { b.onclick = () => { choisir(i); liste.querySelectorAll(".choix button")[i].focus(); }; });
    liste.querySelectorAll("ol button").forEach((b, i) => { b.onclick = () => aller(i); });
    montrer();
    if (calme) legende(); else lire();
  }

  bouton("avant").onclick = () => aller(etape - 1);
  bouton("apres").onclick = () => aller(etape + 1);
  bouton("lire").onclick = () => { if (lecture) { lecture = false; cancelAnimationFrame(boucle); legende(); } else lire(); };
  bouton("ralenti").onclick = (e) => { ralenti = !ralenti; e.currentTarget.setAttribute("aria-pressed", ralenti); if (file.length && lecture) animer(); };
  /** Tourne la vue en douceur, sans interrompre le geste. */
  const orienter = (a, h) => { vise = a; viseHaut = h; if (!lecture && !file.length) animer(); };
  choisir(0);
  installerVolume();

  async function installerVolume() {
    const vues = barre.querySelector(".vues"), immobile = () => !lecture && !file.length;
    const zoomer = (f) => { zoom = Math.min(3.2, Math.max(.8, zoom * f)); if (immobile()) montrer(); };
    const entrer = async () => {
      const { monterVolume, cadrer } = await import("./volume.js");
      if (!scene.isConnected) return;
      cadres = geste.versions.map((v) => cadrer(v.etapes.flatMap((x) => x.poses)));
      attente = false;
      volume = monterVolume(scene, titre, {
        redessiner: montrer, zoomer,
        tourner: (dx, dy) => { angle = vise = angle + dx * .5; hauteur = viseHaut = Math.min(88, Math.max(2, hauteur + dy * .35)); if (immobile()) montrer(); },
      });
      montrer();
    };
    vues.querySelectorAll("[data-vue]").forEach((b) => { b.onclick = () => {
      const dessus = b.dataset.vue === "dessus", a = dessus ? angle : Number(b.dataset.vue);
      orienter(angle + ((a - angle + 540) % 360 + 360) % 360 - 180, dessus ? 80 : HAUTEUR); // par le plus court chemin
    }; });
    try { await entrer(); } catch (erreur) {
      console.warn("3D indisponible, le dessin la remplace.", erreur);
      volume = null; attente = false; scene.innerHTML = dessin; montrer();
      vues.querySelectorAll("[data-vue=dessus], [data-a]").forEach((b) => { b.hidden = true; });
      return;
    }
    bouton("plus").onclick = () => zoomer(1.25);
    bouton("moins").onclick = () => zoomer(.8);
    bouton("dessin").onclick = async (e) => {
      const b = e.currentTarget, versDessin = !!volume;
      b.setAttribute("aria-pressed", versDessin);
      if (versDessin) { volume = null; scene.innerHTML = dessin; montrer(); } else await entrer();
      for (const x of vues.querySelectorAll("[data-vue=dessus], [data-a=plus], [data-a=moins]")) x.disabled = versDessin;
    };
  }
}
