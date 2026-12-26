import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, trierProduits, panierVersTexte, texteVersPanier } from "./outils.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  codeValide,
  CODE_PROMO,
  nombreArticles,
  POURCENTAGE_REMISE,
  quantiteDans,
  resumeCommande,
  retirerDuPanier,
} from "./panier.ts";
const zoneCatalogue = document.querySelector<HTMLDivElement>("#catalogue")!;
const champRecherche = document.querySelector<HTMLInputElement>("#recherche")!;
const choixCategorie = document.querySelector<HTMLSelectElement>("#categorie")!;
const listePanier = document.querySelector<HTMLUListElement>("#lignes-panier")!;
const compteur = document.querySelector<HTMLSpanElement>("#compteur")!;
const zoneTotal = document.querySelector<HTMLSpanElement>("#total")!;
const messageVide = document.querySelector<HTMLParagraphElement>("#panier-vide")!;
const boutonVider = document.querySelector<HTMLButtonElement>("#vider-panier")!;
const formPromo = document.querySelector<HTMLFormElement>("#form-promo")!;
const champPromo = document.querySelector<HTMLInputElement>("#code-promo")!;
const messagePromo = document.querySelector<HTMLParagraphElement>("#message-promo")!;
const zoneSousTotal = document.querySelector<HTMLSpanElement>("#sous-total")!;
const zoneRemise = document.querySelector<HTMLSpanElement>("#remise")!;
const zoneLivraison = document.querySelector<HTMLSpanElement>("#livraison")!;
const choixTri = document.querySelector<HTMLSelectElement>("#tri")!;
let tri: Tri = "aucun";

let panier: LignePanier[] = texteVersPanier(localStorage.getItem("boutique-panier"), catalogue);
let recherche = "";
let categorie = "toutes";
let codePromo = "";

function creerCarte(produit: Produit): HTMLElement {
  const reste = produit.stock - quantiteDans(panier, produit.id);

  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const infoStock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    infoStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    infoStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    infoStock.textContent = reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
  }

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
  });

  carte.append(titre, prix, infoStock, bouton);
  return carte;
}

function afficherCatalogue(): void {
  const texte = recherche.trim().toLowerCase();
  const visibles = catalogue.filter(
    (produit) => produit.nom.toLowerCase().includes(texte) && (categorie === "toutes" || produit.categorie === categorie),
  );
  zoneCatalogue.replaceChildren(...trierProduits(visibles, tri).map(creerCarte));
}
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});

function afficherPanier(): void {
  const lignes = panier.map((ligne) => {
    const li = document.createElement("li");

    const moins = document.createElement("button");
    moins.type = "button";
    moins.textContent = "-";
    moins.addEventListener("click", () => {
      panier = changerQuantite(panier, ligne.produit.id, -1);
      afficherPanier();
      localStorage.setItem("boutique-panier", panierVersTexte(panier));
    });

    const quantite = document.createElement("span");
    quantite.textContent = ` ${ligne.quantite} `;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.disabled = ligne.quantite >= ligne.produit.stock;
    plus.addEventListener("click", () => {
      panier = changerQuantite(panier, ligne.produit.id, 1);
      afficherPanier();
    });

    const texte = document.createElement("span");
    texte.textContent = ` ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

    const retirer = document.createElement("button");
    retirer.type = "button";
    retirer.textContent = "Retirer";
    retirer.addEventListener("click", () => {
      panier = retirerDuPanier(panier, ligne.produit.id);
      afficherPanier();
    });

    li.append(moins, quantite, plus, texte, retirer);
    return li;
  });

  listePanier.replaceChildren(...lignes);
  compteur.textContent = String(nombreArticles(panier));
  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  const estVide = panier.length === 0;
  messageVide.hidden = !estVide;
  boutonVider.disabled = estVide;

  afficherCatalogue();
}
function remplirCategories(): void {
  const categories = [...new Set(catalogue.map((produit) => produit.categorie))];
  for (const nom of categories) {
    const option = document.createElement("option");
    option.value = nom;
    option.textContent = nom;
    choixCategorie.append(option);
  }
}

champRecherche.addEventListener("input", () => {
  recherche = champRecherche.value;
  afficherCatalogue();
});

choixCategorie.addEventListener("change", () => {
  categorie = choixCategorie.value;
  afficherCatalogue();
});
boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});
formPromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  if (codeValide(champPromo.value)) {
    codePromo = champPromo.value;
    messagePromo.textContent = `Code ${CODE_PROMO} appliqué : ${POURCENTAGE_REMISE} % de remise.`;
  } else {
    codePromo = "";
    messagePromo.textContent = "Code inconnu.";
  }
  afficherPanier();
});

remplirCategories();
afficherCatalogue();
afficherPanier();
