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
 # review E1 (A8): the isolated sounds now last 0.3 s (owner, 2 Dec): models of 1-3 no longer promise a held sound
 # (« chante avec elle », « sans s'arrêter ») — « redis-la avec elle », « Elle chante : … »; the glides stay held
 M(1, 'NEW', "Le Lumi qui chante", new='a',
   bridge="Le Lumi chante un son. Ce son s'écrit avec une lettre.",
   model="Regarde cette lettre : a. Elle chante au début du mot ananas. Écoute-la : /a/ Ouvre grand la bouche et redis-la avec elle : /a/",
   oral=('premier son', 'a', ['abeille', 'avion', 'lune', 'moto']),   # review p8: not the model's word (ananas)
   # review p3: syllables are clapped on day 1 (the day of the first games), not on the day of i
   oral2=('syllabes', None, ['nid', 'ca-deau', 'cho-co-lat']),
   words=['a'], story=[]),
 M(2, 'NEW', "Momo rit : hi hi hi !", new='i',
   bridge="Le Lumi se réveille, et il chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre i, avec son petit point. Elle chante au début du mot île. Écoute-la : /i/ Fais un grand sourire et redis-la avec elle : /i/",
   oral=('premier son', 'i', ['hibou', 'image', 'poule', 'carotte']),   # review p8: not the model's word (île)
   words=['a', 'i'], story=[]),
 M(3, 'NEW', "Le fil de lumière", new='l',
   bridge="Au bout du fil de lumière, le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre l. Elle chante : la pointe de ta langue touche le haut, derrière tes dents. Écoute : /l/ Maintenant, elle glisse jusqu'au son a. Écoute : {l~a} {la} Son nom, c'est « èl », mais dans les mots, elle chante.",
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
 M(5, 'PRACTICE', "Momo fait le clown", words=['Ali', 'li'],
   # review p7: not the three words of yesterday again: Ali (met in the opening) is read with voices in place of il;
   # il (read in M3, two days before) and li are built: the order of the letters
   # review p8: no scored word two days running in week 1 (la, il, Lili were M4's): Ali, the new syllable li (read as
   # « un petit morceau de mot », voices la / lo) and Momo's clown word « lilala » (told in the story, prompt f7_clown);
   # li built (Ali has no wrong stone: a, l, i are all the letters)
   # review p9: not « li » with a, i, l (every letter taught: the last stone came by elimination): Ali, met in the
   # opening, with a second l (validate.py: no other letter is known yet)
   vfoils={'Ali': ['ili', 'ari'], 'li': ['la', 'lo'], 'lilala': ['lilara', 'lilola']}, voiced=['Ali', 'li'], story=[], pseudo=['lilala'], build=['Ali'],
   pprompt='f7_clown',
   oral=('syllabes', None, ['chat', 'la-pin', 'é-lé-phant'])),
 M(6, 'NEW', "Le ruisseau qui ronronne", new='r',
   bridge="Au fond du ruisseau, le Lumi ronronne. Son chant s'écrit avec une lettre.",
   model="Voici la lettre r. Elle ronronne au fond de la gorge, comme un chat. Écoute : /r/ Maintenant, elle glisse jusqu'au son i. Écoute : {r~i} {ri}",
   oral=('premier son', 'r', ['rose', 'requin', 'lapin', 'fusée']),
   # review p5: « ar » was not a word: Lara the dragonfly (met in the opening) is read instead (lala, lari: one sound);
   # il and Lili (read three days running) leave
   # review p6: Lara, splashed in the story, is read with voices (lala, lari), with Ali (she hides behind him) and il (ir: the new sound decides)
   # review p8: not Ali (read yesterday) nor il (twice at most in week 1): Lara, the new syllable ri (ra, li) and Lili
   # (read in M4, with voices she never had)
   words=['ri', 'ra', 'Lara', 'Lili'], story=[], pseudo=['rili', 'rala'], build=['ri', 'Lara'],
   vfoils={'ri': ['ra', 'li'], 'Lara': ['lama', 'rara'], 'Lili': ['loli', 'rili']}, voiced=['Lara', 'ri', 'Lili']),
 M(7, 'NEW', "L'anneau de Momo", new='o',
   bridge="Près de Momo, un son se cache. Il s'écrit avec une lettre toute ronde.",
   model="Voici la lettre o. Elle est toute ronde, comme ta bouche quand tu la chantes. Écoute : /o/ Maintenant, écoute le son l qui glisse jusqu'au o : {l~o} {lo}",
   oral=('premier son', 'o', ['eau', 'os', 'lion', 'girafe']),   # review p9: os 🦴, not the dated « auto »
   # review p5: « or » (the gold Momo thinks he found: ro, ol) and Lili, where only o tells the voices apart (loli, lilo)
   # review p7: Lola, who is in the story, is read with voices (rola, lora) in place of la (read in M4 and M5); lo and
   # Lola are built (nothing read yesterday)
   # review p8: the new syllable lo (la, ro) in place of Lili (read in M6)
   words=['lo', 'ro', 'Lola', 'or'], story=[], build=['lo', 'Lola'],
   vfoils={'or': ['ro', 'ol'], 'lo': ['la', 'ro'], 'Lola': ['rola', 'lona']}, voiced=['or', 'Lola', 'lo']),
 # review p4: the syllables of the five sounds read with three voices (li / lo / la, ra / ri / ro): four scored items
 # review p5: the rhymes leave the day of m: one block here, after a spoken example (`demo`), in place of the third round
 # of syllable claps
 # review p7: nothing read yesterday (or, Lola, Lili) and not M6's three words again: la, Lara and Ali (they watch the
 # stars in the story); il, read in M6, is built (spaced), with ri
 # review p8: nothing of M6 (Lara, ri, Lili) or M7 (ro was blended there): la, Ali and the syllable ra (ri, ro); li (read in
 # M5) and Lili built
 # review p9: one « oui » for two « non » after the example (tortue, not riz); il built (read in M3-M4), not Lili (scored
 # in M4, M6 and read in today's sentence: three times in week 1 is enough)
 M(8, 'CHECKPOINT', "Les cinq étoiles", words=['ri', 'ra', 'la', 'Ali'],
   vfoils={'la': ['lo', 'li'], 'ra': ['ri', 'ro'], 'Ali': ['ari', 'uli']}, voiced=['la', 'ra', 'Ali'], build=['li', 'il'],
   story=['Lili a ri !'],
   oral=('rime', None, ['lit', 'tortue', 'banane', 'nid']),
   demo=("Écoute bien la fin des mots : {chat} {rat} Ils finissent pareil, comme dans une chanson ! Écoute encore : {chat} {lune} Ça ne finit pas pareil. À toi !", ['chat', 'rat', 'lune'])),
 M(9, 'NEW', "Le moulin de Momo", new='m',
   bridge="Le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre m. Ferme la bouche, comme quand c'est très bon. Écoute : /m/ Maintenant, elle glisse jusqu'au son a. Écoute : {m~a} {ma}",
   oral=('premier son', 'm', ['main', 'mouche', 'citron', 'lapin']),
   # review p6: « ami » is in the story now (Rémi, his friend, hugs him). « mal » cannot have voices yet (mol, mil sound like molle, mille): it is blended
   # review p7: mal is built (the m), and or, read two days before (spaced)
   words=['ma', 'mi', 'mal', 'ami', 'lama', 'Momo'], story=['Momo a mal.'], vfoils={'lama': ['lima', 'mama'], 'ami': ['ali', 'imi']}, voiced=['lama', 'ami'],
   build=['mal', 'or']),
 # review p3: old mission 13, before é and u: invented words of a, i, l, r, o, m; the last sound is heard first here
 # review p7: no second bump in a row: Lola dances and laughs, and the Lumis repeat the unicorn words (« Lola a ri ! »);
 # Lola and il read with voices (nothing of M9), Lara and Lili built (read two and three missions before)
 # review p9: « il » was a filler: a third unicorn word, rimal (rimol, ramal; « romi » is a word for wordfreq); Lara
 # (M6) read with a new pair of voices (laro, lama) for the three
 # real reading items; Ali (M8) and lo (M7) built, not Lili (three times in week 1 is enough)
 M(10, 'TRANSFER', "La langue secrète des licornes", words=['Lola', 'Lara'], vfoils={'Lola': ['loma', 'mola'], 'Lara': ['laro', 'lama'], 'rimal': ['rimol', 'ramal']}, voiced=['Lola', 'Lara'],
   story=['Lola a ri !'], pseudo=['rimal', 'rimo', 'lomal', 'mirol', 'malir'], build=['Ali', 'lo'],
   oral=('premier son', 'r', ['raisin', 'radio', 'lune', 'moto'])),
 M(11, 'NEW', "Le Lumi de l'étang", new='é',
   bridge="Au milieu de l'étang, le Lumi chante en souriant. Son chant s'écrit avec une lettre.",
   model="Voici la lettre é, avec son petit accent. Elle chante en souriant un peu. Écoute : /é/ Maintenant, écoute le son r qui glisse jusqu'au é : {r~é} {ré} C'est comme au début du prénom de Rémi, le lama.",
   oral=('premier son', 'é', ['étoile', 'éléphant', 'oreille', 'girafe']),
   # review p6: Rémi read with voices too (three real items); « lolé » was listed and never read
   # review p7: Rémi built with lama (read two days before: Rémi is the lama)
   words=['ré', 'Rémi', 'ramé'], story=['Momo a ramé.'], pseudo=['milé', 'rélo'], vfoils={'ramé': ['rama', 'raré'], 'Rémi': ['rimi', 'romi']}, voiced=['ramé', 'Rémi'],
   build=['Rémi', 'lama']),
 M(12, 'NEW', "Lulu et la fleur qui éternue", new='u',
   bridge="Dans la fleur, le Lumi chante un son. Il s'écrit avec une lettre.",
   # review p3: the glide « l~u » was heard « non »: the model is the word « lune », heard right as one held glide
   model="Voici la lettre u. Pour la chanter, dis i, puis avance les lèvres en petit rond, la langue tout devant. Écoute : /u/ On l'entend dans lune et dans plume. Maintenant, écoute le mot lune, son après son : {l~u~n} {lune}",
   # review p7: the first « finit par… » game is shown first with a spoken example (tortue: yes; chat: no), like the rhymes
   oral=('dernier son', 'u', ['tutu', 'jus', 'lion', 'cadeau']),
   demo=("Écoute bien la fin du mot : {tortue} À la fin, on entend u ! Écoute encore : {chat} À la fin, pas de u. À toi !", ['tortue', 'chat']),
   # review p6: mur is no longer heard blended first (lunettes is): it is blended by the child
   # review p7: Lulu and, for the first time, Lumi (the name of the little stars) read with voices; « lu » only in the
   # sentence (it is read again tomorrow, in « Lili a lu. »); mur (Lulu leans against the old wall) and Lola built
   words=['mur', 'Lulu', 'Lumi'], story=['Lulu a lu.'], vfoils={'Lumi': ['lumo', 'limi']}, voiced=['Lulu', 'Lumi'], build=['mur', 'Lola']),
 # review p7: no fall and no « a mal »: Lili reads the sentence aloud, Momo mimes it (he plays Rémi rowing). mimé is
 # blended, then read in the sentence; ramé read with voices; Ali and mal built (read in M8 and M9; nothing of M12)
 # review p8: a sentence in two parts (the title: « Lili a lu, Momo a mimé. »), not a copy of M12's « Lulu a lu. »; mimé
 # read with voices (mumé, limé)
 M(13, 'SENTENCE', "Lili lit, Momo mime", words=['ramé', 'mimé'], vfoils={'mimé': ['mumé', 'limé']}, voiced=['mimé'],
   story=['Lili a lu, Momo a mimé.', 'Momo a mimé Rémi.'], build=['Rémi', 'mal'],   # review p9: Rémi, mimed in the story
   oral=('phrase', None, ['Momo mime.', 'Lili lit la phrase.']), pseudo=['ruri', 'rélu', 'lumo']),
 # review p4: four scored reading items in the book too: lama by picture (lapin, lion), Rémi with three voices, an
 # invented word; Momo, Lili and Lulu are read on the pages
 # review p7: the book reads world 1 again: each page is a sentence read before (M8, M11, M12, M13) or today's story
 # (Momo rows, then Rémi takes the oars); Lumi (read in M12) and Momo built
 # review p9: Rémi is built in M13 (not read the next day): Lulu, who reads the story of the Lumis, is read (lulo, lolu)
 M(14, 'BOOK', "Livre 1 : Momo a ramé !", words=['lama', 'Lulu', 'Lola'], build=['Lumi', 'Momo'],
   pseudo=['rolu'], vfoils={'Lulu': ['lulo', 'lolu'], 'rolu': ['rilu', 'ralu']},
   story=['Lili a ri !', 'Lola a ri !', 'Lulu a lu.', 'Momo a mimé Rémi.', 'Momo a ramé, ramé, ramé !', 'Rémi a ramé !'],   # review p8: two « ramé » pages, Lola dances (M10)
   oral=('raconter', None, [])),
]

W2 = [
 M(15, 'NEW', "Sami le serpent", new='s',
   bridge="Sur la tête de Sami, le Lumi siffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre s. Elle siffle comme un serpent. Écoute : /s/ Maintenant, elle glisse jusqu'au son a. Écoute : {s~a} {sa}",
   oral=('premier son', 's', ['soleil', 'sac', 'vache', 'chien']),
   # review p6: sol (Sami glides on it) read with voices too: three real items
   # review p7: sur and ami built (ami, read in M9, is in Sami)
   words=['sa', 'si', 'sol', 'Sami', 'sur'], story=['Sami a salué.'], build=['sur', 'ami'], vfoils={'sol': ['sul', 'nol']}, voiced=['sol', 'Sami']),   # review p9: « a ri » twice at most in 1-30
 M(16, 'NEW', "Fifi et le vent", new='f',
   bridge="Dans le vent, le Lumi souffle. Son chant s'écrit avec une lettre.",
   model="Voici la lettre f. Pose les dents du haut sur ta lèvre du bas, et souffle. Écoute : /f/ Maintenant, elle glisse jusqu'au son i. Écoute : {f~i} {fi}",
   oral=('premier son', 'f', ['fleur', 'frite', 'serpent', 'chameau']),   # review p9: fourmi is Fifi, named in the opening
   # review p6: Fifi read with voices (fa and fi are blended)
   # review p7: fil and lama built (lama read two days before), not Fifi a third time
   words=['fa', 'Fifi', 'fil', 'fi'], story=['Fifi a filé !'], build=['Fifi', 'ramé'], vfoils={'Fifi': ['fili', 'fifo']}, voiced=['Fifi', 'fil']),   # review p8: ramé (M13), lama built twice already; p9: the leaf « file » with Fifi, Fifi built (fil read only)
 # review p6: Fifi (read yesterday, read and built six times in two missions) leaves: sali and Sami read with voices
 # review p7: the voices carry the day's s / f (fali, fami); fil (built yesterday) leaves: sol and sur, the title's words
 M(17, 'PRACTICE', "Les traces sur le sol", words=['sali', 'Sami'], build=['sol', 'sur'], vfoils={'sali': ['soli', 'fali'], 'Sami': ['fami', 'somi'], 'fulo': ['sulo', 'folo']},
   story=['Sami a mimé.'], pseudo=['fulo', 'séfa', 'milu'],   # review p10: Sami mimes the big hooves (no third « Fifi a … » in a row)
   oral=('paires', None, ['sa-fa', 'fi-si', 'so-fo'])),
 M(18, 'NEW', "Le nid de Nono", new='n',
   bridge="Au fond du nid, le Lumi chante un son. Il s'écrit avec une lettre.",
   model="Voici la lettre n. Le son passe par tes narines : pince-les, et il s'arrête ! Écoute : /n/ Maintenant, elle glisse jusqu'au son i. Écoute : {n~i} {ni}",
   oral=('premier son', 'n', ['nuage', 'neige', 'chapeau', 'citron']),
   # review p6: Fifi brings the last feathers and the nest is finished: « Fifi a fini ! »
   # review p7: Nono built with fil (read two days before), not « na » again
   words=['ni', 'na', 'Nono', 'fini'], story=['Fifi a fini !'], build=['Nono', 'fil']),
 M(19, 'NEW', "Le tout petit Lumi", new='e_schwa',
   bridge="Dans la laine de Rémi, un tout petit Lumi chante. Son chant s'écrit avec une lettre.",
   model="Voici la lettre e, sans accent. Dans le petit mot le, elle fait un tout petit son, très doux. Écoute : /e/ On l'entend dans le petit mot le : le lama, le lit. Écoute : {le lama}",
   # review p7: the sentences counted say the story (no chat, no second « a mal »)
   oral=('phrase', None, ['Paillette masse Rémi.', 'Le tout petit Lumi dort.']),
   # review p5: relu carries the day's e: rilu, ralu
   # review p6: Lulu rereads his favourite story to Rémi to comfort him
   # review p7: « le » is read tomorrow with « lé » (e / é): today it is in the sentences only; relu and Rémi built
   # (Rémi read in M14: e and é side by side in writing, before tomorrow's contrast)
   words=['re', 'relu'], story=['Le lama a mal.', 'Lulu a relu.'], vfoils={'relu': ['ralu', 'rolu']}, build=['relu', 'Lumi'],   # review p9: the tiny Lumi of the story (Rémi built in M11, M13)
   pseudo=['refo']),   # review p6: a « mot de licorne » with e is the fourth reading item (not « lama »)
 # review p4: an invented word where e / é decides (nefa: néfa, nifa)
 # review p7: every item read on the day of e / é carries it: le (lé, la), nefa (néfa), méfa (mefa); « Nono a fini ! »
 # (« reniflé » needs fl, mission 38); Nina and sali (read in M17) built
 M(20, 'CHECKPOINT', "Le carrefour de la forêt", words=['Nina', 'le'], pseudo=['nefa', 'méfa'],
   vfoils={'nefa': ['néfa', 'nifa'], 'méfa': ['mefa', 'mifa'], 'le': ['lé', 'la']}, voiced=['le', 'Nina'],
   model="Regarde bien ces deux lettres, é et e. Avec é, la bouche sourit : /é/ Avec e, la bouche est toute petite et toute molle : /e/ Écoute la différence : {le} {lé}",
   story=['Nono a fini !'], build=['Nina', 'sali'],
   oral=('paires', None, ['le-lé', 'me-mé', 'ne-né'])),
 M(21, 'NEW', "La chouette chuchote", new='ch',
   bridge="Près du grand arbre, le Lumi souffle tout doucement, comme pour un secret. Son chant s'écrit avec deux lettres.",
   model="Voici c et h, collés ensemble : ch. Deux lettres, un seul son, comme quand on dit chut. Écoute : /ch/ Maintenant, ce son glisse jusqu'au a. Écoute : {ch~a} {cha}",
   oral=('premier son', 'ch', ['chat', 'chapeau', 'soleil', 'fusée']),
   # review p7: chéri built (a word, not « cha / chi » again), with sol (read in M15)
   words=['cha', 'chi', 'chéri', 'marché'], story=['Momo a marché.'], vfoils={'chéri': ['chéru'], 'marché': ['marchi', 'mirché']}, build=['chéri', 'sol']),
 M(22, 'NEW', "Le chou qui roule", new='ou',
   bridge="Dans le gros chou, le Lumi hurle comme un petit loup. Son chant s'écrit avec deux lettres.",
   # review p3: « l~ou » (loup) was heard « l'eau »: the model is « chou », heard right as one held glide
   model="Voici o et u, collés ensemble : ou. Deux lettres, un seul son, comme le loup qui hurle. Écoute : /ou/ Maintenant, écoute le mot chou, son après son : {ch~ou} {chou}",
   oral=('dernier son', 'ou', ['hibou', 'kangourou', 'vélo', 'bateau']),   # review p9: not the model's loup and chou
   # review p7: fou and mou, both in the story (« Ce chou est fou ! », a soft cabbage), read with voices where ou is
   # neither o nor u (fu, fo; mu, mo); chou and roulé are in today's and tomorrow's sentences, so they are not read or
   # built alone (the new sound is blended in two invented words); mou and sur built
   words=['fou', 'mou'], story=['Le chou a roulé.'], pseudo=['loufi', 'choufi', 'momou', 'roufa'], build=['mou', 'fini'],   # review p8: fini (M18, M20), not sur a third time
   vfoils={'fou': ['fu', 'fa'], 'mou': ['mu', 'ma'], 'choufi': ['chufi', 'chofi'], 'loufi': ['lufi', 'lofi']}, voiced=['fou', 'mou']),
 # review p7: Lulu hides on top of the cabbage (« Lulu a roulé sur le chou. »: u and ou in one sentence; sur / sous in
 # the pictures; « sous » itself ends with a silent letter, mission 53); Lulu read with
 # voices where only u / ou changes (Lulou, Loulu); somu (somou); relu and four built: u and ou stones side by side
 # (« sous » ends with a silent letter, taught in mission 53)
 M(23, 'CONTRAST', "Lulu ou le loup ?", new=None,
   model="Écoute bien : {lu} {lou} Avec u, tu dis i et tu avances les lèvres en petit rond, la langue tout devant : /u/ Avec ou, tes lèvres font le même petit rond, mais le son vient du fond de la bouche, comme le loup : /ou/ Écoute encore : {mu} {mou}",
   oral=('paires', None, ['lu-lou', 'mou=mou', 'fou-fu', 'su=su', 'mu-mou']),   # review p8: two « pareil », three « pas pareil »
   words=['Lulu', 'mur'], story=['Lulu a roulé sur le chou.'], build=['relu', 'Lulu'], pseudo=['somu', 'chémo', 'lurou'],   # review p8: no « four » (never read): Lulu, read today
   vfoils={'Lulu': ['Lulou', 'Loulu'], 'mur': ['mour', 'mul'], 'somu': ['somou', 'simu']}, voiced=['Lulu', 'mur']),
 # review p3: old mission 25, before v (ravi is its word of the day, read in mission 26); et and est told apart in writing
 # review p7: every gap sentence is new and none is read again as a sentence (« Le chou est mou. » is read, not filled);
 # mou read with voices between the gap sentences; fou (read in M22) and sur built
 M(24, 'FUNC', "Le chou est mou", new='FW:et/est',
   model="Voici un petit mot : et. On le dit comme é. Il sert à mettre deux amis ensemble : Momo et Lulu. Son t dort, on ne le dit pas. Voici un autre petit mot : est. On dit : le chou est mou. Son s et son t dorment tous les deux.",
   oral=('phrase', None, ['Momo et Lulu dorment.', 'Paillette ronfle très fort.']),
   fw=[('Momo et Lulu', 'et', ['est', 'le']), ('Momo est sur le chou', 'est', ['et', 'a']), ('Lili et Lola', 'et', ['est', 'a']),
       ('Lili est sur le fil', 'est', ['et', 'il'])],
   words=['et', 'est', 'mou'], story=['Le chou est mou.'], build=['Momo', 'fou']),   # review p9: Momo, who bounces in the story (Lulu is read in M23 and M25; p8 had chéri)
 # review p4: Lulu reads the message (the horse and the bike only come in mission 26)
 # review p7: not « Lulu a lu. » again (M12): Nina waits on the old wall (« Nina est sur le mur. »: est, yesterday's
 # word); roulé (read in M23) and lu built
 # review p9: le with lé (the e / é contrast of M20) and li (lé + la is M20's pair: never the same two voices twice); the wall of the story and fini built (not roulé, not lu)
 M(25, 'SENTENCE', "Le message à l'envers", words=['le', 'Nina', 'Lulu'], build=['mur', 'fini'], vfoils={'Lulu': ['lilu', 'luli'], 'le': ['lé', 'li']}, voiced=['Lulu', 'Nina', 'le'],
   story=['Nina est sur le mur.', 'Lulu a lu et relu.'], pseudo=['méma', 'choumi', 'mafou'],
   oral=('phrase', None, ['Nina a un message.'])),
 M(26, 'NEW', "Le vélo qui vibre", new='v',
   bridge="Le Lumi vibre de rire. Son chant s'écrit avec une lettre.",
   model="Voici la lettre v. Son chant ressemble à celui de f, mais ta gorge vibre. Pose ta main sur ta gorge ! Écoute : /v/ Maintenant, elle glisse jusqu'au son a. Écoute : {v~a} {va}",
   oral=('premier son', 'v', ['voiture', 'valise', 'fleur', 'tigre']),   # review p10: vache is blended today
   oral2=('paires', None, ['fa-va', 'vi=vi']),   # review p8: one « pas pareil », one « pareil » (room for five reading items)
   # review p7: the voices carry f / v (lafé, rafi); vélo is read in today's and tomorrow's sentences, so ravi and fou
   # (read in M22) are built: v and f stones; « va » alone is blended (22 steps with the spaced dictation word)
   words=['va', 'lavé', 'ravi'], story=['Le cheval a lavé le vélo.'], build=['vélo', 'marché'],   # review p8: vélo (the story's) and marché (M21)
   vfoils={'lavé': ['lafé', 'mavé'], 'ravi': ['rafi', 'rari'], 'vafi': ['fafi', 'vachi'], 'vimo': ['fimo', 'vimu']}, voiced=['lavé', 'ravi'], pseudo=['vimo', 'vafi']),   # review p8: five reading items from M20
 # review p7: only words of the story: a frog makes a « vol plané » (vol: vul, nol) and lands on a soft water lily
 # (mou: mo, mi); no cheval or ravi (yesterday's), no vélo alone (read in yesterday's and today's sentences); mur
 # (read in M23 and M25) built
 # review p8: vélo was read yesterday (in M26's sentence) and mou twice already: Momo is read with voices (spaced, M9)
 # and the sentence says how he came (« Momo a roulé jusqu'au lac »)
 M(27, 'TRANSFER', "Les grenouilles du lac", words=['vol', 'Momo'], vfoils={'vol': ['vul', 'nol'], 'Momo': ['mamo', 'momu']}, voiced=['vol', 'Momo'],
   story=['Momo a roulé.'], build=['mou'], pseudo=['vuri', 'vicho', 'somou', 'mofé'],   # review p9: the soft water lily (mur built in M25)
   oral=('rime', None, ['chou', 'loup', 'nuage', 'roue', 'lit']), oral2=('phrase', None, ['Les grenouilles coassent.'])),
 # review p7: the book reads world 2 again: each page is a sentence read in M15-M27 or what today's story tells (the
 # soft cabbage becomes a salty soup, and it is all gone); salé and Nina built (not vélo, read yesterday)
 M(28, 'BOOK', "Livre 2 : Le chou de la forêt", words=['chou', 'salé', 'Nono'], build=['salé', 'ravi'], voiced=['chou', 'salé'],   # review p8: salé read with voices (roulé was in M27's sentence); p9: ravi (M26), Nina is on a page now
   # review p9: « roulé » three times at most (M22, M23, M27), the two « Le chou est… » pages varied
   story=['Sami a salué.', 'Fifi a filé !', 'Momo a marché.', 'Nina est sur le mur.', 'Le cheval a lavé le vélo.',
          'Le chou est mou et salé.', 'Il est fini !'],
   vfoils={'Nono': ['mono', 'nano'], 'salé': ['solé', 'sulé'], 'chou': ['chu', 'cha']}, pseudo=['vémou'],
   oral=('raconter', None, [])),
]

# Review E1 (C17): gap sentences for the revisions only (et / est chosen in writing): with the four of mission 24, eleven
# different ones, so the same « Momo ___ sur le chou » does not come back in every revision (23 times before). Decodable
# on day 24 (validate.py), recorded with the other new lines (build_runtime: content.missions[23].fwRev).
FW_REV = {24: [('Nina et Nono', 'et', ['est', 'a']), ('Sami et Fifi', 'et', ['est', 'le']), ('Rémi et Lulu', 'et', ['est', 'la']),
               ('Le lama et Lili', 'et', ['est', 'sur']), ('Lulu est sur le mur', 'est', ['et', 'a']),
               ('Nono est sur le fil', 'est', ['et', 'il']), ('Fifi est sur le chou', 'est', ['et', 'le'])]}

