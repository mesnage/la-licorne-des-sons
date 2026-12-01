# -*- coding: utf-8 -*-
# Authored content, worlds 1-2. Child-read text = `words`, `story`. Narrated text (`narr`, `q`, options) is spoken only.
# Rebus tokens in [brackets] are pictures with a spoken name; they are never decoding targets.
from model import M

# Review p1 (30 Nov): every model is said in full sentences, the sound coming after « Écoute : » (validate.py), with a
# continuous glide « {l~a} » (Robin, one clip) before the syllable said normally « {la} »; reading words are familiar
# (no élu, ému, mari, nul, fumé, filé, lâché, fâché, élevé, semé, opéra, pilé, pari); syllables alone (« la », « ni »)
# come first so that they are only blended (F3), never scored; each sentence tells something of the day's story.
#
# Review p2 (30 Nov, three reports in reviews/p2): a bridge line from the story to the letter (`bridge`), u described by
# the mouth (never « bisou », which has ou), closed [o] (eau, auto), e/é modelled before they meet (M20), syllable
# clapping from M2 (no word with a final silent e), one new format a mission (session.js FORMAT_FROM), no « rira /
# lira » (a future tense alone), no word read before its story or its word of the day (ravi M25, Papi M30), three
# « mots de licorne » in M13 and M27, new dictation words in M12, M14, M26, M28 (`build`), salami twice only.
#
# Review p3 (30 Nov, reviews/p3, plan items 1-9). The 5-mission blocks of 1-30 bring at most three correspondences
# (3/3/3/3/3/2): the practice, check, invented-word and sentence missions now sit between the new letters (old -> new:
# 11 -> 5, 5 -> 6, 6 -> 7, 7 -> 8, 8 -> 9, 13 -> 10, 10 -> 11, 9 -> 12, 12 -> 13, 25 -> 24, 26 -> 25, 24 -> 26); the
# order of the sounds and every story stay. Each new letter's blending uses that letter; the u model is « lune » and
# the ou model « chou » (clips heard right); et/est are told apart in writing (`fw`); names are met in the opening
# before they are read; review sentences belong to the day's world.
W1 = [
 M(1, 'NEW', "Le Lumi qui chante", new='a',
   bridge="Le Lumi chante un son. Ce son s'écrit avec une lettre.",
   model="Regarde cette lettre : a. Elle chante au début du mot ananas. Écoute-la : /a/ Ouvre grand la bouche et chante avec elle : /a/",
   oral=('premier son', 'a', ['ananas', 'avion', 'lune', 'moto']),
   # review p3: syllables are clapped on day 1 (the day of the first games), not on the day of i
   oral2=('syllabes', None, ['nid', 'ca-deau', 'cho-co-lat']),
   words=['a'], story=[]),
 M(2, 'NEW', "Momo rit : hi hi hi !", new='i',
   bridge="Le Lumi se réveille, et il chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre i, avec son petit point. Elle chante au début du mot île. Écoute-la : /i/ Fais un grand sourire et chante avec elle : /i/",
   oral=('premier son', 'i', ['hibou', 'île', 'poule', 'carotte']),
   words=['a', 'i'], story=[]),
 M(3, 'NEW', "Le fil de lumière", new='l',
   bridge="Au bout du fil de lumière, le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre l. Quand on lit, elle chante sans s'arrêter : la pointe de ta langue touche le haut, derrière tes dents. Écoute : /l/ Maintenant, elle glisse jusqu'au son a. Écoute : {l~a} {la} Son nom, c'est « èl », mais dans les mots, elle chante.",
   oral=('premier son', 'l', ['lion', 'loup', 'sapin', 'girafe']),
   words=['la', 'Lili', 'il'], story=[]),
 M(4, 'PRACTICE', "Lili sur le fil", words=['li', 'la', 'il', 'Lili'], story=[], build=['li', 'il', 'Lili'],
   oral=('premier son', 'l', ['lapin', 'lait', 'tigre', 'citron'])),
 # review p3: old mission 11, three Lumis now; read with three voices for the first time (F5) on what she can read
 # review p4: no fourth reading of la, li, il, Lili in a row: Ali (Momo's friend, met in the opening) is read and
 # built; « lial » (a hiatus, hard to say) became « ilal »
 # review p5: no invented word before mission 10 (« ilal » was announced, never read, then a foil of « cheval »); il
 # is read with new voices one sound away (li, al); la is not read a third time with the same voices
 M(5, 'PRACTICE', "Momo fait le clown", words=['Ali', 'Lili', 'il'], vfoils={'il': ['li', 'al']}, story=[], pseudo=[], build=['la', 'Lili'],
   oral=('syllabes', None, ['chat', 'la-pin', 'é-lé-phant'])),
 M(6, 'NEW', "Le ruisseau qui ronronne", new='r',
   bridge="Au fond du ruisseau, le Lumi ronronne. Son chant s'écrit avec une lettre.",
   model="Voici la lettre r. Elle ronronne au fond de la gorge, comme un chat. Écoute : /r/ Maintenant, elle glisse jusqu'au son i. Écoute : {r~i} {ri}",
   oral=('premier son', 'r', ['rose', 'requin', 'lapin', 'fusée']),
   # review p5: « ar » was not a word: Lara the dragonfly (met in the opening) is read instead (lala, lari: one sound);
   # il and Lili (read three days running) leave
   words=['ri', 'ra', 'Lara'], story=[], pseudo=['rili', 'rala'], build=['Lara', 'ri', 'il']),
 M(7, 'NEW', "L'anneau de Momo", new='o',
   bridge="Près de Momo, un son se cache. Il s'écrit avec une lettre toute ronde.",
   model="Voici la lettre o. Elle est toute ronde, comme ta bouche quand tu la chantes. Écoute : /o/ Maintenant, écoute le son l qui glisse jusqu'au o : {l~o} {lo}",
   oral=('premier son', 'o', ['eau', 'auto', 'lion', 'girafe']),
   # review p5: two scored reading items on the day of o: « or » (the gold Momo thinks he found: ro, ol) and Lili, where
   # only o tells the voices apart (loli, lilo); Lola is blended
   words=['lo', 'ro', 'Lola', 'or', 'Lili'], story=[], build=['or', 'Lili', 'lo'], vfoils={'or': ['ro', 'ol'], 'Lili': ['loli', 'lilo']}),
 # review p4: the syllables of the five sounds read with three voices (li / lo / la, ra / ri / ro): four scored items
 # review p5: the rhymes leave the day of m: one block here, after a spoken example (`demo`), in place of the third round
 # of syllable claps; la, or and il read with new voices (Lara blended), never a piece of word (« ra », « lo ») with voices
 M(8, 'CHECKPOINT', "Les cinq étoiles", words=['ri', 'Lara', 'la', 'or', 'il'],
   vfoils={'or': ['ir', 'ro'], 'il': ['al', 'ir'], 'la': ['lo', 'ra']}, build=['lo', 'ro', 'Lili'],
   story=['Lili a ri !'],
   oral=('rime', None, ['lit', 'riz', 'banane', 'nid']),
   demo=("Écoute bien la fin des mots : {chat} {rat} Ils finissent pareil, comme dans une chanson ! Écoute encore : {chat} {lune} Ça ne finit pas pareil. À toi !", ['chat', 'rat', 'lune'])),
 M(9, 'NEW', "Le moulin de Momo", new='m',
   bridge="Le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre m. Ferme la bouche, comme quand c'est très bon. Écoute : /m/ Maintenant, elle glisse jusqu'au son a. Écoute : {m~a} {ma}",
   oral=('premier son', 'm', ['main', 'mouche', 'citron', 'lapin']),
   # review p5: the rhymes moved to mission 8; lama is read (lima, mama: one sound), its glide is in mission 10
   words=['ma', 'mi', 'ami', 'lama', 'mal', 'Momo'], story=['Momo a mal.'], vfoils={'lama': ['lima', 'mama']}),
 # review p3: old mission 13, before é and u: invented words of a, i, l, r, o, m; the last sound is heard first here
 # review p5: ami, Lola and lama (read before, no fresh voices left) are not read again: two new invented words are (mirol, malir), then three are
 # read with voices; Lola dances and bumps into a tree: « Lola a mal ! »
 M(10, 'TRANSFER', "La langue secrète des licornes", words=[],
   story=['Lola a mal !'], pseudo=['rimo', 'ralo', 'riro', 'mirol', 'malir'],
   oral=('dernier son', 'i', ['souris', 'riz', 'lune', 'moto'])),
 M(11, 'NEW', "Le Lumi de l'étang", new='é',
   bridge="Au milieu de l'étang, le Lumi chante en souriant. Son chant s'écrit avec une lettre.",
   model="Voici la lettre é, avec son petit accent. Elle chante en souriant un peu. Écoute : /é/ Maintenant, écoute le son r qui glisse jusqu'au é : {r~é} {ré} C'est comme au début du prénom de Rémi, le lama.",
   oral=('premier son', 'é', ['étoile', 'éléphant', 'oreille', 'girafe']),
   # review p5: mémé is blended today, so it is not read with voices (dictated in mission 14); ramé is (rama: only é tells; raré);
   # no « ami », « mal » to fill in
   words=['ré', 'Rémi', 'ramé'], story=['Momo a ramé.'], pseudo=['milé', 'rélo', 'lolé'], vfoils={'ramé': ['rama', 'raré']}),
 M(12, 'NEW', "Lulu et la fleur qui éternue", new='u',
   bridge="Dans la fleur, le Lumi chante un son. Il s'écrit avec une lettre.",
   # review p3: the glide « l~u » was heard « non »: the model is the word « lune », heard right as one held glide
   model="Voici la lettre u. Pour la chanter, dis i, puis avance les lèvres en petit rond, la langue tout devant. Écoute : /u/ On l'entend dans lune et dans tutu. Maintenant, écoute le mot lune, son après son : {l~u~n} {lune}",
   oral=('dernier son', 'u', ['tortue', 'tutu', 'lion', 'cadeau']),
   words=['lu', 'mur', 'Lulu'], story=['Lulu a lu.', 'Lulu a ri.']),
 # review p5: the sentences say the story (Lili reads, Momo laughs and falls: « il a mal »); the words were all read
 # before: the new invented words rélu and lumo are blended, ruri read with voices
 M(13, 'SENTENCE', "Lili lit, Momo rit", words=['ramé', 'mal', 'Rémi', 'Momo', 'Lulu', 'lu'],
   story=['Lili a lu.', 'Momo a ri, il a mal.', 'Lili a lu, Momo a ri.'], build=['ramé', 'lama', 'mur'],
   oral=('phrase', None, ['Momo rame.', 'Lili lit la phrase.']), pseudo=['ruri', 'rélu', 'lumo']),
 # review p4: four scored reading items in the book too: lama by picture (lapin, lion), Rémi with three voices, an
 # invented word; Momo, Lili and Lulu are read on the pages
 # review p5: Lola (she dances in the book) is read with voices instead of « ra »; no « ami »
 M(14, 'BOOK', "Livre 1 : Momo a ramé !", words=['lama', 'Rémi', 'Lola'], build=['Lulu', 'Rémi', 'mémé'],
   pseudo=['rolu'], vfoils={'Rémi': ['rumi', 'rémo']},
   story=['Momo a ramé.', 'Momo a ramé, ramé, ramé !', 'Lili a lu.', 'Lola a ri.', 'Momo a ri, ri, ri !', 'Lulu a ri, Lili a ri.'],
   oral=('raconter', None, [])),
]

W2 = [
 M(15, 'NEW', "Sami le serpent", new='s',
   bridge="Sur la tête de Sami, le Lumi siffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre s. Elle siffle comme un serpent. Écoute : /s/ Maintenant, elle glisse jusqu'au son a. Écoute : {s~a} {sa}",
   oral=('premier son', 's', ['soleil', 'sac', 'vache', 'chien']),
   words=['sa', 'si', 'sol', 'Sami', 'sur'], story=['Sami a ri.'], build=['sol', 'Sami', 'sur']),
 M(16, 'NEW', "Fifi et le vent", new='f',
   bridge="Dans le vent, le Lumi souffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre f. Pose les dents du haut sur ta lèvre du bas, et souffle. Écoute : /f/ Maintenant, elle glisse jusqu'au son i. Écoute : {f~i} {fi}",
   oral=('premier son', 'f', ['fleur', 'fourmi', 'serpent', 'chameau']),
   words=['fa', 'Fifi', 'fil', 'fi'], story=['Fifi a ri.'], build=['fil', 'Fifi', 'fa']),
 M(17, 'PRACTICE', "Les traces sur le sol", words=['sali', 'Fifi', 'Sami'],
   story=['Fifi a sali.'],
   oral=('paires', None, ['sa-fa', 'fi-si', 'so-fo'])),
 M(18, 'NEW', "Le nid de Nono", new='n',
   bridge="Au fond du nid, le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre n. Le son passe par le nez. Écoute : /n/ Maintenant, elle glisse jusqu'au son i. Écoute : {n~i} {ni}",
   oral=('premier son', 'n', ['nuage', 'neige', 'chapeau', 'citron']),
   words=['ni', 'na', 'Nono', 'fini'], story=['Nono a ri !']),
 M(19, 'NEW', "Le tout petit Lumi", new='e_schwa',
   bridge="Dans la laine de Rémi, un tout petit Lumi chante. Son chant s'écrit avec une lettre.",
   model="Voici la lettre e, sans accent. Dans le petit mot le, elle fait un tout petit son, très doux. Écoute : /e/ On l'entend dans le petit mot le : le lama, le lit. Écoute : {le lama}",
   oral=('phrase', None, ['Le lama a mal.', 'Le chat dort.']),
   # review p4: no salami (no picture, no story, and a lama does not eat it)
   # review p5: relu carries the day's e (Lulu, who came with Rémi, reread his book on the way): rilu, ralu
   words=['le', 're', 'relu', 'lama'], story=['Le lama a mal.', 'Lulu a relu.'], vfoils={'relu': ['ralu', 'rolu']}),
 # review p4: an invented word where e / é decides (nefa: néfa, nifa); fini was read with the same voices in M18
 # review p5: a second item where e / é decides (relu: rélu); Nina's voices never include nefa (read after)
 M(20, 'CHECKPOINT', "Le carrefour de la forêt", words=['le', 'Nono', 'Nina', 'relu'], pseudo=['nefa'],
   vfoils={'nefa': ['néfa', 'nifa'], 'relu': ['rélu', 'ralu']},
   model="Regarde bien ces deux lettres, é et e. Avec é, la bouche sourit : /é/ Avec e, la bouche est toute petite et toute molle : /e/ Écoute la différence : {le} {lé}",
   # review p5: « Nono a fini ! » (he eats all the strawberries): the opening now says he is hungry
   story=['Nono a fini !'], build=['Nina', 'sali'],
   oral=('paires', None, ['le-lé', 'me-mé', 'ne-né'])),
 M(21, 'NEW', "La chouette chuchote", new='ch',
   bridge="Près du grand arbre, le Lumi souffle tout doucement, comme pour un secret. Son chant s'écrit avec deux lettres.",
   model="Voici c et h, collés ensemble : ch. Deux lettres, un seul son, comme quand on dit chut. Écoute : /ch/ Maintenant, ce son glisse jusqu'au a. Écoute : {ch~a} {cha}",
   oral=('premier son', 'ch', ['chat', 'chapeau', 'soleil', 'fusée']),
   # review p5: no Fifi on the day of ch; « marsé » (a mispronunciation) is no longer a voice
   words=['cha', 'chi', 'chéri', 'marché'], story=['Momo a marché.'], vfoils={'chéri': ['chéru'], 'marché': ['marchi', 'mirché']}),
 M(22, 'NEW', "Le chou qui roule", new='ou',
   bridge="Dans le gros chou, le Lumi hurle comme un petit loup. Son chant s'écrit avec deux lettres.",
   # review p3: « l~ou » (loup) was heard « l'eau »: the model is « chou », heard right as one held glide
   model="Voici o et u, collés ensemble : ou. Deux lettres, un seul son, comme le loup qui hurle. Écoute : /ou/ Maintenant, écoute le mot chou, son après son : {ch~ou} {chou}",
   oral=('dernier son', 'ou', ['loup', 'chou', 'vélo', 'bateau']),
   words=['mou', 'fou', 'chou', 'roulé', 'fourmi'], story=['Le chou a roulé.'], pseudo=['choufi', 'momou', 'roufa'],
   vfoils={'roulé': ['choulé']}),
 M(23, 'CONTRAST', "Lulu ou le loup ?", new=None,
   model="Écoute bien : {lu} {lou} Avec u, tu dis i et tu avances les lèvres en petit rond, la langue tout devant : /u/ Avec ou, tes lèvres font le même petit rond, mais le son vient du fond de la bouche, comme le loup : /ou/ Écoute encore : {mu} {mou}",
   oral=('paires', None, ['lu-lou', 'mu-mou', 'su-sou', 'fou-fu']),
   # review p4: two readings where u / ou decides (roulé: rulé; mur: mour), on the day of the contrast
   words=['roulé', 'mur', 'lu', 'mou', 'Lulu'], story=['Le chou a roulé sur le sol.'],
   vfoils={'roulé': ['rulé', 'rolé'], 'mur': ['mour']}),
 # review p3: old mission 25, before v (ravi is its word of the day, read in mission 26); et and est told apart in writing
 M(24, 'FUNC', "Le chou est mou", new='FW:et/est',
   model="Voici un petit mot : et. On le dit comme é. Il sert à mettre deux amis ensemble : Momo et Lulu. Son t dort, on ne le dit pas. Voici un autre petit mot : est. On dit : le chou est mou. Son s et son t dorment tous les deux.",
   # review p5: words are counted in a real sentence; a fourth sentence with a gap (Lulu lies on the cabbage) replaces
   # the three voices of « et »
   oral=('phrase', None, ['Momo et Lulu dorment.', 'le chou est mou']),
   fw=[('Momo et Lulu', 'et', ['est', 'le']), ('Le chou est mou', 'est', ['et', 'a']), ('Lili et Lola', 'et', ['est', 'a']),
       ('Lulu est sur le chou', 'est', ['et', 'il'])],
   words=['et', 'est', 'chou', 'mou', 'Lulu'], story=['Le chou est mou.', 'Momo et Lulu !']),
 # review p3: old mission 26 (no v yet: no cheval, no ravi to read)
 # review p4: Lulu reads the message (the horse and the bike only come in mission 26)
 M(25, 'SENTENCE', "Le message à l'envers", words=['le', 'Nina', 'fourmi'], build=['roulé', 'sur', 'fourmi'],
   story=['Lulu a lu.', 'Lulu a lu et Momo a ri.'], pseudo=['méma', 'choumi', 'mafou'],
   oral=('phrase', None, ['Nina a un message.'])),
 M(26, 'NEW', "Le vélo qui vibre", new='v',
   bridge="Le Lumi vibre de rire. Son chant s'écrit avec une lettre.",
   model="Voici la lettre v. Son chant ressemble à celui de f, mais ta gorge vibre. Pose ta main sur ta gorge ! Écoute : /v/ Maintenant, elle glisse jusqu'au son a. Écoute : {v~a} {va}",
   oral=('premier son', 'v', ['vache', 'valise', 'fleur', 'tigre']),
   oral2=('paires', None, ['fa-va', 'fi-vi']),
   words=['va', 'vi', 'vélo', 'lavé', 'ravi', 'cheval'], story=['Le cheval a lavé le vélo.'], build=['va', 'lavé', 'vélo'],
   pseudo=['vafi', 'vamu', 'luvé']),
 # review p4: ravi with new voices (rafi, ravu) instead of animal and four read again
 # review p5: cheval with voices one sound away (chemal, chevol), not « ilal »
 M(27, 'TRANSFER', "Les grenouilles du lac", words=['ravi', 'vélo', 'cheval', 'lavé'], vfoils={'ravi': ['rafi', 'ravu'], 'cheval': ['chemal', 'chevol']},
   story=['Momo est sur le vélo.'],
   oral=('rime', None, ['chou', 'loup', 'nuage', 'roue', 'lit'])),
 M(28, 'BOOK', "Livre 2 : Le chou de la forêt", words=['chou', 'cheval', 'salé', 'Fifi', 'Nono'], build=['fourmi', 'salé', 'Nina'],
   story=['Le chou a roulé, roulé !', 'Le chou a roulé sur Nono !', 'Fifi a roulé sur le chou.', 'Le cheval est ravi.',
          'Le chou a roulé sur le vélo.', 'Momo a ri.', 'Le chou est mou et salé.', 'Le chou est fini !'],
   vfoils={'Nono': ['mono', 'nano'], 'cheval': ['chefal', 'chemal'], 'salé': ['solé']}, pseudo=['vémou'],
   oral=('raconter', None, [])),
]
