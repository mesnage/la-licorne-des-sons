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

## Mondes peints avec PixiJS 8

Sur la branche `pixijs-engine`, lancer `npm run dev` puis ouvrir [le jeu](http://localhost:8080/index.html). Dans **La roue des trésors**, commencer une manche et ouvrir le sélecteur pour essayer chacun des onze mondes. Le nouveau décor s’affiche aussi dans les missions correspondantes des **Fables enchantées**.

![Aperçu des onze mondes du jeu en PixiJS](docs/pixi-worlds.webp)

| Monde | Ambiance animée |
| --- | --- |
| La prairie peinte | Double arc-en-ciel sur le lac, animaux dans les herbes du sentier, papillons posés sur les fleurs et aurore boréale |
| [La forêt des lucioles](docs/pixi-firefly-forest.md) | Branches de kapokiers, cité sur la crête et aras qui changent de perchoir sous les rayons de la canopée |
| [La jungle des cascades](docs/pixi-jungle.md) | Ponts de corde, calaos perchés et dauphins qui jaillissent du lac au pied des cascades |
| [La plage des coquillages](docs/pixi-shell-beach.md) | Vagues aux sabots de Paillette, récifs de granit et écume au clair de lune |
| Le pays des glaces | Flocons, scintillements sur la glace et voile d’aurore |
| Le voyage dans les nuages | Brumes en couches et voiles qui dérivent autour du pont arc-en-ciel |
| La lune des petits lapins | Étoiles scintillantes, météores et rubans de lumière |
| La vallée des dinosaures | Quatre plans de profondeur, clairière en perspective, troupeau animé, une journée de l’aube à la nuit des lucioles |
| Le désert des cactus | Frémissement de chaleur et rafales de sable |
| Le royaume des licornes | Allée de pierre, ruisseaux, cascades irriguant le lac, pétales et papillons |
| [Le monde des peluches](docs/pixi-plush.md) | Grande roue des peluches, avion suspendu, petit train et jouets à animer au bord du tapis |

Les onze mondes ont un panorama illustré et une route dessinée à partir du même relief que les pas de Paillette et de Momo. Les nuages, les paysages et le premier plan défilent à des vitesses différentes. Les animations restent locales pour que l’horizon et les portes restent stables. Le jeu utilise le décor habituel quand WebGL est indisponible ou que l’appareil est hors ligne. [Comparer avec les décors d’origine](http://localhost:8080/index.html?classic).

La vallée des dinosaures, le voyage dans les nuages, la lune, le désert et le monde des peluches ont de nouvelles peintures. Dans la vallée, les dinosaures se déplacent devant les mesas et le volcan, pendant que des reptiles volants planent au-dessus du sentier. [Voir les illustrations et les prompts de création](docs/pixi-landscapes.md).

Au **Royaume des licornes**, l’allée et les ponts suivent le même relief que les sabots de Paillette et les pas de Momo. Le royaume est accessible dans le sélecteur de **La roue des trésors** et dans **Les Fables enchantées**, par exemple dès la mission 45.

La caméra du royaume garde l’horizon à la même hauteur pendant le déplacement et à l’ouverture des portes. Les nuages, les falaises, le jardin et les fleurs au premier plan défilent à des vitesses différentes. Les shaders animent les cascades, la brume et les brins d’herbe dans leurs zones respectives.

![Paillette et Momo traversent le pont du royaume des licornes](docs/pixi-kingdom.webp)

La [promenade dans la jungle](http://localhost:8080/pixi-jungle.html) suit Paillette et Momo de la clairière du matin aux dernières lueurs sur la rivière.

### La vallée des dinosaures, tout en PixiJS

Depuis le 7 décembre 2026, cette vallée est aussi le monde des dinosaures du jeu de lecture (La roue des trésors et les Fables enchantées) : Paillette, Momo, les lanternes et les portes restent ceux du jeu, tout le reste du tableau vient de `js/pixi-valley/game.js`. L’ancien panorama prend le relais tout seul si la vallée ne peut pas se charger.

La [promenade dans la vallée](http://localhost:8080/pixi-valley.html) est un essai graphique à part, hors du jeu de lecture : quatre haltes, de l’aube à la nuit des lucioles. La peinture de la vallée y est découpée en quatre plans de profondeur (ciel, volcan, mesas, bosquet) ; les fougères et les cycas de la peinture sont replantés dans la clairière et plient sous le vent ; Paillette, Momo et cinq dinosaures sont animés dans Pixi (cou et queue souples, sabots posés, crinière qui suit) ; la lumière change avec l’heure et la corne de Paillette éclaire la nuit. Toucher un personnage le fait sauter de joie. [Notes et pistes d’intégration](docs/pixi-valley.md).

![Les quatre haltes de la vallée des dinosaures](docs/pixi-valley.webp)

## Jouer sur son ordinateur

```bash
npm run dev                 # puis ouvrir http://localhost:8080
# ou, sans Node :
python3 -m http.server 8080
```

L’ancienne adresse `parcours.html` ouvre `index.html`.

## Mettre en ligne

Le [jeu principal](https://la-licorne-des-sons.robin-mesnage.workers.dev/) et l’adresse historique en `-pixijs` utilisent le même code. Garder la même adresse pour retrouver les progrès enregistrés dans le navigateur.

Après avoir poussé `main` sur GitHub, lancer **`npm run release`** avec Node 22 et une session Cloudflare connectée. La commande vérifie la branche, teste une copie des fichiers suivis par Git, publie cette copie aux deux adresses puis compare les fichiers clés. Un push seul lance les tests GitHub. Pour vérifier les deux sites sans publier, utiliser `npm run release -- --verify`. Si une publication échoue en cours de route, relancer la commande complète après correction.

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
