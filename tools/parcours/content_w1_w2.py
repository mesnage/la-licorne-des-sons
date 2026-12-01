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
#
# Review p6 (1 Dec, reviews/p6, plan items 1-8). Reading comes before spelling: three voices on day 4, dictation on day 5,
# and from mission 4 every mission reads at least three real words or sentences (session_check.mjs); a word read with
# voices one day is not read the next day from mission 7 (with a, i, l and r there are only four words: la, il, Lili,
# Ali); a sentence is not read or counted again within three missions; « a ri » in two missions per world at most; a
# name in the opening acts in the story; a word given two voices here (`vfoils`) is read with them, not blended.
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
 # review p6: three words read with voices (la, Lili, il), li blended. With a, i and l alone a word has almost no
 # voice one sound away that is not a real word (« lila », « l'ali »): the voices may use sounds still to come (r, o),
 # since she only hears them
 M(4, 'PRACTICE', "Lili sur le fil", words=['li', 'la', 'Lili', 'il'], story=[],
   vfoils={'la': ['li', 'al'], 'il': ['li', 'ir'], 'Lili': ['rili', 'lilo']}, voiced=['la', 'Lili', 'il'],
   oral=('premier son', 'l', ['lapin', 'lait', 'tigre', 'citron'])),
 # review p3: old mission 11, three Lumis now; read with three voices for the first time (F5) on what she can read
 # review p4: no fourth reading of la, li, il, Lili in a row: Ali (Momo's friend, met in the opening) is read and
 # built; « lial » (a hiatus, hard to say) became « ilal »
 # review p5: no invented word before mission 10 (« ilal » was announced, never read, then a foil of « cheval »); il
 # is read with new voices one sound away (li, al); la is not read a third time with the same voices
 # review p6: Ali blended, then la, Lili and il with new voices (four words only exist yet); first dictation: li and il
 # (the order of the letters) and la (Ali has no wrong stone yet: a, l, i are all the letters; not Lili a third time)
 M(5, 'PRACTICE', "Momo fait le clown", words=['Ali', 'la', 'Lili', 'il'],
   vfoils={'il': ['al', 'ol'], 'la': ['al', 'ra'], 'Lili': ['rili', 'loli']}, voiced=['la', 'Lili', 'il'], story=[], pseudo=[], build=['li', 'il', 'la'],
   oral=('syllabes', None, ['chat', 'la-pin', 'é-lé-phant'])),
 M(6, 'NEW', "Le ruisseau qui ronronne", new='r',
   bridge="Au fond du ruisseau, le Lumi ronronne. Son chant s'écrit avec une lettre.",
   model="Voici la lettre r. Elle ronronne au fond de la gorge, comme un chat. Écoute : /r/ Maintenant, elle glisse jusqu'au son i. Écoute : {r~i} {ri}",
   oral=('premier son', 'r', ['rose', 'requin', 'lapin', 'fusée']),
   # review p5: « ar » was not a word: Lara the dragonfly (met in the opening) is read instead (lala, lari: one sound);
   # il and Lili (read three days running) leave
   # review p6: Lara, splashed in the story, is read with voices (lala, lari), with Ali (she hides behind him) and il (ir: the new sound decides)
   words=['ri', 'ra', 'Lara', 'Ali', 'il'], story=[], pseudo=['rili', 'rala'], build=['ri', 'Lara'],
   vfoils={'il': ['ir', 'ol'], 'Lara': ['lama', 'rara'], 'Ali': ['ari', 'ili']}, voiced=['Lara', 'Ali', 'il']),
 M(7, 'NEW', "L'anneau de Momo", new='o',
   bridge="Près de Momo, un son se cache. Il s'écrit avec une lettre toute ronde.",
   model="Voici la lettre o. Elle est toute ronde, comme ta bouche quand tu la chantes. Écoute : /o/ Maintenant, écoute le son l qui glisse jusqu'au o : {l~o} {lo}",
   oral=('premier son', 'o', ['eau', 'auto', 'lion', 'girafe']),
   # review p5: two scored reading items on the day of o: « or » (the gold Momo thinks he found: ro, ol) and Lili, where
   # only o tells the voices apart (loli, lilo); Lola is blended
   # review p6: a third word, la, where o decides too (lo); Lola is built (not Lili a third time)
   words=['lo', 'ro', 'Lola', 'or', 'Lili', 'la'], story=[], build=['Lola', 'lo', 'or'],
   vfoils={'or': ['ro', 'ol'], 'Lili': ['loli', 'lilo'], 'la': ['lo', 'li']}),
 # review p4: the syllables of the five sounds read with three voices (li / lo / la, ra / ri / ro): four scored items
 # review p5: the rhymes leave the day of m: one block here, after a spoken example (`demo`), in place of the third round
 # of syllable claps; la, or and il read with new voices (Lara blended), never a piece of word (« ra », « lo ») with voices
 # review p6: nothing read yesterday (or, la, Lili): il, Lara and Ali with new voices (the rhyme block stays at three items: never four alike in a row)
 M(8, 'CHECKPOINT', "Les cinq étoiles", words=['ri', 'il', 'Lara', 'Ali'],
   vfoils={'il': ['al', 'ir'], 'Lara': ['lama', 'laro'], 'Ali': ['oli', 'ari']}, voiced=['il', 'Lara', 'Ali'], build=['ro', 'Lili', 'ri'],
   story=['Lili a ri !'],
   oral=('rime', None, ['lit', 'riz', 'banane', 'nid']),
   demo=("Écoute bien la fin des mots : {chat} {rat} Ils finissent pareil, comme dans une chanson ! Écoute encore : {chat} {lune} Ça ne finit pas pareil. À toi !", ['chat', 'rat', 'lune'])),
 M(9, 'NEW', "Le moulin de Momo", new='m',
   bridge="Le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre m. Ferme la bouche, comme quand c'est très bon. Écoute : /m/ Maintenant, elle glisse jusqu'au son a. Écoute : {m~a} {ma}",
   oral=('premier son', 'm', ['main', 'mouche', 'citron', 'lapin']),
   # review p5: the rhymes moved to mission 8; lama is read (lima, mama: one sound), its glide is in mission 10
   # review p6: « ami » is in the story now (Rémi, his friend, hugs him). « mal » cannot have voices yet (mol, mil sound like molle, mille): it is blended
   words=['ma', 'mi', 'mal', 'ami', 'lama', 'Momo'], story=['Momo a mal.'], vfoils={'lama': ['lima', 'mama'], 'ami': ['ali', 'imi']}, voiced=['lama', 'ami']),
 # review p3: old mission 13, before é and u: invented words of a, i, l, r, o, m; the last sound is heard first here
 # review p5: ami, Lola and lama (read before, no fresh voices left) are not read again: two new invented words are (mirol, malir), then three are
 # read with voices; Lola dances and bumps into a tree: « Lola a mal ! »
 # review p6: two real words of the story read too (Lola, la); two « mots de licorne » with voices (lomi in place of
 # riro: not all in r-; « lomi » and « loma » are words); the last sound waits for mission 12 (one new game a day: here the first sound of r)
 M(10, 'TRANSFER', "La langue secrète des licornes", words=['Lola', 'la'], vfoils={'Lola': ['loma', 'mola']}, voiced=['Lola', 'la'],
   story=['Lola a mal !'], pseudo=['rimo', 'lomal', 'mirol', 'malir'],
   oral=('premier son', 'r', ['raisin', 'radio', 'lune', 'moto'])),
 M(11, 'NEW', "Le Lumi de l'étang", new='é',
   bridge="Au milieu de l'étang, le Lumi chante en souriant. Son chant s'écrit avec une lettre.",
   model="Voici la lettre é, avec son petit accent. Elle chante en souriant un peu. Écoute : /é/ Maintenant, écoute le son r qui glisse jusqu'au é : {r~é} {ré} C'est comme au début du prénom de Rémi, le lama.",
   oral=('premier son', 'é', ['étoile', 'éléphant', 'oreille', 'girafe']),
   # review p5: mémé is blended today, so it is not read with voices (dictated in mission 14); ramé is (rama: only é tells; raré);
   # no « ami », « mal » to fill in
   # review p6: Rémi read with voices too (three real items); « lolé » was listed and never read
   words=['ré', 'Rémi', 'ramé'], story=['Momo a ramé.'], pseudo=['milé', 'rélo'], vfoils={'ramé': ['rama', 'raré'], 'Rémi': ['rimi', 'romi']}, voiced=['ramé', 'Rémi']),
 M(12, 'NEW', "Lulu et la fleur qui éternue", new='u',
   bridge="Dans la fleur, le Lumi chante un son. Il s'écrit avec une lettre.",
   # review p3: the glide « l~u » was heard « non »: the model is the word « lune », heard right as one held glide
   model="Voici la lettre u. Pour la chanter, dis i, puis avance les lèvres en petit rond, la langue tout devant. Écoute : /u/ On l'entend dans lune et dans tutu. Maintenant, écoute le mot lune, son après son : {l~u~n} {lune}",
   oral=('dernier son', 'u', ['tortue', 'tutu', 'lion', 'cadeau']),
   # review p6: mur is no longer heard blended first (lunettes is): it is blended by the child; lu and Lulu read with
   # voices; Lulu laughs in the story, not in a
   # sentence (« a ri » twice a world)
   words=['lu', 'mur', 'Lulu'], story=['Lulu a lu.'], vfoils={'lu': ['li', 'lo']}, voiced=['lu', 'Lulu'], build=['lu', 'mur']),
 # review p5: the sentences say the story (Lili reads, Momo laughs and falls: « il a mal »); the words were all read
 # before: the new invented words rélu and lumo are blended, ruri read with voices
 M(13, 'SENTENCE', "Lili lit, Momo rit", words=['ramé', 'mal', 'Rémi', 'Momo', 'Lulu', 'lu'],
   story=['Lili a lu.', 'Momo a ri, il a mal.', 'Lili a lu, Momo a ri.'], build=['ramé', 'lama', 'mur'],
   oral=('phrase', None, ['Momo rame.', 'Lili lit la phrase.']), pseudo=['ruri', 'rélu', 'lumo']),
 # review p4: four scored reading items in the book too: lama by picture (lapin, lion), Rémi with three voices, an
 # invented word; Momo, Lili and Lulu are read on the pages
 # review p5: Lola (she dances in the book) is read with voices instead of « ra »; no « ami »
 # review p6: the pages say the day's story (Momo rows, Lulu reads the book of the Lumis, Rémi takes the oars); no
 # « a ri » in the book; « rilu » in place of « rélu » (read in M13); Momo built in place of Rémi (read with voices)
 M(14, 'BOOK', "Livre 1 : Momo a ramé !", words=['lama', 'Rémi', 'Lola'], build=['Lulu', 'mémé', 'Momo'],
   pseudo=['rolu'], vfoils={'Rémi': ['rumi', 'rémo'], 'rolu': ['rilu', 'ralu']},
   story=['Momo a ramé.', 'Momo a ramé, ramé, ramé !', 'Lulu a lu.', 'Rémi a ramé !', 'Momo a ramé, Lulu a lu.'],
   oral=('raconter', None, [])),
]

W2 = [
 M(15, 'NEW', "Sami le serpent", new='s',
   bridge="Sur la tête de Sami, le Lumi siffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre s. Elle siffle comme un serpent. Écoute : /s/ Maintenant, elle glisse jusqu'au son a. Écoute : {s~a} {sa}",
   oral=('premier son', 's', ['soleil', 'sac', 'vache', 'chien']),
   # review p6: sol (Sami glides on it) read with voices too: three real items
   words=['sa', 'si', 'sol', 'Sami', 'sur'], story=['Sami a ri.'], build=['sol', 'Sami', 'sur'], vfoils={'sol': ['sul', 'nol']}, voiced=['sol', 'Sami']),
 M(16, 'NEW', "Fifi et le vent", new='f',
   bridge="Dans le vent, le Lumi souffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre f. Pose les dents du haut sur ta lèvre du bas, et souffle. Écoute : /f/ Maintenant, elle glisse jusqu'au son i. Écoute : {f~i} {fi}",
   oral=('premier son', 'f', ['fleur', 'fourmi', 'serpent', 'chameau']),
   # review p6: Fifi read with voices (fa and fi are blended)
   words=['fa', 'Fifi', 'fil', 'fi'], story=['Fifi a ri.'], build=['fil', 'Fifi', 'fa'], vfoils={'Fifi': ['fili', 'fifo']}, voiced=['Fifi', 'fil']),
 # review p6: Fifi (read yesterday, read and built six times in two missions) leaves: sali and Sami read with voices, fil and sol built
 M(17, 'PRACTICE', "Les traces sur le sol", words=['sali', 'Sami'], build=['fil', 'sol'], vfoils={'sali': ['fali', 'soli'], 'Sami': ['sali', 'somi']},
   story=['Fifi a sali.'],
   oral=('paires', None, ['sa-fa', 'fi-si', 'so-fo'])),
 M(18, 'NEW', "Le nid de Nono", new='n',
   bridge="Au fond du nid, le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre n. Le son passe par le nez. Écoute : /n/ Maintenant, elle glisse jusqu'au son i. Écoute : {n~i} {ni}",
   oral=('premier son', 'n', ['nuage', 'neige', 'chapeau', 'citron']),
   # review p6: Fifi brings the last feathers and the nest is finished: « Fifi a fini ! » (no « a ri » added to the
   # story); Nono built (ni and na were blended just before)
   words=['ni', 'na', 'Nono', 'fini'], story=['Fifi a fini !'], build=['Nono', 'na']),
 M(19, 'NEW', "Le tout petit Lumi", new='e_schwa',
   bridge="Dans la laine de Rémi, un tout petit Lumi chante. Son chant s'écrit avec une lettre.",
   model="Voici la lettre e, sans accent. Dans le petit mot le, elle fait un tout petit son, très doux. Écoute : /e/ On l'entend dans le petit mot le : le lama, le lit. Écoute : {le lama}",
   oral=('phrase', None, ['Le chat dort.', 'Rémi a mal aux pattes.']),
   # review p4: no salami (no picture, no story, and a lama does not eat it)
   # review p5: relu carries the day's e: rilu, ralu
   # review p6: Lulu rereads his favourite story to Rémi to comfort him (a role, not a remark); no lama with voices (no
   # e); the sentence counted aloud is never the one read after (« Le lama a mal. »)
   words=['re', 'le', 'relu'], story=['Le lama a mal.', 'Lulu a relu.'], vfoils={'relu': ['ralu', 'rolu']},
   pseudo=['refo']),   # review p6: a « mot de licorne » with e is the fourth reading item (not « lama »)
 # review p4: an invented word where e / é decides (nefa: néfa, nifa); fini was read with the same voices in M18
 # review p5: a second item where e / é decides (relu: rélu); Nina's voices never include nefa (read after)
 # review p6: relu was read the day before: e / é decides in « le » (lé, la) and in nefa; Nono has eaten everything:
 # fini is built (not « sali », a word of M17)
 M(20, 'CHECKPOINT', "Le carrefour de la forêt", words=['Nono', 'Nina', 'le'], pseudo=['nefa'],
   vfoils={'nefa': ['néfa', 'nifa']}, voiced=['le', 'Nina'],
   model="Regarde bien ces deux lettres, é et e. Avec é, la bouche sourit : /é/ Avec e, la bouche est toute petite et toute molle : /e/ Écoute la différence : {le} {lé}",
   # review p5: « Nono a fini ! » (he eats all the strawberries): the opening now says he is hungry
   story=['Nono a fini !'], build=['Nina', 'fini'],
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
   # review p6: roulé is read tomorrow (where u / ou decides), not today: fou with voices; no « fourmi » listed and
   # never read; chou and roulé built (mou and fou are blended)
   words=['mou', 'chou', 'fou'], story=['Le chou a roulé.'], pseudo=['choufi', 'momou', 'roufa'], build=['chou', 'roulé'],
   vfoils={'fou': ['fa', 'fi']}, voiced=['fou', 'chou']),
 M(23, 'CONTRAST', "Lulu ou le loup ?", new=None,
   model="Écoute bien : {lu} {lou} Avec u, tu dis i et tu avances les lèvres en petit rond, la langue tout devant : /u/ Avec ou, tes lèvres font le même petit rond, mais le son vient du fond de la bouche, comme le loup : /ou/ Écoute encore : {mu} {mou}",
   oral=('paires', None, ['lu-lou', 'mu-mou', 'su-sou', 'fou-fu']),
   # review p4: two readings where u / ou decides (roulé: rulé; mur: mour), on the day of the contrast
   # review p6: lu and mou built with the u and ou stones (roulé and mur are read just before)
   words=['roulé', 'mur', 'lu', 'mou', 'Lulu'], story=['Le chou a roulé sur le sol.'], build=['lu', 'mou'],
   vfoils={'roulé': ['rulé', 'rolé'], 'mur': ['mour']}),
 # review p3: old mission 25, before v (ravi is its word of the day, read in mission 26); et and est told apart in writing
 M(24, 'FUNC', "Le chou est mou", new='FW:et/est',
   model="Voici un petit mot : et. On le dit comme é. Il sert à mettre deux amis ensemble : Momo et Lulu. Son t dort, on ne le dit pas. Voici un autre petit mot : est. On dit : le chou est mou. Son s et son t dorment tous les deux.",
   # review p5: words are counted in a real sentence; a fourth sentence with a gap (Lulu lies on the cabbage) replaces
   # the three voices of « et »
   oral=('phrase', None, ['Momo et Lulu dorment.', 'Paillette ronfle très fort.']),
   fw=[('Momo et Lulu', 'et', ['est', 'le']), ('Le chou est mou', 'est', ['et', 'a']), ('Lili et Lola', 'et', ['est', 'a']),
       ('Lulu est sur le chou', 'est', ['et', 'il'])],
   # review p6: Lulu is read tomorrow (he reads the message): not today
   words=['et', 'est', 'chou', 'mou'], story=['Le chou est mou.', 'Momo et Lulu !']),
 # review p3: old mission 26 (no v yet: no cheval, no ravi to read)
 # review p4: Lulu reads the message (the horse and the bike only come in mission 26)
 # review p6: what is read and built is in the story (Lulu, Nina, Momo); no fou, roulé, sur, fourmi to fill in
 M(25, 'SENTENCE', "Le message à l'envers", words=['le', 'Nina', 'Lulu'], build=['Momo', 'Nina', 'lu'], vfoils={'Lulu': ['lilu', 'luli']}, voiced=['Lulu', 'Nina'],
   story=['Lulu a lu.', 'Lulu a lu et relu.'], pseudo=['méma', 'choumi', 'mafou'],
   oral=('phrase', None, ['Nina a un message.'])),
 M(26, 'NEW', "Le vélo qui vibre", new='v',
   bridge="Le Lumi vibre de rire. Son chant s'écrit avec une lettre.",
   model="Voici la lettre v. Son chant ressemble à celui de f, mais ta gorge vibre. Pose ta main sur ta gorge ! Écoute : /v/ Maintenant, elle glisse jusqu'au son a. Écoute : {v~a} {va}",
   oral=('premier son', 'v', ['vache', 'valise', 'fleur', 'tigre']),
   oral2=('paires', None, ['fa-va', 'fi-vi']),
   # review p6: the day of v reads three real items (lavé, ravi, the sentence) and builds vélo and lavé; one invented
   # word (the other steps went to the dictation); cheval is first read tomorrow, with its voices
   words=['va', 'vi', 'vélo', 'lavé', 'ravi'], story=['Le cheval a lavé le vélo.'], build=['vélo', 'lavé'],
   voiced=['lavé', 'ravi'], pseudo=['vafi']),
 # review p4: ravi with new voices (rafi, ravu) instead of animal and four read again
 # review p5: cheval with voices one sound away (chemal, chevol), not « ilal »
 # review p6: ravi and lavé were read yesterday: vélo (vilo, volo: one sound, never « lové »; « vélu » is « velu ») and cheval; two « mots de
 # licorne » (vuri, vicho); the frogs' sentence is counted (not « Nina a un message. » again)
 M(27, 'TRANSFER', "Les grenouilles du lac", words=['vélo', 'cheval'], vfoils={'vélo': ['vilo', 'volo'], 'cheval': ['chemal', 'chevol']}, voiced=['vélo', 'cheval'],
   story=['Momo est sur le vélo.'], build=['ravi', 'lavé'], pseudo=['vuri', 'vicho', 'somou', 'mofé'],
   oral=('rime', None, ['chou', 'loup', 'nuage', 'roue', 'lit']), oral2=('phrase', None, ['Les grenouilles coassent.'])),
 # review p6: Fifi is not read with voices a third time, cheval was read yesterday: roulé (the book's word) instead;
 # Nono, salé and vélo built (they are in the book), not fourmi and Nina
 M(28, 'BOOK', "Livre 2 : Le chou de la forêt", words=['chou', 'salé', 'Nono', 'roulé'], build=['Nono', 'salé', 'vélo'], voiced=['roulé'],
   story=['Le chou a roulé, roulé !', 'Le chou a roulé sur Nono !', 'Fifi a roulé sur le chou.', 'Le cheval est ravi.',
          'Le chou a roulé sur le vélo.', 'Le chou est mou et salé.', 'Le chou est fini !'],
   vfoils={'Nono': ['mono', 'nano'], 'cheval': ['chefal', 'chemal'], 'salé': ['solé']}, pseudo=['vémou'],
   oral=('raconter', None, [])),
]
