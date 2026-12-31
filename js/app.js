import { MOTS, RUBRIQUES, SERIES, SOURCE } from "./mots.js";
import { DESSINS, dessiner } from "./dessins.js";
import { dessinerFigure } from "./figure.js";
import { GESTES } from "./gestes.js";
import { monterGeste, vignette } from "./lecteur.js";
import { aplatir, chercher, chercherDefinitions, citations, normaliser, parLettre, sections } from "./glossaire.js";

const NOM = "Muso Shinden Ryu no Yôgoshû";
const vue = document.querySelector("main");
const TERMES = aplatir(MOTS);
const trouver = (page) => TERMES.find((t) => t.page === page);
const adresse = (rubrique) => `#/rubrique/${normaliser(rubrique)}`;
// Le dessin d'abord : dans une série, les gestes se ressemblent trop.
const image = (t) => (DESSINS[t.page] ? dessiner(t, "") : vignette(GESTES[t.page], ""));

/* --- Prononciation : voix japonaise de l'appareil --- */
const synthese = window.speechSynthesis;
const voixJaponaise = () => synthese?.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("ja"));
synthese?.getVoices(); // certains navigateurs ne chargent la liste qu'au premier appel

function ecouter(mot, sortie) {
  const voix = voixJaponaise();
  if (!voix) {
    sortie.textContent = "Cet appareil n’a pas de voix japonaise. Tu peux en ajouter une dans ses réglages de synthèse vocale. En attendant, lis la prononciation écrite.";
    return;
  }
  sortie.textContent = "";
  synthese.cancel();
  const parole = new SpeechSynthesisUtterance(mot.kana);
  parole.voice = voix;
  parole.lang = "ja-JP";
  parole.rate = 0.8;
  synthese.speak(parole);
}

/* --- Éléments communs --- */
const recherche = () => `<form class="recherche" role="search"><label for="q">Chercher un mot japonais ou français</label>
  <div><input id="q" type="search" placeholder="seiza, salut, 礼" autocomplete="off" spellcheck="false">
  <button type="submit" aria-label="Chercher"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6.5 6.5"/></svg></button></div></form>`;

/** Une estampe de la série. Le cartouche passe à gauche sur un geste, pour ne pas cacher la lame. */
const estampe = (t) => `<li><a href="#/mot/${t.page}">
  <span class="feuille">${image(t)}<span class="cartouche${DESSINS[t.page] ? "" : " gauche"}" lang="ja">${t.kanji}</span></span>
  <strong>${t.numero ? `<span class="numero">${t.numero}</span> ` : ""}${t.romaji}</strong><span class="def">${t.sens}</span></a></li>`;
const estampes = (termes) => `<ul class="estampes">${termes.map(estampe).join("")}</ul>`;

/* --- Accueil --- */
/** Le soleil du logo, tranché, derrière un pratiquant. */
const soleil = () => `<svg class="soleil" viewBox="0 0 600 600" aria-hidden="true">
  <defs><clipPath id="soleil-haut"><path d="M0-40H640V470L0 90Z"/></clipPath><clipPath id="soleil-bas"><path d="M0 104L640 484V640H0Z"/></clipPath></defs>
  <g class="haut"><circle cx="300" cy="300" r="225" fill="#C22F17" clip-path="url(#soleil-haut)" transform="translate(7 -9)"/></g>
  <g class="bas"><circle cx="300" cy="300" r="225" fill="#C22F17" clip-path="url(#soleil-bas)" transform="translate(-7 9)"/></g>
  <path d="M-1600 600C-900 470-300 530 300 534S900 600 1600 520V680H-1600Z" fill="#14263F"/>
  <g transform="translate(262 556) scale(1.42) translate(-208 -412)">${dessinerFigure(GESTES.kesagiri.cle)}</g></svg>`;

function accueil() {
  vue.innerHTML = `
    <section class="scene">
      <div class="scene-texte">
        <h1 tabindex="-1">${NOM}</h1>
        <p>Les mots et les katas du iaidô, avec leurs kanji, leur sens et le geste en mouvement.</p>
        ${recherche()}
      </div>
      ${soleil()}<span class="verticale" lang="ja" aria-hidden="true">夢想神伝流</span>
    </section>
    <nav class="paravent" aria-label="Rubriques">
      ${RUBRIQUES.map((r) => `<a class="panneau" href="${adresse(r.nom)}">
        <span class="feuille">${image(trouver(r.image))}<span class="signe" lang="ja" aria-hidden="true">${r.signe}</span></span>
        <span class="nom">${r.nom}</span><span class="contenu">${r.contenu}</span></a>`).join("")}
    </nav>
    <footer class="pied">
      <p class="installer">Une fois ouvert, le site marche aussi sans réseau. Pour l’avoir parmi tes applications, ouvre le menu du navigateur et choisis « Ajouter à l’écran d’accueil », ou « Installer » sur ordinateur.</p>
      <p>D’après le <a href="${SOURCE.url}" target="_blank" rel="noopener">${SOURCE.nom}</a>. Définitions reformulées, en attente de relecture par un professeur.</p>
    </footer>`;
  vue.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    location.hash = `#/alpha/${encodeURIComponent(vue.querySelector("input").value)}`;
  };
  return "Accueil";
}

/* --- Une rubrique --- */
function rubrique(id) {
  const r = RUBRIQUES.find((x) => normaliser(x.nom) === id);
  if (!r) return accueil();
  vue.innerHTML = `
    <nav class="bandeau" aria-label="Rubriques">${RUBRIQUES.map((x) => `<a href="${adresse(x.nom)}"${x === r ? ' aria-current="page"' : ""}>${x.nom}</a>`).join("")}</nav>
    <div class="serie">
      <header class="serie-titre"><span lang="ja" aria-hidden="true">${r.signe}</span><div><h1 tabindex="-1">${r.nom}</h1><p>${r.contenu}</p></div></header>
      ${sections(TERMES, r.nom, SERIES).map(({ titre, termes }) => `<section>${titre ? `<h2>${titre}</h2>` : ""}${estampes(termes)}</section>`).join("")}
    </div>`;
  const bandeau = vue.querySelector(".bandeau"), actif = bandeau.querySelector("[aria-current]");
  bandeau.scrollLeft = actif.offsetLeft - (bandeau.clientWidth - actif.offsetWidth) / 2;
  return r.nom;
}

/* --- Fiche d'un mot --- */
function fiche(id) {
  const mot = trouver(id);
  if (!mot) return accueil();
  const geste = GESTES[id], famille = TERMES.filter((t) => t.id === mot.id && t.page !== id);
  const suite = sections(TERMES, mot.rubrique, SERIES).flatMap((s) => s.termes), rang = suite.findIndex((t) => t.page === id);
  const { numero, serie } = suite[rang];
  const vers = (t, sens) => (t ? `<a class="${sens}" rel="${sens}" href="#/mot/${t.page}"><span>${sens === "prev" ? "Précédent" : "Suivant"}</span><strong>${t.romaji}</strong></a>` : "");
  const definition = citations(mot, TERMES).map((c) => (c.page ? `<a href="#/mot/${c.page}">${c.texte}</a>` : c.texte)).join("");

  vue.innerHTML = `
    <article class="fiche">
      <div class="visuel">
        <div class="image anime">${geste ? "" : dessiner(mot)}</div>
        ${geste ? `<div class="barre"></div>` : `<button class="rejouer" type="button">Rejouer</button>`}
      </div>
      <div class="texte">
        <p class="retour"><a href="${adresse(mot.rubrique)}">${mot.rubrique}</a>${numero ? `<span>${serie || "Kata"} ${numero}</span>` : ""}</p>
        <h1 tabindex="-1" style="--l:${Math.max(...mot.romaji.split(/[ -]/).map((m) => m.length))}">${mot.romaji}</h1>
        <p class="sens">${mot.sens}</p>
        <div class="ecoute"><button class="bouton" type="button" data-ecouter>Écouter</button><span>Se dit « ${mot.dire} »</span><p class="etat" role="status"></p></div>
        <p class="definition">${definition}</p>
        <ul class="kanji" style="--n:${mot.kanji.length}" aria-label="Sens de chaque partie du mot">
          ${mot.morceaux.map(([k, s]) => `<li><b lang="ja">${k}</b><span>${s}</span></li>`).join("")}
        </ul>
        <div class="suite">
          ${geste ? `<section class="geste"></section>` : ""}
          ${geste && DESSINS[id] ? `<section class="souvenir"><h2>Pour t’en souvenir</h2>${dessiner(mot, "")}<p>${mot.dessin}</p></section>` : ""}
          <section><h2>Les mots voisins</h2>${estampes(famille)}</section>
          <p class="note">${mot.verifie ? "" : "Cette fiche n’a pas encore été relue par un professeur. "}D’après le <a href="${SOURCE.url}" target="_blank" rel="noopener">${SOURCE.nom}</a>, définition reformulée.</p>
          <nav class="parcours" aria-label="${mot.rubrique}">${vers(suite[rang - 1], "prev")}${vers(suite[rang + 1], "next")}</nav>
        </div>
      </div>
    </article>`;

  const cadre = vue.querySelector(".image");
  if (geste) monterGeste(cadre, vue.querySelector(".barre"), vue.querySelector(".geste"), geste, mot.romaji);
  else vue.querySelector(".rejouer").onclick = () => { cadre.innerHTML = dessiner(mot); }; // un nouveau SVG relance les animations
  vue.querySelector("[data-ecouter]").onclick = () => ecouter(mot, vue.querySelector(".etat"));
  return mot.romaji;
}

/* --- De A à Z, et résultats de recherche --- */
const groupe = ([titre, termes]) => `<section class="groupe"><h2 tabindex="-1">${titre}</h2><ul>${termes.map((t) => `<li><a href="#/mot/${t.page}"><strong>${t.romaji}</strong><span lang="ja">${t.kanji}</span><span class="def">${t.sens}</span></a></li>`).join("")}</ul></section>`;

function resultats(requete) {
  const noms = chercher(TERMES, requete), definitions = chercherDefinitions(TERMES, requete).filter((t) => !noms.includes(t));
  const total = noms.length + definitions.length;
  return {
    etat: total ? `${total} ${total > 1 ? "mots trouvés" : "mot trouvé"}` : "Aucun mot trouvé. Essaie une autre orthographe ou un mot français.",
    groupes: [["Dans le nom ou le sens", noms], ["Dans la définition", definitions]].filter(([, termes]) => termes.length),
  };
}

function alpha(requete = "") {
  vue.innerHTML = `<div class="alpha"><h1 tabindex="-1">De A à Z</h1>${recherche()}<div class="lettres" role="group" aria-label="Aller à la lettre"></div><p role="status"></p><div class="resultats"></div></div>`;
  const champ = vue.querySelector("input"), lettres = vue.querySelector(".lettres"), liste = vue.querySelector(".resultats");
  const montrer = () => {
    const cherche = champ.value.trim() !== "";
    const { etat, groupes } = cherche ? resultats(champ.value) : { etat: "", groupes: parLettre(TERMES) };
    vue.querySelector("[role=status]").textContent = etat;
    lettres.innerHTML = cherche ? "" : groupes.map(([l]) => `<button type="button">${l}</button>`).join("");
    liste.classList.toggle("trouves", cherche);
    liste.innerHTML = groupes.map(groupe).join("");
    const titres = liste.querySelectorAll("h2");
    lettres.querySelectorAll("button").forEach((b, i) => { b.onclick = () => { titres[i].scrollIntoView(); titres[i].focus({ preventScroll: true }); }; });
  };
  champ.value = new URLSearchParams(`q=${requete}`).get("q"); // décode sans jamais lever d'erreur
  champ.oninput = () => {
    montrer();
    history.replaceState(null, "", `#/alpha/${encodeURIComponent(champ.value)}`); // la recherche survit à un retour ou à un rechargement
    courante = location.hash;
  };
  vue.querySelector("form").onsubmit = (e) => e.preventDefault(); // la liste se filtre pendant la frappe
  montrer();
  return "De A à Z";
}

/* --- Routage --- */
const VUES = { rubrique, mot: fiche, alpha };
const quittees = new Map(); // adresse quittée : hauteur et lien suivi, pour y revenir au même endroit
let courante = null, parLien = false;
history.scrollRestoration = "manual"; // sinon le navigateur défile avant que la page soit réaffichée
addEventListener("pagehide", () => { history.scrollRestoration = "auto"; }); // au rechargement, c'est lui qui s'en charge
addEventListener("pageshow", () => { history.scrollRestoration = "manual"; });

function afficher() {
  synthese?.cancel();
  const premiere = courante === null, retour = parLien ? null : quittees.get(location.hash);
  if (!premiere) quittees.set(courante, { hauteur: scrollY, lien: location.hash });
  courante = location.hash;
  parLien = false;

  const [, page, id] = courante.split("/");
  const titre = (VUES[page] ?? accueil)(id);
  document.title = titre === "Accueil" ? NOM : `${titre} – ${NOM}`;
  for (const a of document.querySelectorAll(".entete nav a")) {
    if (a.getAttribute("href") === (page === "alpha" ? "#/alpha" : "#/")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  if (premiere) return;
  scrollTo(0, retour?.hauteur ?? 0);
  (retour && vue.querySelector(`a[href="${CSS.escape(retour.lien)}"]`) || vue.querySelector("h1")).focus({ preventScroll: true });
}
addEventListener("hashchange", afficher);
// Un lien ouvre la page en haut ; le bouton Retour la rouvre là où on l'avait laissée.
document.addEventListener("click", (e) => {
  const lien = e.target.closest("a[href^='#/']");
  if (!lien || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (lien.getAttribute("href") === location.hash) scrollTo(0, 0); // déjà sur cette page : l'adresse ne change pas
  else parLien = true;
});
afficher();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
