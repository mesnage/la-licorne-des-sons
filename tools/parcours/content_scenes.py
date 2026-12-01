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
SCENES = {
    'Sami a ri.': ('🐍' + RIT, ['🐍' + LIT, '🐜' + RIT]),
    'Fifi a ri.': ('🐜' + RIT, ['🐜' + LIT, '🦔' + RIT]),
    'Fifi a sali.': ('🐜🟫', ['🐜' + RIT, '🐍🟫']),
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
    'Papa a loupé !': ('🐻🐟💦', ['🐻👓🐟💦', '🐻😂']),
    'Momo est sur le vélo.': ('🐤🚲', ['🧸🚲', '🐤🥬']),
    'Papa est sur le vélo.': ('🐻🚲', ['🐤🚲', '🐻🥬']),
    # review p3: Papi Ours is a bear with glasses (👴 showed a man); Papa Ours is the bear without them
    'Papi a ri.': (PAPI + RIT, [PAPI + LIT, '🐻' + RIT]),
    'Papi a lu.': (PAPI + LIT, [PAPI + RIT, '🐻' + LIT]),
    'Papa a ri.': ('🐻' + RIT, ['🐻' + LIT, '🐤' + RIT]),
}
