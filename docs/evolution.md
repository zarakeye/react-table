# Comment la table a évolué, et pourquoi

Ce document s'adresse à qui veut comprendre le code, pas seulement l'utiliser. Il part d'une première version qui fonctionnait (mars 2025) et montre ce qui a changé jusqu'à la 1.13.0 : le problème, la solution, ce qu'elle apporte.

La liste des changements, version par version, est dans le [changelog](../README.md#changelog). La refonte de fin 2026 (1.9.5 à 1.13.0) a été menée avec un agent IA.

- [Le fonctionnement aujourd'hui](#le-fonctionnement-aujourdhui)
- [1. Calculer au lieu de copier](#1-calculer-au-lieu-de-copier-195)
- [2. Une couleur par défaut qu'on peut changer](#2-une-couleur-par-défaut-quon-peut-changer-1100-à-1110)
- [3. Un paquet qui ne contient que la bibliothèque](#3-un-paquet-qui-ne-contient-que-la-bibliothèque-1102)
- [4. Des clés qui identifient les données](#4-des-clés-qui-identifient-les-données-1130)
- [5. Un tableau utilisable au clavier](#5-un-tableau-utilisable-au-clavier-1130)
- [Ce qui reste à faire](#ce-qui-reste-à-faire)
- [Pour vérifier qu'on a compris](#pour-vérifier-quon-a-compris)

## Le fonctionnement aujourd'hui

Tout le composant tient dans `src/components/Table/Table.tsx`. Il ne retient que quatre choses, celles que l'utilisateur choisit :

| État | Ce qu'il retient |
| --- | --- |
| `searchTerm` | le texte cherché |
| `activeOrder` | la colonne triée et le sens du tri |
| `rangeLength` | le nombre de lignes par page |
| `currentPage` | la page affichée |

Le reste se calcule à partir de ces choix et des lignes reçues :

```text
rows (reçues du parent)
  → filtrées par searchTerm, triées par activeOrder     = allRows
  → découpées par rangeLength et currentPage            = displayedRange
  → affichées
```

Quand une ligne ou un choix change, React relance ce calcul. Il n'y a rien à synchroniser.

*(Un cinquième état, `columnsWidth`, est un reste de la première version : voir [Ce qui reste à faire](#ce-qui-reste-à-faire).)*

## 1. Calculer au lieu de copier (1.9.5)

**Avant.** Les lignes reçues étaient copiées dans un état, puis trois effets tenaient les autres états à jour :

```tsx
const [allRows, setAllRows] = useState<T[]>(rows);
const [pagesNumber, setPagesNumber] = useState<number>(1);
const [displayedRange, setDisplayedRange] = useState<T[]>([]);

useEffect(() => { /* trie allRows, puis setAllRows */ }, [activeOrder]);
useEffect(() => { /* compte les pages, puis setPagesNumber */ }, [allRows.length, rangeLength]);
useEffect(() => { /* découpe la page, puis setDisplayedRange */ }, [allRows, currentPage, rangeLength]);
```

**Le problème.** La valeur passée à `useState` ne sert qu'au premier affichage. Si le parent envoyait de nouvelles lignes ensuite (données chargées plus tard, ligne ajoutée ou supprimée), la table gardait les anciennes. Autre conséquence : la recherche remplaçait `allRows` par des résultats non triés, alors que l'en-tête affichait toujours la flèche du tri.

**Après.** Les lignes affichables sont calculées, jamais stockées :

```tsx
const allRows = useMemo<T[]>(() => {
  const filtered = /* rows, filtrées par searchTerm */;
  return [...filtered].sort(/* selon activeOrder */);
}, [rows, columns, searchTerm, activeOrder]);

const pagesNumber = Math.max(1, Math.ceil(allRows.length / rangeLength));
```

`[...filtered]` fait une copie avant le tri : `sort` modifie le tableau sur lequel on l'appelle, et `rows` appartient au parent.

**Ce que ça apporte.**

- La table suit toujours les données du parent.
- La recherche et le tri s'appliquent ensemble, aux nouvelles lignes aussi.
- Un seul calcul à lire, au lieu de trois effets qui se déclenchent en chaîne.

> **En une phrase :** si une valeur peut se calculer à partir des props et des états, elle n'a pas besoin de son propre état.

La 1.13.0 applique la même règle au sélecteur du nombre de lignes. Son texte venait d'un état à part, initialisé à `10` : avec `rangeLengthOptions={[5, 15]}`, la table montrait 5 lignes et le sélecteur annonçait 10. Il lit maintenant `rangeLength`.

## 2. Une couleur par défaut qu'on peut changer (1.10.0 à 1.11.0)

**Avant.** La couleur de survol venait d'une feuille de style embarquée dans la bibliothèque :

```css
.table-root [data-row]:hover div {
  background-color: #e8e8e8 !important;
  color: #000 !important;
}
```

**Le problème.** `!important` l'emporte sur les classes de l'utilisateur : il ne pouvait plus choisir sa couleur de survol. Et les couleurs peignaient un bloc autour du texte, pas la cellule : il restait des vides entre les lignes.

**Après.** Chaque style est une classe Tailwind par défaut, remplacée si l'utilisateur en donne une autre :

```tsx
${styleClassNames?.rows?.hoverBackgroundColor ?? 'group-hover:bg-gray-200'}
```

La ligne (`<tr>`) porte la classe `group`. Chaque cellule (`<td>`) réagit au survol de la ligne avec `group-hover:`, et se peint en entier.

**Ce que ça apporte.** Un tableau présentable sans rien configurer, et entièrement modifiable.

**Le prix à payer.** Tailwind ne génère que les classes qu'il trouve dans les fichiers qu'il lit. Le projet qui utilise la bibliothèque doit donc lui dire de la lire (`@source`, voir [Installation](../README.md#installation)). Sans cette ligne, le tableau s'affiche sans couleurs.

> **En une phrase :** une bibliothèque propose des styles, elle ne les impose pas.

## 3. Un paquet qui ne contient que la bibliothèque (1.10.2)

**Avant.** Le paquet publié pesait environ 900 Ko une fois installé. Il contenait la page de démonstration, des tests compilés, des captures d'écran, et une copie des dépendances, que npm installait déjà de son côté.

**Après.** Il pèse environ 54 Ko, dont 25 Ko de code ; le reste est surtout le README. Dans `vite.config.ts`, les dépendances sont déclarées *externes* : le code publié garde l'instruction `import`, et c'est le projet de l'utilisateur qui les fournit.

React est en `peerDependencies` : la bibliothèque utilise le React du projet. C'est nécessaire, pas seulement plus léger, car deux copies de React dans une page font échouer les hooks.

> **En une phrase :** on publie ce dont l'utilisateur a besoin, pas son dossier de travail.

## 4. Des clés qui identifient les données (1.13.0)

**Avant.** Chaque ligne, chaque cellule et chaque en-tête recevait une clé tirée au hasard :

```tsx
<tr key={uuidv4()}>
```

**Le problème.** La clé dit à React « cet élément est le même que tout à l'heure ». Avec une clé nouvelle à chaque affichage, React ne reconnaît rien : il supprime tout le tableau et le reconstruit. Or un état `hoveredRow`, qui ne servait à rien, changeait à chaque survol. Passer la souris sur une ligne reconstruisait donc tout le tableau.

Avec une souris, cela ne se voyait pas. Au clavier, si : un bouton détruit perd le focus, et l'utilisateur repart du haut de la page à chaque tri.

**Après.**

```tsx
<tr key={row.id ?? rowIndex}>
<th key={String(key.property)}>
```

Une ligne est identifiée par son `id`, une colonne par son nom. Si les lignes n'ont pas d'`id`, leur position dans la page sert de repli : c'est moins précis, mais stable. L'état `hoveredRow` et la dépendance `uuid` ont disparu.

**Ce que ça apporte.** React déplace les lignes au lieu de les recréer, le survol ne provoque plus aucun recalcul dans la table, et le focus reste en place.

> **En une phrase :** une clé doit identifier la donnée, pas l'affichage.

## 5. Un tableau utilisable au clavier (1.13.0)

**Avant.** L'en-tête à cliquer était un bloc déguisé en bouton :

```tsx
<div role='button' aria-label='Sort by …' onClick={…}>
```

**Le problème.** `role='button'` annonce un bouton aux lecteurs d'écran, mais n'en donne pas le comportement : Tab ne s'y arrête pas, Entrée ne fait rien. Sans souris, impossible de trier. De même, les lignes cliquables ne s'ouvraient qu'à la souris. Enfin, les boutons de pagination avaient des rôles qui n'existent pas (`previousButton`, `nextButton`).

**Après.**

| Besoin | Solution |
| --- | --- |
| Trier | un vrai `<button type='button'>` : focus, Entrée et Espace sont fournis par le navigateur |
| Savoir ce qui est trié | `aria-sort='ascending'` ou `'descending'` sur l'en-tête de la colonne |
| Ouvrir une ligne | `tabIndex={0}` et la touche Entrée, seulement si `onRowClick` est fourni |
| Nommer les flèches de pagination | un `aria-label`, traduisible avec `textContent` |

Trois choix méritent une explication :

- **`type='button'`.** Dans un formulaire, un bouton sans type l'envoie. Trier une table ne doit pas envoyer le formulaire qui la contient.
- **`e.target === e.currentTarget`.** La touche Entrée n'ouvre la ligne que si c'est elle qui a le focus. Sinon, Entrée sur un lien placé dans une cellule déclencherait les deux actions.
- **`aria-disabled` plutôt que retirer le bouton.** Avant, la flèche « suivant » disparaissait à la dernière page, et le focus avec elle. Elle reste maintenant en place, grisée et sans effet.

**Ce que ça apporte.** Le tableau s'utilise sans souris. Tous les projets qui s'en servent en profitent en mettant la bibliothèque à jour : dans [HRnet](https://github.com/zarakeye/hrnet), les fiches des employés s'ouvrent ainsi depuis le clavier.

> **En une phrase :** la bonne balise HTML apporte le comportement ; un rôle ARIA ne fait que l'annoncer.

## Ce qui reste à faire

- **`columnsWidth`** : cet état mesure des colonnes pour fabriquer des classes comme `w-[182px]`. Tailwind ne peut pas les générer, puisqu'elles n'existent qu'à l'exécution. Ce code n'a donc pas d'effet : il est à retirer.
- **Annoncer les résultats de la recherche** : un lecteur d'écran n'est pas prévenu quand le nombre de lignes change.

## Pour vérifier qu'on a compris

Essaie de répondre avant d'ouvrir la réponse.

<details>
<summary>Pourquoi la table n'affichait-elle pas les données arrivées après le premier affichage ?</summary>

Elle les copiait avec `useState(rows)`, et cette valeur initiale n'est lue qu'une fois. Aujourd'hui, `allRows` est calculé à partir de `rows` : il change avec elles.
</details>

<details>
<summary>À quoi sert <code>useMemo</code> ici ? La table marcherait-elle sans ?</summary>

Oui, elle afficherait la même chose. `useMemo` évite seulement de refiltrer et de retrier quand rien de ce qui compte n'a changé, par exemple quand on change de page. C'est une optimisation, pas ce qui rend le résultat juste.
</details>

<details>
<summary>Pourquoi ne pas utiliser l'index comme clé pour toutes les lignes ?</summary>

L'index identifie une place, pas une donnée. Après un tri, la première place contient une autre ligne, mais React la croit inchangée : une case cochée ou un champ rempli dans cette ligne resterait à la même place, à côté des mauvaises données.
</details>

<details>
<summary>Suffisait-il d'ajouter <code>tabIndex={0}</code> au <code>div</code> des en-têtes ?</summary>

Non : le `div` aurait reçu le focus, mais Entrée et Espace n'auraient rien fait. Il aurait fallu les programmer aussi. `<button>` fournit tout cela.
</details>

**Une expérience à faire.** Dans `Table.tsx`, remplace `key={String(key.property)}` de l'en-tête par `key={Math.random()}`, puis lance `npx vitest run`. Le test « sorts with the keyboard… » échoue, parce que le bouton qui avait le focus n'existe plus. Annule ensuite avec `git checkout src`.
