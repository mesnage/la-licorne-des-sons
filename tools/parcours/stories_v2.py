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
FRAMES = {}   # every mission's second opening line is its fable's (fables/ overlay(): FRAMES[d] = the episode's frame)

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
 # Owner, 6 Dec 2026: Les Fables enchantées are the only told layer; the Paillette stories (hooks, narrations, questions,
 # options, pictures) were removed. What stays of each mission's told layer here is what the fables keep: the word of
 # the day (word, definition, picture) and the home activity for the parents, where its fable has none of its own
 # (tools/parcours/fables/ overlay() puts each fable's hook, narration, question and options in place at import).
 1: dict(vocab=('briller', 'faire de la lumière, comme une étoile dans la nuit', '✨'), home="Jouez aux Lumis : l'enfant se roule en boule, vous soufflez doucement sur sa main, et elle se réveille en chantant « a », la bouche grande ouverte. Puis on échange les rôles. Tracez ensuite un grand « a » dans la farine ou sur une ardoise, en chantant son son."),
 2: dict(vocab=('un caneton', 'un bébé canard, comme Momo', '🐥'), home="Jeu du chatouilleur : chatouillez doucement l'enfant ; elle n'a le droit de rire qu'en disant « i », avec un grand sourire. Puis dites des mots : elle sourit très fort quand elle entend « i » (lit, riz, souris). Tracez un « i » avec son petit point, en disant « i »."),
 3: dict(vocab=('une acrobate', 'une artiste qui fait des sauts, et qui marche sur un fil sans tomber', '🤸'), home="Faites les acrobates sur un fil imaginaire, les bras écartés. À chaque pas, dites « la », « li », en faisant durer le « l ». Puis tracez un grand « l » dans l'air, de haut en bas."),
 4: dict(vocab=('applaudir', 'taper dans ses mains pour dire bravo', '👏'), home="Jeu du robot : dites « l… a » en faisant glisser le « l » jusqu'au « a », l'enfant dit « la ». Puis « l… i ». Ensuite, c'est elle qui fait le robot. Écrivez « la » et « li » sur un papier : elle les lit avec le doigt."),
 5: dict(vocab=('être timide', 'ne pas oser parler, et se cacher un peu', '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true"><path d="M26 10l6 13 14 1-10 10 3 14-13-7-13 7 3-14-10-10 14-1z" fill="#ffd23f" stroke="#c99a00" stroke-width="1.5"/><circle cx="21" cy="30" r="2.2" fill="#222"/><circle cx="17" cy="35" r="3" fill="#ff9aa2"/><path d="M60 12C40 14 30 32 34 60 52 58 64 40 60 12z" fill="#57b85a" stroke="#2f7d32" stroke-width="2"/><path d="M58 16C48 28 42 42 36 58" stroke="#2f7d32" stroke-width="2" fill="none"/></svg>'), home='Faites des grimaces chacun votre tour : celui qui rit le premier dit un mot qui chante « i » (lit, riz, Lili) en le coupant en morceaux.'),
 6: dict(vocab=('éclabousser', "envoyer des gouttes d'eau partout, en tapant dans l'eau", '💦'), home="Ronronnez ensemble comme deux chats, puis dites « ri », « ra » d'une voix de chat. Celui qui ronronne le plus longtemps a gagné. Tracez un « r » en ronronnant."),
 7: dict(vocab=('un anneau', 'un rond de métal ou de bois, avec un trou au milieu', '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="19" fill="none" stroke="#c99a00" stroke-width="11"/><circle cx="32" cy="34" r="19" fill="none" stroke="#ffd23f" stroke-width="7"/><path d="M50 6l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#f6b73c"/></svg>'), home="Faites des bouches toutes rondes en disant « o », puis cherchez dans la pièce trois objets ronds comme l'anneau de Momo. Tracez un « o » en tournant, sans lever le doigt."),
 8: dict(vocab=('une étoile filante', 'une étoile qui traverse le ciel très vite, en laissant une traînée de lumière', '🌠'), home="Comptez les Lumis sur vos doigts avec l'enfant : un, deux, trois, quatre, cinq. Pour chaque doigt, elle dit un son qu'elle connaît : « a », « i », « l », « r », « o »."),
 9: dict(vocab=('se cogner', 'se faire mal en touchant très fort quelque chose, sans le faire exprès', '🤕'), home="Fermez la bouche et faites « m », comme quand c'est bon. Puis dites « ma », « mi » : l'enfant fait tourner ses bras comme les ailes du moulin à chaque syllabe. Tracez un « m » avec ses deux petites bosses."),
 10: dict(vocab=('hennir', 'pousser le cri du cheval', '🐴')),
 11: dict(vocab=('une barque', "un petit bateau sans moteur, qu'on fait avancer avec des rames", '🚣'), home='Ramez ensemble, assis par terre, en disant à chaque coup de rame : « ra-mé, ra-mé ». Puis faites trouver le son « é » à la fin. Tracez un « é » sans oublier son petit accent.'),
 12: dict(vocab=('le pollen', 'la poudre jaune au cœur des fleurs, que les abeilles adorent', '🌼'), home="Dites « i », puis avancez les lèvres en petit rond sans bouger la langue : c'est « u », comme dans « lune » et « tutu ». Puis dites « lu », puis « la » : l'enfant montre avec ses doigts si la bouche est en avant ou grande ouverte. Tracez un « u » comme une petite vague."),
 13: dict(vocab=('mimer', 'faire comme si, avec des gestes, sans dire un mot', '🙊'), home="Dites une phrase de trois mots (« Momo a ri. ») en posant un doigt par mot sur la table. L'enfant compte les mots, puis c'est elle qui invente une phrase."),
 14: dict(vocab=('danser', 'bouger tout son corps en suivant la musique', '🕺'), home="Imprimez le livre 1 et lisez-le au lit : l'enfant lit les phrases, vous lisez le reste. Puis rejouez la fête : chaque musicien chante un son qu'elle connaît."),
 15: dict(vocab=('une lanterne', "une petite lampe qu'on porte ou qu'on accroche, avec une lumière dedans", '🏮'), home='Sifflez comme Sami le serpent : « s ». Puis dites « sa », « si » en sifflant, et faites ramper vos mains sur la table comme deux serpents. Tracez un « s » comme un serpent qui ondule.'),
 16: dict(vocab=('une crinière', 'la touffe de longs poils sur le cou du cheval, du lion ou de la licorne', '🦄'), home="Soufflez sur la main de l'enfant : « f », comme le vent qui emporte Fifi. Puis comparez avec « s » : avec « f », les dents touchent la lèvre. Tracez un « f » comme une canne."),
 17: dict(vocab=('une trace', 'la marque que laisse un pied ou une patte, sur le sol', '🐾'), home="Jeu des traces : l'enfant ferme les yeux, vous tapez sur la table un pas léger, puis un pas lourd. Elle devine qui est passé, Fifi ou Paillette. Puis cherchez des mots qui riment : lit, riz, souris."),
 18: dict(home="Bouchez-vous le nez en disant « n » : le son s'arrête ! Puis dites « ni », « na » le nez bouché, et riez de la drôle de voix. Tracez un « n » avec une seule bosse."),
 19: dict(vocab=('masser', "appuyer et frotter doucement sur le corps de quelqu'un, pour lui faire du bien", '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="14" height="44" rx="7" fill="#f3e2c7" stroke="#a8875c" stroke-width="2"/><path d="M18 50h18v8H18z" fill="#6b4f2c"/><ellipse cx="45" cy="30" rx="11" ry="8" fill="#ffc6dd" stroke="#d1709c" stroke-width="2"/><circle cx="50" cy="28" r="1.6" fill="#8a3d63"/><circle cx="50" cy="33" r="1.6" fill="#8a3d63"/><path d="M37 18l-4 4M39 24l-4 2M39 38l-4-2M37 43l-4-4" stroke="#d1709c" stroke-width="2.5" stroke-linecap="round"/><path d="M52 8c-3-4-9 0-5 5l5 5 5-5c4-5-2-9-5-5z" fill="#ef476f"/></svg>'), home="Jeu du tout petit son : dites « le chat, le loup, le lit » en chuchotant le petit mot « le ». L'enfant répète avec un son tout petit, puis invente sa propre liste. Tracez un « e » en boucle."),
 20: dict(),
 21: dict(vocab=('chuchoter', "parler tout bas, tout doucement, à l'oreille", '🤫'), home="Chuchotez-vous des mots à l'oreille : « chat », « chou », « chapeau ». L'enfant répète tout bas et dit si elle entend « ch », comme dans « chut ». Tracez « ch » : deux lettres, un seul son."),
 22: dict(vocab=('être étourdi', 'avoir la tête qui tourne, après avoir beaucoup tourné', '😵\u200d💫'), home="Hurlez comme des loups : « ou ». Puis dites « mou », « fou », « chou » avec une bouche toute ronde, et roulez par terre comme le chou, jusqu'à être tout étourdis."),
 23: dict(vocab=('une cachette', "un endroit où l'on se cache, pour ne pas être vu", '🙈'), home="Jeu des bouches : vous dites « lu » ou « lou ». Pour « u », la langue reste tout devant (on dit « i » et on avance les lèvres) ; pour « ou », le son vient du fond de la bouche, comme le loup. L'enfant montre devant ou derrière avec son doigt. Puis inversez les rôles."),
 24: dict(vocab=('être ravi', 'être très, très content', '😄'), home="Jeu du « et » : l'enfant dit deux choses qu'elle aime, reliées par « et » (« le chocolat et les câlins »). Puis dites « Le chou est mou » : elle tape dans ses mains sur le petit mot « est »."),
 25: dict(vocab=("à l'envers", 'la tête en bas, ou dans le mauvais sens', '🙃'), home="Jeu du message : chuchotez une phrase courte (« Nina a un message. »). L'enfant la répète, puis compte les mots sur ses doigts."),
 26: dict(vocab=('zigzaguer', 'avancer en allant à droite, puis à gauche, puis à droite', '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 56L44 44 18 32 46 20 30 8" fill="none" stroke="#ef476f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 4l10 2-4 9z" fill="#ef476f"/></svg>'), home='La main sur la gorge, dites « f », puis « v » : avec « v », la gorge vibre comme le vélo sur les cailloux. Puis zigzaguez dans la pièce en disant « vélo ». Tracez un « v » pointu.'),
 27: dict(home="Inventez chacun un mot de licorne (« fouvani », « lumora ») et dites-le comme une grenouille qui coasse. L'autre doit le répéter exactement."),
 28: dict(home="Imprimez le livre 2. L'enfant lit les phrases, vous lisez le texte du narrateur. Puis rejouez l'histoire du chou avec vos mains."),
 29: dict(home='Mettez la main devant la bouche et dites « pa », « pi », « po » : on sent un petit souffle. Le « p » ne se dit jamais tout seul. Tracez un « p » avec sa longue jambe.'),
 30: dict(vocab=('un galet', "un caillou tout lisse, arrondi par l'eau", '🪨')),
 31: dict(home="Jouez à l'horloge : tapez « t, t, t » avec la langue derrière les dents, puis « ta », « té », « ti » en tapant sur la table, comme Madame Castor."),
 32: dict(home="Faites des paquets imaginaires « pour papa », « pour maman », « pour le chat » : l'enfant dit à qui va chaque cadeau en commençant par « pour »."),
 33: dict(vocab=('un reflet', "l'image que l'on voit dans l'eau ou dans un miroir", '🪞'), home="Dites « lune », « tarte », « tomate » : à la fin, on n'entend pas le e. À chaque mot, l'enfant cache une main dans son dos, comme le Lumi muet."),
 34: dict(vocab=('être gourmand', 'adorer manger de bonnes choses', '😋'), home="Jouez à la mouche : votre doigt « vole » et se pose sur un objet ; l'enfant dit son nom et écoute s'il finit par un e muet (tarte, lune, mouche)."),
 35: dict(home='Faites un son rond, la bouche ronde et le son dans le nez : « on ». Puis cherchez des mots qui finissent par « on » : mouton, melon, savon, ballon.'),
 36: dict(vocab=('rougir', 'devenir tout rouge, quand on est un peu gêné ou timide', '☺️'), home="Comptez les objets de la pièce en disant « un » devant chacun : un pied, un nez, un coussin. L'enfant reconnaît le petit mot « un » d'un coup d'œil."),
 37: dict(vocab=('jongler', 'lancer et rattraper plusieurs objets, sans les faire tomber', '🤹'), home='Jonglez avec deux balles imaginaires en disant « ju », « jo », « ja » à chaque lancer. Comparez « ch » et « j » : avec « j », la gorge vibre.'),
 38: dict(vocab=('une averse', "une pluie forte qui tombe d'un coup, puis qui s'arrête", '🌧️'), home="Dites « p… l… » de plus en plus vite jusqu'à « pl », comme la pluie : « plic, ploc ». Puis « pr », comme dans « prune »."),
 39: dict(home='Faites le hoquet du dragon : « hic » ! Puis comparez « ta » et « da », la main sur la gorge : avec « d », ça vibre.'),
 40: dict(vocab=('remercier', "dire merci à quelqu'un", '🙏')),
 41: dict(vocab=('un indice', 'une petite chose qui aide à trouver la réponse', '🔍'), home="Choisissez un objet de la pièce et donnez un indice (« il est rond », « il est près de la fenêtre ») ; l'enfant devine. Puis c'est elle qui donne les indices."),
 42: dict(vocab=('une berceuse', "une chanson douce, pour s'endormir", '🎶'), home='Chantez une berceuse inventée à un doudou, avec des mots en « on » : « dors, petit mouton, dors, mon petit lion ».'),
 43: dict(vocab=("l'écho", 'le son qui revient quand on crie fort dans la montagne', '🗣️'), home="Faites l'écho : vous dites « maman », l'enfant répète tout doucement, comme un écho lointain. Puis « chanter », « enfant », « manger » : on entend « an »."),
 44: dict(vocab=('être élégant', 'être très bien habillé', '🎩'), home="Bouche ronde pour « on », bouche grande ouverte pour « an » : vous dites « ton » ou « tan », l'enfant montre la bonne bouche. Puis inversez les rôles."),
 45: dict(vocab=('sursauter', "faire un petit bond, d'un coup, quand on est surpris", '😲'), home='Claquez la langue comme deux cailloux : « k », « k ». Puis dites « ca », « co », « cou » en tapant dans vos mains.'),
 46: dict(vocab=('être curieux', 'vouloir tout voir et tout savoir', '👀'), home="Choisissez un « trésor » imaginaire caché dans la pièce. L'enfant le cherche en disant des mots qui commencent par « k » : cabane, café, cochon, coco."),
 47: dict(vocab=('creuser', 'faire un trou dans la terre, dans le sable ou dans la neige', '⛏️'), home="Jeu du « in » : dites des mots, l'enfant saute comme un lapin quand elle entend « in » à la fin (lapin, sapin, matin, chat, moulin)."),
 48: dict(vocab=("un clin d'œil", 'un œil qui se ferme très vite, pour faire un petit signe', '😉'), home="L'enfant lit les deux phrases du jour, puis vous les mimez. Ensuite, vous dites une phrase (« Le lapin a filé »), et c'est elle qui la mime."),
 49: dict(home='Faites des bulles imaginaires en disant « b, b, b », les lèvres collées. Puis « ba », « bé », « bo » : à chaque son, une bulle éclate !'),
 50: dict(vocab=('une partie', "un jeu, du début jusqu'à la fin", '🎲')),
 51: dict(vocab=('escalader', "grimper tout en haut, en s'accrochant avec les mains et les pieds", '🧗'), home="Dites des mots en enchaînant très vite les deux premiers sons : « crabe », « clé », « blé », « drôle ». L'enfant les répète de plus en plus vite."),
 52: dict(vocab=('une invitation', "une carte ou un message qui demande à quelqu'un de venir à une fête", '💌'), home="Invitez un doudou à une fête imaginaire : l'enfant dit l'invitation à voix haute (« Viens à la fête ! ») et vous comptez les mots ensemble."),
 53: dict(home="Marchez sur la pointe des pieds jusqu'à un objet et dites son nom : chat, lit, tapis. On ne prononce pas la dernière lettre : elle dort, comme le chat !"),
 54: dict(vocab=('emprunter', 'prendre une chose pour un moment, puis la rendre', '🤲'), home="Jeu du « dans » : l'enfant cache un doudou, vous demandez « Il est dans le placard ? ». Puis c'est elle qui pose les questions. Écoutez les petits mots les, des, dans."),
 55: dict(vocab=('atterrir', 'se poser sur le sol, après avoir volé ou sauté', '🛬'), home="Lisez ou dites un mot de licorne avec une voix de souris toute fine, puis avec une voix de géant. L'enfant choisit la voix la plus drôle."),
 56: dict(vocab=('un festin', 'un très bon et très grand repas, pour faire la fête', '🍽️'), home="Jouez l'histoire du loup et des lapins avec les peluches de la maison : l'enfant fait les lapins, vous faites Léon qui frappe : toc, toc, toc !"),
 57: dict(home='Comparez « ca » et « ga », la main sur la gorge : avec « g », ça vibre. Puis faites le petit train qui entre en gare en disant « gare, gare, gare » !'),
 58: dict(vocab=('une enquête', "une recherche d'indices, pour trouver qui a fait quelque chose", '🕵️'), home="Jeu « Qui… ? » : posez des questions qui commencent par « qui » (« Qui a un long cou ? »). L'enfant répond, puis c'est elle qui pose les questions."),
 59: dict(),
 60: dict(vocab=("s'inquiéter", 'avoir peur que quelque chose se passe mal', '😟')),
 61: dict(vocab=('bêler', 'pousser le cri de la chèvre et du mouton', '🐐'), home="Dites « fée », puis « fête » : la bouche s'ouvre plus pour « è ». Puis bêlez comme Biquette sur des mots en « è » : mère, père, chèvre."),
 62: dict(home="Faites sauter des crêpes imaginaires : à chaque crêpe, l'enfant dit un mot avec « é » ou « è », et vous dites si la crêpe est bien retombée."),
 63: dict(vocab=('croquer', 'mordre dans une chose dure, qui fait crac', '🍏'), home='Dites « belle », « perle », « veste », « terre » : on entend « è », et pourtant on écrit un e sans accent, suivi de deux lettres. Cherchez aussi les lettres doubles qui se lisent comme une seule : pomme, balle.'),
 64: dict(vocab=('le lendemain', "le jour d'après", '📆'), home='Préparez un sac de vacances imaginaire : chacun ajoute un objet en le nommant (une pelle, une balle, une serviette) et répète toute la liste depuis le début.'),
 65: dict(vocab=('galoper', 'courir très vite, comme un cheval', '🏇'), home="Faites la course de l'autruche sur place en disant « au » à chaque pas. Puis cherchez des objets jaunes dans la pièce et dites « jaune »."),
 66: dict(vocab=('se rafraîchir', 'se mettre au frais, quand on a trop chaud', '🧊'), home="Écrivez dans l'air, avec le doigt, « o » puis « au » : même son, deux écritures. L'enfant devine quelle écriture vous dessinez."),
 67: dict(vocab=('camper', 'dormir dehors, sous une tente', '⛺'), home="Mimez un animal sans parler ; l'enfant devine et dit son nom. Si le nom contient « en » ou « an » (serpent, éléphant), elle gagne un point de plus."),
 68: dict(vocab=('se blottir', "se serrer tout contre quelqu'un, pour avoir chaud", '🫂'), home="Blottissez-vous l'un contre l'autre et dites à voix basse « Le vent souffle sur la tente. ». L'enfant souffle comme le vent sur le mot « vent »."),
 69: dict(home="Faites semblant de dormir, un œil ouvert : l'enfant passe sur la pointe des pieds et vous chuchote à l'oreille un mot avec « en » (dent, vent, enfant)."),
 70: dict(),
 71: dict(vocab=('accueillir', "recevoir quelqu'un chez soi, avec gentillesse", '🤗'), home="Jouez à la reine en papier : l'enfant sort d'un « livre » fait avec vos bras et dit un mot avec « ai » ou « ei » : lait, reine, baleine, semaine."),
 72: dict(vocab=("un jet d'eau", "de l'eau qui monte très haut, d'un seul coup", '⛲'), home='Faites la baleine : soufflez fort vers le plafond, puis dites ensemble un mot avec « ai » ou « ei » à chaque souffle (baleine, semaine, laine).'),
 73: dict(home="« o », « au », « eau » : trois façons d'écrire le même son. Trouvez un mot pour chacune (vélo, jaune, bateau) et dessinez-les dans l'air avec le doigt."),
 74: dict(home='Soufflez ensemble sur un petit bateau imaginaire ; à chaque souffle, dites un mot avec « eau » : bateau, gâteau, château, cadeau.'),
 75: dict(vocab=('bourdonner', "faire le bruit de l'abeille qui vole", '🐝'), home="Bourdonnez comme une abeille, « z », puis sifflez comme un serpent, « s ». Dites « rose », « maison », « poisson » : l'enfant bourdonne ou siffle selon le son."),
 76: dict(home="Dites « coussin », puis « cousin » : avec deux s, ça siffle ; avec un s entre deux voyelles, ça bourdonne. Faites deviner d'autres paires (dessert, désert)."),
 77: dict(vocab=('fondre', 'devenir tout mou et couler avec la chaleur, comme une glace au soleil', '🍦'), home="Écrivez « ca » et « ça » dans l'air : la petite queue du ç change tout. Puis dites « merci », « cerise », « garçon » en sifflant le « s »."),
 78: dict(vocab=('acide', 'un goût qui pique la langue, comme le citron', '🍋'), home="Dites merci de trois façons : tout bas, très fort, avec une voix de reine. L'enfant écoute le son « s » au début de « merci » et de « citron »."),
 79: dict(home='Lisez ou dites « ga » et « gi », « go » et « ge » : devant e et i, le g devient doux, comme dans « girafe ». Tendez le cou comme une girafe à chaque « gi ».'),
 80: dict(vocab=('frissonner', "trembler un peu, parce qu'on a froid ou peur", '🥶')),
 81: dict(vocab=('une étincelle', 'un tout petit morceau de feu, qui saute et qui brille', '🎇'), home="Soufflez « eu », puis « ou » : quelle bouche est la plus ronde ? Puis racontez une histoire de feu bleu : à chaque mot avec « eu » (feu, bleu, deux), l'enfant claque des doigts."),
 82: dict(vocab=('une recette', "l'explication pour préparer un plat, étape par étape", '📝'), home="Jouez au boulanger : l'enfant commande en finissant par un mot en « er » ou « ez » (« Je veux goûter », « Chez vous ! », « Assez ! »), et vous servez."),
 83: dict(vocab=("s'ennuyer", "ne rien avoir d'amusant à faire, et trouver le temps long", '🥱'), home="Dites les mots de licorne de la mission avec une voix de clown, puis avec une voix de reine. L'enfant choisit la voix la plus drôle."),
 84: dict(home="Faites la girafe : l'enfant tend le cou pour attraper des livres imaginaires tout en haut ; pour chaque livre, elle dit un mot qu'elle sait lire."),
 85: dict(home="Lisez ou dites les jours de la semaine en commençant par lundi, avec une voix de loup. L'enfant lève la main quand elle entend « un » (lundi, brun, chacun)."),
 86: dict(vocab=('magnifique', 'très, très beau', '🌄'), home="Cherchez « gn » dans des mots que vous dites ensemble : montagne, peigne, agneau, champignon. L'enfant dit « gn » en plissant le nez."),
 87: dict(home="Faites une course de doigts sur la table, comme Ninon l'araignée : à chaque pas de doigt, un morceau de mot (a-rai-gnée, cham-pi-gnon)."),
 88: dict(vocab=('une ruche', 'la maison des abeilles, où elles fabriquent le miel', '🍯'), home="Jouez aux quilles avec des bouteilles vides : à chaque quille tombée, l'enfant dit un mot avec « ille » (fille, bille, quille, chenille)."),
 89: dict(vocab=('arroser', "verser de l'eau sur quelque chose, comme sur les fleurs", '🚿'), home="Jeu de la sieste des grenouilles : l'enfant ferme les yeux et se réveille seulement quand elle entend un mot avec « ill » ou « eil » (famille, soleil, grenouille)."),
 90: dict(),
 91: dict(home="Lisez ou dites « pain », « main », « train » : trois mots qui finissent par le même son. L'enfant pétrit une boule de pâte imaginaire à chaque mot en « in »."),
 92: dict(vocab=('renverser', 'faire tomber une chose, sans le faire exprès', '🥛'), home='Tapez sur vos genoux comme sur un tambour : « tam-bour », « jam-bon », « pom-pier ». Devant « p » et « b », on écrit « m » : cherchez-le ensemble dans « tambour ».'),
 93: dict(home='Faites un petit train à la queue leu leu dans la maison : à chaque arrêt, le conducteur dit un mot avec « ain » ou « om » (train, pain, pompier, ombre).'),
 94: dict(vocab=('être immobile', 'ne pas bouger du tout, comme une statue', '🗿'), home="Prenez une « photo » avec vos mains en disant « ouistiti » : l'enfant reste immobile. Puis cherchez le son « f » écrit ph dans « photo », « éléphant », « dauphin »."),
 95: dict(vocab=('remuer', 'bouger un peu, dans tous les sens', '🐕'), home='Cachez un doudou « dans un coin », « loin » ou « tout près », puis dites ensemble « coin », « loin », « chien », « bien ».'),
 96: dict(vocab=('tourbillonner', 'tourner sur soi-même, très vite, comme une toupie', '🌀'), home='Mimez « il danse » tout seul, puis « ils dansent » à plusieurs, avec un doudou. On entend pareil, mais on écrit « e, n, t » quand ils sont plusieurs.'),
 97: dict(home="Faites relire l'histoire deux fois : la première fois doucement, la deuxième avec la voix du roi qui s'inquiète. Applaudissez chaque lecture."),
 98: dict(vocab=('rapporter', "ramener une chose à l'endroit où elle doit être", '📦'), home="Racontez ensemble le voyage de Paillette : chacun dit un monde à tour de rôle (la prairie, la forêt, la rivière…) et un ami qu'on y a rencontré."),
 99: dict(vocab=('un défi', "une chose difficile qu'on essaie de réussir", '🏆'), home="Jeu des mots tout neufs : dites un mot inventé en sons séparés (« ro… mi… la »), l'enfant les assemble. Applaudissez chaque essai, même raté, puis échangez les rôles."),
 100: dict(vocab=('jaillir', "sortir d'un coup, très fort, comme de l'eau ou de la lumière", '💥')),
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
Q_TOLD = {}   # the fables' own (fables/ overlay(): an episode's `q_told`)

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
    The fables (overlay() at the end of this file, the only told layer) give the titles, bridge lines and their own new
    decoded lines (`fable_read`, added after the mission's sentences)."""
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
            m['fable_read'] = [x for x in FABLE_READ.get(m['day'], []) if x.replace('+', '') not in own]
            m['story'] = list(m['story']) + m['fable_read']
    return missions


# Fables (tools/parcours/fables/, one module per fable): Les Fables enchantées are the only told layer (owner, 6 Dec
# 2026: the Paillette stories are removed). Every fable is put in place at import, so validate.py and build_runtime.py
# check and build the missions as the child hears them.
FABLE_MODE, FABLE_TITLES, FABLE_BRIDGES, HOOK_RESOLVED_SKIP, FABLE_READ, FABLE_VOCAB = False, {}, {}, set(), {}, set()
import os as _os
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
