# -*- coding: utf-8 -*-
"""Words a five-year-old French child knows well (concrete nouns, everyday adjectives and verbs).

Used by « Ce mot existe-t-il vraiment ? » (F9): the real word must be one the child can recognise as real, so the
answer depends on decoding, not on vocabulary (pedagogy W3). Never a syllable (« pa », « di »), a name, a rare word
(« élu », « opéra », « jupon ») or a participle. validate.py rejects an entry that is not a child-read word.
"""

KNOWN = set('''
ami lama mur sol fil chou fourmi vélo cheval papa papi moto tutu lune tarte patate tomate vache mouche
rue tulipe route ruche niche pile mouton melon savon lion chaton salon jupe joli joue plume prune flûte livre frite
pluie propre trou dodo domino salade malade midi radio maman pantalon danse tante plante cou café canapé école carte
cochon lapin sapin matin moulin jardin lutin patin chemin bébé banane bol robe cabane bonbon bouche table arbre crabe
cravate clé cloche drôle crocodile sable chat lit nid petit pot souris tapis radis loup gare légume grand gros grue
tigre gant quatre masque moustique roi noir poire voiture étoile bois trois armoire mère père frère chèvre rivière
fête tête forêt crêpe fenêtre belle mer terre pomme balle patte carotte veste pelle tortue auto jaune chaud autruche
taupe dent vent menton tente enfant serpent ventre froid lait balai laine reine baleine semaine fontaine grande eau
beau bateau gâteau chapeau manteau cadeau château maison rose oiseau cousin valise poisson tasse brosse dessin
casserole cerise citron glace garçon pouce police girafe orange page neige rouge manège nuage plage fromage genou feu
jeu bleu deux peur fleur jeudi neuf nez panier boulanger goûter lundi parfum montagne agneau peigne araignée course
fille bille famille soleil abeille paille oreille grenouille feuille pain main train bain copain lampe jambe tambour
pompier chambre trompette photo éléphant dauphin téléphone chien lettre
'''.split())

# heard only (oral games, blending): everyday things a five-year-old names at once, with a clear picture
ORAL_EXTRA = set('''
fusée requin chameau chemise mouchoir renard robot luge miroir singe sucette champignon jambon noisette fourchette
chaussette chaussure citrouille coccinelle poule poussin zèbre dragon fantôme pirate ballon bougie biberon camion
tracteur avion fraise framboise biscuit pizza soupe miel igloo ananas oncle ongle ange tablier lapins ours zoo
kangourou koala hibou chouette crayon stylo cuillère couteau bouteille bouton papillon perroquet pingouin escargot
'''.split())

# Review p5: pieces of words read in missions 1-30 that are not words (« ri », « ar », « po »). They are blended (F3)
# and built (F6) only: a « Lis le mot » with three voices (F5) is about a word, a name or an announced « mot de
# licorne » (validate.py: every one- or two-letter-sound item of 1-30 is a word or listed here; session.js `syl`).
SYLLABLES = set('''
li ri ra lo ro ma mi ré re sa si fa fi ni na cha chi va vi pa pi po
'''.split())
