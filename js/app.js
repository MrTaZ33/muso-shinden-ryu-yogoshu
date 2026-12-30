import { MOTS, SOURCE } from "./mots.js";
import { dessiner } from "./dessins.js";
import { aplatir, avancer, chercher, clinDOeil, dateLocale } from "./parcours.js";

const CLE = "iaido-parcours";
const vue = document.querySelector("main");
const TERMES = aplatir(MOTS);

function lireEtat() {
  try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; }
}
function ecrireEtat(etat) {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage bloqué : le parcours reste au premier mot */ }
}
function etatDuJour() {
  const etat = avancer(lireEtat(), dateLocale(), MOTS.length);
  ecrireEtat(etat);
  return etat;
}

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
function fiche(mot, { entete = "", clin = null } = {}) {
  vue.innerHTML = `
    <article class="fiche">
      <div class="estampe estampe-principale">
        <div class="image anime">${dessiner(mot)}</div>
        <span class="cartouche" lang="ja" aria-hidden="true">${mot.kanji}</span>
        <button class="rejouer" type="button">Rejouer</button>
      </div>
      <div class="contenu">
        ${entete}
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
        <section>
          <h2>Les mots voisins</h2>
          <ul class="voisins">
            ${mot.voisins.map((v) => `<li><strong>${v.romaji}</strong> <span lang="ja">${v.kanji}</span><p>${v.sens}</p></li>`).join("")}
          </ul>
        </section>
        ${clin ? blocClin(clin) : ""}
        <section class="source">
          ${mot.verifie ? "" : `<p class="averif"><strong>À vérifier.</strong> Cette fiche n’a pas encore été relue par un professeur.</p>`}
          <p>D’après le <a href="${SOURCE.url}" target="_blank" rel="noopener">${SOURCE.nom}</a>. Définitions reformulées.</p>
        </section>
      </div>
    </article>`;

  vue.querySelector(".rejouer").onclick = () => {
    vue.querySelector(".image").innerHTML = dessiner(mot); // un nouveau SVG relance les animations
  };
  vue.querySelector("[data-ecouter]").onclick = () => ecouter(mot, vue.querySelector(".etat"));
  if (clin) vue.querySelector("[data-reveler]").onclick = (e) => {
    const reponse = e.currentTarget.parentElement;
    reponse.innerHTML = `<strong tabindex="-1">${clin.romaji}</strong><span>${clin.sens}.</span> <a href="#/mot/${clin.id}">Revoir la fiche</a>`;
    reponse.querySelector("strong").focus();
  };
}

function blocClin(mot) {
  return `<section class="clin">
    <div class="estampe">${dessiner(mot)}</div>
    <h2>Tu t’en souviens ?</h2>
    <div class="reponse"><button class="bouton" type="button" data-reveler>Voir le mot</button></div>
  </section>`;
}

function aujourdhui() {
  const { index } = etatDuJour();
  if (index >= MOTS.length) {
    vue.innerHTML = `<div class="glossaire"><h1 tabindex="-1">Tu as vu les ${MOTS.length} mots</h1>
      <p style="margin:1rem 0">Le parcours est terminé pour l’instant. Tous les mots restent dans le <a href="#/glossaire">glossaire</a>.</p>
      <button class="bouton" type="button">Recommencer le parcours</button></div>`;
    vue.querySelector("button").onclick = () => { ecrireEtat({ index: 0, date: dateLocale() }); afficher(); };
    return "Parcours terminé";
  }
  const ancien = clinDOeil(index);
  fiche(MOTS[index], {
    entete: `<p>Mot ${index + 1} sur ${MOTS.length}</p>`,
    clin: ancien === null ? null : MOTS[ancien],
  });
  return MOTS[index].romaji;
}

function glossaire() {
  vue.innerHTML = `<div class="glossaire"><h1 tabindex="-1">Glossaire</h1>
    <div class="recherche"><label for="q">Chercher un mot japonais ou français</label><input id="q" type="search" autocomplete="off" spellcheck="false"></div>
    <p role="status"></p><div class="resultats"></div></div>`;
  const champ = vue.querySelector("input");
  const montrer = () => {
    const trouves = chercher(TERMES, champ.value);
    vue.querySelector("[role=status]").textContent = trouves.length
      ? `${trouves.length} ${trouves.length > 1 ? "mots" : "mot"}`
      : "Aucun mot trouvé. Essaie une autre orthographe ou un mot français.";
    vue.querySelector(".resultats").innerHTML = [...new Set(trouves.map((t) => t.rubrique))].map((r) => `
      <h2>${r}</h2><ul class="liste">${trouves.filter((t) => t.rubrique === r).map(ligne).join("")}</ul>`).join("");
  };
  champ.oninput = montrer;
  montrer();
  return "Glossaire";
}

function ligne(t) {
  const image = t.principal ? `<div class="estampe">${dessiner(MOTS.find((m) => m.id === t.id), "")}</div>` : "";
  return `<li><a href="#/mot/${t.id}">${image}<span class="${t.principal ? "" : "court"}"><strong>${t.romaji}</strong><span lang="ja">${t.kanji}</span><span class="def">${t.sens}</span></span></a></li>`;
}

/* --- Routage --- */
let premier = true;
function afficher() {
  synthese?.cancel();
  const [, page, id] = location.hash.split("/");
  const mot = page === "mot" && MOTS.find((m) => m.id === id);
  let titre;
  if (mot) { fiche(mot); titre = mot.romaji; }
  else if (page === "glossaire") titre = glossaire();
  else titre = aujourdhui();
  document.title = `${titre} – Un mot, un geste`;
  const actif = mot || page === "glossaire" ? "#/glossaire" : "#/";
  for (const a of document.querySelectorAll(".nav a")) a.toggleAttribute("aria-current", a.getAttribute("href") === actif);
  document.querySelector(".nav [aria-current]").setAttribute("aria-current", "page");
  if (!premier) { scrollTo(0, 0); vue.querySelector("h1").focus({ preventScroll: true }); }
  premier = false;
}
addEventListener("hashchange", afficher);
// Appli laissée ouverte pendant la nuit : passer au mot suivant au retour.
document.addEventListener("visibilitychange", () => {
  const surJour = !/^#\/(mot|glossaire)/.test(location.hash);
  if (!document.hidden && surJour && lireEtat()?.date < dateLocale()) afficher();
});
afficher();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
