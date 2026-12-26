import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
// import { ajouterAuPanier, nombreArticles, totalPanier } from "./panier.ts";
import type { LignePanier, Produit } from "./types.ts";
import { ajouterAuPanier, nombreArticles, quantiteDans, totalPanier } from "./panier.ts";

const zoneCatalogue = document.querySelector<HTMLDivElement>("#catalogue")!;
const champRecherche = document.querySelector<HTMLInputElement>("#recherche")!;
const choixCategorie = document.querySelector<HTMLSelectElement>("#categorie")!;
const listePanier = document.querySelector<HTMLUListElement>("#lignes-panier")!;
const compteur = document.querySelector<HTMLSpanElement>("#compteur")!;
const zoneTotal = document.querySelector<HTMLSpanElement>("#total")!;
const messageVide = document.querySelector<HTMLParagraphElement>("#panier-vide")!;
const boutonVider = document.querySelector<HTMLButtonElement>("#vider-panier")!;

let panier: LignePanier[] = [];
let recherche = "";
let categorie = "toutes";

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
  zoneCatalogue.replaceChildren(...visibles.map(creerCarte));
}

function afficherPanier(): void {
  const lignes = panier.map((ligne) => {
    const li = document.createElement("li");
    li.textContent = `${ligne.quantite} × ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)}`;
    return li;
  });
  listePanier.replaceChildren(...lignes);
  compteur.textContent = String(nombreArticles(panier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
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

remplirCategories();
afficherCatalogue();
afficherPanier();
