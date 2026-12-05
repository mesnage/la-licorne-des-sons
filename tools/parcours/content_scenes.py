# -*- coding: utf-8 -*-
"""Scenes for « Lis la phrase, puis touche l'image qui va avec » (F8P), missions 15-30.

Review p1: with one picture for the sentence's last noun and three unrelated objects, the child only read that noun.
Each scene shows who and what happens (two or three pictures side by side); each foil changes ONE word of the
sentence (another character, another action or another place), so only reading the whole sentence finds the scene.
A sentence without a scene is read with the three voices (F8) in missions 1-30.
"""
# Review p4: picture choices chosen by the reviewers for « lis le mot, touche l'image » (F4), used wherever the word is
# shown by picture: « mur » among the sea (only the vowel differs) and a fly, not a mirror (not nameable); « lama »
# among a rabbit and a lion (both start like it), in the book of mission 14
PIC_FOILS = {'mur': ['mer', 'mouche'], 'lama': ['lapin', 'lion'],
             # review p5: no panda next to Papa Ours (a panda is a bear too): papa among a lama and a pizza (p…a)
             'papa': ['lama', 'pizza']}
RIT, LIT, MAL, RAVI, TRISTE, PAPI = '😂', '📖', '🤕', '😄', '😢', '🐻👓'


def _stack(top, bottom, under):
    """Review p7: « sous » / « sur » cannot be shown by pictures side by side: two emoji stacked in a small inline SVG
    (shown like an emoji, css svg.p-drawn). `under`: the bottom one is half hidden under the top one (« sous le chou »);
    otherwise the top one sits on the bottom one (« sur le chou »)."""
    t = '<text x="32" y="{y}" font-size="{f}" text-anchor="middle" dominant-baseline="middle">{e}</text>'
    body = (t.format(y=46, f=26, e=bottom) + t.format(y=26, f=40, e=top)) if under else (t.format(y=44, f=34, e=bottom) + t.format(y=18, f=26, e=top))
    return '<svg class="p-drawn" viewBox="0 0 64 64" aria-hidden="true">' + body + '</svg>'
from stories_v2 import DRAWN   # round 2: drawn pictures where no old-iPad-safe emoji exists

SCENES = {
    'Sami a ri.': ('🐍' + RIT, ['🐍' + LIT, '🐜' + RIT]),
    'Fifi a ri.': ('🐜' + RIT, ['🐜' + LIT, '🦔' + RIT]),
    'Nono a ri !': ('🦔' + RIT, ['🦔' + LIT, '🦉' + RIT]),
    # review p4: no horse or bike in a scene before mission 26 brings them (a sheep, a stone)
    'Le lama a mal.': ('🦙' + MAL, ['🦙' + RIT, '🐑' + MAL]),
    'Nono a lu.': ('🦔' + LIT, ['🦔' + RIT, '🦉' + LIT]),
    'Nina a lu.': ('🦉' + LIT, ['🦉' + RIT, '🦔' + LIT]),
    # review p5: the sentences say the day's story: Nono ate all the strawberries (an empty plate), Lulu reads the message
    'Nono a fini !': ('🦔🍽️', ['🦔' + LIT, '🦉🍽️']),
    'Lulu a lu.': ('🧸' + LIT, ['🧸' + RIT, '🦉' + LIT]),
    'Momo et Lulu !': ('🐤🧸', ['🐤🐞', '🦔🧸']),
    'Momo a marché.': ('🐤🚶', ['🐤' + RIT, '🦔🚶']),
    'Le chou a roulé.': ('🥬⤵️', ['🪨⤵️', '🥬' + RIT]),
    # review p5: 🟫 could not be named: the ground is grass (🌱); the foil changes the place (into the water, 🌊)
    'Le chou a roulé sur le sol.': ('🥬⤵️🌱', ['🐺⤵️🌱', '🥬⤵️🌊']),
    'Le cheval a lavé le vélo.': ('🐴🧼🚲', ['🦙🧼🚲', '🐴🧼🥬']),
    'Lulu a lu et Momo a ri.': ('🧸' + LIT + ' 🐤' + RIT, ['🧸' + LIT + ' 🦔' + RIT, '🧸' + RIT + ' 🐤' + RIT]),
    # review p6: M25, Lulu reads the message twice (« a ri » twice a world); M29, Papa Ours misses his fish
    'Lulu a lu et relu.': ('🧸' + LIT + LIT, ['🐞' + LIT + LIT, '🧸' + RIT + LIT]),
    # review p7: no bear with glasses before Papi Ours comes (M30): the otter who brought Paillette fishes instead
    'Papa a loupé !': ('🐻💦', ['🐻🐟😋', '🦦🐟💦']),   # review p8: only « loupé » tells the splash from the caught fish
    # review p7: Lulu rolls onto the cabbage (M23: sur, and sous in a foil), Nina on the old wall (M25)
    'Lulu a roulé sur le chou.': (_stack('🧸', '🥬', False), [_stack('🥬', '🧸', True), _stack('🐺', '🥬', False)]),
    'Nina est sur le mur.': ('🦉🧱', ['🦔🧱', '🦉🌳']),
    'Momo est sur le vélo.': ('🐤🚲', ['🧸🚲', '🐤🥬']),
    'Papa est sur le vélo.': ('🐻🚲', ['🐤🚲', '🐻🥬']),
    # review p3: Papi Ours is a bear with glasses (👴 showed a man); Papa Ours is the bear without them
    'Papi a ri.': (PAPI + RIT, [PAPI + LIT, '🐻' + RIT]),
    'Papi a lu.': (PAPI + LIT, [PAPI + RIT, '🐻' + LIT]),
    'Papa a ri.': ('🐻' + RIT, ['🐻' + LIT, '🐤' + RIT]),
}

# Review E1 (B9, missions 31-100): from world 3 a sentence read with pictures is ALWAYS a scene. The single-word foils
# (« La girafe mange une orange » -> arbre, brosse) could be answered by reading one noun: each scene below shows who,
# what and where, and each foil changes ONE element of the sentence (who, what, where or how many), as in worlds 1-2.
# A sentence that cannot be drawn this way has no entry: it is read with the three voices (or alone), never with
# single-word pictures (session.js f8p).
S, U = (lambda top, bottom: _stack(top, bottom, False)), (lambda top, bottom: _stack(top, bottom, True))
SCENES.update({
    'Le tutu est pour Fifi.': ('🐜🩰', ['🐤🩰', '🐜🎩']),
    'Une vache est sur la lune.': (S('🐄', '🌙'), [S('🐑', '🌙'), S('🐄', '☁️')]),
    'Une mouche est sur la tarte.': (S('🪰', '🥧'), [S('🐝', '🥧'), S('🪰', '🍈')]),
    'Le chaton est sur le melon.': (S('🐱', '🍈'), [S('🐶', '🍈'), S('🐱', '🥬')]),
    'Un lion a vu un mouton.': ('🦁👀🐑', ['🦁👀🐄', '🐑👀🦁']),
    'Julie a une jolie jupe.': ('🦦👗', ['🦦🎩', '🐄👗']),
    'Une plume est sur le livre.': (S('🪶', '📖'), [S('🍂', '📖'), S('🪶', '🪨')]),
    'Le mouton est malade.': ('🐑🤒', ['🐑😄', '🦁🤒']),
    'Le lion a dormi sur une dune.': ('🦁💤🏜️', ['🐑💤🏜️', '🦁💤🌊']),
    'Le pantalon de maman est sur le mouton.': (S('👖', '🐑'), [S('👖', '🐄'), S('🧦', '🐑')]),
    'Momo est sur le canapé avec Lulu.': (S('🐤🧸', '🛋️'), [S('🐤🐞', '🛋️'), S('🐤🧸', '🛏️')]),
    'Le cochon a caché le café.': ('🐷🙈☕', ['🐷🙈🍪', '🐮🙈☕']),
    'Un lapin a couru sur le chemin.': ('🐰💨', ['🐰💤', '🦔💨']),
    'Le lutin a vu un lapin.': ('🧝👀🐰', ['🧝👀🦊', '🐰👀🧝']),
    'Le lapin a filé sur le chemin.': ('🐰💨', ['🐰💤', '🧝💨']),
    'Le bébé a une banane.': ('👶🍌', ['👶🍎', '🐻🍌']),
    'Le bébé a un dé et une banane.': ('👶🎲🍌', ['👶🎲🍎', '👶🎈🍌']),
    'Le crocodile a une cravate.': ('🐊👔', ['🐊🎩', '🐸👔']),
    'Le petit chat dort sur le tapis.': ('🐱💤', ['🐱🍽️', '🐭💤']),
    # the examples of the science report (M54): how many, and where
    'Les lapins sont dans la cabane.': ('🐰🐰🛖', ['🐰🛖', S('🐰🐰', '🛖')]),
    'Des lapins sont sous les lits.': (U('🛏️', '🐰🐰'), [S('🐰🐰', '🛏️'), U('🛏️', '🐺')]),
    'Les souris sont sur le canapé.': (S('🐭🐭', '🛋️'), [S('🐭', '🛋️'), S('🐭🐭', '🛏️')]),
    'Le tigre a un grand gant.': ('🐯🧤', ['🐯🧦', '🦁🧤']),
    "C'est un moustique !": ('🦟', ['🐝', '🪰']),
    'Le roi a une voiture noire.': ('🦉👑🚗', ['🦉👑🚲', '🐐🚗']),
    'Trois rois sont dans la voiture.': ('👑👑👑🚗', ['👑🚗', '👑👑👑🚲']),
    'La chèvre est à la fête.': ('🐐🎉', ['🐐💤', '🐄🎉']),
    'Le père de Momo a une crêpe sur la tête.': (S('🥞', '🦆'), [S('🥞', '🐤'), S('🎩', '🦆')]),
    # round 2: drawn pearls and spade (📿 is a rosary, 🪏 is Unicode 16: stories_v2.DRAWN)
    'Elle a une belle perle.': ('👩' + DRAWN['perle'], ['👩' + DRAWN['pelle'], '👩🍐']),
    'Elle a une pelle et une balle.': ('🐢' + DRAWN['pelle'] + '⚽', ['🐢🍎⚽', '🐢' + DRAWN['pelle'] + '🥕']),
    'Elle va à la mer.': ('🐢➡️🌊', ['🐢➡️⛰️', '🦀➡️🌊']),
    'Le serpent entre dans la tente.': ('🐍➡️⛺', ['🐍➡️🏠', '🦊➡️⛺']),
    'Le vent souffle sur la tente.': ('🌬️⛺', ['🌬️🏠', '☀️⛺']),
    'Les enfants ont froid.': ('🧒🧒🥶', ['🧒🥶', '🧒🧒🥵']),
    'Un enfant a perdu une dent.': ('🧒🦷', ['🧒🪙', '🐭🦷']),
    'La reine aime le lait.': ('👸🥛', ['👸🍵', '🤴🥛']),
    'Le roi a un beau chapeau.': ('🤴🎩', ['🤴🧣', '👸🎩']),
    "Le bateau est sur l'eau.": ('⛵🌊', ['⛵🏖️', '🦆🌊']),
    'Un oiseau est sur la maison.': (S('🐦', '🏠'), [S('🐦', '🌳'), S('🐱', '🏠')]),
    'Le poisson est dans la casserole !': ('🐟🍲', ['🐟☕', '🦐🍲']),
    'Le garçon a une glace à la cerise.': ('👦🍦🍒', ['👦🍦🍋', '👧🍦🍒']),
    'Merci pour la glace au citron !': ('🍦🍋', ['🍦🍒', '🥧🍋']),
    'La girafe mange une orange.': ('🦒🍊', ['🦒🍌', '🐘🍊']),
    'Il neige sur la plage.': ('❄️🏖️', ['☀️🏖️', '❄️⛰️']),
    'La girafe a un manteau rouge.': ('🦒🧥', ['🦒🧣', '🐘🧥']),
    'Le feu est dans le livre.': ('📖🔥', ['📖🎲', '🛏️🔥']),
    'Momo va chez le boulanger.': ('🐤➡️🥖', ['🧸➡️🥖', '🐤➡️🍦']),
    'Il veut un gâteau.': ('🐤💭🎂', ['🐤💭🍞', '🐤💭🍦']),
    'Lundi, un chat brun a dormi.': ('🐱💤', ['🐱🍽️', '🐶💤']),
    'Un agneau mignon est sur la montagne.': (S('🐑', '⛰️'), [S('🐐', '⛰️'), S('🐑', '🏠')]),
    "L'araignée a gagné la course.": ('🕷️🏅', ['🐢🏅', '🕷️😢']),
    'La chenille est sur la quille.': (S('🐛', '🎳'), [U('🎳', '🐛'), S('🐝', '🎳')]),
    'La famille de la grenouille dort au soleil.': ('🐸🐸💤☀️', ['🐸🐸💤🌙', '🐝🐝💤☀️']),
    'La fille a trouvé une bille sous la feuille.': ('👧🔵🍃', ['👧🔑🍃', '👧🔵🌸']),
    'Mon copain a du pain dans la main.': ('✋🍞', ['✋🍎', '🦶🍞']),
    'Le pompier joue du tambour dans la chambre.': ('🧑‍🚒🥁', ['🧑‍🚒🎺', '👸🥁']),
    'Le train passe.': ('🚂💨', ['🚂💤', '🚗💨']),
    'Le pompier a mal à la jambe.': ('🧑‍🚒🦵🤕', ['🧑‍🚒✋🤕', '🧑‍🚒🦵😄']),
    'Un éléphant téléphone à un dauphin.': ('🐘📞🐬', ['🐘📞🐟', '🐬📞🐘']),
    'Il est bien caché dans le foin.': ('🐶🌾', ['🐶🛏️', '🐱🌾']),
    # review E1 (A4): -ent is tested by one or several (the cats of the ball, the children who sing)
    'Les chats mangent.': ('🐱🐱🍽️', ['🐱🍽️', '🐱🐱🎶']),
    'Le chat mange.': ('🐱🍽️', ['🐱🐱🍽️', '🐱🎶']),
    'Les enfants chantent.': ('🧒🧒🎶', ['🧒🎶', '🧒🧒💃']),
    # review E1 (A7): M97 #20 « Elle est dans un livre ? »: the letter in the book (the letter alone was a valid answer);
    # M98: the page AND its place on every scene (one item showed the page, the next the river)
    'Le roi a perdu une lettre.': ('🤴✉️❓', ['🤴🎩❓', '👸✉️❓']),
    'Il la cherche dans le château.': ('🤴🔍🏰', ['🤴🔍🏠', '👸🔍🏰']),
    'Elle est dans un livre ?': ('✉️📖', ['✉️🧺', '🔑📖']),
    'Le chien a trouvé la lettre.': ('🐶✉️', ['🐱✉️', '🐶🦴']),
    'Le roi est ravi.': ('🤴😄', ['🤴😢', '👸😄']),
    'Le vent a pris les pages.': ('🌬️📄📄', ['🌬️🍂🍂', '🐶📄📄']),
    'Une page est dans la prairie.': ('📄🌼', ['📄🏞️', '📄⛰️']),
    'Une page est dans la rivière.': ('📄🏞️', ['📄🌼', '📄⛰️']),
    'Une page est sur la montagne.': (S('📄', '⛰️'), [S('📄', '🌼'), S('📄', '🏞️')]),
    'Le soir, ils ont toutes les pages.': ('🌙📄📄📄', ['☀️📄📄📄', '🌙🍎🍎🍎']),
})
