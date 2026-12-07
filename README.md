# 🦄 La Licorne des Sons — Paillette, 100 missions pour apprendre à lire

Jeu de lecture en français pour les enfants de 4 à 7 ans. Une seule application, `index.html` :

- **100 missions** de 5 à 7 minutes, une par jour, racontées par **les Fables enchantées** (dix fables de La Fontaine,
  une toutes les dix missions) ; chaque mission se termine par **« Avec un grand »** : cinq mots qu’un adulte écrit et
  que l’enfant lit à voix haute ;
- **La roue des trésors** : des listes libres, toutes ouvertes dès la première leçon (voyelles, consonnes, syllabes,
  voyelles nasales, lettres muettes, mots de trois niveaux, la lettre cachée), vingt questions par partie à travers
  les mondes peints, et la roue des cadeaux à la fin si les parents l’ont activée ;
- **Ma bibliothèque** (les albums des fables, les livres), **Ma chambre** (étoiles, peluches, costumes), les coffres,
  les révisions, et **l’espace des parents** (progrès, suivi jour par jour avec export CSV, réglages, histoires du soir).

Toutes les voix sont enregistrées (voix de Guillaume) : jamais de synthèse vocale de l’appareil. Tout reste sur
l’appareil, sans compte. Site 100 % statique, sans étape de compilation, installable (hors connexion).

## Expérience PixiJS 8 · La jungle des cascades

![Paillette traverse le pont, suivie de Momo, devant les cascades peintes.](docs/pixi-jungle.webp)

Sur la branche `pixijs-engine`, lancer `npm run dev` puis ouvrir [la promenade dans la jungle](http://localhost:8080/pixi-jungle.html).
Trois haltes conduisent Paillette et Momo de la clairière du matin aux dernières lueurs sur la rivière. On peut toucher les personnages, mettre la promenade en pause et la recommencer.

Ouvrir [le jeu](http://localhost:8080/index.html), choisir **La roue des trésors**, puis sélectionner **La jungle des cascades**. Sur cette branche, la nouvelle jungle s’affiche aussi dans les missions qui utilisent ce monde. Pour comparer les deux rendus, ouvrir [le jeu avec la jungle d’origine](http://localhost:8080/index.html?classic).

La peinture panoramique de la jungle fournit les couleurs et les coups de pinceau des falaises, des nuages et de leurs reflets. PixiJS 8.14.3 anime le paysage avec WebGL, des feuillages à plusieurs profondeurs, des morphos et du pollen. Les ponts suivent le relief du parcours. Les personnages articulés et les portes conservent leurs interactions. Le moteur et ses textures sont servis localement à la demande. Si leur chargement échoue, le jeu utilise le décor peint habituel.

## Jouer sur son ordinateur

```bash
npm run dev                 # puis ouvrir http://localhost:8080
# ou, sans Node :
python3 -m http.server 8080
```

L’ancienne adresse `parcours.html` ouvre `index.html`.

## Mettre en ligne

- **Cloudflare** : `wrangler.jsonc` publie le dossier tel quel ; `.assetsignore` exclut les outils, `_headers` règle
  les caches.
- **GitHub Pages** : Settings → Pages → branche `main`, dossier `/ (root)`. Tous les chemins sont relatifs.

Envoyer les fichiers avec `git` (le dossier `audio/` contient plus de 3 500 voix).

## Structure

```
index.html              le jeu ; parcours.html redirige vers lui ; scene.html = le monde peint (iframe)
sw.js                   le service worker (hors connexion) ; js/parcours/offline-files.js = sa liste (générée)
js/parcours/            le jeu : missions, révisions, roue des trésors, fables, albums, parents, sauvegarde, voix
js/meadow/              les mondes peints (décors, portes, animaux)
css/                    parcours*.css, scene.css
content/parcours/       le contenu généré (ne pas modifier à la main)
audio/                  les voix (manifest.json, parcours/manifest.json + texts.json)
assets/                 polices, icônes, peintures, dessins des fables
tools/parcours/         sources du contenu, construction, vérifications, tests ; tools/voice/ (modèle Whisper)
docs/                   règles du parcours, notes de performance et de mémoire
```

## Modifier le contenu

```bash
pip install wordfreq                                  # une fois
python3 tools/parcours/build_runtime.py               # valide (0 erreur) et construit le contenu
node tools/parcours/offline_files.mjs                 # met à jour la liste hors connexion
python3 tools/parcours/voice_build.py                 # les voix à enregistrer (ajouter --generate sur le Mac)
```

Une phrase nouvelle ou modifiée = une nouvelle voix à enregistrer ; tant qu’elle ne l’est pas, la mission qui en a
besoin attend (les lignes facultatives ne bloquent jamais rien). Règles détaillées : `docs/parcours-rules.md`,
`tools/parcours/README.md`, `CLAUDE.md`.

## Vérifier

```bash
npm test                    # tests Node (contenu, sessions, fables, roue, sauvegarde, hors connexion…)
npm run lint                # erreurs JavaScript
PORT=8783 bash tools/parcours/check-all.sh   # construction, voix, tests, navigateur (Playwright + Chrome)
```

Pour vérifier les voix par reconnaissance vocale : `bash tools/voice/download_models.sh` (une fois, ~600 Mo), puis
`python3 tools/parcours/voice_check.py`.
