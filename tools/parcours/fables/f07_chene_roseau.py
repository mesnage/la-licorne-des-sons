# -*- coding: utf-8 -*-
"""Fable 7 — « Le Chêne et le Roseau » (missions 61-70). Written (W2, 4 Dec 2026).

Bible: /home/claude/fables/BIBLE.md § 7. Until EPISODES is filled, missions 61-70 tell Paillette's stories (the
Paillette layer of stories_v2.py) and the map shows this chapter with its habitat's picture; the album stays « bientôt ».
Fill FABLE, EPISODES (one per mission), ALBUM and ORIGINAL in this file only; its pictures go in
tools/parcours/fable_art/f07_chene_roseau.py and assets/fables/chene-roseau/. Check: python3 tools/parcours/fables check 7.

Brief copied from the bible (French, as written there):

**Personnages.** **Le Chêne** (« chêne » lisible en M61, le jour de ê) : immense, fier, protecteur en paroles. **Le
Roseau** (« roseau » en M75 : raconté, relu dans l'album suivant) : mince, souple, calme. *Témoins :* Paillette, les
enfants du village. **La tempête arrive le jour de « en » (M67) : « vent » est lisible ce jour-là.** **Fin.** Fidèle
: le vent déracine le chêne, le roseau plie et se relève. Adouci : « le grand chêne se couche dans l'herbe, ses
racines en l'air » ; l'après : au printemps, un petit gland pousse près de lui (ce n'est pas une fin heureuse
inventée : le chêne reste couché). **Question ouverte.** « Pourquoi le roseau n'est-il pas tombé ? » **Original
(parents, à vérifier).** Livre I, fable 22 ; pas de morale énoncée ; chute : « Celui de qui la tête au ciel était
voisine, / Et dont les pieds touchaient à l'empire des morts. »
"""

FABLE = dict(
    id='chene-roseau', n=7, title='Le Chêne et le Roseau', days=(61, 70), habitat='forest', unlock=70,
    settings='le bord de la rivière, près du village',
    # (name as told, gender, role, day the name is decodable, common noun, day the noun is decodable): copied from the
    # bible and checked against segment.available_day by `fables check`
    cast=[('le Chêne', 'M', 'le chêne', 61, 'chêne', 61),
          ('le Roseau', 'M', 'le roseau', 75, 'roseau', 75)],
    book='Livre I, fable 22',
    # the bible's key words and the mission each becomes decodable (999: never in the path, stays told)
    keywords={'chêne': 61, 'fier': 63, 'terre': 63, 'chaud': 65, 'vent': 67, 'roseau': 75, 'racine': 77, 'tempête': 92},
    status='ready',
)

# The bible's ten-day arc (planning only: the game never reads PLAN). read: (line, "kept" = already read that day in
# the path, "new" = a new decoded line to add, which must pass available_day and the full validator).
PLAN = {
 61: {'sound': 'è, ê', 'told': 'Au bord de la rivière, un chêne immense regarde de haut un petit roseau. On fête le mot « chêne ».', 'read': [('Le chêne est grand.', 'new')], 'q': 'Qui est le plus grand ?', 'qtype': 'literal'},
 62: {'sound': '—', 'told': "« Pauvre roseau ! Un oiseau qui se pose te fait plier ; moi, j'ai une tête de roi. »", 'read': [('Le chêne a une tête de roi.', 'new')], 'q': 'Que pense le chêne du roseau ?', 'qtype': 'inference'},
 63: {'sound': 'e (è)', 'told': '« Viens pousser à mes pieds, je te protégerai. » — « Merci. Je plie, mais je ne casse pas. »', 'read': [('Le chêne est fier.', 'new')], 'q': 'Que propose le chêne ?', 'qtype': 'literal'},
 64: {'sound': '—', 'told': 'Des jours calmes : les enfants pique-niquent sous le chêne, le roseau danse au soleil.', 'read': [('Elle va à la mer.', 'kept')], 'q': 'Que font les enfants ?', 'qtype': 'literal'},
 65: {'sound': 'au', 'told': 'Il fait très chaud ; le ciel devient lourd ; les oiseaux se taisent. « chaud » : /o/.', 'read': [('Le chêne a chaud.', 'new')], 'q': 'Que font les oiseaux ?', 'qtype': 'literal'},
 66: {'sound': '—', 'told': 'De gros nuages noirs arrivent du bout de la rivière.', 'read': [('La taupe a chaud.', 'kept')], 'q': "Qu'est-ce qui arrive ?", 'qtype': 'literal'},
 67: {'sound': 'en', 'told': 'La tempête ! Le vent souffle de toutes ses forces. On lit « vent » pour la première fois.', 'read': [('Le vent arrive.', 'new')], 'q': "Qu'apporte la tempête ?", 'qtype': 'literal'},
 68: {'sound': '—', 'told': "Le roseau plie, plie jusqu'à l'eau ; le chêne résiste, résiste…", 'read': [('Le vent souffle sur le chêne.', 'new')], 'q': 'Que fait le roseau ?', 'qtype': 'literal'},
 69: {'sound': '—', 'told': "Crac ! Le grand chêne se couche dans l'herbe, ses racines en l'air.", 'read': [('Le chêne est par terre.', 'new')], 'q': 'Pourquoi le chêne tombe-t-il ?', 'qtype': 'inference'},
 70: {'sound': 'livre', 'told': 'Le matin, le roseau se relève ; près du chêne couché, un petit gland a germé. (jalon Livre 5 : album et livre se fondent.)', 'read': [('Le vent est parti.', 'new')], 'q': 'Qui est encore debout ?', 'qtype': 'inference'},
}

# The album pages planned by the bible (caption read in big, episodes told, illustration note).
ALBUM_PLAN = [
 {'caption': 'Le chêne est grand.', 'episodes': [61, 62], 'note': 'Le chêne immense, le roseau minuscule.'},
 {'caption': 'Le chêne est fier.', 'episodes': [63, 64], 'note': 'Le chêne parle ; pique-nique.'},
 {'caption': 'Le chêne a chaud.', 'episodes': [65, 66], 'note': 'Ciel lourd, nuages.'},
 {'caption': 'Le vent arrive.', 'episodes': [67], 'note': 'La tempête se lève.'},
 {'caption': 'Le vent souffle sur le chêne.', 'episodes': [68], 'note': 'Le roseau plié, le chêne raide.'},
 {'caption': 'Le chêne est par terre.', 'episodes': [69], 'note': 'Le chêne couché.'},
 {'caption': 'Le vent est parti.', 'episodes': [70], 'note': 'Le roseau debout ; le petit gland.'},
]

# ─────────────────────────── the ten episodes (told layer of missions 61-70) ───────────────────────────
# La Fontaine's two speeches are kept (M62 the oak pities the reed, « une tête de roi » for « mon front, au Caucase
# pareil » ; M63 « Je plie, et ne romps pas »), then calm days and the heavy heat before the storm (M64-66), the storm
# on the day she reads « vent » (M67), the reed bends, the oak resists (M68), the oak is uprooted (M69). Softened, not
# changed: the great oak « se couche dans l'herbe, ses racines en l'air » (no death); after (M70, the Livre 5 jalon):
# the reed stands up, the oak stays down, a little acorn has sprouted near it, and the village has its feast.
EPISODES = {
 61: dict(
    title='Au bord de la rivière',
    hook='Au bord de la rivière, qui est le plus grand : le chêne ou le roseau ?',
    frame="Une nouvelle page du Grand Livre s'ouvre. Tu aides Paillette à réveiller ses mots ?",
    story=("Paillette suit Biquette la chèvre jusqu'à la fête. Au bord de la rivière, un chêne immense"
           ' touche presque le ciel. À ses pieds pousse un roseau, mince comme un fil. Biquette bêle :'
           ' « Que le chêne est grand ! » Le petit roseau, lui, se tait.'),
    coda="Le mot « chêne » s'allume, et son Lumi chante : /è/ !",
    q='Qui est le plus grand ?',
    a='le chêne',
    foils=['le roseau', 'Biquette la chèvre'],
    qtype='literal',
    pics={'a': '🌳', 'foils': ['🌾', '🐐']},
    read=['Le chêne est grand.'],
    variants={'Le chêne est grand.': ['Le chêne est blanc.', 'Le chêne est gros.']}),
 62: dict(
    title='Une tête de roi',
    hook='Le chêne regarde le petit roseau de haut : que va-t-il lui dire ?',
    frame="Le chêne a une très grosse voix. Tu aides Paillette à l'écouter ?",
    story=("« Pauvre roseau ! dit le chêne. Un oiseau se pose sur toi, et tu plies. Moi, j'ai une tête"
           " de roi ! » Qu'il est fier ! Dessous, le père de Momo fait sauter une crêpe, qui retombe "
           'sur sa tête. Paillette rit. Le roseau, lui, ne dit rien.'),
    q='Que pense le chêne du roseau ?',
    a='il le trouve trop faible',
    foils=['il le trouve très beau', 'il a peur de lui'],
    qtype='inference',
    pics={'a': '🌾', 'foils': ['😍', '😨']},
    q_told={'pense': 'pauvre'},
    vocab=('être fier', 'être très content de soi, et se croire le plus beau ou le plus fort', '🦚'),
    read=['Le chêne a une tête de roi.'],
    variants={'Le chêne a une tête de roi.': ['Le chêne a une tête de loup.', 'Le chêne a une tête de rat.']}),
 63: dict(
    title='Je plie, mais je ne casse pas',
    hook='Le chêne veut protéger le roseau : le roseau va-t-il accepter ?',
    frame='Écoute bien la réponse du roseau. Tu aides Paillette ?',
    story=('Le chêne est fier : « Viens pousser à mes pieds, je te protégerai du vent ! » Sur le '
           "roseau, une goutte d'eau brille comme une belle perle. Là-haut, un écureuil croque un "
           'gland, et Paillette écoute. « Merci, répond le roseau. Je plie, mais je ne casse pas. »'),
    coda="Le mot « fier » s'allume, et son Lumi chante : /è/ !",
    q='Où le chêne veut-il que le roseau pousse ?',
    a='à ses pieds',
    foils=['dans la mer', 'sur sa tête'],
    qtype='literal',
    pics={'a': '🦶', 'foils': ['🌊', '👑']},
    read=['Le chêne est fier.'],
    variants={'Le chêne est fier.': ['Le chêne est vert.', 'Le chêne est fin.']}),
 64: dict(
    title='Les jours calmes',
    hook='Les jours sont calmes au bord de la rivière : que font les enfants ?',
    frame='Il fait beau. Tu aides Paillette à jouer avec eux ?',
    story=("Les jours passent, tout calmes. Les enfants pique-niquent à l'ombre du chêne. Une petite "
           'fille a une pelle et une balle : elle va à la mer. Le roseau danse au soleil, et Paillette'
           ' fait la sieste. Le lendemain, pareil. Le chêne, lui, se croit le plus fort du monde.'),
    q='Que font les enfants sous le chêne ?',
    a='un pique-nique',
    foils=['une course de vélos', 'un château de neige'],
    qtype='literal',
    pics={'a': '🧺', 'foils': ['🚲', '⛄']}),
 65: dict(
    title='Le ciel devient lourd',
    hook='Il fait très chaud, et le ciel devient lourd : que se passe-t-il ?',
    frame='Regarde bien le ciel. Tu aides Paillette ?',
    story=("Aujourd'hui, il fait très chaud. Le chêne a chaud, le roseau a soif. Zaza l'autruche "
           'galope vers la rivière et saute sur une auto jaune. Puis plus rien. Paillette lève la tête'
           ' : le ciel devient lourd, et les oiseaux se taisent.'),
    coda="Le mot « chaud » s'allume, et son Lumi chante : /o/ !",
    q='Pourquoi les oiseaux se taisent-ils ?',
    a='un orage se prépare',
    foils=['ils dorment tous', 'ils sont à la mer'],
    qtype='inference',
    pics={'a': '⛈️', 'foils': ['😴', '🏖️']},
    read=['Le chêne a chaud.'],
    variants={'Le chêne a chaud.': ['Le chêne a faim.', 'Le chêne a froid.']}),
 66: dict(
    title='Un reflet tout noir',
    hook='Au bout de la rivière, quelque chose de gros et de noir arrive !',
    frame="Lève les yeux. Tu aides Paillette à voir ce que c'est ?",
    story=('La taupe a chaud : elle sort de son trou et saute dans la mare pour se rafraîchir. Plouf !'
           " Elle éclabousse le roseau. Dans l'eau, Paillette voit un reflet tout noir. Elle lève la "
           'tête : de gros nuages noirs arrivent du bout de la rivière ! Le roseau frissonne. Le '
           'chêne, lui, rit.'),
    q="Qu'est-ce qui arrive au bout de la rivière ?",
    a='de gros nuages noirs',
    foils=['un bateau rouge', 'des enfants'],
    qtype='literal',
    pics={'a': '☁️', 'foils': ['⛵', '🧒']}),
 67: dict(
    title='La tempête',
    hook='Les enfants campent près du chêne, mais le ciel gronde : que va-t-il arriver ?',
    frame='Tiens-toi bien ! Tu aides Paillette ?',
    story=("Les enfants campent près du chêne. Soudain, leur chanson s'arrête : le vent arrive ! C'est"
           ' la tempête. Sami le serpent, tout mouillé, entre dans la tente : les enfants lui font une'
           " place. Paillette s'inquiète. Et le petit roseau, seul au bord de l'eau ?"),
    coda="Sur la page, le mot « vent » s'allume, et son Lumi chante : /an/ !",
    q="Pourquoi la chanson des enfants s'arrête-t-elle ?",
    a='le vent arrive',
    foils=['ils ont sommeil', 'Sami a peur'],
    qtype='inference',
    pics={'a': '🌬️', 'foils': ['😴', '🐍']},
    read=['Le vent arrive.'],
    variants={'Le vent arrive.': ['Le vent arrête.', 'Le banc arrive.']}),
 68: dict(
    title='Le vent souffle',
    hook='Le vent souffle de plus en plus fort : que font le chêne et le roseau ?',
    frame='Regarde-les bien tous les deux. Tu aides Paillette ?',
    story=('Le vent souffle sur la tente, et les enfants qui campent ont froid : ils se blottissent '
           "contre Paillette. Le vent souffle sur le chêne. Le roseau plie, plie jusqu'à l'eau. Le "
           'chêne, lui, ne plie pas : il résiste, il résiste…'),
    q='Que fait le roseau dans le vent ?',
    a="il plie jusqu'à l'eau",
    foils=['il casse', "il s'envole"],
    qtype='literal',
    pics={'a': '🌾', 'foils': ['💥', '🪁']},
    read=['Le vent souffle sur le chêne.'],
    variants={'Le vent souffle sur le chêne.': ['Le vent souffle sous le chêne.', 'Le vent souffle sur le chien.']}),
 69: dict(
    title='Crac !',
    hook='Le vent redouble : le grand chêne va-t-il tenir bon ?',
    frame='Ouvre bien les yeux. Tu aides Paillette ?',
    story=('Le vent souffle encore plus fort. Crac ! Le grand chêne, très fier, ne plie pas : il est '
           "déraciné ! Le chêne est par terre, ses racines en l'air. Puis le vent est parti. Le roseau"
           ' est toujours là. Dans la tente, un enfant a perdu une dent : il chuchote : « Le chêne est'
           ' tombé ! »'),
    q='Pourquoi le chêne tombe-t-il ?',
    a='il ne plie pas',
    foils=['il est trop petit', "un enfant l'a poussé"],
    qtype='inference',
    pics={'a': '🌳', 'foils': ['🌱', '🧒']},
    vocab=('déraciner', 'arracher un arbre ou une plante du sol, avec ses racines', '🪵'),
    read=['Le chêne est par terre.', 'Le vent est parti.'],
    variants={'Le chêne est par terre.': ['Le chêne est par là.', 'Le chien est par terre.'], 'Le vent est parti.': ['Le vent est sorti.', 'Le chat est parti.']}),
 70: dict(
    title='Livre 5 : La fête du village',
    hook='Le lendemain matin, la tempête est finie : qui est encore debout ?',
    frame='Le village fait la fête. Tu lis le livre avec Paillette ?',
    story=('Le lendemain, tout est calme. Le roseau se relève. Près du chêne déraciné, un gland est '
           "tombé dans l'herbe : au printemps, un petit chêne poussera. Au village, c'est la fête : "
           "Biquette bêle, le roi arrive en voiture. Paillette s'approche du roseau tout doucement : "
           'la page est complète.'),
    q='Qui est encore debout ?',
    a='le roseau',
    foils=['le grand chêne', 'le serpent'],
    qtype='inference',
    pics={'a': '🌾', 'foils': ['🌳', '🐍']},
    vocab=('se relever', 'se remettre debout, après être tombé ou avoir plié', '🧍'),
    home=("Ouvrez ensemble l'album « Le Chêne et le Roseau » (Ma bibliothèque). Elle lit les phrases "
          "en gros, vous lisez le reste. Puis jouez : debout, bras en l'air, vous êtes le chêne tout "
          'raide ; elle est le roseau qui plie. Soufflez comme le vent ! Qui reste debout, et pourquoi'
          ' ?')),
}

LATER = {}

# ─────────────────────────────── the album (Ma bibliothèque, from mission 70) ───────────────────────────────
ALBUM = dict(
    intro="Le Chêne et le Roseau. Une histoire d'après Jean de La Fontaine, le vieux conteur des animaux.",
    pages=[
        dict(art='p1', caption='Le chêne est grand.', more=['Le chêne a une tête de roi.'], episodes=[61, 62], note='Le chêne immense, le roseau minuscule ; Biquette et Paillette.', short=('Au bord de la rivière, un chêne immense touche presque le ciel. À ses pieds pousse un '
               'roseau, mince comme un fil. « Pauvre roseau ! dit le chêne. Un oiseau se pose sur toi,'
               " et tu plies. Moi, j'ai une tête de roi ! »")),
        dict(art='p2', caption='Le chêne est fier.', episodes=[63, 64], note="Le chêne parle ; le roseau et sa perle ; pique-nique sous l'arbre.", short=('« Viens pousser à mes pieds, je te protégerai du vent ! » dit le chêne. « Merci, '
               'répond le roseau. Je plie, mais je ne casse pas. » Les jours passent, tout calmes.')),
        dict(art='p3', caption='Le chêne a chaud.', more=['La taupe a chaud.'], episodes=[65, 66], note='Soleil lourd ; de gros nuages noirs au bout de la rivière.', short=('Il fait très chaud. Le chêne a chaud, le roseau a soif, et les oiseaux se taisent. Au '
               'bout de la rivière, de gros nuages noirs arrivent. Le chêne, lui, rit.')),
        dict(art='p4', caption='Le vent arrive.', more=['Le serpent entre dans la tente.'], episodes=[67], note='La tempête se lève ; la tente des enfants ; Paillette inquiète.', short=("La nuit, le vent arrive : c'est la tempête ! Les enfants qui campent font une place à "
               "Sami le serpent, tout mouillé. Et le petit roseau, seul au bord de l'eau ?")),
        dict(art='p5', caption='Le vent souffle sur le chêne.', more=['Les enfants ont froid.'], episodes=[68], note="Le roseau plié jusqu'à l'eau, le chêne tout raide."),
        dict(art='p6', caption='Le chêne est par terre.', episodes=[69], note="Le chêne couché dans l'herbe, ses racines en l'air ; le roseau plié.", short=('Le vent souffle encore plus fort. Crac ! Le grand chêne ne plie pas : il est déraciné '
               "! Il est couché dans l'herbe, ses racines en l'air. Le roseau, lui, est toujours là.")),
        dict(art='p7', caption='Le vent est parti.', more=["C'est la fête !"], episodes=[70], note='Le matin : le roseau debout, le petit gland, le soleil.', short=('Le lendemain, tout est calme. Le roseau se relève. Près du chêne couché, un gland est '
               "tombé dans l'herbe : au printemps, un petit chêne poussera.")),
    ],
    question="Et toi, qu'en penses-tu ? Le chêne était si grand et si fort. Pourquoi le petit roseau n'est-il pas tombé ?",
    bedtime_end="C'est la fin de l'histoire. Bonne nuit !",
)

# The original (parents' side, never played by itself): Jean de La Fontaine, Fables, livre I, fable 22 (1668), public
# domain; no stated moral (the last two lines are the fable's fall). Checked 4 Dec 2026 word by word against LiederNet
# Archive text 497 (same words, old spelling « enfans ») and frenchtoday.com (same words).
ORIGINAL = dict(
    source="Jean de La Fontaine, Fables, livre I, fable 22 (1668). Domaine public.",
    text="""Le Chêne un jour dit au Roseau :
« Vous avez bien sujet d'accuser la Nature ;
Un Roitelet pour vous est un pesant fardeau.
Le moindre vent, qui d'aventure
Fait rider la face de l'eau,
Vous oblige à baisser la tête :
Cependant que mon front, au Caucase pareil,
Non content d'arrêter les rayons du soleil,
Brave l'effort de la tempête.
Tout vous est Aquilon, tout me semble Zéphyr.
Encor si vous naissiez à l'abri du feuillage
Dont je couvre le voisinage,
Vous n'auriez pas tant à souffrir :
Je vous défendrais de l'orage ;
Mais vous naissez le plus souvent
Sur les humides bords des Royaumes du vent.
La Nature envers vous me semble bien injuste.
— Votre compassion, lui répondit l'Arbuste,
Part d'un bon naturel ; mais quittez ce souci.
Les vents me sont moins qu'à vous redoutables.
Je plie, et ne romps pas. Vous avez jusqu'ici
Contre leurs coups épouvantables
Résisté sans courber le dos ;
Mais attendons la fin. » Comme il disait ces mots,
Du bout de l'horizon accourt avec furie
Le plus terrible des enfants
Que le Nord eût portés jusque-là dans ses flancs.
L'Arbre tient bon ; le Roseau plie.
Le vent redouble ses efforts,
Et fait si bien qu'il déracine
Celui de qui la tête au Ciel était voisine,
Et dont les pieds touchaient à l'Empire des Morts.""",
    moral="Pas de morale énoncée : la chute est « Celui de qui la tête au Ciel était voisine, / Et dont les pieds touchaient à l'Empire des Morts. »",
    checked=("4 Dec 2026, word by word against LiederNet Archive text 497 (same words, « enfans ») and frenchtoday.com "
             "(same words)"),
)
# Owner's request (4 Dec 2026, Fables F1): La Fontaine's own moral closes the fable, quoted exactly from ORIGINAL (verses
# joined by a space), said by Guillaume after the last episode's story (PFM:NN) and on the album's last page before the
# open question. `quote` must be in ORIGINAL['text'] word for word (fables/checks.py); `tail` marks a cut verse.
MORAL_TOLD = dict(intro='Et La Fontaine conclut', quote="L'Arbre tient bon ; le Roseau plie. Le vent redouble ses efforts, Et fait si bien qu'il déracine Celui de qui la tête au Ciel était voisine", tail='…')

HOOK_RESOLVED_SKIP = set()
WORLD_SPINE = None
