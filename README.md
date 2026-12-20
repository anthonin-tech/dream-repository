# Journal de rêves

Application mobile (Expo / React Native) pour consigner ses rêves, les retrouver grâce à une recherche et des filtres, et repérer des motifs récurrents. Les données sont stockées **localement** dans une base SQLite : aucun serveur n'est nécessaire.

Projet individuel du cours de développement mobile (EPSI B2). Il prolonge le TD « Journal de rêves » : le socle du TD (navigation, thème, formulaire, liste) est conservé et la persistance passe d'un stockage clé-valeur à une base relationnelle.

| | |
| --- | --- |
| Framework | Expo SDK 58 (React Native 0.88, React 19.3) |
| Langage | TypeScript (mode strict) |
| Navigation | Expo Router (`Stack` et `NativeTabs`) |
| Interface | Expo UI (`@expo/ui`) et composants React Native |
| Base de données | `expo-sqlite` (SQLite local) |

---

## 1. Lancement

### Prérequis

- **Node.js** LTS : 22.13 ou plus, 24.3 ou plus, ou 26 et plus (les versions impaires ne sont pas prises en charge par Expo).
- Un smartphone avec l'application **Expo Go** à jour, ou un émulateur Android, ou un navigateur pour un aperçu rapide.
- Sur iPhone physique : être connecté au **même compte Expo** dans Expo Go et dans l'Expo CLI (`npx expo login`).

### Installation et démarrage

```bash
npm install
npx expo start
```

Le terminal affiche un QR code et un menu :

| Action | Résultat |
| --- | --- |
| Scanner le QR code | Ouvre l'application dans Expo Go |
| Touche `a` | Ouvre l'émulateur Android |
| Touche `w` | Ouvre la version web |
| Touche `r` | Recharge l'application |

> La version web n'est qu'une aide au développement : les composants natifs y sont imités en HTML. Le comportement de référence est celui observé sur un appareil réel avec Expo Go.

### Vérifications de qualité

```bash
npx tsc --noEmit   # typage TypeScript
npx expo lint      # analyse du code (ESLint)
npx expo-doctor    # cohérence des dépendances et de la configuration
```

---

## 2. Structure et architecture

### Organisation des dossiers

```
src/
├── app/                          écrans (routage par fichiers d'Expo Router)
│   ├── _layout.tsx               layout racine : ouvre la base, thème de navigation, pile
│   ├── (tabs)/
│   │   ├── _layout.tsx           barre d'onglets native
│   │   ├── index.tsx             onglet « Nouveau rêve »
│   │   ├── journal.tsx           onglet « Journal » (liste, recherche, filtres)
│   │   └── stats.tsx             onglet « Statistiques » (bonus)
│   └── dream/[id].tsx            modification et suppression d'un rêve (route dynamique)
├── components/                   composants d'interface réutilisables
│   ├── DreamForm.tsx             formulaire (création et modification)
│   ├── DreamList.tsx             liste de cartes (FlatList)
│   ├── DreamFilters.tsx          recherche par mots-clés et filtres
│   ├── DateField.tsx / .web.tsx  sélecteur de date (natif / web)
│   ├── ClarityPicker.tsx         sélecteur de clarté (curseur en étoile)
│   ├── BarChart.tsx              graphique en barres (statistiques)
│   ├── Section.tsx               carte avec titre
│   ├── Screen.tsx                conteneur d'écran : zone sûre, titre, fond
│   └── StarField.tsx             fond étoilé
├── constants/theme.ts            palette clair / sombre, espacements, couleurs par type
├── data/                         accès aux données (aucun SQL en dehors de ce dossier)
│   ├── database.ts               schéma et migrations
│   ├── dream-repository.ts       CRUD, recherche et tags
│   └── stats-repository.ts       requêtes de statistiques
├── hooks/                        useTheme, useColorScheme
├── lib/text.ts                   normalisation et mise en forme des textes
└── types/dream.ts                modèle de données typé
```

### Architecture en couches

```
Écrans (src/app)  →  Composants (src/components)
        │
        ▼
Repository (src/data)  →  SQLite (expo-sqlite)
```

- Les **écrans** ne contiennent **aucune requête SQL** : ils appellent des fonctions du repository (`createDream`, `searchDreams`, `updateDream`, `getStats`…).
- Le **repository** est la seule couche qui connaît le SQL. Le stockage pourrait changer sans modifier l'interface.
- Les écrans récupèrent la base ouverte avec `useSQLiteContext()`. Le `SQLiteProvider` du layout racine ouvre la base et applique les migrations avant d'afficher l'application.

### Schéma de la base

```
dreams                         dream_tags                    tags
──────────────────────         ───────────────────────       ─────────────────────
id          TEXT  PK           dream_id  TEXT  PK, FK ───┐  id          TEXT  PK
text        TEXT                tag_id    TEXT  PK, FK ──┐│  label       TEXT
dream_date  TEXT                                         ││  normalized  TEXT  UNIQUE
type        TEXT                ON DELETE CASCADE ───────┘│
tone        TEXT                (sur dream_id)            └─ références tags(id)
clarity     INTEGER
characters  TEXT (JSON)
location    TEXT  (migration v2)
search_text TEXT
created_at  TEXT
updated_at  TEXT
```

- **`dreams`** : un rêve par ligne. Les personnages sont un tableau JSON. `search_text` réunit récit, lieu, personnages et tags sous forme normalisée (minuscules, sans accents) pour la recherche.
- **`tags`** : un tag par ligne. La colonne `normalized` est `UNIQUE` : « Vol », « #vol » et « VOL » désignent le même tag. C'est la base qui garantit cette unicité.
- **`dream_tags`** : table de liaison de la relation plusieurs à plusieurs. Supprimer un rêve supprime ses liens automatiquement (`ON DELETE CASCADE`, avec `PRAGMA foreign_keys = ON`).
- **Migrations** : `PRAGMA user_version` mémorise la version installée. Au démarrage, seules les étapes manquantes sont exécutées (version 1 : création des tables ; version 2 : ajout du lieu).

---

## 3. Fonctionnalités et choix de conception

### Fonctionnalités obligatoires

**Stockage dans une base SQLite.**
Les écrans « Nouveau rêve » et « Journal » utilisent `createDream` et `searchDreams`. Les données survivent à la fermeture de l'application. Les requêtes sont **paramétrées** (`?`) : aucune valeur n'est concaténée dans le SQL, ce qui protège des injections. `createDream` et `updateDream` s'exécutent dans une **transaction** (`withTransactionAsync`) : un rêve n'est jamais enregistré sans ses tags.

**Modification et suppression.**
- Route dynamique `src/app/dream/[id].tsx`, ouverte depuis le Journal avec `router.push({ pathname: '/dream/[id]', params: { id } })`. L'écran lit l'identifiant avec `useLocalSearchParams()`.
- Le même `DreamForm` sert à la création et à la modification : il reçoit `initialValue` (produit par `dreamToInput`) et `submitLabel`.
- `updateDream` met à jour le rêve **et** ses tags dans une transaction.
- La suppression demande une **confirmation** (`Alert.alert` sur mobile, `window.confirm` sur le web, où `Alert.alert` n'a pas d'effet), puis ramène au Journal.

**Recherche et filtres.**
- Recherche par mots-clés : chaque mot saisi doit apparaître dans `search_text` (ET logique), sans tenir compte des accents ni de la casse (« lycee » trouve « lycée »).
- Filtres par **type**, **tonalité** et **tag**, chacun avec une option « Tous ». Ils se combinent entre eux et avec la recherche.
- `searchDreams` construit sa requête dynamiquement : chaque filtre actif ajoute une condition à `where` et sa valeur à `params`. Le filtre par tag utilise une **sous-requête** sur `dream_tags`, pour ne pas faire disparaître les autres tags du rêve dans la liste.
- `listTags` ne propose que les tags utilisés par au moins un rêve.

### Bonus réalisés

**Évolution du modèle : le lieu du rêve.**
Nouvelle étape de migration (`version < 2`) : `ALTER TABLE dreams ADD COLUMN location TEXT NOT NULL DEFAULT ''`. Les rêves déjà enregistrés sont conservés, avec un lieu vide. Le champ a été ajouté au type `Dream`, au formulaire, au repository, à la recherche et à l'affichage.

**Statistiques.**
Nouvel onglet alimenté par `stats-repository.ts` (requêtes `GROUP BY` et `COUNT`) : total de rêves, part de rêves lucides, répartition par type et par tonalité, cinq tags les plus fréquents, et rêves lucides par mois (`strftime('%Y-%m', …)`). Les graphiques sont de simples `View` proportionnées (`BarChart.tsx`).

**Interface et ergonomie.**
- Thème clair et sombre cohérent, défini dans un seul fichier (`constants/theme.ts`) et appliqué aussi aux en-têtes de navigation.
- Cartes de rêves avec pastille de type colorée, tonalité, clarté, lieu et tags.
- Formulaire découpé en sections, états vides explicites, recherche avec filtres repliables.
- Fond étoilé animé et curseur de clarté en forme d'étoile, entièrement faits avec des composants React Native.
- Accessibilité : rôles et libellés sur les éléments interactifs, curseur de clarté réglable par les lecteurs d'écran.

### Choix techniques

| Choix | Justification |
| --- | --- |
| Repository unique pour le SQL | Les écrans restent simples ; le stockage peut évoluer sans toucher à l'interface. |
| Tags normalisés et `UNIQUE` | La cohérence est garantie par la base, pas par le code applicatif. |
| `search_text` pré-calculé | Recherche rapide et insensible aux accents avec un simple `LIKE`. |
| Caractères JSON pour les personnages | Liste courte, jamais interrogée seule : une table dédiée serait superflue. |
| Composants Expo UI pour les champs, React Native pour le reste | Champs natifs (Compose / SwiftUI) là où ils apportent le plus, composants RN là où il faut maîtriser le rendu (cartes, graphiques, curseur). |
| Aucune bibliothèque hors Expo Go | Tout fonctionne dans Expo Go, sans *development build*. |

### Difficultés rencontrées

- **Routes typées** : avec `typedRoutes`, la route `/dream/[id]` n'était pas reconnue par TypeScript tant que le serveur de développement n'avait pas régénéré `.expo/types/router.d.ts`.
- **Confirmation de suppression sur le web** : `Alert.alert` n'affiche rien dans le navigateur ; un `window.confirm` est utilisé à la place.
- **Filtre par tag** : un `WHERE` sur la jointure des tags retirait les autres tags du rêve de la liste agrégée ; il a fallu passer par une sous-requête.
- **Champs Expo UI** : leurs états sont des « états natifs » (`useNativeState`) et leur mise en forme est limitée, d'où des composants React Native pour la clarté, les cartes et les graphiques.
- **Règles de lint du compilateur React** : une valeur animée créée avec `useRef` pendant le rendu est refusée ; elle est créée avec `useState(() => …)`.

---

## 4. Captures d'écran

Captures prises sur iPhone avec Expo Go. Le mode sombre est utilisé pour la plupart des écrans ; le mode clair est montré à la fin de cette section.

### Nouveau rêve

Le formulaire est découpé en trois cartes (« Ton rêve », « Ressenti », « Détails »). Le curseur de clarté est une étoile.

| Début du formulaire | Détails et bouton d'enregistrement |
| --- | --- |
| ![Formulaire de saisie](docs/captures/formulaire.png) | ![Détails du formulaire](docs/captures/formulaire-details.png) |

### Journal

Chaque rêve est une carte : type, tonalité, date, récit, lieu (champ ajouté par la migration v2), tags et clarté. Le champ de recherche et le bouton « Filtres » sont au-dessus de la liste.

![Journal](docs/captures/journal.png)

### Recherche et filtres

Le bouton « Filtres » déplie trois sélecteurs (type, tonalité, tag), chacun avec l'option « Tous ». Le sélecteur de tag ne propose que les tags utilisés par au moins un rêve.

![Filtres du Journal](docs/captures/filtres.png)

### Modification et suppression

Le même formulaire, pré-rempli, avec le bouton « Enregistrer les modifications » et le bouton « Supprimer ce rêve » (qui demande une confirmation).

| Haut de l'écran | Bas de l'écran |
| --- | --- |
| ![Modification d'un rêve](docs/captures/modification.png) | ![Bas de l'écran de modification](docs/captures/modification-bas.png) |

La suppression demande toujours une confirmation avant d'effacer définitivement le rêve.

![Confirmation de suppression](docs/captures/suppression.png)

### Statistiques (bonus)

Chiffres clés, répartition par type et par tonalité, tags les plus fréquents et rêves lucides par mois.

![Statistiques](docs/captures/statistiques.png)

### Mode clair

L'apparence se choisit avec le bouton rond en haut à droite des onglets (clair ou sombre). Le fond étoilé, les cartes et le curseur de clarté s'adaptent au thème.

| Formulaire | Journal | Statistiques |
| --- | --- | --- |
| ![Formulaire en mode clair](docs/captures/mode-clair.png) | ![Journal en mode clair](docs/captures/journal-clair.png) | ![Statistiques en mode clair](docs/captures/statistiques-clair.png) |

---

## Source des données externes

Aucune donnée externe n'est utilisée : tout est stocké localement sur l'appareil.
