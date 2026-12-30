import { MOTS, SOURCE } from "./mots.js";
import { DESSINS, dessiner } from "./dessins.js";
import { GESTES } from "./gestes.js";
import { monterGeste, vignette } from "./lecteur.js";
import { aplatir, chercher, grouper } from "./glossaire.js";

const NOM = "Muso Shinden Ryu no Yôgoshû";
const vue = document.querySelector("main");
const TERMES = aplatir(MOTS);
const COMPLETS = TERMES.filter((t) => t.definition);
// Le dessin d'abord : dans une liste, les gestes se ressemblent trop.
const image = (t, titre = t.dessin) => (DESSINS[t.page] ? dessiner(t, titre) : vignette(GESTES[t.page], titre));

/* --- Prononciation : voix japonaise de l'appareil --- */
const synthese = window.speechSynthesis;
const voixJaponaise = () => synthese?.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("ja"));
synthese?.getVoices(); // certains navigateurs ne chargent la liste qu'au premier appel

function ecouter(mot, sortie) {
  const voix = voixJaponaise();
  if (!voix) {
    sortie.textContent = "Cet appareil n’a pas de voix japonaise. Tu peux en ajouter une dans ses réglages de synthèse vocale. En attendant, fie-toi à la prononciation écrite.";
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

/* --- Vues --- */
function fiche(mot) {
  const geste = GESTES[mot.page], famille = TERMES.filter((t) => t.id === mot.id && t !== mot);
  vue.innerHTML = `
    <article class="fiche">
      <div class="visuel">
        <div class="estampe estampe-principale">
          <div class="image anime">${geste ? "" : dessiner(mot)}</div>
          <span class="cartouche" lang="ja" aria-hidden="true">${mot.kanji}</span>
          ${geste ? "" : `<button class="rejouer" type="button">Rejouer</button>`}
        </div>
        ${geste ? `<div class="barre"></div>` : ""}
      </div>
      <div class="contenu">
        <p class="rubrique">${mot.rubrique}</p>
        <h1 class="nom" tabindex="-1">${mot.romaji}</h1>
        <p class="sens">${mot.sens}</p>
        <div class="ecoute">
          <button class="bouton" type="button" data-ecouter>Écouter</button>
          <span>Se dit « ${mot.dire} »</span>
          <p class="etat" role="status"></p>
        </div>
        <p>${mot.definition}</p>
        <ul class="morceaux" aria-label="Sens de chaque partie du mot">
          ${mot.morceaux.map(([k, s]) => `<li><b lang="ja">${k}</b><span>${s}</span></li>`).join("")}
        </ul>
        ${geste ? `<section class="geste"></section>` : ""}
        ${geste && DESSINS[mot.page] ? `<section class="souvenir"><h2>Pour t’en souvenir</h2><div class="estampe">${dessiner(mot, "")}</div><p>${mot.dessin}</p></section>` : ""}
        <section>
          <h2>Les mots voisins</h2>
          <ul class="voisins">
            ${famille.map((v) => `<li><a href="#/mot/${v.page}">${v.romaji}</a> <span lang="ja">${v.kanji}</span><p>${v.sens}</p></li>`).join("")}
          </ul>
        </section>
        ${blocSource(mot)}
      </div>
    </article>`;

  const cadre = vue.querySelector(".image");
  if (geste) {
    monterGeste(cadre, vue.querySelector(".barre"), vue.querySelector(".geste"), geste, mot.romaji);
  } else {
    vue.querySelector(".rejouer").onclick = () => { cadre.innerHTML = dessiner(mot); }; // un nouveau SVG relance les animations
  }
  vue.querySelector("[data-ecouter]").onclick = () => ecouter(mot, vue.querySelector(".etat"));
}

function blocSource(mot) {
  return `<section class="source">
      ${mot.verifie ? "" : `<p class="averif"><strong>À vérifier.</strong> Cette fiche n’a pas encore été relue par un professeur.</p>`}
      <p>D’après le <a href="${SOURCE.url}" target="_blank" rel="noopener">${SOURCE.nom}</a>. Définitions reformulées.</p>
    </section>`;
}

/** Page courte d'un mot dont la fiche n'est pas encore rédigée : la famille de mots qui aide à le retenir. */
function voisin(terme) {
  const famille = TERMES.filter((t) => t.id === terme.id && t !== terme);
  vue.innerHTML = `<div class="glossaire">
    <p class="rubrique">${terme.rubrique}</p>
    <h1 class="nom" tabindex="-1">${terme.romaji}</h1>
    <p class="kanji" lang="ja">${terme.kanji}</p>
    <p class="sens">${terme.sens}</p>
    <h2>À retenir avec</h2>
    <ul class="liste">${famille.map(ligne).join("")}</ul>
    ${blocSource(MOTS.find((m) => m.id === terme.id))}
  </div>`;
}

/** Un dessin au hasard, sans son nom. Ni score ni suivi. */
let dernier = null;
function memoire() {
  const choix = COMPLETS.filter((m) => m !== dernier);
  const mot = dernier = choix[Math.floor(Math.random() * choix.length)];
  vue.innerHTML = `<div class="memoire">
    <h1 tabindex="-1">Tu t’en souviens ?</h1>
    <div class="estampe anime">${image(mot)}</div>
    <div class="reponse"><button class="bouton" type="button" data-reveler>Voir le mot</button></div>
  </div>`;
  vue.querySelector("[data-reveler]").onclick = () => {
    const reponse = vue.querySelector(".reponse");
    reponse.innerHTML = `<p class="nom" tabindex="-1">${mot.romaji} <span lang="ja">${mot.kanji}</span></p><p class="sens">${mot.sens}</p>
      <p><a href="#/mot/${mot.page}">Voir la fiche</a></p><button class="bouton" type="button">Une autre image</button>`;
    reponse.querySelector("button").onclick = () => { memoire(); vue.querySelector("h1").focus(); };
    reponse.querySelector(".nom").focus();
  };
  return "Tu t’en souviens ?";
}

let tri = "rubrique", requete = ""; // gardés en mémoire pour retrouver la liste en revenant d'une fiche
function glossaire() {
  vue.innerHTML = `<div class="glossaire">
    <header><p class="titre-ja" lang="ja" aria-hidden="true">夢想神伝流の用語集</p><h1 tabindex="-1">${NOM}</h1><p>Glossaire illustré du iaidô</p></header>
    <div class="outils">
      <div class="recherche"><label for="q">Chercher un mot japonais ou français</label><input id="q" type="search" autocomplete="off" spellcheck="false"></div>
      <div class="choix" role="group" aria-label="Classer les mots"><button type="button" data-tri="rubrique">Par rubrique</button><button type="button" data-tri="alpha">De A à Z</button></div>
    </div>
    <nav class="sommaire" aria-label="Aller à"></nav>
    <p role="status"></p><div class="resultats"></div></div>`;
  const champ = vue.querySelector("input");
  champ.value = requete;
  const montrer = () => {
    requete = champ.value;
    const trouves = chercher(TERMES, requete), groupes = grouper(trouves, tri);
    vue.querySelector("[role=status]").textContent = trouves.length
      ? `${trouves.length} ${trouves.length > 1 ? "mots" : "mot"}`
      : "Aucun mot trouvé. Essaie une autre orthographe ou un mot français.";
    vue.querySelectorAll("[data-tri]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tri === tri));
    vue.querySelector(".sommaire").innerHTML = groupes.length > 1 ? groupes.map(([titre]) => `<button type="button">${titre}</button>`).join("") : "";
    vue.querySelector(".resultats").innerHTML = groupes.map(([titre, termes]) => `<section><h2 tabindex="-1">${titre}</h2><ul class="liste">${termes.map(ligne).join("")}</ul></section>`).join("");
    const titres = vue.querySelectorAll(".resultats h2");
    vue.querySelectorAll(".sommaire button").forEach((b, i) => { b.onclick = () => { titres[i].scrollIntoView(); titres[i].focus({ preventScroll: true }); }; });
  };
  vue.querySelectorAll("[data-tri]").forEach((b) => { b.onclick = () => { tri = b.dataset.tri; montrer(); }; });
  champ.oninput = montrer;
  montrer();
  return "Glossaire";
}

function ligne(t) {
  const vue = t.definition ? `<div class="estampe">${image(t, "")}</div>` : "";
  return `<li><a href="#/mot/${t.page}">${vue}<span class="${t.definition ? "" : "court"}"><strong>${t.romaji}</strong><span lang="ja">${t.kanji}</span><span class="def">${t.sens}</span></span></a></li>`;
}

/* --- Routage --- */
let premier = true, surListe = false, hauteur = 0, ouvert = null; // hauteur de la liste et mot ouvert, pour y revenir au même endroit
history.scrollRestoration = "manual"; // sinon le navigateur défile avant que la liste soit réaffichée
addEventListener("pagehide", () => { history.scrollRestoration = "auto"; }); // au rechargement, c'est lui qui s'en charge
addEventListener("pageshow", () => { history.scrollRestoration = "manual"; });
function afficher() {
  synthese?.cancel();
  const [, page, id] = location.hash.split("/");
  if (surListe) { hauteur = scrollY; ouvert = page === "mot" ? id : null; }
  const terme = page === "mot" && TERMES.find((t) => t.page === id);
  let titre;
  if (terme) { (terme.definition ? fiche : voisin)(terme); titre = terme.romaji; }
  else if (page === "memoire") titre = memoire();
  else titre = glossaire();
  surListe = !terme && page !== "memoire";
  document.title = `${titre} – ${NOM}`;
  const actif = page === "memoire" ? "#/memoire" : "#/";
  for (const a of document.querySelectorAll(".nav a:not(.logo)")) a.toggleAttribute("aria-current", a.getAttribute("href") === actif);
  document.querySelector(".nav [aria-current]").setAttribute("aria-current", "page");
  if (!premier) {
    scrollTo(0, surListe ? hauteur : 0);
    const lien = surListe && ouvert && vue.querySelector(`.liste a[href="#/mot/${CSS.escape(ouvert)}"]`);
    (lien || vue.querySelector("h1")).focus({ preventScroll: true });
  }
  premier = false;
}
addEventListener("hashchange", afficher);
afficher();
// Le logo ramène au début de l'accueil, sans recherche en cours ; l'onglet « Glossaire », lui, rouvre la liste où on l'avait laissée.
document.querySelector(".logo").addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  requete = ""; hauteur = 0; ouvert = null;
  scrollTo(0, 0);
  if (location.hash === "#/") afficher(); // déjà sur l'accueil : l'adresse ne change pas
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
