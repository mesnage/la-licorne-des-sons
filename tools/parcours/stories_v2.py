# -*- coding: utf-8 -*-
# Teacher review (B2, 2026-11-29: French GS/CP teacher's reading of every story, question, option, word of the day,
# definition and home activity; the author's text is kept wherever it was right). 108 fields changed in 71 days, plus
# 2 world spines and 2 LINES. Problems found and fixed:
#  1. Story logic, the arc and the child-read text (27). D23 Léon hid AND searched (now « C'est Léon qui compte »);
#     D26 Paillette « le lit » although she cannot read (D99): she holds it upside down, the horse reads it; D64 Lina put
#     Paillette in her bag, then Paillette had hidden there; D67 a Lumi « s'endort » on a wake-up day, D33/D79 a Lumi
#     never woke; D28 the lanterns lit « une à une » at the end although each Lumi had lit its own; D66 Paillette
#     « plonge » though she cannot swim (D10); D94 « prend une photo magnifique » that is then ruined; D77 the ice cream
#     runs on the carpet and is licked « avant qu'elle touche le sol »; D10 « une barque de son anneau » (Momo's anneau
#     was a Lumi in D6); D61 « des fleurs sur la tête » (a Lumi jumped there); D62 « lance la poêle »; D31 a branch
#     carried « à l'envers » that meant nothing; D30 she licks a pebble because it looks like soap (now: like a sweet);
#     D58 who carries the mask; D68 a scarf around the legs; D19 a llama's « pieds »; D80 « roule » vs « tombe ».
#     Child-read sentences and titles now agree with the narration: D65 « saute sur une auto jaune », D74 « bateau »
#     (eau mission, « Le bateau est sur l'eau »), D90 « Lou trouve sa bille », D69 « il est très fier », D89 « au
#     soleil », D91 « pâte à pain », D57 « la gare », D55 « le grenier ».
#  2. World art (5). js/meadow « peluches » is a child's bedroom with a bookcase, windows, cushions and toys, no
#     fireplace: world 6 takes place in « la chambre des peluches » and its « grande bibliothèque » (the bookcase:
#     D71, D77, D79, spine); D81's blue fire now dances in an open book instead of a fireplace. Other worlds match their
#     habitat (meadow, forest, jungle cascade, ice with pines, beach with lighthouses, unicorn kingdom with castles).
#  3. Questions and options (19). Foils a careful child could defend: D8 « le vent s'était arrêté », D28 « elle a très
#     froid », D70 « la mer est calme », D75 « il imitait une abeille », D76 « il veut boire du thé », D78 « mal aux
#     dents », D10 (a duckling can swim: the question is now why Momo goes). D34 asked about « loucher » the day after
#     the word « une louche »: new inference question. Cues that give the answer away: the answer was the only
#     fragment among sentences (D32, D37, D43, D82, D96, D99) or always the only « non » among « oui » (now 2 of the 4
#     yes/no questions, D71 and D81 changed; D96 is no longer a yes/no question).
#     French: D45 « cacher de » -> « cacher à », D59 « Que lui offre le roi ? » (out of context) -> « Que le roi
#     offre-t-il à Paillette ? ». D85 asked « Qu'est-ce qu'un bal ? » with no clue in the story: context added.
#  4. Answer pictures, worlds 1-2 (12). ⭐ was the right answer every time it appeared (5/5) and 🦄 was never a foil in
#     world 2: a child could win by picking the star or the unicorn. Now ⭐ is right 2 times out of 3 and 🦄 4 out of 7
#     (D2, D5, D11, D13, D26, D27). D9 🧂 (salt) stood for « poivre »; D5 💧 and 💦 looked alike; repeated foil
#     pictures (🎤 ×4, 🌧️ ×4, ❄️ ×4) varied (D10, D18, D19, D24, D28).
#  5. French and spoken rhythm (8). D17 « des toutes petites » -> « de toutes petites »; D88 « aucune abeille … leurs
#     pattes »; D56 « Paillette en a jusque sur la corne » (en = ?); D7 « scintillent comme des bonbons »; D13 cries
#     called « mots inventés »; D47 a sequence that did not follow; D36, D85 ambiguous « lui ».
#  6. Definitions (5), read as « X, c'est … »: D8 « se taper » -> « se faire mal en touchant très fort … »; D19 masser
#     « avec les mains » (Paillette uses her muzzle); D49 « le tout en haut »; D52 « un carton qui demande »; D96
#     tourbillonner « comme le vent » -> « comme une toupie ».
#  7. Word-of-the-day reuse. The count treated homonyms as reuses (« loucher » for « une louche », « elle est partie »
#     for « une partie »): VOCAB_FORMS now excludes them and D62 really reuses « la louche ». Every word comes back in
#     at least two later narrations (validate.py), days 99-100 also in the finale LINES.
#  8. Nothing scary or unsafe (4): D13 wolf foil -> a Lumi; D88 ear pressed against a beehive -> she listens close by;
#     D81 a muzzle in a fire -> a magic fire in a book; D92 sparks from a fallen lamp -> golden (magic) sparkles.
#  9. Home activities (2): D51 « en collant les deux premières lettres » (« collées » means two letters, one sound) ->
#     « en enchaînant très vite les deux premiers sons »; D63 double letters unrelated to the mission's è-from-e ->
#     « belle, mer, perle, veste ».
# 10. Lengths: the clarifications pushed 17 narrations over 55 words; all trimmed back to 47-55. Three options
#     shortened to 5 words. World 2 spine: « dévale » (rare, PED L26) -> « descend à toute vitesse ».
# 11. LINES (2): open_book « Ce soir » (missions are played at any hour) -> « Aujourd'hui »; handover « avec ton
#     grand » -> « avec un grand ».
# 12. Held-out test words written on option cards (3): D16 and D21 « champignon », D98 « Mimi la marmotte »
#     (heldout.json H1/H7 must never be seen in writing; D20 now smells of « menthe »). Heard in a story is fine.
# Integration: apply() below replaces the narrated layer of the content files (validate.py calls it), build_runtime.py
# exposes hook, qtype, answer pictures and WORLDS; validate.py checks the rules listed in its « rich stories » section;
# tools/parcours/stories.test.mjs checks the game side. The welcome prompt is LINES['welcome'] (the old one had
# Paillette say « Je suis Paillette »). The words of days 1, 2 and 99 now come back the next day too (session.js).
# Self-check after the review (python3 stories_v2.py): narrations 47-55 words (mean 53), 62 % inference questions,
# Paillette in 100/100, no first person, every word of the day in its story and in ≥ 2 later ones.
#
"""Paillette 100 jours — histoires v2 (B2, contenu riche).

WORLDS  : les sept mondes, leur fil rouge et leurs personnages récurrents.
STORIES : jour -> accroche, narration, question, mot du jour, activité à la maison.
LINES   : les nouvelles phrases enregistrées (ouvertures, fins, fins de monde, finale, félicitations…).

Règles respectées (voir le contrôle en bas du fichier, `python3 stories_v2.py`) :
- Paillette ne parle jamais avec des mots : le narrateur parle d'elle à la troisième personne.
- La notation /x/ n'apparaît que là où la narration actuelle l'avait (jours 1 et 2) ; aucune lettre étirée.
- Le mot du jour est dans la narration du jour, puis repris dans au moins deux narrations suivantes
  (sauf jours 99 et 100, repris dans les phrases de la finale).
- Les définitions sont écrites pour la phrase de la construction : « Le mot du jour : X. X, c'est <définition>. »
- Mondes 1–2 : chaque réponse a sa propre image (`pics`), et aucune image n'est « toujours la bonne ».
- Les réponses écrites sur les cartes ne montrent jamais un mot du test (heldout.json).
Ces règles sont vérifiées par tools/parcours/validate.py (section « rich stories ») à chaque construction.
"""

WORLDS = {
 1: dict(
    name="La Prairie", missions=(1, 14), habitat='meadow', landmark="l'arbre aux étoiles", lumis=8,
    spine=("Un matin, le Grand Vent a éternué sur le Grand Livre des licornes : les Lumis, les petites étoiles qui "
           "portent les sons, se sont envolés et se sont endormis dans les sept mondes. Dans la prairie, l'arbre aux "
           "étoiles est tout éteint. Paillette et Momo le caneton cherchent les huit Lumis cachés dans l'herbe, dans les "
           "plumes de Momo, dans une fleur ou au milieu de l'étang ; Lili la coccinelle tend un fil de lumière jusqu'aux "
           "branches, et Lulu l'ourson en peluche aperçoit une page dorée du mystérieux Grand Livre. Une fois réveillés, "
           "les Lumis sont trop timides pour chanter ensemble : il faut les faire rire, puis leur lire une phrase. "
           "À la mission 14, pendant la fête au bord de l'étang, les huit Lumis chantent enfin ensemble, l'arbre "
           "scintille de mille lumières, et la page dorée montre le chemin de la forêt."),
    characters=[('Paillette', 'F', "jeune licorne curieuse, maladroite et rieuse ; elle ne parle que la langue des licornes"),
                ('Momo', 'M', "le caneton, son meilleur ami, farceur et un peu gourmand"),
                ('Lili', 'F', "la coccinelle acrobate, cheffe d'orchestre de la fête"),
                ('Lola', 'F', "la vache, très sérieuse, qui croit tout ce qu'on lui chante"),
                ('Lulu', 'M', "l'ourson en peluche qui adore les livres"),
                ('Rémi', 'M', "le lama, grand faiseur de câlins")]),
 2: dict(
    name="La Forêt", missions=(15, 28), habitat='forest', landmark="les lanternes", lumis=7,
    spine=("À l'entrée de la forêt, les lanternes accrochées aux arbres sont éteintes, et la forêt a perdu sa chanson. "
           "Nina la chouette laisse des messages dans les branches pour guider Paillette : la chanson dort près du lac. "
           "Avec Sami le serpent qui montre le sentier, Fifi la fourmi que le vent emporte, Nono le hérisson et Léon, "
           "un loup très gentil, Paillette suit les messages et les traces, court après un énorme chou qui descend la "
           "colline à toute vitesse, et réveille un Lumi après l'autre : chaque Lumi rallume une lanterne du sentier. À la mission 28, "
           "au bord du lac, les sept lanternes brillent, les grenouilles chantent dans la langue des licornes, le chou "
           "finit en soupe pour tout le monde, et Nina montre le chemin de la rivière."),
    characters=[('Nina', 'F', "la chouette qui écrit des messages dans les arbres"),
                ('Fifi', 'F', "la fourmi, toute petite, qui a peur du vent mais rit de tout"),
                ('Nono', 'M', "le hérisson qui construit un nid trop piquant"),
                ('Sami', 'M', "le serpent gentil qui montre le sentier"),
                ('Léon', 'M', "le loup gentil et gourmand, champion de cache-cache"),
                ('le cheval', 'M', "le grand cheval qui lave un vélo avec sa langue")]),
 3: dict(
    name="La Rivière de la jungle", missions=(29, 42), habitat='jungle', landmark="la cascade", lumis=7,
    spine=("Dans la jungle, la grande cascade ne chante plus : ses Lumis dorment entre les galets, au fond de l'eau ou "
           "dans les fruits. Julie la loutre emmène Paillette en pirogue pour comprendre. Madame Castor construit un "
           "barrage et pose des galets pour traverser, Rubis la petite dragonne vole au-dessus des arbres, Papa Ours et "
           "Papi Ours tombent souvent à l'eau, et un lion très timide devient l'ami de Pompon le mouton. Un message en "
           "mots de licorne, signé d'une plume de chouette, indique le chemin de la cascade. À la mission 42, Pompon, qui "
           "avait un gros rhume, est guéri grâce à ses amis, les sept Lumis rejoignent la cascade qui chante à pleine "
           "voix, et un arc-en-ciel montre les montagnes."),
    characters=[('Julie', 'F', "la loutre jongleuse, guide de la rivière"),
                ('Madame Castor', 'F', "la bâtisseuse de barrages, qui tape tic, tac avec sa queue"),
                ('Rubis', 'F', "la petite dragonne gourmande, qui fait des bulles de fumée rose"),
                ('Papa Ours', 'M', "toujours sur son vieux vélo, toujours à l'eau"),
                ('Papi Ours', 'M', "le pâtissier des tartes aux prunes"),
                ('Pompon', 'M', "le mouton de Julie, un peu enrhumé")]),
 4: dict(
    name="Les Montagnes de glace", missions=(43, 56), habitat='ice', landmark="les cloches", lumis=6,
    spine=("En haut des montagnes de glace, les cloches qui réveillent la montagne sont gelées : plus un seul ding dong, "
           "et la grande fête de la montagne ne peut pas commencer. Mimi la marmotte, qui chante si fort que l'écho lui "
           "répond, guide Paillette dans la neige. Chaque Lumi réveillé réchauffe une cloche. En chemin, Paillette aide "
           "Biquette la chèvre, un petit lapin qui a perdu sa carotte, trois souris qui marchent sur la pointe des pieds, "
           "et un crocodile en cravate qui apporte des écharpes aux cloches. Quand on frappe à la porte de la cabane des "
           "lapins, ce n'est que Léon, le loup gentil, venu emprunter du sucre. À la mission 56, Léon partage son gâteau "
           "pendant un festin dans la cabane, les six cloches sonnent ensemble, et leur écho annonce le village de la plage."),
    characters=[('Mimi', 'F', "la marmotte chanteuse"),
                ('Maman Marmotte', 'F', "qui étend son linge au mauvais moment"),
                ('Biquette', 'F', "la chèvre un peu peureuse, très coquette"),
                ('les souris', 'F', "trois souris inventrices de toboggans"),
                ('Léon', 'M', "le loup gentil, revenu de la forêt"),
                ('le bébé chamois', 'M', "qui rêve d'aller au sommet")]),
 5: dict(
    name="Le Village de la plage", missions=(57, 70), habitat='beach', landmark="le phare", lumis=7,
    spine=("Au village de la plage, le phare est éteint : le soir, les bateaux ne trouvent plus le port, et la grande fête "
           "de la lumière risque de ne pas avoir lieu. Margot la mouette, gardienne du phare, confie à Paillette une "
           "mission : réveiller les sept Lumis du village pour rallumer la grande lampe. Au marché, sur la plage et sous "
           "les tentes, Paillette mène l'enquête sur un masque disparu, se fait prendre pour une chèvre par le vieux roi "
           "Hibou, rate ses crêpes avec Papa Canard, essaie de suivre Zaza l'autruche et se cache dans le sac de Lina la "
           "tortue. À la mission 70, les sept Lumis montent dans le phare, sa lumière balaie la mer, les bateaux rentrent "
           "au port, et la fête dure jusqu'au matin."),
    characters=[('Margot', 'F', "la mouette, gardienne du phare"),
                ('Rose', 'F', "la marchande de pommes du marché"),
                ('Lina', 'F', "la tortue qui part en vacances"),
                ('Zaza', 'F', "l'autruche plus rapide que les voitures"),
                ('le roi Hibou', 'M', "le vieux roi du village, qui voit mal en plein jour"),
                ('Papa Canard', 'M', "le père de Momo, champion de crêpes")]),
 6: dict(
    name="La Bibliothèque des peluches", missions=(71, 84), habitat='peluches', landmark="l'étagère", lumis=7,
    spine=("Dans la chambre des peluches, les livres de la grande bibliothèque ne racontent plus rien : leurs Lumis dorment "
           "entre les pages, et l'étagère a sept places vides. Capucine, la lapine bibliothécaire, accueille Paillette et lui demande "
           "de l'aide. Mais chaque fois qu'on ouvre un livre, quelqu'un en sort : une reine en papier prête pour "
           "l'aventure, une baleine qui arrose tout le monde, un roi au chapeau coincé, Léo le garçon dessiné et ses "
           "glaces, Gigi la girafe qui passe la tête par la fenêtre. Paillette range, cherche et réveille les Lumis. "
           "À la mission 84, Gigi devient la gardienne des livres trop hauts, les sept Lumis brillent sur l'étagère, "
           "tous les contes se remettent à raconter, et le dernier livre montre le château des licornes."),
    characters=[('Capucine', 'F', "la lapine en peluche, bibliothécaire"),
                ('la reine en papier', 'F', "sortie d'un livre, toujours prête pour l'aventure"),
                ('Gigi', 'F', "la girafe au long cou"),
                ('la baleine', 'F', "qui nage entre les lignes du livre bleu"),
                ('Léo', 'M', "le garçon dessiné qui partage ses glaces"),
                ('le boulanger', 'M', "qui met un nez de clown pour faire patienter")]),
 7: dict(
    name="Le Château des licornes", missions=(85, 100), habitat='fairy', landmark="les fenêtres du château", lumis=8,
    spine=("Au château des licornes, toutes les fenêtres sont noires, le grand bal approche, et le Grand Livre des "
           "licornes, posé dans la grande salle, attend ses dernières pages. La reine accueille Paillette ; chaque Lumi "
           "réveillé allume une fenêtre. Paillette prépare le bal avec Ninon l'araignée championne de course, la "
           "cuisinière et son copain Momo, la princesse Lison et son tambour, Fanny l'éléphante photographe et le chien "
           "du château. Une lettre retrouvée sous le tapis révèle que le vent a emporté le dernier chapitre du Grand "
           "Livre dans tous les mondes : Lili, Julie, Mimi, Margot et tous les amis en rapportent les pages. À la mission "
           "99, la reine, gardienne du Grand Livre, lance son défi : pour ranger les pages, il faut lire des mots tout neufs, et "
           "c'est l'enfant qui lit, car Paillette ne parle que licorne. "
           "À la mission 100, Momo et Paillette remettent les pages, une lumière jaillit, les Lumis des sept mondes "
           "tourbillonnent autour du château, l'arbre aux étoiles de la prairie brille de nouveau, et l'enfant entend qu'elle a lu le Grand Livre avec Paillette."),
    characters=[('la reine', 'F', "la reine des licornes, qui accueille Paillette avec le roi, gardienne du Grand Livre et du grand défi"),
                ('Lison', 'F', "la petite princesse batteuse, cheffe d'orchestre du bal"),
                ('Ninon', 'F', "l'araignée championne de course"),
                ('Fanny', 'F', "l'éléphante photographe"),
                ('la cuisinière', 'F', "qui prépare le festin du bal"),
                ('le roi', 'M', "qui perd ses lettres"),
                ('le chien du château', 'M', "champion de cache-cache"),
                ('le pompier en peluche', 'M', "le joueur de tambour")]),
}

# Review p2: words of the day an emoji showed wrongly (🔙 « BACK », 🔀 « shuffle », 〰️, 🍲 a pot) get a small drawing,
# inline SVG shown like an emoji (css/parcours.css `svg.p-drawn`): no file to fetch, nothing to add to the offline list.
_SVG = '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true">{}</svg>'
DRAWN = {
    # Momo on his back, legs in the air, a little star of surprise
    'renverse': _SVG.format('<ellipse cx="32" cy="42" rx="17" ry="12" fill="#ffd23f" stroke="#c99a00" stroke-width="2"/>'
                            '<circle cx="15" cy="36" r="8" fill="#ffd23f" stroke="#c99a00" stroke-width="2"/>'
                            '<path d="M8 38l-5 2 5 2" fill="#ff8c1a"/><circle cx="14" cy="34" r="1.6" fill="#222"/>'
                            '<path d="M28 31l-3-14M38 31l3-14" stroke="#ff8c1a" stroke-width="3" stroke-linecap="round"/>'
                            '<path d="M21 17h8M37 17h8" stroke="#ff8c1a" stroke-width="3" stroke-linecap="round"/>'
                            '<path d="M50 10l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#f6b73c"/>'),
    # three paths meeting, with a signpost in the middle
    'carrefour': _SVG.format('<rect x="2" y="2" width="60" height="60" rx="10" fill="#bfe3a5"/>'
                             '<path d="M32 62V36M32 36L6 10M32 36L58 10" stroke="#e9cf9b" stroke-width="12" stroke-linecap="round"/>'
                             '<path d="M32 50V22" stroke="#8a5a2b" stroke-width="3"/>'
                             '<path d="M20 20h11v7H20l-4-3.5zM44 24H33v7h11l4-3.5z" fill="#c98b4e" stroke="#8a5a2b" stroke-width="1.5"/>'),
    # a path that goes right, left, right, with an arrow
    'zigzag': _SVG.format('<path d="M14 56L44 44 18 32 46 20 30 8" fill="none" stroke="#ef476f" stroke-width="5" '
                          'stroke-linecap="round" stroke-linejoin="round"/><path d="M24 4l10 2-4 9z" fill="#ef476f"/>'),
    # review p3: 💍 is a ring with a stone (« une bague »): a plain golden ring, like Momo's collar
    'anneau': _SVG.format('<circle cx="32" cy="34" r="19" fill="none" stroke="#c99a00" stroke-width="11"/>'
                          '<circle cx="32" cy="34" r="19" fill="none" stroke="#ffd23f" stroke-width="7"/>'
                          '<path d="M50 6l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#f6b73c"/>'),
    # review p3: 😳 read « gêné »: a little Lumi hiding half behind a leaf
    'timide': _SVG.format('<path d="M26 10l6 13 14 1-10 10 3 14-13-7-13 7 3-14-10-10 14-1z" fill="#ffd23f" stroke="#c99a00" stroke-width="1.5"/>'
                          '<circle cx="21" cy="30" r="2.2" fill="#222"/><circle cx="17" cy="35" r="3" fill="#ff9aa2"/>'
                          '<path d="M60 12C40 14 30 32 34 60 52 58 64 40 60 12z" fill="#57b85a" stroke="#2f7d32" stroke-width="2"/>'
                          '<path d="M58 16C48 28 42 42 36 58" stroke="#2f7d32" stroke-width="2" fill="none"/>'),
    # review p5: « masser »: a pink muzzle rubs a lama's leg, little rubbing marks and a heart (👐 read « applaudir »)
    'masser': _SVG.format('<rect x="20" y="6" width="14" height="44" rx="7" fill="#f3e2c7" stroke="#a8875c" stroke-width="2"/>'
                          '<path d="M18 50h18v8H18z" fill="#6b4f2c"/>'
                          '<ellipse cx="45" cy="30" rx="11" ry="8" fill="#ffc6dd" stroke="#d1709c" stroke-width="2"/>'
                          '<circle cx="50" cy="28" r="1.6" fill="#8a3d63"/><circle cx="50" cy="33" r="1.6" fill="#8a3d63"/>'
                          '<path d="M37 18l-4 4M39 24l-4 2M39 38l-4-2M37 43l-4-4" stroke="#d1709c" stroke-width="2.5" stroke-linecap="round"/>'
                          '<path d="M52 8c-3-4-9 0-5 5l5 5 5-5c4-5-2-9-5-5z" fill="#ef476f"/>'),
    # review p9: « poupée » (M29 blending): 🪆 is a Russian doll; a little rag doll with pigtails and a dress
    'poupee': _SVG.format('<path d="M22 32h20l8 24H14z" fill="#ef476f" stroke="#b02a4f" stroke-width="2"/>'
                          '<path d="M24 34l-10 10M40 34l10 10" stroke="#f3c9a8" stroke-width="4" stroke-linecap="round"/>'
                          '<path d="M26 56v6M38 56v6" stroke="#f3c9a8" stroke-width="4" stroke-linecap="round"/>'
                          '<circle cx="32" cy="20" r="11" fill="#f3c9a8" stroke="#c99a7a" stroke-width="1.5"/>'
                          '<path d="M21 18c0-9 22-9 22 0-4-4-18-4-22 0z" fill="#8a5a2b"/>'
                          '<circle cx="19" cy="22" r="4" fill="#8a5a2b"/><circle cx="45" cy="22" r="4" fill="#8a5a2b"/>'
                          '<circle cx="28" cy="21" r="1.6" fill="#222"/><circle cx="36" cy="21" r="1.6" fill="#222"/>'
                          '<path d="M28 26q4 3 8 0" fill="none" stroke="#b02a4f" stroke-width="1.5" stroke-linecap="round"/>'
                          '<path d="M27 40h10" stroke="#fff" stroke-width="2" stroke-dasharray="2 3"/>'),
    # a ladle: long handle, round bowl full of soup
    'louche': _SVG.format('<path d="M50 6c5 1 6 6 3 9L36 38" fill="none" stroke="#8d939c" stroke-width="5" stroke-linecap="round"/>'
                          '<path d="M10 36h32c0 10-7 17-16 17S10 46 10 36z" fill="#b9c0c9" stroke="#6f757e" stroke-width="2.5"/>'
                          '<path d="M13 38h26c-1 5-6 9-13 9s-12-4-13-9z" fill="#f4a259"/>'),
}

# Round 2 (alpha r2 bug 5, design r2): emoji of Unicode 14 and later show as empty squares on iPads stuck on iOS 15.3 or
# older (🛞 🫧 🪺 🪷 🪮 🪈 🫏, and 🪏 is Unicode 16). These words get a small drawing instead (build_runtime DRAWN_WORDS),
# and the pearl necklace replaces 📿 (a rosary) in « Elle a une belle perle. » (M63, M78; design r2 P1-2).
DRAWN.update({
    'roue': _SVG.format('<circle cx="32" cy="32" r="24" fill="#3a3a44"/><circle cx="32" cy="32" r="14" fill="#cfd5de" stroke="#8d939c" stroke-width="2"/>'
                        '<path d="M32 18v28M18 32h28M22 22l20 20M42 22L22 42" stroke="#8d939c" stroke-width="2.5"/><circle cx="32" cy="32" r="4" fill="#ef476f"/>'),
    'bulle': _SVG.format('<circle cx="28" cy="34" r="20" fill="#d9f2fb" fill-opacity=".7" stroke="#57b8d9" stroke-width="2.5"/>'
                         '<path d="M18 26q4-8 12-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
                         '<circle cx="50" cy="14" r="7" fill="#d9f2fb" fill-opacity=".7" stroke="#57b8d9" stroke-width="2"/>'),
    'nid': _SVG.format('<path d="M8 34q24 30 48 0" fill="#b07a45" stroke="#7a4f26" stroke-width="2.5"/>'
                       '<ellipse cx="22" cy="32" rx="7" ry="9" fill="#e9f4fb" stroke="#9cc7cf" stroke-width="1.5"/><ellipse cx="34" cy="30" rx="7" ry="9" fill="#bfe1ef" stroke="#9cc7cf" stroke-width="1.5"/>'
                       '<ellipse cx="45" cy="32" rx="6.5" ry="8.5" fill="#e9f4fb" stroke="#9cc7cf" stroke-width="1.5"/>'
                       '<path d="M8 34q24 12 48 0M10 40q22 10 44 0M14 47q18 8 36 0" fill="none" stroke="#7a4f26" stroke-width="2"/>'),
    'nenuphar': _SVG.format('<rect x="2" y="30" width="60" height="30" rx="10" fill="#9ed8f0"/><path d="M8 46a24 11 0 1 0 48 0a24 11 0 0 0-24-11v11z" fill="#4caf50" stroke="#2e7d32" stroke-width="2"/>'
                            '<path d="M32 36q-10-16 0-26q10 10 0 26zM32 36q-16-6-18-18q12 2 18 18zM32 36q16-6 18-18q-12 2-18 18z" fill="#ffb3cf" stroke="#d1709c" stroke-width="1.5"/>'
                            '<circle cx="32" cy="32" r="3.5" fill="#ffd23f"/>'),
    'peigne': _SVG.format('<rect x="8" y="18" width="48" height="12" rx="5" fill="#ef476f" stroke="#b02a4f" stroke-width="2"/>'
                          '<path d="M13 30v20M19 30v20M25 30v20M31 30v20M37 30v20M43 30v20M49 30v20" stroke="#ef476f" stroke-width="3.5" stroke-linecap="round"/>'),
    'flute': _SVG.format('<rect x="6" y="27" width="52" height="10" rx="5" fill="#c98b4f" stroke="#7a4f26" stroke-width="2" transform="rotate(-25 32 32)"/>'
                         '<g fill="#5a3a1a" transform="rotate(-25 32 32)"><circle cx="22" cy="32" r="2.2"/><circle cx="30" cy="32" r="2.2"/><circle cx="38" cy="32" r="2.2"/><circle cx="46" cy="32" r="2.2"/></g>'
                         '<path d="M48 8l2 4M54 12l-3 3M44 6l-1 4" stroke="#7aa25c" stroke-width="2.5" stroke-linecap="round"/>'),
    'mule': _SVG.format('<path d="M14 30h30v14H14z" fill="#9c8a78"/><ellipse cx="28" cy="34" rx="18" ry="11" fill="#9c8a78" stroke="#6e5f50" stroke-width="2"/>'
                        '<path d="M16 42v14M22 43v13M36 43v13M42 42v14" stroke="#6e5f50" stroke-width="4" stroke-linecap="round"/>'
                        '<path d="M42 30l8-14" stroke="#9c8a78" stroke-width="9" stroke-linecap="round"/><ellipse cx="53" cy="17" rx="7" ry="5.5" fill="#9c8a78" stroke="#6e5f50" stroke-width="2"/>'
                        '<path d="M48 13l-3-11M52 12l2-11" stroke="#9c8a78" stroke-width="4" stroke-linecap="round"/><circle cx="53" cy="15" r="1.4" fill="#222"/>'
                        '<path d="M10 32q-6 6-2 12" fill="none" stroke="#6e5f50" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="58" cy="19" rx="2.5" ry="2" fill="#d8c8b8"/>'),
    'pelle': _SVG.format('<path d="M32 4v34" stroke="#c98b4f" stroke-width="5" stroke-linecap="round"/><path d="M24 4h16" stroke="#c98b4f" stroke-width="5" stroke-linecap="round"/>'
                         '<path d="M20 36h24v10q0 14-12 16q-12-2-12-16z" fill="#ffd23f" stroke="#c99a00" stroke-width="2"/>'),
    'perle': _SVG.format('<path d="M14 14q18 44 36 0" fill="none" stroke="#c9c2d8" stroke-width="2"/>'
                         '<g fill="#fbfaf6" stroke="#b9b4c8" stroke-width="1.5"><circle cx="15" cy="17" r="4"/><circle cx="18" cy="27" r="4"/><circle cx="23" cy="36" r="4"/><circle cx="41" cy="36" r="4"/><circle cx="46" cy="27" r="4"/><circle cx="49" cy="17" r="4"/></g>'
                         '<circle cx="32" cy="44" r="8" fill="#fbfaf6" stroke="#b9b4c8" stroke-width="2"/><circle cx="29" cy="41" r="2.5" fill="#fff"/>'),
})

# Review p2: the second line of each opening (worlds 1-2), said right after the hook. It ties the day's problem to the
# Lumi or to today's games, never the generic « Pour réveiller le Lumi… » after a hook about something else.
FRAMES = {
    1: "Il dort si bien ! Tu aides Paillette à le réveiller ?",
    2: "Tu aides Paillette à trouver ce qui le fait rire ?",
    3: "Lili la coccinelle tend un fil de lumière jusqu'à l'arbre. Au bout du fil, un Lumi dort. Tu aides Paillette ?",
    4: "Pour marcher sur le fil, il faut s'entraîner. Chaque bonne réponse aide Paillette à avancer !",
    5: "Momo et son ami Ali l'escargot veulent les faire sortir. Tu aides Paillette ?",
    6: "Lara la libellule a peur de ce bruit. C'est peut-être un Lumi qui ronronne. Tu aides Paillette à trouver son chant ?",
    7: "Lola la vache, très sérieuse, trouve ce collier magnifique. Tu aides Paillette à comprendre ?",
    8: "Chaque bonne réponse fait briller une étoile. Tu aides Paillette à compter ?",
    9: "Paillette mène l'enquête. Tu l'aides à trouver le chant caché ?",
    10: 'Les mots de licorne se lisent comme les autres mots. Tu les lis avec Paillette ?',
    11: "Pour ramener ce Lumi, il faut trouver son chant. Tu aides Paillette ?",
    12: 'Chut… tu entends ? Quelque chose chante tout bas au cœur de la fleur. Tu aides Paillette à le trouver ?',
    13: "Pour lire la phrase, il faut regarder chaque mot, l'un après l'autre. Tu aides Paillette ?",
    14: "Pour la fête, il faut lire le livre des Lumis. Tu aides Paillette ?",
    15: "Sami le serpent connaît le sentier. Une lanterne s'allume quand un Lumi chante : tu aides Paillette à le trouver ?",
    16: "Dans le vent, un Lumi souffle peut-être. Tu aides Paillette à trouver son chant ?",
    17: "Pour savoir qui est passé, il faut bien observer. Tu aides Paillette ?",
    18: 'Et si un Lumi pouvait rendre ce nid tout chaud ? Tu aides Paillette à trouver son chant ?',
    19: "Un tout petit Lumi se cache peut-être dans la laine de Rémi. Tu aides Paillette à trouver son chant ?",
    20: "Nono le hérisson renifle partout. Tu aides Paillette à trouver le bon sentier ?",   # review p9: two short sentences
    21: "Près du grand arbre, un Lumi dort. Tu aides Paillette à trouver son chant ?",
    22: "Et si quelqu'un chantait, tout au fond de ce chou ? Tu aides Paillette à le découvrir ?",
    23: "Mais attention : Lulu et loup, ça se ressemble beaucoup ! Pour ne pas se tromper, il faut bien écouter. Tu aides Paillette ?",   # review p7: the gag is not told before
    24: "Momo a une idée ! Tu aides Paillette à lire ce qu'il en fait ?",   # review p8: « ravi » is taught after
    25: "Pour comprendre le message, il faut lire chaque mot. Tu aides Paillette ?",
    26: "Un grand cheval arrive au galop. Sous la boue, un Lumi attend peut-être. Tu aides Paillette à trouver son chant ?",
    27: "Pour parler avec les grenouilles, il faut lire leurs mots. Tu aides Paillette ?",
    28: "Pour que la forêt retrouve sa chanson, il faut lire son livre. Tu aides Paillette ?",
    29: 'Plouf ! Qui fait des bulles au pied de la cascade ? Tu aides Paillette à le découvrir ?',
    30: "Pour comprendre le secret des galets, il faut bien écouter. Tu aides Paillette ?",
}

# Review p2: tomorrow's recall of the word of the day is a riddle on its meaning, said after « Tu te souviens du mot de
# la dernière fois ? ». The pictures are silent and the word is said only once she has answered (build_runtime.py).
RIDDLES = {
    1: "C'est faire de la lumière, comme une étoile. Touche son image !",
    2: "C'est un bébé canard, comme Momo. Touche son image !",
    3: "C'est une artiste qui marche sur un fil sans tomber. Touche son image !",
    4: "C'est taper dans ses mains pour dire bravo. Touche son image !",
    5: "C'est quand on n'ose pas parler, et qu'on se cache un peu. Touche son image !",
    6: "C'est envoyer des gouttes d'eau partout. Touche son image !",
    7: "C'est un rond avec un trou au milieu, comme le collier de Momo. Touche son image !",
    8: "C'est une étoile qui traverse le ciel très vite. Touche son image !",
    9: "C'est se faire mal en touchant très fort quelque chose, sans le faire exprès. Touche son image !",
    10: "C'est pousser le cri du cheval. Touche son image !",
    11: "C'est un petit bateau qu'on fait avancer avec des rames. Touche son image !",
    12: "C'est la poudre jaune des fleurs, qui fait éternuer Paillette. Touche son image !",
    13: "C'est faire comme si, avec des gestes, sans dire un mot. Touche son image !",
    14: "C'est bouger tout son corps en suivant la musique. Touche son image !",
    15: "C'est une petite lampe qu'on accroche, avec une lumière dedans. Touche son image !",
    16: "Ce sont les longs poils sur le cou du cheval ou de la licorne. Touche son image !",
    17: "C'est la marque que laisse une patte sur le sol. Touche son image !",
    18: "C'est une petite pointe dure qui pique, comme sur le dos du hérisson. Touche son image !",
    19: "C'est frotter doucement le corps de quelqu'un, pour lui faire du bien. Touche son image !",
    20: "C'est l'endroit où plusieurs chemins se croisent. Touche son image !",
    21: "C'est parler tout bas, à l'oreille. Touche son image !",
    22: "C'est avoir la tête qui tourne, après avoir beaucoup tourné. Touche son image !",
    23: "C'est un endroit où l'on se cache, pour ne pas être vu. Touche son image !",
    24: "C'est être très, très content. Touche son image !",
    25: "C'est la tête en bas, ou dans le mauvais sens. Touche son image !",
    26: "C'est avancer à droite, puis à gauche, puis à droite. Touche son image !",
    27: "C'est pousser le cri de la grenouille. Touche son image !",
    28: "C'est une très grande cuillère, pour servir la soupe. Touche son image !",
    29: "C'est un bateau long et étroit, creusé dans un tronc d'arbre. Touche son image !",
    # review p4: mission 31 recalls « galet » with the same words as every other riddle
    30: "C'est un caillou tout lisse, arrondi par l'eau. Touche son image !",
}

STORIES = {
 # Review p1 (30 Nov): every NEW story names the Lumi's sound and ends on it (« … et il chante : /a/ ! », a recorded
 # clip, validate.py); titles name what the story shows; each child-read sentence tells something of the story.
 # Review p6 (1 Dec, reviews/p6): rewritten as story, not patched for the validator: M6 Lara is splashed and stops being
 # afraid; M10 the Lumis become less shy; M14 the pages are the party; M17, M22, M26 and M29 end without a fall (she
 # blushes, the cabbage bounces off her horn, she ends up stuck in a bush, Papa Ours fishes); M18 the Lumi warms the nest;
 # M19 Lulu rereads Rémi his favourite story; M23 « Lu-lu ! » heard « Lou-lou ! »; M25 Lulu reads the message twice;
 # M28 Sami and Léon at the party; M29 a real arrival in the jungle and its first Lumi; M30 Papi closes his book.
 # Review p7 (1 Dec, reviews/p7): fewer falls and pains (M2 hiccups, M3 hangs by a hoof, M5 no « aïe », M10 Lola laughs,
 # M13 Momo mimes, M22 « boum », M24 trampoline, M27 Momo soaked and laughing); M8 Lara and Ali watch the stars; M12 the
 # old wall; M14 Rémi takes the oars and the party is by the pond; M17 Sami laughs at the big hoofprints; M20 Nono sniffs
 # (« Nono a reniflé. »); M22 « Ce chou est fou ! »; M23 « Lu-lu, je te vois ! » heard « Loup ! Loup ! », Lulu rolls under
 # the cabbage; M25 Nina waits on the old wall; M26 the horse is « ravi »; M27 a « vol plané »; M28 Lulu reads the book of
 # the forest; M29 the Lumi wakes up; M30 the question is the hook's.
 # ────────────────────────────── Monde 1 : La Prairie ──────────────────────────────
 1: dict(
    hook="Dans l'herbe de la prairie, un petit Lumi dort : comment le réveiller ?",
    narr=("Dans la prairie, l'arbre aux étoiles est tout éteint. Ses Lumis, les petites étoiles qui portent les "
          "sons, dorment dans l'herbe. Paillette en trouve un, roulé en boule sous une fleur. Elle souffle "
          'doucement dessus. Le Lumi ouvre un œil, il brille, et il se met à chanter : /a/ !'),
    q='Comment Paillette réveille-t-elle le Lumi ?', a='elle souffle dessus', foils=['elle le chatouille', 'elle chante'],
    qtype='literal', pics={'a': '🌬️', 'foils': ['🤭', '🎤']},
    vocab=('briller', "faire de la lumière, comme une étoile dans la nuit", '✨'),  # review p2 (« scintiller » was hard); repris aux jours 14, 26, 28
    home="Jouez aux Lumis : l'enfant se roule en boule, vous soufflez doucement sur sa main, et elle se réveille en chantant « a », la bouche grande ouverte. Puis on échange les rôles. Tracez ensuite un grand « a » dans la farine ou sur une ardoise, en chantant son son."),
 2: dict(
    hook="Momo le caneton n'arrête pas de rire, et personne ne sait pourquoi !",   # review p5: no answer in the hook
    narr="Momo le caneton rit sans pouvoir s'arrêter. Paillette regarde sous l'aile de Momo : un petit Lumi est caché dans ses plumes, et il le chatouille ! Momo rit si fort qu'il en a le hoquet : hic ! hi hi ! hic ! Le Lumi s'étire, il brille, et il chante : /i/ !",
    q="Pourquoi Momo rit-il sans s'arrêter ?", a='un Lumi le chatouille', foils=['il voit un clown', 'il mange un gâteau'],
    qtype='literal', pics={'a': '🪶', 'foils': ['🤡', '🎂']},
    vocab=('un caneton', 'un bébé canard, comme Momo', '🐥'),  # repris aux jours 4, 11
    home="Jeu du chatouilleur : chatouillez doucement l'enfant ; elle n'a le droit de rire qu'en disant « i », avec un grand sourire. Puis dites des mots : elle sourit très fort quand elle entend « i » (lit, riz, souris). Tracez un « i » avec son petit point, en disant « i »."),
 3: dict(
    hook="Les Lumis veulent monter dans l'arbre aux étoiles, mais il est bien trop haut !",
    narr="Les Lumis veulent rejoindre l'arbre aux étoiles, mais il est très haut. Lili la coccinelle tend un fil de lumière jusqu'aux branches, et marche dessus comme une acrobate. Paillette essaie aussi… et reste pendue par un sabot, la tête en bas ! Au bout du fil, un troisième Lumi se réveille et chante : /l/ !",
    q='Qui marche le mieux sur le fil ?', a='Lili la coccinelle', foils=['Paillette', 'Momo le caneton'],
    qtype='inference', pics={'a': '🐞', 'foils': ['🦄', '🐤']},
    vocab=('une acrobate', 'une artiste qui fait des sauts, et qui marche sur un fil sans tomber', '🤸'),  # repris aux jours 4, 37
    home="Faites les acrobates sur un fil imaginaire, les bras écartés. À chaque pas, dites « la », « li », en faisant durer le « l ». Puis tracez un grand « l » dans l'air, de haut en bas."),
 4: dict(
    hook='Paillette va-t-elle réussir à marcher sur le fil, comme Lili la coccinelle ?',
    narr=("Lili la coccinelle donne une leçon d'acrobate. Paillette pose un sabot sur le fil, puis deux. Elle "
          'avance tout doucement, la langue tirée. Au milieu, elle lève un sabot pour saluer Momo le caneton… et '
          'elle tombe dans le trèfle ! Momo et Lili applaudissent quand même. Paillette se relève en riant.'),
    q='Que fait Paillette au milieu du fil ?', a='elle salue Momo', foils=['elle mange une pomme', "elle s'endort"],
    qtype='literal', pics={'a': '✋', 'foils': ['🍎', '😴']},
    vocab=('applaudir', 'taper dans ses mains pour dire bravo', '👏'),  # repris aux jours 14, 51, 75, 83
    home="Jeu du robot : dites « l… a » en faisant glisser le « l » jusqu'au « a », l'enfant dit « la ». Puis « l… i ». Ensuite, c'est elle qui fait le robot. Écrivez « la » et « li » sur un papier : elle les lit avec le doigt."),
 5: dict(
    # review p4: a new gag (the strawberry nose; mission 4 already fell in the clover), the hook resolved (the Lumis
    # come out), Ali met before he is read; « chanter ensemble » stays for mission 14
    hook="Les trois Lumis sont réveillés, mais ils sont si timides qu'ils se cachent sous les feuilles !",
    narr="Les Lumis sont si timides qu'ils se cachent sous les feuilles. Momo fait le clown : il pose une fraise sur son bec, comme un nez rouge, marche sur la tête et chante « lilala ! ». Lili la coccinelle s'envole pour mieux voir, Ali l'escargot et Paillette rient. Les Lumis éclatent de rire… et sortent de leur cachette.",
    q='Pourquoi Momo fait-il le clown ?', a='pour amuser les Lumis', foils=['pour se laver', 'pour faire peur'],
    qtype='inference', pics={'a': '😂', 'foils': ['🧼', '👻']},
    vocab=('être timide', 'ne pas oser parler, et se cacher un peu', DRAWN['timide']),  # repris aux jours 13, 10, 36
    home='Faites des grimaces chacun votre tour : celui qui rit le premier dit un mot qui chante « i » (lit, riz, Lili) en le coupant en morceaux.'),
 6: dict(
    hook='Qui ronronne comme un chat, tout au fond du ruisseau ?',
    narr="Au bord du ruisseau, quelque chose ronronne comme un chat. Lara la libellule et Lili la coccinelle se cachent derrière Ali l'escargot. Paillette trempe son sabot dans l'eau. Un Lumi tout mouillé en sort et éclabousse Lara. Elle n'a plus peur : elle rit ! C'est le quatrième Lumi. Il ronronne : /r/ !",   # review p8: Lili is there (read today)
    q='Pourquoi Lara est-elle toute mouillée ?', a="le Lumi l'a éclaboussée", foils=['il pleut', "elle est tombée à l'eau"],
    qtype='vocabulary', pics={'a': '💦', 'foils': ['🌧️', '🌊']},
    vocab=('éclabousser', "envoyer des gouttes d'eau partout, en tapant dans l'eau", '💦'),  # repris aux jours 11, 5, 27, 66
    home="Ronronnez ensemble comme deux chats, puis dites « ri », « ra » d'une voix de chat. Celui qui ronronne le plus longtemps a gagné. Tracez un « r » en ronronnant."),
 7: dict(
    hook='Momo porte un nouveau collier tout rond, mais pourquoi ce collier bâille-t-il ?',
    narr=("Momo trouve un anneau tout rond dans l'herbe. Il le met autour de son cou, comme un collier en or. Lola la "
          "vache, très sérieuse, le trouve magnifique. Mais le collier bâille, s'étire… C'est un Lumi roulé en "
          "rond, le cinquième ! Paillette rit. Le Lumi brille, ouvre une bouche toute ronde, et chante : /o/ !"),
    q="Qu'est-ce que c'était, le collier de Momo ?", a='un Lumi roulé en rond', foils=['un bijou en or', 'une pièce'],
    qtype='literal', pics={'a': '⭐', 'foils': ['💎', '🪙']},
    vocab=('un anneau', 'un rond de métal ou de bois, avec un trou au milieu', DRAWN['anneau']),  # repris aux jours 11, 74
    home="Faites des bouches toutes rondes en disant « o », puis cherchez dans la pièce trois objets ronds comme l'anneau de Momo. Tracez un « o » en tournant, sans lever le doigt."),
 8: dict(
    hook="Ce soir, Paillette veut compter les Lumis qui brillent dans l'arbre aux étoiles.",
    narr="Ce soir, Paillette compte les Lumis de l'arbre aux étoiles : un, deux, trois, quatre, cinq ! Lili la coccinelle rit de joie, Lara et Ali regardent aussi. Soudain, une page dorée traverse le ciel, comme une étoile filante. Lulu, l'ourson qui adore les livres, lève le nez : c'est une page du Grand Livre !",
    q="Qu'est-ce qui traverse le ciel ?", a='une page dorée', foils=['un oiseau', 'un avion'],
    qtype='literal', pics={'a': '📄', 'foils': ['🐦', '✈️']},
    vocab=('une étoile filante', 'une étoile qui traverse le ciel très vite, en laissant une traînée de lumière', '🌠'),  # repris aux jours 14, 70
    home="Comptez les Lumis sur vos doigts avec l'enfant : un, deux, trois, quatre, cinq. Pour chaque doigt, elle dit un son qu'elle connaît : « a », « i », « l », « r », « o »."),
 9: dict(
    hook="Pourquoi le vieux moulin de la prairie s'est-il arrêté de tourner ?",
    narr=('Le moulin ne tourne plus. Momo court et se cogne contre la porte. Aïe, il a mal ! Rémi le lama, son '
          'ami, lui fait un câlin. Paillette lève la tête : sur une aile dort le sixième Lumi. Elle le '
          "réveille. Le moulin tourne, et le Lumi chante, comme quand c'est très bon : /m/ !"),
    q='Pourquoi le moulin ne tournait-il plus ?', a='un Lumi dormait dessus', foils=['Rémi le lama le tenait', "Momo l'avait cassé"],
    qtype='inference', pics={'a': '⭐', 'foils': ['🦙', '🔨']},
    vocab=('se cogner', 'se faire mal en touchant très fort quelque chose, sans le faire exprès', '🤕'),  # repris aux jours 22, 59 (review p8: not in M23)
    home="Fermez la bouche et faites « m », comme quand c'est bon. Puis dites « ma », « mi » : l'enfant fait tourner ses bras comme les ailes du moulin à chaque syllabe. Tracez un « m » avec ses deux petites bosses."),
 10: dict(
    hook='Pour aider les Lumis timides, Paillette veut leur apprendre la langue secrète des licornes !',   # review p5
    narr="Paillette apprend aux Lumis timides la langue secrète des licornes : elle hennit, puis dit de drôles de mots inventés. Lola la vache croit que c'est une chanson : elle danse et rit si fort que sa cloche tinte ! Les Lumis éclatent de rire, et répètent les mots de licorne tout fort : ils sont déjà moins timides.",
    q='Que croit Lola la vache ?', a="que c'est une chanson", foils=["que c'est la pluie", "que c'est un Lumi"],
    qtype='literal', pics={'a': '🎵', 'foils': ['🌧️', '⭐']},
    vocab=('hennir', 'pousser le cri du cheval', '🐴'),  # repris aux jours 14, 27
    home="Inventez ensemble un mot de licorne avec les sons connus (« lomira », « rimalo »), lisez-le à voix haute, puis décidez ensemble ce qu'il veut dire."),
 11: dict(
    hook="Un Lumi flotte au milieu de l'étang : comment Paillette va-t-elle l'attraper ?",
    narr=("Un Lumi flotte au milieu de l'étang. Paillette ne sait pas nager ! Momo le caneton détache une petite "
          'barque, attachée à un anneau, et rame, rame, rame. Sur la rive, Paillette crie : « Hé ! Hé ! » Momo '
          "ramène le Lumi, qui éclabousse tout le monde. C'est le septième Lumi ! Il chante en souriant : /é/ !"),
    q='Pourquoi est-ce Momo qui va chercher le Lumi ?', a='Paillette ne sait pas nager', foils=['Momo veut pêcher', 'Paillette dort'],
    qtype='inference', pics={'a': '🦄', 'foils': ['🐟', '😴']},
    vocab=('une barque', "un petit bateau sans moteur, qu'on fait avancer avec des rames", '🚣'),  # repris aux jours 14, 86
    home='Ramez ensemble, assis par terre, en disant à chaque coup de rame : « ra-mé, ra-mé ». Puis faites trouver le son « é » à la fin. Tracez un « é » sans oublier son petit accent.'),
 12: dict(
    hook="Lulu lit une histoire aux fleurs, mais une fleur éternue sans arrêt !",
    narr="Lulu l'ourson, assis contre le vieux mur, lit une histoire aux fleurs. Mais une fleur l'empêche de lire : elle éternue sans arrêt ! Paillette la renifle : elle est toute couverte de pollen jaune. Atchoum ! Paillette éternue aussi, Lulu rit, et le huitième Lumi sort de la fleur. Il avance les lèvres et chante : /u/ !",
    q='Pourquoi Paillette fait-elle atchoum ?', a='à cause du pollen', foils=['à cause du froid', "à cause d'une mouche"],
    qtype='inference', pics={'a': '🌸', 'foils': ['❄️', '🪰']},
    vocab=('le pollen', 'la poudre jaune au cœur des fleurs, que les abeilles adorent', '🌼'),  # repris aux jours 61, 88
    home="Dites « i », puis avancez les lèvres en petit rond sans bouger la langue : c'est « u », comme dans « lune » et « tutu ». Puis dites « lu », puis « la » : l'enfant montre avec ses doigts si la bouche est en avant ou grande ouverte. Tracez un « u » comme une petite vague."),
 13: dict(
    hook="Pour chanter ensemble, les Lumis ont besoin d'une phrase : qui va la lire ?",
    narr="Les Lumis ont besoin d'une phrase pour chanter ensemble. Lili la coccinelle la lit tout haut, mot après mot : « Rémi rame sur l'étang. » Momo, lui, mime la phrase : il fait le lama qui rame, avec de grandes oreilles ! Tout le monde rit, et les Lumis, un peu moins timides, répètent la phrase.",
    q='Que fait Momo pendant que Lili lit ?', a='il fait le lama qui rame', foils=["il dort dans l'herbe", 'il mange une fleur'],
    qtype='literal', pics={'a': '🦙', 'foils': ['😴', '🌼']},
    vocab=('mimer', 'faire comme si, avec des gestes, sans dire un mot', '🙊'),  # review p7 (Momo mimes the sentence); repris aux jours 14, 17
    home="Dites une phrase de trois mots (« Momo a ri. ») en posant un doigt par mot sur la table. L'enfant compte les mots, puis c'est elle qui invente une phrase."),
 14: dict(
    hook="Aujourd'hui, c'est la fête au bord de l'étang : les Lumis vont-ils enfin chanter ensemble ?",
    narr="Aujourd'hui, c'est la fête au bord de l'étang. Momo rame, rame, rame dans sa barque, puis Rémi prend les rames à son tour. Lulu lit l'histoire des Lumis, et Momo la mime. Lola danse. Les huit Lumis s'envolent comme des étoiles filantes et chantent dans l'arbre. Paillette hennit : la page dorée montre la forêt.",
    q='Où Paillette va-t-elle aller ensuite ?', a='dans la forêt', foils=['sur la lune', 'à la plage'],
    qtype='inference', pics={'a': '🌲', 'foils': ['🌙', '🏖️']},
    vocab=('danser', 'bouger tout son corps en suivant la musique', '🕺'),  # review p2 (« une cheffe d'orchestre » was rare); repris aux jours 28, 81
    home="Imprimez le livre 1 et lisez-le au lit : l'enfant lit les phrases, vous lisez le reste. Puis rejouez la fête : chaque musicien chante un son qu'elle connaît."),
 # ─────────────────────────────── Monde 2 : La Forêt ───────────────────────────────
 15: dict(
    hook="À l'entrée de la forêt, toutes les lanternes sont éteintes : par où passer ?",
    narr=("À l'entrée de la forêt, les lanternes sont toutes éteintes. Paillette n'ose pas entrer. Une "
          "petite voix siffle dans les feuilles : c'est Sami, un serpent gentil. Il salue Paillette, glisse sur le sol "
          "et lui montre le sentier. La première lanterne s'allume, et sur la tête de Sami, un Lumi siffle : /s/ !"),
    q="Pourquoi Paillette n'ose-t-elle pas entrer ?", a='il fait tout noir', foils=['il pleut très fort', 'il y a du vent'],
    qtype='inference', pics={'a': '🌃', 'foils': ['🌧️', '🌬️']},
    vocab=('une lanterne', "une petite lampe qu'on porte ou qu'on accroche, avec une lumière dedans", '🏮'),  # repris aux jours 17, 28
    home="Sifflez comme Sami le serpent : « s ». Puis dites « sa », « si » en sifflant, et faites ramper vos mains sur la table comme deux serpents. Tracez un « s » comme un serpent qui ondule."),
 16: dict(
    hook="Un petit vent se lève dans la forêt, et Fifi la fourmi s'envole !",
    narr=("Un petit vent se lève dans la forêt. Fifi la fourmi s'accroche à une feuille… qui "
          "s'envole ! La feuille file dans le vent, avec Fifi dessus. Puis Fifi tombe dans la crinière de "
          "Paillette. La deuxième lanterne s'allume, et là, bien au chaud, un Lumi souffle comme le vent : /f/ !"),
    q='Où Fifi tombe-t-elle ?', a='dans la crinière de Paillette', foils=['sur une fleur', 'dans la rivière'],
    qtype='literal', pics={'a': '🦄', 'foils': ['🌸', '🏞️']},
    vocab=('une crinière', 'la touffe de longs poils sur le cou du cheval, du lion ou de la licorne', '🦄'),  # repris aux jours 25, 36, 45, 68, 78, 92
    home="Soufflez sur la main de l'enfant : « f », comme le vent qui emporte Fifi. Puis comparez avec « s » : avec « f », les dents touchent la lèvre. Tracez un « f » comme une canne."),
 17: dict(
    hook='Il y a de drôles de traces sur le sentier : qui est passé par là ?',
    narr="Sur le sentier, Paillette découvre de drôles de traces : de toutes petites, et de grosses traces de sabots. Les petites mènent à Fifi, couverte de boue : elle a sali tout le sentier ! Les grosses… mènent à Paillette elle-même ! Sami le serpent mime ses gros sabots en riant, et Paillette rougit jusqu'au bout de la corne.",
    q='Qui a fait les grosses traces ?', a='Paillette', foils=['un cheval', 'un ours'],
    qtype='inference', pics={'a': '🦄', 'foils': ['🐴', '🐻']},
    vocab=('une trace', 'la marque que laisse un pied ou une patte, sur le sol', '🐾'),  # repris aux jours 47, 90
    home="Jeu des traces : l'enfant ferme les yeux, vous tapez sur la table un pas léger, puis un pas lourd. Elle devine qui est passé, Fifi ou Paillette. Puis cherchez des mots qui riment : lit, riz, souris."),
 18: dict(
    hook='Nono le hérisson a froid la nuit : il lui faut un nid bien doux !',
    narr=('Nono a froid la nuit. Paillette lui fait un nid de mousse, Fifi apporte des plumes. « Fini ! » crie '
          'Fifi. Nono se roule dedans : les plumes collent à ses piquants, il ressemble à un oiseau ! Au fond '
          "du nid, soudain tout chaud, un Lumi se réveille. La troisième lanterne s'allume. Il chante par le "
          'nez : /n/ !'),
    q='Pourquoi Nono ressemble-t-il à un oiseau ?', a='il est couvert de plumes', foils=['il sait voler', 'il chante très fort'],
    qtype='inference', pics={'a': '🪶', 'foils': ['🦅', '📢']},
    vocab=('un piquant', 'une petite pointe dure qui pique, comme sur le dos du hérisson', '🦔'),  # repris aux jours 20, 28
    home="Bouchez-vous le nez en disant « n » : le son s'arrête ! Puis dites « ni », « na » le nez bouché, et riez de la drôle de voix. Tracez un « n » avec une seule bosse."),
 19: dict(
    hook="Rémi le lama arrive avec Lulu l'ourson, mais Rémi a mal aux pattes !",   # review p9: no ambiguous « il »   # review p6: Lulu arrives here (not in M23)
    narr=('Rémi le lama a mal aux pattes. Paillette les lui masse avec son museau. Lulu, lui, relit à Rémi son '
          "histoire préférée, pour qu'il oublie sa douleur. Dans la laine de Rémi, un tout petit Lumi se "
          "réveille, et la quatrième lanterne s'allume. Il chante si bas qu'on l'entend à peine : /e/ !"),
    q='Que fait Paillette pour aider Rémi ?', a='elle lui masse les pattes', foils=['elle lui chante une chanson', 'elle lui donne du lait'],
    qtype='literal', pics={'a': '🦶', 'foils': ['🎶', '🥛']},
    vocab=('masser', "appuyer et frotter doucement sur le corps de quelqu'un, pour lui faire du bien", DRAWN['masser']),   # review p5: 👐 was not « masser »  # repris aux jours 55, 93
    home="Jeu du tout petit son : dites « le chat, le loup, le lit » en chuchotant le petit mot « le ». L'enfant répète avec un son tout petit, puis invente sa propre liste. Tracez un « e » en boucle."),
 20: dict(
    hook='Au carrefour, Nina la chouette attend Paillette : quel sentier mène au lac ?',
    narr="Au carrefour, trois sentiers partent dans la forêt. Nina la chouette hulule : « Suivez l'odeur des fraises ! » Nono renifle, Paillette renifle : le premier sentier sent la menthe, le deuxième les cailloux mouillés, le troisième la fraise. C'est le chemin du lac ! Nono pique toutes les fraises avec ses piquants : il a tout fini !",
    q='Quel sentier Paillette va-t-elle prendre ?', a='celui qui sent la fraise', foils=['celui de la menthe', 'celui des cailloux'],
    qtype='inference', pics={'a': '🍓', 'foils': ['🌿', '🪨']},
    vocab=('un carrefour', "l'endroit où plusieurs chemins se croisent", DRAWN['carrefour']),  # repris aux jours 25, 60
    home="Jeu du carrefour : à chaque porte de la maison, l'enfant choisit son chemin en disant un mot qui rime avec « souris » (lit, riz, nid)."),
 21: dict(
    hook='Chut, Nina la chouette a un grand secret à dire à Paillette.',
    narr=("Momo a marché avec Paillette jusqu'au grand arbre. « Chut, mon chéri ! » Nina la chouette leur chuchote un secret : "
          'la chanson de la forêt est cachée près du lac. Paillette répète le secret… si fort que tous les animaux '
          "l'entendent ! Tout le monde rit. La cinquième lanterne s'allume, et un Lumi souffle : /ch/ !"),
    q='Où est cachée la chanson de la forêt ?', a='près du lac', foils=['dans un arbre', 'sous une pierre'],
    qtype='literal', pics={'a': '🏞️', 'foils': ['🌳', '🪨']},
    vocab=('chuchoter', "parler tout bas, tout doucement, à l'oreille", '🤫'),  # repris aux jours 53, 69
    home="Chuchotez-vous des mots à l'oreille : « chat », « chou », « chapeau ». L'enfant répète tout bas et dit si elle entend « ch », comme dans « chut ». Tracez « ch » : deux lettres, un seul son."),
 22: dict(
    hook='Un énorme chou roule tout seul dans la forêt : où va-t-il ?',
    narr="Un énorme chou, tout mou, descend la colline. Momo court derrière : « Ouh là là ! Ce chou est fou ! » Paillette veut l'arrêter, mais le chou rebondit. Il roule, et boum, il se cogne contre un arbre ! La sixième lanterne s'allume : du fond du chou sort un Lumi tout étourdi, qui hurle comme un loup : /ou/ !",   # review p9: the Lumi was in the cabbage
    q='Pourquoi la tête du Lumi tourne-t-elle ?', a='il a beaucoup roulé', foils=['il a trop mangé', 'il a très sommeil'],
    qtype='inference', pics={'a': '🥬', 'foils': ['🍰', '😴']},
    vocab=('être étourdi', "avoir la tête qui tourne, après avoir beaucoup tourné", '😵‍💫'),  # repris aux jours 26, 27
    home='Hurlez comme des loups : « ou ». Puis dites « mou », « fou », « chou » avec une bouche toute ronde, et roulez par terre comme le chou, jusqu\'à être tout étourdis.'),
 23: dict(
    hook='Léon le loup veut jouer à cache-cache avec Lulu et Paillette : qui va gagner ?',
    narr='Léon, un loup gentil, joue à cache-cache avec Lulu et Paillette. Lulu roule et se met en boule sur le gros chou. Paillette choisit une cachette derrière un arbre. Léon crie : « Lu-lu, je te vois ! » Paillette croit entendre « Loup ! Loup ! » : un autre loup ? Elle sort pour voir… et tombe nez à nez avec Léon : perdu !',
    q='Pourquoi Paillette sort-elle de sa cachette ?', a='elle a mal entendu', foils=['elle a faim', 'elle a froid'],
    qtype='inference', pics={'a': '👂', 'foils': ['🍽️', '🥶']},
    vocab=('une cachette', "un endroit où l'on se cache, pour ne pas être vu", '🙈'),  # repris aux jours 36, 64, 95
    home="Jeu des bouches : vous dites « lu » ou « lou ». Pour « u », la langue reste tout devant (on dit « i » et on avance les lèvres) ; pour « ou », le son vient du fond de la bouche, comme le loup. L'enfant montre devant ou derrière avec son doigt. Puis inversez les rôles."),
 24: dict(
    hook="Le gros chou est tout mou d'avoir tant roulé : que vont en faire les amis ?",   # review p8: no « cabossé »
    narr="Le gros chou est tout mou. Momo et Lulu en font un oreiller pour la sieste. Paillette s'allonge à côté et s'endort la première. Elle ronfle si fort que le chou tremble, et Momo rebondit dessus comme sur un trampoline. Tout étourdi, il est ravi ! Momo et Lulu se regardent… et éclatent de rire.",
    q='Avec quoi Momo et Lulu font-ils un oreiller ?', a='avec le chou', foils=['avec des feuilles', 'avec de la laine'],
    qtype='literal', pics={'a': '🥬', 'foils': ['🍃', '🧶']},
    vocab=('être ravi', 'être très, très content', '😄'),  # repris aux jours 25, 28, 42
    home="Jeu du « et » : l'enfant dit deux choses qu'elle aime, reliées par « et » (« le chocolat et les câlins »). Puis dites « Le chou est mou » : elle tape dans ses mains sur le petit mot « est »."),
 25: dict(
    hook="Un message de Nina pend au bout d'une branche : qui saura le lire ?",
    narr="Au carrefour, Nina la chouette, perchée sur un vieux mur, a accroché un message à une branche. Paillette le regarde… mais elle le tient à l'envers ! Lulu l'ourson, qui adore les livres, le retourne. Il le lit, puis le relit pour être sûr : « Au lac, cherchez les grenouilles ! » Paillette saute de joie.",
    q='Qui retourne le message ?', a="Lulu l'ourson", foils=['Paillette', 'Nina la chouette'],
    qtype='literal', pics={'a': '🧸', 'foils': ['🦄', '🦉']},
    vocab=("à l'envers", 'la tête en bas, ou dans le mauvais sens', '🙃'),  # repris aux jours 31, 87
    home="Jeu du message : chuchotez une phrase courte (« Nina a un message. »). L'enfant la répète, puis compte les mots sur ses doigts."),
 26: dict(
    hook='Un vieux vélo est caché sous la boue : qui va le nettoyer ?',
    narr="Au bord du sentier, Paillette trouve un vieux vélo couvert de boue. Le grand cheval, ravi de rendre service, le lave avec sa langue. Beurk ! Le vélo brille. Paillette l'essaie : ça zigzague… et elle finit coincée dans un buisson, la crinière pleine de feuilles. La septième lanterne s'allume, et un Lumi vibre de rire : /v/ !",
    q='Avec quoi le cheval lave-t-il le vélo ?', a='avec sa langue', foils=['avec un seau', 'avec une éponge'],
    qtype='literal', pics={'a': '👅', 'foils': ['🪣', '🧽']},
    vocab=('zigzaguer', 'avancer en allant à droite, puis à gauche, puis à droite', DRAWN['zigzag']),  # repris aux jours 25, 29
    home='La main sur la gorge, dites « f », puis « v » : avec « v », la gorge vibre comme le vélo sur les cailloux. Puis zigzaguez dans la pièce en disant « vélo ». Tracez un « v » pointu.'),
 27: dict(
    hook='Au bord du lac, on entend des mots de licorne : qui parle ainsi ?',
    narr='Momo a roulé jusqu\'au lac en zigzaguant sur le vieux vélo. Des grenouilles coassent dans la langue secrète des licornes ! Paillette hennit pour répondre. Une grenouille saute de surprise, fait un vol plané et retombe sur un nénuphar tout mou, en éclaboussant Momo. Le voilà tout mouillé, et il éclate de rire !',
    q='Pourquoi la grenouille saute-t-elle ?', a="Paillette l'a surprise", foils=['elle a très froid', 'elle voit un serpent'],
    qtype='inference', pics={'a': '😮', 'foils': ['❄️', '🐍']},
    vocab=('coasser', 'pousser le cri de la grenouille', '🐸'),  # repris aux jours 28, 89
    home="Inventez chacun un mot de licorne (« fouvani », « lumora ») et dites-le comme une grenouille qui coasse. L'autre doit le répéter exactement."),
 28: dict(
    hook="Aujourd'hui, toutes les lanternes de la forêt vont-elles enfin s'allumer ?",
    narr='Les sept Lumis chantent, les lanternes brillent. Les grenouilles coassent, Nono danse avec ses piquants. Lulu lit le livre de la forêt : toutes leurs aventures sont dedans ! Le gros chou, tout mou, finit en soupe salée, servie à la louche. Paillette en reprend trois fois : miam ! Nina trouve une page dorée : elle montre la rivière.',   # review E1 (D19): the golden page; review p8: the fact the question asks about is told again
    q='Pourquoi Paillette reprend-elle trois fois de la soupe ?', a='elle la trouve délicieuse', foils=["elle n'aime pas la soupe", 'elle veut faire rire'],
    qtype='inference', pics={'a': '🥣', 'foils': ['🤢', '🤡']},
    vocab=('une louche', 'une très grande cuillère, pour servir la soupe', DRAWN['louche']),  # repris aux jours 42, 62
    home="Imprimez le livre 2. L'enfant lit les phrases, vous lisez le texte du narrateur. Puis rejouez l'histoire du chou avec vos mains."),
 # ─────────────────────── Monde 3 : La Rivière de la jungle ───────────────────────
 29: dict(
    hook='Au bout de la rivière, la cascade de la jungle ne fait plus aucun bruit : pourquoi ?',   # review p6: a real arrival in world 3
    narr="Paillette arrive dans la jungle avec Julie la loutre, en pirogue. Papa Ours zigzague comme un fou derrière un poisson. Plouf… loupé ! Plouf… loupé ! Au troisième plouf, il attrape un Lumi, qui se réveille en faisant des bulles. C'est le premier Lumi de la jungle, et la cascade se remet à chanter : {pa} {pa} {pa} !",
    q='Pourquoi la cascade se remet-elle à chanter ?', a="un Lumi s'est réveillé", foils=["il s'est mis à pleuvoir", 'Papa Ours chante'],
    qtype='inference', pics={'a': '⭐', 'foils': ['🌧️', '🐻']},
    vocab=('une pirogue', "un bateau long et étroit, souvent creusé dans un tronc d'arbre", '🛶'),  # repris aux jours 40, 41
    home='Mettez la main devant la bouche et dites « pa », « pi », « po » : on sent un petit souffle. Le « p » ne se dit jamais tout seul. Tracez un « p » avec sa longue jambe.'),
 30: dict(
    # review p4: Papi's glasses are told (the scenes show 🐻👓), and the words read are the story's (pou, loupé)
    hook='Papi Ours, avec ses grosses lunettes, ramasse des galets : pourquoi sont-ils si doux ?',
    narr="Papi Ours a lu son livre. Il le referme et ramasse des galets sur le sable, ronds comme des bonbons. Paillette, gourmande, en lèche un. Pouah ! Il a le goût de la rivière ! Papi se gratte la tête : un pou ? Non, du sable ! L'eau a roulé et frotté les galets : ils sont devenus tout doux.",
    q='Pourquoi les galets sont-ils tout doux ?', a="l'eau les a frottés", foils=['Papi les a lavés', 'ce sont des bonbons'],
    qtype='inference', pics={'a': '💧', 'foils': ['🧼', '🍬']},
    vocab=('un galet', "un caillou tout lisse, arrondi par l'eau", '🪨'),  # repris aux jours 37, 40
    home='Touchez les yeux fermés des choses lisses et des choses rugueuses de la maison. Pour chaque chose lisse, dites un mot avec « p » : papi, pou, papa.'),

 31: dict(
    hook='Tic, tac, tic : qui tape sur les troncs, au bord de la rivière ?',
    narr=('Tic, tac, tic ! Madame Castor tape sur un tronc avec sa queue plate. Elle construit un barrage, pour '
          "faire une piscine aux bébés castors. Paillette veut l'aider, mais elle porte une branche à l'envers, "
          'les feuilles devant les yeux : elle renverse tout le tas ! Madame Castor rit. Dessous, un Lumi tape du '
          'pied : tic, tac.'),
    q='Pourquoi Madame Castor construit-elle un barrage ?', a='pour faire une piscine', foils=['pour attraper des poissons', 'pour se cacher'],
    qtype='literal', pics=None,
    vocab=('un barrage', "un grand mur de bois ou de pierres, qui retient l'eau de la rivière", '🦫'),  # repris aux jours 35, 40
    home="Jouez à l'horloge : tapez « t, t, t » avec la langue derrière les dents, puis « ta », « té », « ti » en tapant sur la table, comme Madame Castor."),
 32: dict(
    hook='Madame Castor a préparé des cadeaux, mais les étiquettes se sont mélangées !',
    narr=('Pour remercier ses amis, Madame Castor a préparé des cadeaux. Mais les étiquettes se sont mélangées ! '
          'Paillette ouvre un paquet : un tutu rose ! Elle le met sur sa tête, comme un chapeau. Tout le monde '
          "rit. Julie lit l'étiquette : le tutu est pour Fifi la fourmi, et le pâté de sable pour Momo."),
    q='Pourquoi tout le monde rit-il ?', a='Paillette porte un tutu', foils=["Momo est tombé à l'eau", 'Julie raconte une blague'],
    qtype='inference', pics=None,
    vocab=('une étiquette', "un petit papier où l'on écrit à qui est une chose, ou ce qu'il y a dedans", '🏷️'),  # repris aux jours 57, 84
    home="Faites des paquets imaginaires « pour papa », « pour maman », « pour le chat » : l'enfant dit à qui va chaque cadeau en commençant par « pour »."),
 33: dict(
    hook='La lune est-elle vraiment tombée dans la rivière ?',
    narr=("Ce soir, Paillette voit la lune au fond de la rivière. Elle croit que la lune est tombée dans l'eau ! "
          'Avec Lola la vache, elle veut la repêcher. Lola lève la tête et rit : la lune est toujours dans le '
          "ciel. Dans l'eau, c'est son reflet. Un Lumi muet se réveille et sourit."),
    q='Pourquoi Lola rit-elle ?', a="la lune n'est pas tombée", foils=['Paillette est mouillée', 'elle voit un poisson'],
    qtype='inference', pics=None,
    vocab=('un reflet', "l'image que l'on voit dans l'eau ou dans un miroir", '🪞'),  # repris aux jours 66, 72
    home="Dites « lune », « tarte », « tomate » : à la fin, on n'entend pas le e. À chaque mot, l'enfant cache une main dans son dos, comme le Lumi muet."),
 34: dict(
    hook='Une mouche gourmande tourne autour de la tarte de Papi Ours : comment la chasser ?',
    narr=('Papi Ours a fait une tarte aux prunes. Une mouche gourmande se pose dessus. Papi souffle, la mouche '
          "s'envole… et se pose sur la corne de Paillette ! Paillette la regarde de tout près, et ses yeux se "
          'croisent ! La mouche, tout étourdie, repart vers la cascade. Papi rit : il peut enfin goûter sa tarte.'),
    q='Pourquoi Papi peut-il enfin goûter sa tarte ?', a='la mouche est partie', foils=['la tarte est enfin cuite', 'Paillette est partie'],
    qtype='inference', pics=None,
    vocab=('être gourmand', 'adorer manger de bonnes choses', '😋'),  # repris aux jours 54, 88
    home="Jouez à la mouche : votre doigt « vole » et se pose sur un objet ; l'enfant dit son nom et écoute s'il finit par un e muet (tarte, lune, mouche)."),
 35: dict(
    hook='Dans le potager de Papi, un melon se met à rouler tout seul !',
    narr=('Dans le potager de Papi Ours, un chaton grimpe sur un gros melon. Le melon se met à rouler ! Paillette '
          "court derrière, glisse sur une salade et roule elle aussi. Tout le monde s'arrête contre le barrage de "
          "Madame Castor. Le melon s'ouvre en deux : dedans, un Lumi tout rond fait un son tout rond."),
    q='Qui grimpe sur le melon ?', a='un chaton', foils=['Paillette', 'Papi Ours'],
    qtype='literal', pics=None,
    vocab=('un potager', "un jardin où l'on fait pousser des légumes", '🥕'),  # repris aux jours 47, 90
    home='Faites un son rond, la bouche ronde et le son dans le nez : « on ». Puis cherchez des mots qui finissent par « on » : mouton, melon, savon, ballon.'),
 36: dict(
    hook='Un lion se cache derrière un rocher : de qui a-t-il peur ?',
    narr=("Paillette voit une crinière dépasser d'un rocher. C'est un lion ! Mais ce lion est très timide : il a "
          "peur d'un petit mouton. Paillette s'approche du lion et lui fait un câlin. Le mouton, qui s'appelle "
          'Pompon, dit bonjour. Le lion sort de sa cachette, et il rougit. Un lion, un mouton, une licorne : '
          'trois amis.'),
    q='Que veut dire « le lion rougit » ?', a='il devient tout rouge', foils=['il devient tout petit', 'il devient très fort'],
    qtype='vocabulary', pics=None,
    vocab=('rougir', 'devenir tout rouge, quand on est un peu gêné ou timide', '☺️'),  # repris aux jours 46, 62
    home="Comptez les objets de la pièce en disant « un » devant chacun : un pied, un nez, un coussin. L'enfant reconnaît le petit mot « un » d'un coup d'œil."),
 37: dict(
    hook='Julie la loutre veut apprendre à jongler à Paillette : bonne idée ?',
    narr=('Julie la loutre jongle avec trois galets, comme une acrobate, sans en faire tomber un seul. Paillette '
          "veut essayer. Elle lance un galet en l'air… et le rattrape sur le bout de sa corne ! Le deuxième tombe "
          "dans l'eau, plouf. Le troisième atterrit dans le chapeau de Papa Ours. Un Lumi en sort en riant."),
    q='Où atterrit le troisième galet ?', a='dans un chapeau', foils=['sur sa corne', 'dans la pirogue'],
    qtype='literal', pics=None,
    vocab=('jongler', 'lancer et rattraper plusieurs objets, sans les faire tomber', '🤹'),  # repris aux jours 83, 92
    home='Jonglez avec deux balles imaginaires en disant « ju », « jo », « ja » à chaque lancer. Comparez « ch » et « j » : avec « j », la gorge vibre.'),
 38: dict(
    hook='Une grosse averse tombe sur la rivière, et Lulu a emporté son livre préféré !',
    narr=("Plic, ploc, une grosse averse tombe sur la rivière. Lulu l'ourson serre son livre contre lui. Julie la "
          'loutre arrache une grande fougère et en fait un toit au-dessus du livre. Paillette, elle, ouvre la '
          "bouche pour boire la pluie. Sous la fougère, une plume brille : c'est un Lumi !"),
    q="Qu'est-ce qu'une averse ?", a='une grosse pluie', foils=['un gros nuage', 'une grande fougère'],
    qtype='vocabulary', pics=None,
    vocab=('une averse', "une pluie forte qui tombe d'un coup, puis qui s'arrête", '🌧️'),  # repris aux jours 44, 68
    home="Dites « p… l… » de plus en plus vite jusqu'à « pl », comme la pluie : « plic, ploc ». Puis « pr », comme dans « prune »."),
 39: dict(
    hook="Rubis la petite dragonne a le hoquet : comment l'arrêter ?",
    narr=('Rubis la petite dragonne a mangé une mangue beaucoup trop vite. Maintenant, elle a le hoquet ! À '
          'chaque hic, une bulle de fumée rose sort de son nez. Paillette surgit derrière un buisson, les sabots '
          "en l'air. Rubis sursaute… puis éclate de rire. Le hoquet est parti ! Dans la dernière bulle, un Lumi "
          'fait dodo.'),
    q='Pourquoi Rubis a-t-elle le hoquet ?', a='elle a mangé trop vite', foils=['elle a eu froid', 'elle a trop couru'],
    qtype='inference', pics=None,
    vocab=('une mangue', "un gros fruit sucré, orange à l'intérieur, qui pousse dans les pays chauds", '🥭'),  # repris aux jours 58, 63
    home='Faites le hoquet du dragon : « hic » ! Puis comparez « ta » et « da », la main sur la gorge : avec « d », ça vibre.'),
 40: dict(
    hook='Pour rejoindre la cascade, il faut traverser la rivière : mais comment ?',
    narr=('Pour rejoindre la cascade, il faut traverser la rivière. Madame Castor a posé de grands galets près de '
          'son barrage, comme des marches. Julie passe en pirogue, Rubis vole, et Paillette saute de galet en '
          'galet. Au dernier, elle glisse… mais Rubis la rattrape par la queue, juste à temps ! Paillette la '
          "remercie d'un bisou."),
    q='Pourquoi Paillette fait-elle un bisou à Rubis ?', a="Rubis l'a rattrapée", foils=['Rubis a froid', "c'est son anniversaire"],
    qtype='inference', pics=None,
    vocab=('remercier', "dire merci à quelqu'un", '🙏'),  # repris aux jours 56, 73, 78
    home="Posez des galets imaginaires par terre et traversez la rivière en sautant : à chaque saut, l'enfant dit un mot de la semaine (dune, trou, jupe)."),
 41: dict(
    hook="Une bouteille flotte sur la rivière, avec un papier dedans : qui l'a envoyée ?",
    narr=("Une bouteille flotte près de la pirogue. Paillette l'attrape avec sa corne. Dedans, un message en mots "
          'de licorne ! Julie le lit tout haut, et tout le monde rit, car ces mots ne veulent rien dire. En bas '
          "du papier, il y a un indice : une plume de chouette, et le dessin d'une cascade."),
    q='Qui a envoyé le message, à ton avis ?', a='Nina la chouette', foils=['Papa Ours', 'le lion'],
    qtype='inference', pics=None,
    vocab=('un indice', 'une petite chose qui aide à trouver la réponse', '🔍'),  # repris aux jours 58, 90, 97
    home="Choisissez un objet de la pièce et donnez un indice (« il est rond », « il est près de la fenêtre ») ; l'enfant devine. Puis c'est elle qui donne les indices."),
 42: dict(
    hook='Pompon le mouton est malade : pourra-t-il venir à la fête de la cascade ?',
    narr=('Pompon le mouton a un gros rhume. Julie lui sert une soupe chaude avec sa louche, le lion lui apporte '
          'une prune, et Paillette lui chante une berceuse. Le lendemain, Pompon est guéri et ravi ! Les sept Lumis '
          'rejoignent la cascade. À ses pieds, une page dorée montre les montagnes.'),   # review E1 (D19): a golden page ends each book   # review E1 (D19): a golden page ends each world's book
    q='Pourquoi Pompon va-t-il mieux ?', a="ses amis l'ont soigné", foils=['il a beaucoup couru', 'il a dormi dehors'],
    qtype='inference', pics=None,
    vocab=('une berceuse', "une chanson douce, pour s'endormir", '🎶'),  # repris aux jours 67, 68
    home='Chantez une berceuse inventée à un doudou, avec des mots en « on » : « dors, petit mouton, dors, mon petit lion ».'),
 # ──────────────────────── Monde 4 : Les Montagnes de glace ────────────────────────
 43: dict(
    hook='Dans les montagnes de glace, les cloches sont gelées : plus un seul ding dong !',
    narr=('En haut de la montagne, toutes les cloches sont gelées. Mimi la marmotte chante très fort pour les '
          "réveiller, et l'écho répète chaque note. Paillette chante aussi, mais elle fait un drôle de cri de "
          "licorne. L'écho le répète trois fois ! Mimi rit aux éclats. Dans la neige, un Lumi se réveille."),
    q='Pourquoi Mimi rit-elle aux éclats ?', a='à cause du cri', foils=['à cause du froid', 'à cause des cloches'],
    qtype='inference', pics=None,
    vocab=("l'écho", 'le son qui revient quand on crie fort dans la montagne', '🗣️'),  # repris aux jours 44, 49, 56
    home="Faites l'écho : vous dites « maman », l'enfant répète tout doucement, comme un écho lointain. Puis « chanter », « enfant », « manger » : on entend « an »."),
 44: dict(
    hook='Le vent a emporté le linge de Maman Marmotte : où est passé le pantalon ?',
    narr=("Maman Marmotte a étendu son linge au soleil. Un coup de vent emporte tout ! Paillette court après "
          'les chaussettes et attrape un bonnet avec sa corne. Le pantalon, lui, atterrit sur le dos de Pompon le '
          'mouton. Pompon se regarde et prend la pose : il se trouve très élégant. Tout le monde rit, même '
          "l'écho."),
    q='Comment Pompon se sent-il avec le pantalon ?', a='très fier', foils=['très triste', 'très fâché'],
    qtype='inference', pics=None,
    vocab=('être élégant', 'être très bien habillé', '🎩'),  # repris aux jours 52, 85
    home="Bouche ronde pour « on », bouche grande ouverte pour « an » : vous dites « ton » ou « tan », l'enfant montre la bonne bouche. Puis inversez les rôles."),
 45: dict(
    hook='Clac, clac : quel est ce bruit qui fait sursauter Biquette la chèvre ?',
    narr=("Clac ! Clac ! Biquette la chèvre sursaute et se cache derrière un rocher. Paillette cherche d'où vient "
          "ce bruit. Ce sont deux cailloux qui claquent l'un contre l'autre… tout seuls ? Non ! C'est un petit "
          'Lumi tout gelé qui les fait claquer. Paillette le glisse vite dans sa crinière, bien au chaud.'),
    q='Pourquoi Paillette glisse-t-elle le Lumi dans sa crinière ?', a='pour le réchauffer', foils=['pour jouer à cache-cache', 'pour le cacher à Biquette'],
    qtype='inference', pics=None,
    vocab=('sursauter', "faire un petit bond, d'un coup, quand on est surpris", '😲'),  # repris aux jours 53, 89
    home='Claquez la langue comme deux cailloux : « k », « k ». Puis dites « ca », « co », « cou » en tapant dans vos mains.'),
 46: dict(
    hook="Le cochon de la cabane cache un trésor sous son lit : qu'est-ce que c'est ?",
    narr=("Tout en haut de la montagne, un cochon garde une petite cabane. Il dit qu'il cache un trésor sous son "
          'lit. Paillette est très curieuse. Elle se glisse sous le lit et trouve… des chaussettes, des miettes '
          "et une boîte de café ! Le cochon rougit : pour lui, le café, c'est un vrai trésor."),
    q='Pourquoi le cochon rougit-il ?', a="son trésor, c'est du café", foils=['il a trop chaud', 'il est malade'],
    qtype='inference', pics=None,
    vocab=('être curieux', 'vouloir tout voir et tout savoir', '👀'),  # repris aux jours 52, 61, 67, 81
    home="Choisissez un « trésor » imaginaire caché dans la pièce. L'enfant le cherche en disant des mots qui commencent par « k » : cabane, café, cochon, coco."),
 47: dict(
    hook='Un petit lapin a perdu sa carotte dans la neige : où peut-elle être ?',
    narr=('Un lapin pleure entre les sapins : il a perdu la carotte de son potager. Paillette suit ses traces et '
          'creuse la neige avec son sabot. Rien ! Soudain, elle voit un bout orange. Elle tire, tire… et le '
          "bonhomme de neige n'a plus de nez ! Le lapin éclate de rire. Un Lumi rieur sort du sapin."),
    q="Qu'est-ce que Paillette a tiré, en vrai ?", a='le nez du bonhomme', foils=['la carotte du lapin', 'un bonbon orange'],
    qtype='inference', pics=None,
    vocab=('creuser', 'faire un trou dans la terre, dans le sable ou dans la neige', '⛏️'),  # repris aux jours 48, 90
    home="Jeu du « in » : dites des mots, l'enfant saute comme un lapin quand elle entend « in » à la fin (lapin, sapin, matin, chat, moulin)."),
 48: dict(
    hook="Le petit lapin cherche toujours sa carotte : quelqu'un l'a vue ?",
    narr=('Dans un sapin creux habite un lutin. Il a tout vu : la carotte du lapin est tombée dans un trou, sous '
          'la neige. Paillette creuse doucement, et la carotte apparaît. Le lapin file sur le chemin avec sa '
          "carotte, en faisant de grands bonds. Le lutin fait un clin d'œil à Paillette."),
    q='Comment le lapin se sent-il à la fin ?', a='très content', foils=['très fâché', 'très fatigué'],
    qtype='inference', pics=None,
    vocab=("un clin d'œil", 'un œil qui se ferme très vite, pour faire un petit signe', '😉'),  # repris aux jours 79, 99
    home="L'enfant lit les deux phrases du jour, puis vous les mimez. Ensuite, vous dites une phrase (« Le lapin a filé »), et c'est elle qui la mime."),
 49: dict(
    hook='Le bébé chamois veut voir le sommet, mais ses pattes sont trop petites !',
    narr=("Le bébé chamois rêve d'aller au sommet de la montagne, mais ses pattes sont trop petites. Alors il "
          "souffle des bulles, et chaque bulle s'envole tout là-haut. L'écho fait bloup, bloup. Paillette en "
          'attrape une avec sa corne. La bulle éclate, et un Lumi tombe sur son nez, en faisant des bulles comme '
          'un bébé.'),
    q='Que trouve Paillette dans la bulle ?', a='un Lumi', foils=['un bonbon', 'de la neige'],
    qtype='literal', pics=None,
    vocab=('le sommet', 'le point le plus haut de la montagne', '🏔️'),  # repris aux jours 51, 86
    home='Faites des bulles imaginaires en disant « b, b, b », les lèvres collées. Puis « ba », « bé », « bo » : à chaque son, une bulle éclate !'),
 50: dict(
    hook='Qui va gagner la partie de dés, Rubis ou le bébé chamois ?',
    narr=('Rubis la petite dragonne est venue de la jungle pour jouer aux dés avec le bébé chamois. Paillette '
          'compte les points. Elle se trompe, recompte, se trompe encore… et finit par compter ses propres sabots '
          '! Le bébé chamois gagne la partie. Rubis rit quand même, et elle lui offre une bulle de fumée rose.'),
    q="Est-ce que Rubis est fâchée d'avoir perdu ?", a='non, elle rit', foils=['oui, elle pleure', 'oui, elle boude'],
    qtype='inference', pics=None,
    vocab=('une partie', "un jeu, du début jusqu'à la fin", '🎲'),  # repris aux jours 55, 95
    home="Poings fermés, pouces levés : la main gauche fait le b, la main droite fait le d. Dites « bé » ou « dé », l'enfant lève la bonne main."),
 51: dict(
    hook='Un petit crabe est arrivé tout en haut de la montagne : comment a-t-il fait ?',
    narr=("Un petit crabe a escaladé toute la montagne, de la plage jusqu'au sommet. Il est très fatigué, mais si "
          "content ! Il fait sonner une cloche pour dire à tout le monde : « J'ai réussi ! » Paillette applaudit "
          "des sabots, glisse sur la glace et s'assoit dans la neige. La cloche dégèle, et un Lumi en sort."),
    q='Que veut dire « escalader » ?', a='grimper tout en haut', foils=['nager très loin', 'dormir dehors'],
    qtype='vocabulary', pics=None,
    vocab=('escalader', "grimper tout en haut, en s'accrochant avec les mains et les pieds", '🧗'),  # repris aux jours 79, 86
    home="Dites des mots en enchaînant très vite les deux premiers sons : « crabe », « clé », « blé », « drôle ». L'enfant les répète de plus en plus vite."),
 52: dict(
    hook="Un crocodile en cravate arrive dans la montagne : qui l'a invité ?",
    narr=("Un crocodile en cravate arrive dans la montagne. Il est très élégant, mais personne ne sait qui l'a "
          "invité. Biquette se cache derrière Paillette. Paillette, curieuse, s'approche : le crocodile montre "
          "son invitation. C'est Mimi qui l'a invité ! Il a apporté une écharpe pour chaque cloche, pour qu'elles "
          "n'aient plus froid."),
    q='Pourquoi Biquette se cache-t-elle ?', a='le crocodile lui fait peur', foils=['elle joue à cache-cache', 'elle a sommeil'],
    qtype='inference', pics=None,
    vocab=('une invitation', "une carte ou un message qui demande à quelqu'un de venir à une fête", '💌'),  # repris aux jours 60, 85
    home="Invitez un doudou à une fête imaginaire : l'enfant dit l'invitation à voix haute (« Viens à la fête ! ») et vous comptez les mots ensemble."),
 53: dict(
    hook='Chut, trois souris veulent traverser la cabane sans réveiller le chat.',
    narr=('Dans la cabane, un petit chat dort sur le tapis. Trois souris veulent passer sans le réveiller. Elles '
          'chuchotent, et elles marchent sur la pointe des pieds. Paillette veut faire pareil, mais ses sabots '
          'font toc, toc ! Le chat sursaute, ouvre un œil, puis se rendort. Ouf ! Sous le tapis, un Lumi '
          'silencieux sourit.'),
    q='Pourquoi le chat ouvre-t-il un œil ?', a='les sabots font du bruit', foils=['il a faim', 'il entend une cloche'],
    qtype='inference', pics=None,
    vocab=('marcher sur la pointe des pieds', 'marcher tout doucement, sur le bout des pieds', '🩰'),  # repris aux jours 69, 89
    home="Marchez sur la pointe des pieds jusqu'à un objet et dites son nom : chat, lit, tapis. On ne prononce pas la dernière lettre : elle dort, comme le chat !"),
 54: dict(
    hook="Toc, toc, toc : quelqu'un frappe à la porte de la cabane des lapins !",
    narr=("Toc, toc, toc ! Quelqu'un frappe à la porte de la cabane. Les lapins regardent par la fenêtre : c'est "
          "un loup ! Ils se cachent sous les lits. Mais Paillette reconnaît ses grandes oreilles : c'est Léon, le "
          'loup gentil de la forêt, toujours aussi gourmand. Il veut juste emprunter du sucre. Les lapins sortent '
          'en riant.'),
    q="Pourquoi les lapins n'ont-ils plus peur ?", a="c'est Léon, le loup gentil", foils=['le loup est parti', 'Paillette a crié'],
    qtype='inference', pics=None,
    vocab=('emprunter', 'prendre une chose pour un moment, puis la rendre', '🤲'),  # repris aux jours 73, 79
    home="Jeu du « dans » : l'enfant cache un doudou, vous demandez « Il est dans le placard ? ». Puis c'est elle qui pose les questions. Écoutez les petits mots les, des, dans."),
 55: dict(
    hook='Les trois souris ont inventé un nouveau jeu dans le grenier : lequel ?',
    narr=('Dans le grenier, les souris ont fait un toboggan avec un vieux livre. Elles font une partie de '
          "toboggan jusqu'au canapé, en criant des mots de licorne. Paillette veut glisser aussi, mais le livre "
          'est trop petit pour elle. Elle glisse quand même… et atterrit, boum, dans les coussins ! Les souris '
          'lui massent le dos.'),
    q='Pourquoi Paillette atterrit-elle dans les coussins ?', a='le livre est trop petit', foils=['elle a sauté exprès', "une souris l'a poussée"],
    qtype='inference', pics=None,
    vocab=('atterrir', 'se poser sur le sol, après avoir volé ou sauté', '🛬'),  # repris aux jours 62, 76
    home="Lisez ou dites un mot de licorne avec une voix de souris toute fine, puis avec une voix de géant. L'enfant choisit la voix la plus drôle."),
 56: dict(
    hook='Ce soir, Léon le loup prépare une surprise pour les amis de la montagne.',
    narr=('Léon le loup a fait un énorme gâteau avec le sucre des lapins. Il les invite à un festin dans la '
          'cabane. Paillette a du gâteau jusque sur la corne ! Ding, dong ! Les six Lumis ont réchauffé les '
          'cloches, qui sonnent ensemble. Dans la neige, une page dorée montre le village de la plage.'),
    q="Qu'a fait Léon avec le sucre ?", a='un énorme gâteau', foils=['une soupe', 'des crêpes'],
    qtype='literal', pics=None,
    vocab=('un festin', 'un très bon et très grand repas, pour faire la fête', '🍽️'),  # repris aux jours 70, 96
    home="Jouez l'histoire du loup et des lapins avec les peluches de la maison : l'enfant fait les lapins, vous faites Léon qui frappe : toc, toc, toc !"),
 # ──────────────────────── Monde 5 : Le Village de la plage ────────────────────────
 57: dict(
    hook='Au village de la plage, le phare est éteint, et la nuit va bientôt tomber !',
    narr=('Paillette arrive au village de la plage en petit train. Sur le quai de la gare, Margot la mouette '
          "l'attend : le phare est éteint, et les bateaux ne trouvent plus le port. Un tigre descend du train "
          "avec une énorme valise, couverte d'étiquettes. Elle s'ouvre : dedans, un Lumi ronfle, roulé dans un "
          'gant !'),
    q="Qu'y a-t-il dans la valise du tigre ?", a='un Lumi qui ronfle', foils=['des maillots de bain', 'un gros gâteau'],
    qtype='literal', pics=None,
    vocab=('un port', "l'endroit au bord de la mer où les bateaux s'arrêtent", '⚓'),  # repris aux jours 70, 74
    home='Comparez « ca » et « ga », la main sur la gorge : avec « g », ça vibre. Puis faites le petit train qui entre en gare en disant « gare, gare, gare » !'),
 58: dict(
    hook="Au marché du village, le masque de Margot a disparu : qui l'a pris ?",
    narr=('Au marché, le masque de carnaval de Margot a disparu, entre les mangues et les melons. Paillette mène '
          "l'enquête. Premier indice : le voleur bourdonne. Deuxième indice : il a des ailes. Troisième indice : "
          'il pique ! Paillette lève la tête : le masque vole tout seul ! Dessous, un tout petit moustique le '
          'porte, bzzz, avec un Lumi.'),
    q='Qui a pris le masque ?', a='un moustique', foils=['le tigre', 'un chat'],
    qtype='inference', pics=None,
    vocab=('une enquête', "une recherche d'indices, pour trouver qui a fait quelque chose", '🕵️'),  # repris aux jours 63, 90, 97
    home="Jeu « Qui… ? » : posez des questions qui commencent par « qui » (« Qui a un long cou ? »). L'enfant répond, puis c'est elle qui pose les questions."),
 59: dict(
    hook='Le vieux roi Hibou veut aider Paillette, mais il voit mal en plein jour !',
    narr='Le roi du village est un vieux hibou. Il roule dans une voiture noire et donne des coups de klaxon : tut, tut ! En plein jour, il voit très mal : il se cogne contre un arbre, puis prend Paillette pour une chèvre et lui offre du foin ! Paillette rit, et un Lumi tombe de sa couronne.',   # review p8: « se cogner » comes back here, not in M23
    q='Que le roi offre-t-il à Paillette ?', a='du foin', foils=['une couronne', 'des crêpes'],
    qtype='literal', pics=None,
    vocab=('un klaxon', 'ce qui fait tut tut dans une voiture, pour prévenir', '📯'),  # repris aux jours 60, 65
    home="Dites « moi », « toi », « roi » : ça rime ! Puis faites le roi Hibou qui voit mal : l'enfant décrit un objet, vous devinez de travers, et elle vous corrige."),
 60: dict(
    hook='La fête de la lumière approche, mais le phare est toujours éteint : que faire ?',
    narr=('Au carrefour, le roi Hibou et deux rois voisins arrivent dans la même voiture, serrés comme des sardines, en '
          "klaxonnant. Ils ont reçu une invitation pour la fête de la lumière. Margot la mouette s'inquiète : "
          'sans le phare, pas de fête ! Paillette compte les Lumis réveillés : trois. Elle promet à Margot de '
          'trouver les autres.'),
    q="Que veut dire « s'inquiéter » ?", a="avoir peur d'un problème", foils=['avoir très faim', 'être très content'],
    qtype='vocabulary', pics=None,
    vocab=("s'inquiéter", 'avoir peur que quelque chose se passe mal', '😟'),  # repris aux jours 67, 97
    home="Jouez à la fête de la lumière : éteignez et rallumez la lumière ; à chaque fois, l'enfant dit un mot avec « oi » ou « qu » (roi, étoile, qui, quatre)."),
 61: dict(
    hook='Biquette la chèvre arrive au village avec un chapeau à fleurs qui bouge tout seul !',
    narr=('Biquette la chèvre est descendue des montagnes pour la fête. Elle porte un chapeau à fleurs, qui bouge '
          "tout seul ! Paillette s'approche, curieuse, et renifle les fleurs. Atchoum, le pollen ! Un Lumi saute "
          "du chapeau sur la tête de Paillette. Biquette bêle de rire : maintenant, c'est Paillette qui a un "
          'chapeau qui brille !'),
    q='Pourquoi le chapeau bougeait-il tout seul ?', a='un Lumi était caché dedans', foils=['il y avait du vent', 'Biquette dansait'],
    qtype='inference', pics=None,
    vocab=('bêler', 'pousser le cri de la chèvre et du mouton', '🐐'),  # repris aux jours 70, 86
    home="Dites « fée », puis « fête » : la bouche s'ouvre plus pour « è ». Puis bêlez comme Biquette sur des mots en « è » : mère, père, chèvre."),
 62: dict(
    hook='Papa Canard fait sauter des crêpes pour la fête : attention, elles volent haut !',
    narr=('Papa Canard, le père de Momo, verse la pâte à la louche et fait sauter des crêpes. Une crêpe monte si '
          "haut qu'elle retombe sur sa tête. Paillette veut essayer. Elle lance sa crêpe très fort… et la crêpe "
          "atterrit sur le dos de Margot la mouette, qui s'envole avec, comme une cape ! Paillette rougit."),
    q='Où atterrit la crêpe de Paillette ?', a='sur le dos de Margot', foils=['sur Papa Canard', 'dans la poêle'],
    qtype='literal', pics=None,
    vocab=('une cape', 'un grand manteau sans manches, qui vole dans le dos', '🦸'),  # repris aux jours 85, 96
    home="Faites sauter des crêpes imaginaires : à chaque crêpe, l'enfant dit un mot avec « é » ou « è », et vous dites si la crêpe est bien retombée."),
 63: dict(
    # review E1 (A1): the pearl of the title and of the sentence read (« Elle a une belle perle. »)
    hook='Au marché, la plus belle perle de Rose la marchande a disparu !',
    narr=('Au marché, Rose la marchande vend des pommes, des mangues et des colliers. Mais la plus belle perle de son collier a '
          "disparu ! Paillette mène l'enquête sous les paniers. Elle entend croquer : c'est Momo, caché sous la "
          'table, qui croque une pomme, la perle collée sur le bec ! Dans la perle, un Lumi s\'étire.'),
    q='Qui avait la belle perle ?', a='Momo le caneton', foils=['Rose la marchande', 'un moustique'],
    qtype='inference', pics=None,
    vocab=('croquer', 'mordre dans une chose dure, qui fait crac', '🍏'),  # repris aux jours 78, 83
    home='Dites « belle », « perle », « veste », « terre » : on entend « è », et pourtant on écrit un e sans accent, suivi de deux lettres. Cherchez aussi les lettres doubles qui se lisent comme une seule : pomme, balle.'),
 64: dict(
    hook="Lina la tortue va à la plage du phare : qu'a-t-elle mis dans son sac ?",
    narr=("Lina la tortue va à la plage du phare. Dans son sac, elle met une pelle, une balle et une carotte. "
          'Mais Paillette a choisi le sac comme cachette, pour faire une blague ! Le sac est si lourd que Lina '
          "avance encore plus lentement que d'habitude. Elle arrive à la plage le lendemain matin !"),
    q='Pourquoi le sac de Lina est-il si lourd ?', a='Paillette est cachée dedans', foils=['il y a des cailloux', 'la pelle est énorme'],
    qtype='inference', pics=None,
    vocab=('le lendemain', "le jour d'après", '📆'),  # repris aux jours 69, 99
    home='Préparez un sac de vacances imaginaire : chacun ajoute un objet en le nommant (une pelle, une balle, une serviette) et répète toute la liste depuis le début.'),
 65: dict(
    hook='Une autruche traverse le village plus vite que les voitures : où va-t-elle ?',
    narr=("Zaza l'autruche court plus vite que les voitures, qui klaxonnent. Elle saute sur le toit d'une auto "
          'jaune ! Paillette essaie de la suivre au galop. Elle galope, galope, mais Zaza est trop rapide. '
          "Paillette s'arrête, toute essoufflée, la langue pendante. Zaza revient en riant : elle cachait un Lumi "
          'sous son aile.'),
    q="Pourquoi Paillette s'arrête-t-elle ?", a='elle est fatiguée de courir', foils=['elle a vu un Lumi', 'elle a peur des voitures'],
    qtype='inference', pics=None,
    vocab=('galoper', 'courir très vite, comme un cheval', '🏇'),  # repris aux jours 87, 95
    home="Faites la course de l'autruche sur place en disant « au » à chaque pas. Puis cherchez des objets jaunes dans la pièce et dites « jaune »."),
 66: dict(
    hook='Il fait si chaud au village que même la taupe sort de son trou !',
    narr=('Il fait si chaud au village que la taupe sort de son trou. Elle saute dans la mare, où brille le '
          'reflet du soleil. Paillette y saute aussi et éclabousse tout le monde, même le roi Hibou, qui faisait '
          'la sieste. Le roi se réveille et éclate de rire : quelle bonne idée de se rafraîchir !'),
    q='Que veut dire « se rafraîchir » ?', a='avoir moins chaud', foils=['avoir plus faim', 'aller plus vite'],
    qtype='vocabulary', pics=None,
    vocab=('se rafraîchir', 'se mettre au frais, quand on a trop chaud', '🧊'),  # repris aux jours 72, 89
    home="Écrivez dans l'air, avec le doigt, « o » puis « au » : même son, deux écritures. L'enfant devine quelle écriture vous dessinez."),
 67: dict(
    hook="Les enfants du village campent sur la plage, mais quelqu'un entre dans leur tente !",
    narr=('Ce soir, les enfants du village campent sur la plage. Paillette leur raconte une histoire sans parler, '
          'en mimant les personnages. Soudain, un serpent entre lentement dans la tente. Les enfants '
          "s'inquiètent… mais le serpent est seulement curieux : il veut écouter l'histoire ! Sur son dos, un "
          'Lumi se réveille et chante tout bas une berceuse.'),
    q='Que veut le serpent ?', a="écouter l'histoire", foils=['prendre les bonbons', 'faire peur'],
    qtype='literal', pics=None,
    vocab=('camper', 'dormir dehors, sous une tente', '⛺'),  # repris aux jours 68, 98
    home="Mimez un animal sans parler ; l'enfant devine et dit son nom. Si le nom contient « en » ou « an » (serpent, éléphant), elle gagne un point de plus."),
 68: dict(
    hook='Cette nuit, le vent souffle fort sur la tente : les enfants ont froid !',
    narr=('Cette nuit, le vent souffle sur la tente, et une averse tombe. Les enfants qui campent ont froid. '
          "Paillette s'allonge au milieu, et tous se blottissent contre elle, dans sa crinière toute chaude. Le "
          "serpent s'enroule autour de son cou, comme une écharpe. Le vent chante une berceuse, et tout le monde "
          "s'endort."),
    q="Pourquoi les enfants n'ont-ils plus froid ?", a='Paillette les réchauffe', foils=["le vent s'arrête", 'ils courent partout'],
    qtype='inference', pics=None,
    vocab=('se blottir', "se serrer tout contre quelqu'un, pour avoir chaud", '🫂'),  # repris aux jours 81, 90
    home="Blottissez-vous l'un contre l'autre et dites à voix basse « Le vent souffle sur la tente. ». L'enfant souffle comme le vent sur le mot « vent »."),
 69: dict(
    hook='Un enfant du village a perdu une dent : la petite souris va-t-elle venir ?',
    narr=('Un enfant a perdu une dent, et il est très fier. Les enfants chuchotent : ce soir, la petite souris '
          "passera, sur la pointe des pieds. Paillette fait semblant de dormir, un œil ouvert… mais elle s'endort "
          "pour de vrai ! Le lendemain, sous l'oreiller, il y a une pièce et un mot en langue de licorne."),
    q="Pourquoi Paillette n'a-t-elle pas vu la petite souris ?", a="elle s'est endormie", foils=['la souris était cachée', 'elle était dehors'],
    qtype='inference', pics=None,
    vocab=('faire semblant', "faire comme si c'était vrai, pour jouer", '🎭'),  # repris aux jours 94, 99
    home="Faites semblant de dormir, un œil ouvert : l'enfant passe sur la pointe des pieds et vous chuchote à l'oreille un mot avec « en » (dent, vent, enfant)."),
 70: dict(
    hook="C'est le soir de la fête de la lumière : le phare va-t-il enfin s'allumer ?",
    narr=("C'est la fête ! Le roi Hibou arrive, et Biquette bêle de joie. Les sept Lumis volent comme des étoiles "
          "filantes jusqu'à la lampe du phare, qui balaie la mer. Les bateaux à voile rentrent au port pour le "
          "festin. Au matin, Margot trouve une page dorée : elle montre une chambre pleine de peluches."),   # review E1 (D19)
    q='Pourquoi les bateaux peuvent-ils rentrer au port ?', a='le phare brille de nouveau', foils=['Momo les pousse', 'le roi les appelle'],
    qtype='inference', pics=None,
    vocab=('une voile', 'un grand tissu accroché au bateau, que le vent pousse pour le faire avancer', '⛵'),  # repris aux jours 74, 98
    home="Faites une petite fête de la lumière : éteignez la lumière, l'enfant « allume le phare » en lisant ou en disant une phrase du livre 5, puis vous rallumez."),
 # ───────────────────── Monde 6 : La Bibliothèque des peluches ─────────────────────
 71: dict(
    hook='Dans la bibliothèque des peluches, les livres ne racontent plus rien : pourquoi ?',
    narr=('Dans la chambre des peluches, Capucine, la lapine bibliothécaire, accueille Paillette : les livres de '
          "la grande bibliothèque ne racontent plus rien, et l'étagère a sept places vides. Paillette ouvre un "
          "livre. Une reine en papier en sort d'un bond, prête pour l'aventure ! Elle boit un bol de lait, puis "
          'tire un Lumi de sa couronne.'),
    q="La reine a-t-elle peur de l'aventure ?", a='non, elle est prête', foils=['oui, elle tremble', "non, elle s'endort"],
    qtype='inference', pics=None,
    vocab=('accueillir', "recevoir quelqu'un chez soi, avec gentillesse", '🤗'),  # repris aux jours 85, 99
    home="Jouez à la reine en papier : l'enfant sort d'un « livre » fait avec vos bras et dit un mot avec « ai » ou « ei » : lait, reine, baleine, semaine."),
 72: dict(
    hook='Un livre bleu fait un drôle de bruit de vagues : qui se cache dedans ?',
    narr=('Un livre bleu fait un bruit de vagues. Paillette tourne la page : une énorme baleine nage entre les '
          "lignes, et son reflet bleu danse au plafond ! Elle souffle un grand jet d'eau, et toutes les peluches "
          "se rafraîchissent. Capucine essuie ses lunettes. Paillette, elle, boit le jet d'eau et rit, toute "
          'trempée.'),
    q='Pourquoi Capucine essuie-t-elle ses lunettes ?', a='elles sont mouillées', foils=['elle va pleurer', 'elle a sommeil'],
    qtype='inference', pics=None,
    vocab=("un jet d'eau", "de l'eau qui monte très haut, d'un seul coup", '⛲'),  # repris aux jours 89, 94
    home='Faites la baleine : soufflez fort vers le plafond, puis dites ensemble un mot avec « ai » ou « ei » à chaque souffle (baleine, semaine, laine).'),
 73: dict(
    hook="Un livre de contes s'ouvre tout seul, et un très grand chapeau en sort !",
    narr=("Un livre de contes s'ouvre tout seul. Un roi en sort, avec un chapeau si haut qu'il touche le plafond. "
          'Le roi ne peut plus bouger : son chapeau est coincé ! Paillette emprunte un tabouret, monte et tire, '
          'tire… Le chapeau se décoince, le roi la remercie, et un Lumi tombe du chapeau, dans ses bras.'),
    q='Que touche le chapeau du roi ?', a='le plafond', foils=['le sol', 'la lune'],
    qtype='literal', pics=None,
    vocab=('un conte', 'une histoire avec des rois, des fées, des loups ou de la magie', '📜'),  # repris aux jours 84, 100
    home="« o », « au », « eau » : trois façons d'écrire le même son. Trouvez un mot pour chacune (vélo, jaune, bateau) et dessinez-les dans l'air avec le doigt."),
 74: dict(
    hook='Sur une image du livre, un petit bateau ne peut plus avancer : pourquoi ?',
    narr=("Sur une image du livre, un petit bateau à voile navigue vers un château. Mais dans le dessin, il n'y a "
          'pas de vent, et sa voile pend tristement. Paillette souffle très fort sur la page. La voile se gonfle, '
          "et le bateau avance, chargé de cadeaux, jusqu'au port, où on l'attache à un anneau."),
    q='Pourquoi Paillette souffle-t-elle sur la page ?', a='pour faire du vent', foils=['pour sécher la page', 'pour éteindre une bougie'],
    qtype='inference', pics=None,
    vocab=('naviguer', "voyager en bateau, sur l'eau", '🚢'),  # repris aux jours 86, 98
    home='Soufflez ensemble sur un petit bateau imaginaire ; à chaque souffle, dites un mot avec « eau » : bateau, gâteau, château, cadeau.'),
 75: dict(
    hook="Un oiseau s'est échappé d'un dessin, et il bourdonne comme une abeille !",
    narr=("Un oiseau s'envole d'un dessin et se pose sur une maison de papier. Mais au lieu de chanter, il "
          'bourdonne comme une abeille ! Paillette ouvre son bec tout doucement, avec le bout de sa corne : un '
          "petit Lumi y était coincé. L'oiseau tousse, puis chante enfin. Capucine applaudit avec ses grandes "
          'oreilles.'),
    q="Pourquoi l'oiseau bourdonnait-il ?", a='un Lumi bouchait son bec', foils=['il était très fâché', 'il avait froid'],
    qtype='inference', pics=None,
    vocab=('bourdonner', "faire le bruit de l'abeille qui vole", '🐝'),  # repris aux jours 88, 89
    home="Bourdonnez comme une abeille, « z », puis sifflez comme un serpent, « s ». Dites « rose », « maison », « poisson » : l'enfant bourdonne ou siffle selon le son."),
 76: dict(
    hook='Dans un livre de cuisine, un poisson ne veut pas finir dans la casserole !',
    narr=('Dans un livre de cuisine, un poisson saute hors de la casserole. Il glisse sur la table et plonge dans '
          "une tasse de thé. Paillette veut l'attraper, mais elle glisse aussi et atterrit dans le panier à linge "
          '! Le poisson rit en faisant des bulles. Capucine le remet dans le livre, au chapitre des desserts.'),
    q='Pourquoi le poisson saute-t-il hors de la casserole ?', a='il ne veut pas cuire', foils=['il veut voler', 'il a froid'],
    qtype='inference', pics=None,
    vocab=('un chapitre', "une partie d'un livre, avec son titre", '📑'),  # repris aux jours 82, 97
    home="Dites « coussin », puis « cousin » : avec deux s, ça siffle ; avec un s entre deux voyelles, ça bourdonne. Faites deviner d'autres paires (dessert, désert)."),
 77: dict(
    hook='Un garçon dessiné offre une glace à Paillette, mais vite, elle coule !',
    narr=('Léo, un garçon dessiné dans un album, tend sa glace à la cerise hors de la page. Mais dans la chambre, '
          'il fait chaud, et la glace fond ! Elle coule, goutte après goutte. Paillette lèche les gouttes avant '
          "qu'elles tombent sur le tapis. Au fond du cornet, un petit Lumi rose frissonne."),
    q='Que veut dire « la glace fond » ?', a='elle devient toute molle', foils=['elle devient dure', "elle s'envole"],
    qtype='vocabulary', pics=None,
    vocab=('fondre', 'devenir tout mou et couler avec la chaleur, comme une glace au soleil', '🍦'),  # repris aux jours 80, 81
    home="Écrivez « ca » et « ça » dans l'air : la petite queue du ç change tout. Puis dites « merci », « cerise », « garçon » en sifflant le « s »."),
 78: dict(
    hook="La reine en papier n'a jamais goûté de glace : Léo va-t-il partager ?",
    narr=("Léo, le garçon dessiné, a une nouvelle glace, au citron cette fois. La reine en papier n'en a jamais "
          "goûté. Léo partage. La reine croque un gros morceau… et fait une grimace : c'est acide ! Paillette "
          'goûte à son tour. Ses yeux pleurent, sa crinière se dresse ! La reine et Léo la remercient… pour le '
          'spectacle.'),
    q='Pourquoi les yeux de Paillette pleurent-ils ?', a='le citron est trop acide', foils=['elle est triste', 'elle a sommeil'],
    qtype='inference', pics=None,
    vocab=('acide', 'un goût qui pique la langue, comme le citron', '🍋'),  # repris aux jours 82, 91
    home="Dites merci de trois façons : tout bas, très fort, avec une voix de reine. L'enfant écoute le son « s » au début de « merci » et de « citron »."),
 79: dict(
    hook='Une tête de girafe passe par la fenêtre : que veut-elle ?',
    narr=("Une tête passe par la fenêtre de la chambre : c'est Gigi la girafe ! Elle veut emprunter un livre, "
          "tout en haut de l'étagère. Paillette escalade un tabouret, puis une pile de coussins… et tout "
          "s'écroule ! Gigi tend son long cou, attrape le livre et fait un clin d'œil. Dedans, un Lumi se "
          'réveille en bâillant.'),
    q="Pourquoi tout s'écroule-t-il ?", a='la pile est trop haute', foils=['Gigi pousse tout', 'le livre est lourd'],
    qtype='inference', pics=None,
    vocab=('une étagère', 'une planche fixée au mur, pour ranger les livres et les jouets', '📚'),  # repris aux jours 84, 97
    home='Lisez ou dites « ga » et « gi », « go » et « ge » : devant e et i, le g devient doux, comme dans « girafe ». Tendez le cou comme une girafe à chaque « gi ».'),
 80: dict(
    hook='Dans un livre magique, il neige sur une plage : comment est-ce possible ?',
    narr=("Dans un livre magique, il neige sur une plage. Paillette entre dans l'image et frissonne. Gigi la "
          'girafe lui prête son manteau rouge, beaucoup trop long : Paillette marche dessus et tombe comme une '
          'quille dans le sable. Les crabes font un bonhomme de neige, avec une corne ! Puis la neige fond.'),
    q='Pourquoi Paillette tombe-t-elle dans le sable ?', a='le manteau est trop long', foils=['elle veut jouer', 'un crabe la pousse'],
    qtype='inference', pics=None,
    vocab=('frissonner', "trembler un peu, parce qu'on a froid ou peur", '🥶'),  # repris aux jours 81, 89
    home="Jeu du mot mystère : vous dites les sons un par un (« n… ei… ge »), l'enfant devine le mot. Puis c'est elle qui fait deviner."),
 81: dict(
    hook="Un feu bleu danse dans un livre ouvert : est-ce qu'il brûle ?",
    narr=('Dans un livre ouvert danse un drôle de feu bleu, un feu magique. Il ne brûle pas et ne fait rien '
          'fondre : il raconte des histoires ! Les peluches qui frissonnent se blottissent autour. Paillette '
          'approche son museau, curieuse. Le feu la chatouille, et elle éternue des étincelles bleues. Dans les '
          'flammes, un Lumi chante.'),
    q='Les peluches ont-elles peur du feu bleu ?', a="non, elles l'écoutent", foils=["oui, elles s'enfuient", 'non, elles dorment'],
    qtype='inference', pics=None,
    vocab=('une étincelle', 'un tout petit morceau de feu, qui saute et qui brille', '🎇'),  # repris aux jours 92, 100
    home="Soufflez « eu », puis « ou » : quelle bouche est la plus ronde ? Puis racontez une histoire de feu bleu : à chaque mot avec « eu » (feu, bleu, deux), l'enfant claque des doigts."),
 82: dict(
    hook='Momo a sauté dans un livre de recettes : Paillette va-t-elle le retrouver ?',
    narr=('Momo a sauté dans un livre de recettes, au chapitre des gâteaux ! Paillette plonge derrière lui et se '
          'retrouve chez le boulanger. Ça sent le pain chaud. Momo est assis sur le comptoir, du sucre plein le '
          'bec. Il veut un gâteau au chocolat, pas un gâteau acide ! Du four sort un Lumi tout doré.'),
    q='Comment sait-on que Momo a mangé du sucre ?', a='son bec est tout sucré', foils=['il a mal au ventre', 'il le dit tout haut'],
    qtype='inference', pics=None,
    vocab=('une recette', "l'explication pour préparer un plat, étape par étape", '📝'),  # repris aux jours 91, 96
    home="Jouez au boulanger : l'enfant commande en finissant par un mot en « er » ou « ez » (« Je veux goûter », « Chez vous ! », « Assez ! »), et vous servez."),
 83: dict(
    hook="Chez le boulanger, on attend son pain très longtemps, et les petites peluches s'ennuient !",
    narr=("Chez le boulanger, les petites peluches attendent leur pain, et elles s'ennuient. Le boulanger met un "
          'gros nez rouge de clown. Paillette fait le clown aussi : elle jongle avec trois croissants, et elle en '
          'croque un au passage ! Les peluches applaudissent. Personne ne voit plus le temps passer.'),
    q='Pourquoi le boulanger met-il un nez de clown ?', a='pour amuser les peluches', foils=["parce qu'il est malade", 'pour cuire le pain'],
    qtype='inference', pics=None,
    vocab=("s'ennuyer", "ne rien avoir d'amusant à faire, et trouver le temps long", '🥱'),  # repris aux jours 87, 95
    home="Dites les mots de licorne de la mission avec une voix de clown, puis avec une voix de reine. L'enfant choisit la voix la plus drôle."),
 84: dict(
    hook="Il reste une dernière place vide sur l'étagère : quel livre va la remplir ?",
    narr=('Grâce à son long cou, Gigi la girafe devient la gardienne des livres trop hauts. Le boulanger apporte '
          'une échelle, Capucine colle les étiquettes, et Paillette tend chaque livre. Les sept Lumis '
          "s'installent sur l'étagère, et les contes racontent. Dans le dernier livre, une page dorée montre le "
          'château des licornes !'),
    q='Où Paillette va-t-elle aller maintenant ?', a='au château des licornes', foils=['à la plage', 'dans la forêt'],
    qtype='inference', pics=None,
    vocab=('une gardienne', 'une personne qui surveille et qui protège quelque chose', '💂'),  # repris aux jours 99, 100
    home="Faites la girafe : l'enfant tend le cou pour attraper des livres imaginaires tout en haut ; pour chaque livre, elle dit un mot qu'elle sait lire."),
 # ─────────────────────── Monde 7 : Le Château des licornes ───────────────────────
 85: dict(
    # review E1 (A2, D19): the king and the queen are introduced; Léon (world 2) comes back instead of a new bear; the
    # sentence read is true in the story (« Lundi, un chat brun a dormi. »)
    hook='Au château des licornes, toutes les fenêtres sont noires : où sont les Lumis ?',
    narr=('Au château des licornes, les fenêtres sont noires. Le roi et la reine accueillent Paillette avec une '
          "invitation au grand bal, où l'on dansera ! Léon le loup, très élégant, a mis sa cape à l'envers. Lundi, "
          "un chat brun a dormi dessus : elle est pleine de poils ! Un Lumi s'en échappe et allume une fenêtre."),
    q="Qu'est-ce qu'un bal ?", a="une fête où l'on danse", foils=['un très grand repas', "une course d'animaux"],
    qtype='vocabulary', pics=None,
    vocab=('un bal', "une grande fête où l'on danse", '💃'),  # repris aux jours 95, 96
    home="Lisez ou dites les jours de la semaine en commençant par lundi, avec une voix de loup. L'enfant lève la main quand elle entend « un » (lundi, brun, chacun)."),
 86: dict(
    hook='Du haut de la tour, Paillette aperçoit un agneau tout seul sur la montagne !',
    narr=('Du haut de la tour du château, Paillette voit une montagne magnifique et un lac, où navigue une '
          'barque. Un agneau escalade la montagne, tout seul, sans avoir peur. Au sommet, il bêle pour dire '
          'bonjour. Paillette répond par un joyeux cri de licorne, qui réveille un Lumi caché dans la tour. Une '
          "fenêtre s'allume."),
    q="Qu'est-ce qui réveille le Lumi de la tour ?", a='le cri de Paillette', foils=['le soleil', 'la cloche du château'],
    qtype='literal', pics=None,
    vocab=('magnifique', 'très, très beau', '🌄'),  # repris aux jours 94, 96
    home="Cherchez « gn » dans des mots que vous dites ensemble : montagne, peigne, agneau, champignon. L'enfant dit « gn » en plissant le nez."),
 87: dict(
    hook="Dans la cour du château, c'est la grande course des animaux : qui va gagner ?",
    narr=("Dans la cour du château, les animaux font une course. Paillette galope très vite… mais dans le mauvais sens ! "
          "Léon le loup s'ennuie et s'arrête pour sentir les fleurs. Pendant ce temps, Ninon l'araignée court sur "
          'ses huit pattes et arrive la première. La reine lui donne une médaille, que Ninon porte comme une '
          'couronne.'),
    q='Pourquoi Paillette ne gagne-t-elle pas ?', a='elle part du mauvais côté', foils=['elle est trop lente', "elle s'est endormie"],
    qtype='inference', pics=None,
    vocab=('une médaille', "un petit rond de métal qu'on reçoit quand on a gagné", '🏅'),  # repris aux jours 93, 96
    home="Faites une course de doigts sur la table, comme Ninon l'araignée : à chaque pas de doigt, un morceau de mot (a-rai-gnée, cham-pi-gnon)."),
 88: dict(
    # review E1 (A3): the day of « ille » (fille, bille, quille, chenille); Lou plays before she loses her marble (90)
    hook='Près de la ruche, Lou joue aux quilles : Paillette peut-elle jouer aussi ?',
    narr=('Près de la ruche, où bourdonnent les abeilles pleines de pollen, Lou, la fille de la jardinière, joue '
          'aux quilles avec une bille. Une chenille grimpe sur une quille pour mieux voir. Paillette lance la '
          'bille… et c\'est elle qui tombe, comme une quille ! Dans la ruche, un Lumi gourmand se réveille.'),
    q='Où la chenille grimpe-t-elle ?', a='sur une quille', foils=['sur la ruche', 'sur Paillette'],
    qtype='literal', pics=None,
    vocab=('une ruche', 'la maison des abeilles, où elles fabriquent le miel', '🍯'),  # repris aux jours 89, 90
    home="Jouez aux quilles avec des bouteilles vides : à chaque quille tombée, l'enfant dit un mot avec « ille » (fille, bille, quille, chenille)."),
 89: dict(
    hook='Au bord du bassin, toute une famille de grenouilles fait la sieste : chut !',
    narr=('Au bord du bassin, une famille de grenouilles fait la sieste au soleil, près de la ruche '
          "qui bourdonne. Paillette veut se rafraîchir au jet d'eau, sur la pointe des pieds. Mais le jet d'eau "
          'lui arrose le museau, comme une averse ! Elle sursaute, tombe dans le bassin et frissonne. Les grenouilles coassent.'),
    q='Pourquoi Paillette sursaute-t-elle ?', a="le jet d'eau l'arrose", foils=['une grenouille saute', 'elle entend un loup'],
    qtype='literal', pics=None,
    vocab=('arroser', "verser de l'eau sur quelque chose, comme sur les fleurs", '🚿'),  # repris aux jours 94, 95
    home="Jeu de la sieste des grenouilles : l'enfant ferme les yeux et se réveille seulement quand elle entend un mot avec « ill » ou « eil » (famille, soleil, grenouille)."),
 90: dict(
    hook="Lou, la fille de la jardinière, a perdu sa bille préférée : on mène l'enquête ?",
    narr=("Lou, la fille de la jardinière, a perdu sa bille préférée. Paillette mène l'enquête. Premier indice : "
          'une petite trace ronde dans le potager, près de la ruche. Deuxième indice : un trou creusé sous une '
          'feuille. Paillette soulève la feuille du bout de sa corne, et Lou trouve sa bille ! Lou se blottit '
          'contre Paillette.'),
    q='Comment Lou se sent-elle quand elle retrouve sa bille ?', a='très heureuse', foils=['très fâchée', 'très fatiguée'],
    qtype='inference', pics=None,
    vocab=('une jardinière', "une femme qui s'occupe des plantes et des fleurs du jardin", '👩\u200d🌾'),  # repris aux jours 95, 97
    home="Cachez un petit objet sous un coussin et donnez deux indices. L'enfant mène l'enquête, puis dit un mot avec « ill » (bille, fille, famille)."),
 91: dict(
    hook='Dans les cuisines du château, il faut beaucoup de pain pour le festin du bal !',
    narr=('Dans la cuisine du château, la cuisinière prépare une tarte au citron, très acide. Son copain Momo '
          'suit la recette et fabrique une grosse boule de pâte à pain. Paillette veut aider : elle pose ses '
          'sabots dans la pâte… et reste collée ! Momo tire, la cuisinière rit, et Paillette sort, un Lumi sur '
          'le nez.'),
    q='Qui fabrique la boule de pâte à pain ?', a='Momo', foils=['la cuisinière', 'Paillette'],   # review E1 (D19): Momo comes back in world 7
    qtype='literal', pics=None,
    vocab=('une cuisinière', 'une femme qui prépare les repas', '👩\u200d🍳'),  # repris aux jours 96, 97
    home="Lisez ou dites « pain », « main », « train » : trois mots qui finissent par le même son. L'enfant pétrit une boule de pâte imaginaire à chaque mot en « in »."),
 92: dict(
    hook='Boum, boum : qui joue du tambour dans la chambre de la princesse ?',
    narr=('Boum, boum ! Un pompier en peluche joue du tambour dans la chambre de la princesse Lison. Lison se '
          "réveille en riant et jongle avec deux cuillères. Paillette danse, la crinière en l'air, et renverse la "
          "lampe. Elle s'allume dans une pluie d'étincelles dorées : un Lumi dormait dedans !"),
    q="La princesse est-elle fâchée d'être réveillée ?", a='non, elle rit', foils=['oui, elle crie', 'oui, elle pleure'],
    qtype='inference', pics=None,
    vocab=('renverser', 'faire tomber une chose, sans le faire exprès', '🥛'),  # repris aux jours 93, 96
    home='Tapez sur vos genoux comme sur un tambour : « tam-bour », « jam-bon », « pom-pier ». Devant « p » et « b », on écrit « m » : cherchez-le ensemble dans « tambour ».'),
 93: dict(
    hook='Un petit train en bois fait le tour du château, beaucoup trop vite !',
    narr=("Un petit train en bois fait le tour du château, tchou, tchou ! Il roule si vite qu'il renverse le "
          'pompier en peluche, comme une quille. Le pompier a mal à la jambe. Paillette la lui masse, puis lui '
          'fait un bandage avec un ruban. Lison lui donne une médaille de courage.'),
    q='Avec quoi Paillette fait-elle le bandage ?', a='avec un ruban', foils=['avec une feuille', 'avec une écharpe'],
    qtype='literal', pics=None,
    vocab=('un bandage', "une bande de tissu qu'on enroule autour d'une blessure", '🩹'),  # repris aux jours 94, 95
    home='Faites un petit train à la queue leu leu dans la maison : à chaque arrêt, le conducteur dit un mot avec « ain » ou « om » (train, pain, pompier, ombre).'),
 94: dict(
    hook='Pour la photo du bal, Paillette doit rester immobile : y arrivera-t-elle ?',
    narr=("Dans le salon du château, Fanny l'éléphante veut prendre une photo magnifique de la famille royale. "
          "Paillette, immobile, fait semblant d'être une statue… mais au moment du flash, elle éternue ! Fanny "
          "rit si fort qu'un jet d'eau sort de sa trompe, avec un Lumi, et arrose tout le monde, même le bandage "
          'du pompier.'),
    q='Pourquoi la photo est-elle ratée ?', a='Paillette a éternué', foils=['Fanny a fermé les yeux', 'il faisait tout noir'],
    qtype='inference', pics=None,
    vocab=('être immobile', 'ne pas bouger du tout, comme une statue', '🗿'),  # repris aux jours 95, 99
    home="Prenez une « photo » avec vos mains en disant « ouistiti » : l'enfant reste immobile. Puis cherchez le son « f » écrit ph dans « photo », « éléphant », « dauphin »."),
 95: dict(
    hook='Le chien du château a disparu juste avant le bal : où se cache-t-il ?',
    narr=("Juste avant le bal, le chien s'ennuie, alors il propose une partie de cache-cache. Sa cachette : un "
          'tas de foin, au fond du jardin que la jardinière arrose. Il reste immobile, mais sa queue remue ! Le '
          'pompier, avec son bandage, la montre à Paillette, qui galope, plonge dans le foin et ressort avec un '
          'Lumi.'),
    q="Qu'est-ce qui remue dans le foin ?", a='la queue du chien', foils=['un serpent', 'le vent'],
    qtype='literal', pics=None,
    vocab=('remuer', 'bouger un peu, dans tous les sens', '🐕'),  # repris aux jours 97, 98
    home='Cachez un doudou « dans un coin », « loin » ou « tout près », puis dites ensemble « coin », « loin », « chien », « bien ».'),
 96: dict(
    hook="Ce soir, c'est le grand bal du château : tout le monde est prêt ?",
    # review E1 (A4): the cats of the sentences read (« Le chat mange. » / « Les chats mangent. »)
    narr=('Le bal est magnifique ! Les enfants chantent, Ninon danse avec sa médaille, et '
          "la cuisinière apporte le festin de sa recette secrète. Les chats mangent les miettes, et le petit chat "
          "mange tout seul. Lison, en cape, dirige l'orchestre. Paillette tourbillonne et manque de renverser la "
          'reine. Le dernier Lumi allume la dernière fenêtre !'),
    q='Combien de fenêtres du château sont allumées ?', a='toutes les fenêtres', foils=['une seule fenêtre', 'aucune fenêtre'],
    qtype='inference', pics=None,
    vocab=('tourbillonner', 'tourner sur soi-même, très vite, comme une toupie', '🌀'),  # repris aux jours 98, 100
    home='Mimez « il danse » tout seul, puis « ils dansent » à plusieurs, avec un doudou. On entend pareil, mais on écrit « e, n, t » quand ils sont plusieurs.'),
 97: dict(
    hook='Le roi a perdu une lettre très importante : qui va la retrouver ?',
    narr=("Le roi a perdu une lettre importante, et il s'inquiète. Paillette, la cuisinière et la jardinière "
          "mènent l'enquête. Elles cherchent sur les étagères. Rien ! Mais le chien remue la queue devant le "
          "tapis : un indice ! Sous le tapis, il y a l'enveloppe. La lettre dit : « Le vent a emporté le dernier "
          'chapitre du Grand Livre. »'),
    q='Pourquoi le chien remue-t-il la queue devant le tapis ?', a='la lettre est dessous', foils=['il a très froid', 'il a peur du tapis'],
    qtype='inference', pics=None,
    vocab=('une enveloppe', 'la pochette de papier dans laquelle on met une lettre', '✉️'),  # repris aux jours 98, 100
    home="Faites relire l'histoire deux fois : la première fois doucement, la deuxième avec la voix du roi qui s'inquiète. Applaudissez chaque lecture."),
 98: dict(
    hook='Les pages du Grand Livre sont dans tous les mondes : qui va les rapporter ?',
    narr=('Le vent a fait tourbillonner les pages dans tous les mondes. Les amis de Paillette les rapportent : '
          'Lili en trouve une dans la prairie, Julie dans la rivière, Mimi en campant sur la montagne, et Margot '
          "navigue à la voile jusqu'à la dernière. Le chien remue la queue : toutes les pages sont dans "
          "l'enveloppe !"),
    q='Qui a trouvé la page de la rivière ?', a='Julie la loutre', foils=['Lili la coccinelle', 'Margot la mouette'],
    qtype='literal', pics=None,
    vocab=('rapporter', "ramener une chose à l'endroit où elle doit être", '📦'),  # repris aux jours 99, 100
    home="Racontez ensemble le voyage de Paillette : chacun dit un monde à tour de rôle (la prairie, la forêt, la rivière…) et un ami qu'on y a rencontré."),
 99: dict(
    hook='Pour ouvrir le Grand Livre, il faut lire des mots tout neufs !',
    # review E1 (D19): the queen is the guardian of the Grand Livre (no new « gardienne »); after 98 missions Paillette
    # does not « only speak unicorn »: she mixes all the unicorn words she has read
    narr=("Le lendemain, la reine, gardienne du Grand Livre, accueille Paillette avec un clin d'œil. Elle lance un "
          'défi : pour y ranger les pages rapportées, il faut lire des mots tout neufs. Paillette, immobile, fait '
          "semblant de réfléchir… mais elle a lu tant de mots de licorne qu'elle les mélange tous ! Elle se "
          'tourne vers toi.'),
    q='Pourquoi Paillette a-t-elle besoin de toi ?', a='elle mélange les mots', foils=['elle a perdu la clé', 'elle a sommeil'],
    qtype='inference', pics=None,
    vocab=('un défi', "une chose difficile qu'on essaie de réussir", '🏆'),  # repris aux jours 100 ; et dans LINES
    home="Jeu des mots tout neufs : dites un mot inventé en sons séparés (« ro… mi… la »), l'enfant les assemble. Applaudissez chaque essai, même raté, puis échangez les rôles."),
 100: dict(
    hook="Aujourd'hui, Paillette et Momo remettent les pages dans le Grand Livre !",
    # review E1 (A6): never « Tu sais lire ! » (cahier § 6) ; (D19) the queen opens, the star tree of the meadow shines again
    narr=("La reine, gardienne du Grand Livre, ouvre la salle. Momo place les pages rapportées de "
          "l'enveloppe dans le livre. Une lumière jaillit, pleine d'étincelles ! Les Lumis tourbillonnent, tous les contes "
          "racontent, et l'arbre aux étoiles brille de nouveau. C'est toi qui as relevé le défi : tu as "
          'lu le Grand Livre avec Paillette !'),
    q='Qui a relevé le défi ?', a='toi', foils=['le roi', 'le vent'],
    qtype='literal', pics=None,
    vocab=('jaillir', "sortir d'un coup, très fort, comme de l'eau ou de la lumière", '💥'),  # derniers mots : repris aussi dans les phrases de la finale (LINES)
    home="Fête de fin : l'enfant lit le livre 7 à toute la famille, puis chacun raconte son monde préféré du voyage de Paillette."),
}

# Nouvelles phrases enregistrées. clé -> (étiquette, texte). Étiquettes : opening.<type de mission>, ending, world_end.<n>,
# finale.<n>, oops, jar, remediation, praise:<format>, first_miss. Les sons sont toujours dans une phrase ; une ligne qui
# finit par « : » est suivie du clip du son (P:robin:…) ou du mot (w:…) déjà enregistré.
LINES = {
 # ouvertures
 'welcome':        ('opening', "Voici Paillette ! Les Lumis des mondes se sont endormis. Tu l'aides à les réveiller ?"),
 'wake':           ('opening', "Paillette dort encore. Touche-la doucement pour la réveiller !"),
 'yesterday':      ('opening', "Tu te souviens ? Hier, tu as réveillé ce Lumi. Écoute sa chanson :"),
 'open_new':       ('opening.NEW', "Aujourd'hui, un nouveau Lumi dort par ici. On va le réveiller !"),
 'open_practice':  ('opening.PRACTICE', "Aujourd'hui, on fait briller le chemin avec les Lumis !"),
 'open_contrast':  ('opening.CONTRAST', "Aujourd'hui, deux Lumis se ressemblent. Écoute bien !"),
 'open_check':     ('opening.CHECKPOINT', "Aujourd'hui, un grand défi ! Paillette compte sur toi."),
 'open_sentence':  ('opening.SENTENCE', "Aujourd'hui, on lit des phrases, mot après mot !"),
 'open_transfer':  ('opening.TRANSFER', "Aujourd'hui, tu lis la langue secrète des licornes !"),
 'open_func':      ('opening.FUNC', "Aujourd'hui, de tout petits mots, très utiles pour lire !"),
 'open_book':      ('opening.BOOK', "Aujourd'hui, c'est toi qui lis l'histoire à Paillette !"),
 # fins de mission
 'lumi_wakes':     ('ending', "Chut… Le Lumi se réveille ! Écoute sa chanson :"),
 'lumi_home':      ('ending', "Le Lumi s'envole jusqu'à sa place. Le monde chante plus fort !"),
 'path_brighter':  ('ending', "Le chemin brille encore plus fort !"),
 'handover':       ('ending', "Maintenant, un petit jeu avec un grand, sans écran !"),
 'sleep':          ('ending', "Paillette bâille… Elle va dormir dans son nid. À demain !"),
 # fins de monde (missions 14, 28, 42, 56, 70, 84)
 'world1':         ('world_end.1', "Tous les Lumis de la prairie chantent ! Bientôt, Paillette part pour la forêt."),
 'world2':         ('world_end.2', "Les lanternes de la forêt brillent ! Bientôt, Paillette part pour la rivière."),
 'world3':         ('world_end.3', "La cascade chante de nouveau ! Bientôt, Paillette part pour les montagnes."),
 'world4':         ('world_end.4', "Les cloches des montagnes sonnent ! Bientôt, Paillette part pour le village de la plage."),
 'world5':         ('world_end.5', "Le phare du village brille ! Bientôt, Paillette part pour la bibliothèque des peluches."),
 'world6':         ('world_end.6', "Les livres racontent de nouveau ! Bientôt, Paillette part pour le château des licornes."),
 # finale de la mission 100
 'final1':         ('finale.1', "Une lumière jaillit du Grand Livre. Toutes les fenêtres brillent, et les sept mondes chantent !"),
 'final2':         ('finale.2', "Regarde : tous tes amis sont venus faire la fête avec toi !"),
 'final3':         ('finale.3', "Tu as lu le Grand Livre avec Paillette ! Elle est si fière de toi."),
 'final4':         ('finale.4', "Voici ton diplôme de lectrice. Tu as relevé le grand défi !"),
 'final5':         ('finale.5', "Le voyage est fini. Tu peux retourner jouer dans tous les mondes !"),
 # Paillette se trompe
 'oops':           ('oops', "Oups ! Paillette s'est trompée. Tu l'aides ?"),
 'oops_door':      ('oops', "Paillette s'est trompée de porte. Tu lui montres la bonne ?"),
 # bocal et coffre
 'jar_full':       ('jar', "Le bocal est plein ! Touche le coffre pour l'ouvrir."),
 'chest':          ('jar', "Une surprise pour toi et pour Paillette ! Regarde ce qu'il y a dedans :"),
 # remédiation
 'remed':          ('remediation', "Avant la porte, Paillette veut s'entraîner avec un Lumi. Tu joues avec elle ?"),
 'remed_end':      ('remediation', "Le Lumi est content ! Maintenant, on retourne à la porte."),
 # félicitations, par format
 'pl1':            ('praise:listening', "Bien écouté !"),
 'pl2':            ('praise:listening', "Tu as l'oreille fine, comme une chouette !"),
 'pl3':            ('praise:listening', "Oui ! Tu as bien entendu ce son."),
 'pl4':            ('praise:listening', "Tes oreilles sont magiques !"),
 'pr1':            ('praise:reading', "Bien lu !"),
 'pr2':            ('praise:reading', "Tu as lu tout le mot, jusqu'au bout !"),
 'pr3':            ('praise:reading', "Quelle belle lecture !"),
 'pr4':            ('praise:reading', "Oui ! Tu as lu chaque son, puis tout le mot."),
 'pb1':            ('praise:building', "Bien construit !"),
 'pb2':            ('praise:building', "Toutes les lettres sont à leur place !"),
 'pb3':            ('praise:building', "Le mot est solide : Paillette peut passer !"),
 'pb4':            ('praise:building', "Tu as écrit le mot, son après son !"),
 'ps1':            ('praise:story', "Tu as bien écouté l'histoire !"),
 'ps2':            ('praise:story', "Bien compris !"),
 'ps3':            ('praise:story', "Tu as trouvé, comme une vraie détective !"),
 'ps4':            ('praise:story', "Oui ! Tu as bien réfléchi."),
 'p2_1':           ('praise:second_try', "Tu as réessayé, et tu as trouvé !"),
 'p2_2':           ('praise:second_try', "Bravo, tu n'as pas abandonné !"),
 'p2_3':           ('praise:second_try', "Voilà ! La deuxième fois, c'est la bonne."),
 'p2_4':           ('praise:second_try', "Tu as cherché encore, et c'est réussi !"),
 'streak':         ('praise:streak', "Trois de suite ! Paillette danse de joie !"),
 # premier essai raté : une stratégie, jamais un reproche
 'miss_start':     ('first_miss', "Écoute encore le début du mot…"),
 'miss_end':       ('first_miss', "Écoute bien la fin du mot, puis essaie encore."),
 'miss_letters':   ('first_miss', "Regarde chaque lettre, de gauche à droite, puis essaie encore."),
 'miss_blend':     ('first_miss', "Dis chaque son tout bas, puis colle-les ensemble."),
 'miss_story':     ('first_miss', "Repense à l'histoire. Qu'est-ce qui s'est passé ?"),
}

# Mots du jour que je juge déjà connus d'une enfant de 5 ans typique (jugement d'autrice, pour le pourcentage).
# Review p8 (M28 asked why Paillette took soup three times after that line had left the story): every word of a story
# question that names a character, a thing or an action is in that day's hook, narration or answer (validate.py, missions
# 1-100). QUESTION_WORDS are the words of the asking itself (feelings, « veut dire », « ensuite »); Q_TOLD gives, for a
# question worded otherwise than its story, the story words that tell it (validate.py checks they are in the story).
QUESTION_WORDS = {'mieux', 'peur', 'sent', 'dire', 'aller', 'ensuite', 'maintenant', 'ton', 'avis', 'vrai', 'fin',
                  'besoin', 'sait', 'fâchée', 'fâché'}
Q_TOLD = {
    11: {'chercher': 'ramène'}, 19: {'aider': 'masse'}, 20: {'prendre': 'chemin'},
    22: {'tête': 'étourdi', 'tourne': 'étourdi'}, 47: {'tiré': 'tire'}, 49: {'trouve': 'attrape'},
    50: {'perdu': 'gagne'}, 63: {'avait': 'collée'}, 82: {'mangé': 'sucre'}, 87: {'gagne': 'première'},
    90: {'retrouve': 'trouve'}, 94: {'ratée': 'éternue'},
}

KNOWN_VOCAB = {'applaudir', 'une étoile filante', 'se cogner', 'être timide', 'une corne', 'chuchoter', 'une cachette',
               "à l'envers", 'être gourmand', 'une mangue', 'creuser', 'une partie', 'une invitation', 'un klaxon',
               'une cape', 'croquer', 'faire semblant', 'fondre', "s'ennuyer", 'magnifique', 'une médaille',
               'une ruche', 'arroser', 'une cuisinière', 'renverser'}


# ─────────────────────────── intégration (validate.py, build_runtime.py) ───────────────────────────
import re as _re

# Forms of a word of the day as it appears in a narration (« rougir » -> rougit, « une partie » -> partie). Homonyms
# never count as a reuse: « loucher » is not « une louche », « elle est partie » is not « une partie ».
VOCAB_FORMS = {
    'une étoile filante': r'étoiles? filantes?', 'rougir': r'\brougi', "s'inquiéter": r'inqui[éè]t',
    'fondre': r'\bfond(re|ent|u|ue)?\b(?! d)', 'masser': r'\bmass(e|es|er|ent|é)\b',
    'camper': r'\bcamp(e|ent|er|é|ée|és|ant)\b', 'être ravi': r'\bravie?s?\b', "s'ennuyer": r'ennui|ennuy',
    'être curieux': r'curieu', 'marcher sur la pointe des pieds': r'pointe des pieds', 'faire semblant': r'semblant',
    "à l'envers": r"à l'envers", "un clin d'œil": r"clin d'œil", "un jet d'eau": r"jets? d'eau",
    "une cheffe d'orchestre": r"cheffe d'orchestre", 'tomber à la renverse': r'à la renverse', 'acide': r'\bacide', 'magnifique': r'magnifique',
    'être immobile': r'immobile', 'une partie': r'\b(la|une) partie\b', 'un port': r'\bport\b',
    'une voile': r'\b(la|une|sa|à) voiles?\b', 'un bal': r'\bbal\b', 'un conte': r'\bcontes?\b', 'hennir': r'\bhenni',
    'arroser': r'\barros', 'remuer': r'\bremu', 'un klaxon': r'klaxon', 'renverser': r'renvers(e|ent|er|é|ée)\b',
    'une trace': r'\btraces?\b', 'une louche': r'\b(la|une|sa) louche\b', 'le sommet': r'\bsommets?\b',
    'creuser': r'\bcreus(e|ent|er|é|ée|és)\b', 'danser': r'\bdans(e|es|ent|er|é|ée|era|ait)\b', 'des provisions': r'\bprovisions?\b', 'se relever': r'\brel[eè]v', 'être honteux': r'\bhonteu',
    'être perché': r'\bperch[ée]', 'être coincé': r'\bcoinc[ée]', 'être rusé': r'\brus[ée]', 'briller': r'\bbrill(e|es|ent|er|ait|ant)\b', 'remercier': r'\bremerci', 'jongler': r'\bjongl(e|ent|er|é)\b'}
_ART = r"^(un |une |le |la |l'|les |être |se |s'|faire |marcher sur )"


def vocab_pattern(w):
    """Regular expression matching the forms of the word of the day `w` (see VOCAB_FORMS)."""
    if w in VOCAB_FORMS:
        return VOCAB_FORMS[w]
    core = _re.sub(_ART, '', w)
    if core.endswith(('er', 'ir')) and ' ' not in core and not w.startswith(('un ', 'une ', 'le ', 'la ', "l'")):
        return r'\b' + _re.escape(core[:-2])
    return r'\b' + _re.escape(core) + r'(e|s|es)?\b'


def reuses(day):
    """Later narrations (days) that use the word of the day of `day`."""
    rx = _re.compile(vocab_pattern(STORIES[day]['vocab'][0]), _re.I)
    return [e for e in sorted(STORIES) if e > day and rx.search(STORIES[e]['narr'])]


def apply(missions):
    """Replace the narrated layer of the authored missions (content_*.py: narr, q, a, foils, vocab, home) by the stories
    of this file, and add the hook, the question type and the answer pictures. Child-read data stays as it is.
    Fables pilot: with PARCOURS_STORIES=fables (overlay() at the end of this file) the titles and three bridge lines of
    missions 1-10 are the fable's too."""
    for m in missions:
        s = STORIES[m['day']]
        m.update(narr=s['narr'], q=s['q'], a=s['a'], foils=list(s['foils']), vocab=tuple(s['vocab']), home=s['home'],
                 hook=s['hook'], qtype=s['qtype'], pics=s['pics'], frame=FRAMES.get(m['day']), riddle=RIDDLES.get(m['day']))
        if FABLE_MODE:
            m['title'] = FABLE_TITLES.get(m['day'], m['title'])
            m['bridge'] = FABLE_BRIDGES.get(m['day'], m.get('bridge'))
            # a fable's new decoded line (its `read`, when the mission does not read it already) is read in that
            # mission in the fable layer only: every rule of validate.py applies to it like any read sentence
            own = {x.replace('+', '') for x in m['story']}
            m['story'] = list(m['story']) + [x for x in FABLE_READ.get(m['day'], []) if x.replace('+', '') not in own]
    return missions


# Fables (tools/parcours/fables/, one module per fable): PARCOURS_STORIES=fables puts every written fable in place of
# the told layer of its missions, so validate.py checks every one of its rules on the fable layer too.
FABLE_MODE, FABLE_TITLES, FABLE_BRIDGES, HOOK_RESOLVED_SKIP, FABLE_READ, FABLE_VOCAB = False, {}, {}, set(), {}, set()
import os as _os
if _os.environ.get('PARCOURS_STORIES') == 'fables':
    import sys as _sys
    _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
    import fables as _fables
    _fables.overlay(_sys.modules[__name__])


# ─────────────────────────────── contrôle (python3 stories_v2.py) ───────────────────────────────
def _selfcheck():
    import json, os, re, sys
    out = []
    say = out.append
    days = sorted(STORIES)
    assert days == list(range(1, 101)), 'missing days'
    toks = lambda s: [t for t in s.split() if re.search(r'\w', t)]
    sentences_inside = lambda s: len(re.findall(r'[.!?…](?=\s+\S)', s.strip()))

    # world ranges against the game content (read-only)
    kinds, ranges_ok = {}, None
    src = os.path.dirname(os.path.abspath(__file__))
    if os.path.isdir(src):
        sys.path.insert(0, src)
        try:
            import content_w1_w2 as c12, content_w3_w4 as c34, content_w5_w7 as c57
            worlds = [c12.W1, c12.W2, c34.W3, c34.W4, c57.W5, c57.W6, c57.W7]
            kinds = {m['day']: m['kind'] for w in worlds for m in w}
            ranges_ok = all((w[0]['day'], w[-1]['day']) == WORLDS[i + 1]['missions'] for i, w in enumerate(worlds))
        except Exception as e:  # pragma: no cover
            say(f'content import failed: {e}')
    say(f"world ranges match the content files: {ranges_ok}")

    # narration length
    nw = {d: len(toks(STORIES[d]['narr'])) for d in days}
    bad = {d: n for d, n in nw.items() if not 30 <= n <= 55}
    say(f"narr words: min {min(nw.values())}, mean {sum(nw.values()) / 100:.1f}, max {max(nw.values())}; outside 30-55: {bad or 'none'}")
    hw = {d: len(toks(STORIES[d]['hook'])) for d in days}
    hb = {d: n for d, n in hw.items() if n > 15}
    hs = [d for d in days if sentences_inside(STORIES[d]['hook'])]
    say(f"hook words: max {max(hw.values())}; over 15: {hb or 'none'}; more than one sentence: {hs or 'none'}")

    # questions
    qt = {t: sum(STORIES[d]['qtype'] == t for d in days) for t in ('literal', 'inference', 'vocabulary')}
    say(f"question types: {qt} -> inference {qt['inference']}%")
    long_opts = [(d, o) for d in days for o in [STORIES[d]['a']] + STORIES[d]['foils'] if len(toks(o)) > 5]  # validate.py: 6 at most
    dup = [d for d in days if len({STORIES[d]['a'], *STORIES[d]['foils']}) != 3 or len(STORIES[d]['foils']) != 2]
    say(f"options over 5 words: {long_opts or 'none'}; days with duplicate/missing options: {dup or 'none'}")
    emo = set()
    p = os.path.join(src, 'emoji.json')
    if os.path.exists(p):
        emo = set(json.load(open(p, encoding='utf-8')).values())
    pic_bad = []
    for d in range(1, 29):
        pc = STORIES[d]['pics']
        allp = [pc['a'], *pc['foils']] if pc else []
        if len(allp) != 3 or len(set(allp)) != 3:
            pic_bad.append(d)
    outside = sorted({p for d in range(1, 29) for p in [STORIES[d]['pics']['a'], *STORIES[d]['pics']['foils']]} - emo)
    say(f"worlds 1-2: every option has a distinct picture: {'yes' if not pic_bad else pic_bad}; pictures not in emoji.json: {' '.join(outside) or 'none'}")

    # Paillette
    pres = [d for d in days if 'Paillette' in STORIES[d]['narr']]
    say(f"Paillette in the narration: {len(pres)}/100")
    first = [d for d in days if re.search(r"\b(je|j'|moi|me|m')\b", re.sub(r'«[^»]*»', '', STORIES[d]['narr']), re.I)]
    say(f"first person outside quotes (narrator never speaks as Paillette): {first or 'none'}")

    # characters (active = named in the narration)
    CH = [(r'Paillette', 'F'), (r'Lili', 'F'), (r'Lola', 'F'), (r'Fifi', 'F'), (r'Nina', 'F'), (r'Julie', 'F'),
          (r'Madame Castor', 'F'), (r'Rubis', 'F'), (r'Mimi', 'F'), (r'Maman Marmotte', 'F'), (r'Biquette', 'F'),
          (r'(trois|les) souris|petite souris', 'F'), (r'Margot', 'F'), (r'Rose la', 'F'), (r'Lina', 'F'), (r'Zaza', 'F'),
          (r'la taupe', 'F'), (r'Capucine', 'F'), (r'la reine', 'F'), (r'baleine', 'F'), (r'Gigi', 'F'), (r'Ninon', 'F'),
          (r'abeilles?', 'F'), (r'grenouilles?', 'F'), (r'Lou\b', 'F'), (r'jardinière', 'F'), (r'cuisinière', 'F'),
          (r'Lison', 'F'), (r'Fanny', 'F'), (r'gardienne', 'F'), (r'mouche gourmande', 'F'), (r'Lola', 'F'),
          (r'Momo', 'M'), (r'Lulu', 'M'), (r'Rémi', 'M'), (r'Nono', 'M'), (r'Sami', 'M'), (r'Léon\b', 'M'),
          (r'cheval', 'M'), (r'Papa Ours', 'M'), (r'Papi', 'M'), (r'Pompon', 'M'), (r'\blion\b', 'M'), (r'chaton', 'M'),
          (r'cochon', 'M'), (r'lapins?\b', 'M'), (r'lutin', 'M'), (r'chamois', 'M'), (r'crabes?\b', 'M'),
          (r'crocodile', 'M'), (r'tigre', 'M'), (r'moustique|petit voleur', 'M'), (r'\broi\b|rois\b', 'M'),
          (r'Papa Canard', 'M'), (r'serpent', 'M'), (r'Léo\b', 'M'), (r'boulanger', 'M'), (r'oiseau\b', 'M'),
          (r'poisson', 'M'), (r'ours brun', 'M'), (r'agneau', 'M'), (r'Martin', 'M'), (r'pompier', 'M'),
          (r'\bchien\b', 'M'), (r'\bchat\b', 'M'), (r'capitaine', 'M')]
    CH = list(dict.fromkeys(CH))
    app = {'F': 0, 'M': 0}
    appx = {'F': 0, 'M': 0}
    for d in days:
        t = STORIES[d]['narr']
        for rx, g in CH:
            if re.search(rx, t):
                app[g] += 1
                if rx != 'Paillette':
                    appx[g] += 1
    pf = 100 * app['F'] / (app['F'] + app['M'])
    pfx = 100 * appx['F'] / (appx['F'] + appx['M'])
    rec = [g for w in WORLDS.values() for _, g, _ in w['characters']]
    say(f"active characters, female share of appearances: {pf:.0f}% with Paillette, {pfx:.0f}% without her; "
        f"recurring characters in WORLDS: {100 * rec.count('F') / len(rec):.0f}% female ({rec.count('F')}/{len(rec)})")

    # Lumi in every NEW mission
    if kinds:
        nolumi = [d for d in days if kinds[d] == 'NEW' and 'Lumi' not in STORIES[d]['narr']]
        say(f"NEW missions without a Lumi in the narration: {nolumi or 'none'}")

    # sound notation and stretched letters, as the build's splitter sees them
    SOUND_RE = re.compile(r"/(ou|on|an|en|in|un|eu|oi|ch|gn|[a-zéè])/|\b(ch)h{2,}\b|\b(o)u{2,}\b|\b([a-zéè])\4{2,}\b")
    spoken = []
    for d in days:
        s = STORIES[d]
        spoken += [(d, 'hook', s['hook']), (d, 'narr', s['narr']), (d, 'q', s['q']), (d, 'def', s['vocab'][1])]
        spoken += [(d, 'opt', o) for o in [s['a']] + s['foils']]
    spoken += [('L', k, v[1]) for k, v in LINES.items()]
    hits = [(d, k, m.group(0)) for d, k, t in spoken for m in SOUND_RE.finditer(t)]
    say(f"sound notation found: {hits} (expected only day 1 /a/ and day 2 /i/ in narr)")
    junk = [(d, k) for d, k, t in spoken if re.search(r'[()\[\]{}/0-9]', t) and not (k == 'narr' and d in (1, 2))]
    say(f"parentheses, brackets, slashes or digits in spoken text: {junk or 'none'}")

    # word of the day
    form = vocab_pattern
    notday, reuse_bad, reuse = [], [], {}
    for d in days:
        w = STORIES[d]['vocab'][0]
        rx = re.compile(form(w), re.I)
        if not rx.search(STORIES[d]['narr']):
            notday.append((d, w))
        later = [e for e in days if e > d and rx.search(STORIES[e]['narr'])]
        reuse[d] = later
        if len(later) < 2:
            stem = rx.pattern
            in_lines = [k for k, (_, t) in LINES.items() if re.search(stem, t, re.I)]
            if d >= 99 and in_lines:      # last two words: no later narration exists, so they return in the finale lines
                later = later + ['LINES:' + k for k in in_lines]
                reuse[d] = later
            else:
                reuse_bad.append((d, w, later))
    say(f"word of the day missing from its own narration: {notday or 'none'}")
    say(f"word of the day reused in fewer than 2 later narrations: {reuse_bad or 'none'}")
    defs_bad = [d for d in days if re.match(r"(qui|quand|elle|il|ce sont|c'est)\b", STORIES[d]['vocab'][1])]
    vem = [STORIES[d]['vocab'][2] for d in days]
    dupe = sorted({e for e in vem if vem.count(e) > 1})
    say(f"definitions that would read badly after « c'est »: {defs_bad or 'none'}; emoji reused between words: {dupe or 'none'}")
    known = [d for d in days if STORIES[d]['vocab'][0] in KNOWN_VOCAB]
    say(f"words of the day new to a typical 5-year-old (author's judgement): {100 - len(known)}%")

    # lines and home
    ln = [(k, len(v[1])) for k, v in LINES.items() if len(v[1]) > 120]
    tags = {}
    for k, (tag, _) in LINES.items():
        tags[tag.split('.')[0]] = tags.get(tag.split('.')[0], 0) + 1
    praise = {t: n for t, n in tags.items() if t.startswith('praise')}
    say(f"LINES: {len(LINES)} (max 60), over 120 characters: {ln or 'none'}; by tag: {tags}")
    say(f"praise lines: {sum(praise.values())}; first-miss lines: {tags.get('first_miss', 0)}")
    hm = [len(toks(STORIES[d]['home'])) for d in days]
    say(f"home activities: 100, words min {min(hm)} max {max(hm)}")
    return out, reuse


if __name__ == '__main__':
    lines, reuse = _selfcheck()
    print('\n'.join(lines))
