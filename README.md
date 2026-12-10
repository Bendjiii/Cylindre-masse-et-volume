# Atelier Masse & Volume

Laboratoire virtuel interactif de physique-chimie destiné aux élèves de collège et lycée pour mesurer la **masse** et le **volume** de cylindres de même taille et de matières différentes (**bois**, **PVC**, **aluminium**, **cuivre**) sur trois tailles (*Petit*, *Moyen*, *Grand*).

## Fonctionnalités pédagogiques

- **Portoir d’échantillons** : 12 cylindres (4 matières × 3 tailles identiques) manipulables par glisser-déposer ou par clic.
- **Balance électronique** : précision à 0,1 g près avec boutons `ON / OFF` et `TARE (0,0 g)`.
- **Éprouvette graduée (100 mL)** : réglage du volume initial $V_0$, animation d’introduction et d’immersion du cylindre, flottaison naturelle du bois et loupe ménisque ×3 avec lecture exclusivement en millilitres (`mL`).
- **Calcul géométrique du volume** : schéma légendé ($D$, $r$, $h$), dimensions des trois tailles pour le calcul à la calculatrice ($V = \pi \times h \times r^2$) et aide à la conversion $\text{cm}^3 \leftrightarrow \text{mL}$ ($1\text{ cm}^3 = 1\text{ mL}$).
- **Mode vidéoprojecteur (plein écran)** : bouton dédié dans la barre supérieure pour projeter l’atelier en classe avec un affichage optimisé et agrandi.

---

## Déploiement sur La Forge des communs numériques éducatifs

Ce dépôt est configuré pour être publié directement sur **La Forge** (`forge.apps.education.fr`) via **GitLab Pages** :

1. Créez un nouveau projet sur [forge.apps.education.fr](https://forge.apps.education.fr).
2. Importez ou poussez l’ensemble des fichiers de ce dépôt sur votre branche principale (`main` ou `master`).
   ```bash
   git init
   git add .
   git commit -m "Initialisation de l'atelier Masse et Volume"
   git branch -M main
   git remote add origin https://forge.apps.education.fr/<votre-identifiant>/<nom-du-depot>.git
   git push -u origin main
   ```
3. Le pipeline défini dans `.gitlab-ci.yml` compile automatiquement l’application (`npm run build`) et déploie le dossier `public/`.
4. Une fois le pipeline terminé (menu **Compilation > Pipelines**), retrouvez l’adresse de votre application dans **Déploiement > Pages** (généralement `https://<votre-identifiant>.forge.apps.education.fr/<nom-du-depot>/`).

> **Compatibilité sous-répertoire** : `vite.config.ts` utilise `base: './'` afin que tous les fichiers générés fonctionnent sans erreur quel que soit le chemin du dépôt sur GitLab Pages.

---

## Développement local

```bash
npm install
npm run dev
```

Pour générer la version de production :

```bash
npm run build
```

---

## Crédits et licence

Application réalisée à des fins éducatives avec Google AI Studio (modèle Gemini).  
Conception et développement : **Benjamin Marchetti**.  
Distribué sous licence **MIT** (voir le fichier `LICENSE`).
