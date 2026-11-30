# -*- coding: utf-8 -*-
"""Scenes for « Lis la phrase, puis touche l'image qui va avec » (F8P), missions 15-30.

Review p1: with one picture for the sentence's last noun and three unrelated objects, the child only read that noun.
Each scene shows who and what happens (two or three pictures side by side); each foil changes ONE word of the
sentence (another character, another action or another place), so only reading the whole sentence finds the scene.
A sentence without a scene is read with the three voices (F8) in missions 1-30.
"""
RIT, LIT, MAL, RAVI, TRISTE, PAPI = '😂', '📖', '🤕', '😄', '😢', '🐻👓'
SCENES = {
    'Sami a ri.': ('🐍' + RIT, ['🐍' + LIT, '🐜' + RIT]),
    'Fifi a ri.': ('🐜' + RIT, ['🐜' + LIT, '🦔' + RIT]),
    'Fifi a sali.': ('🐜🟫', ['🐜' + RIT, '🐍🟫']),
    'Nono a ri !': ('🦔' + RIT, ['🦔' + LIT, '🦉' + RIT]),
    'Le lama a mal.': ('🦙' + MAL, ['🦙' + RIT, '🐴' + MAL]),
    'Nono a lu.': ('🦔' + LIT, ['🦔' + RIT, '🦉' + LIT]),
    'Nina a lu.': ('🦉' + LIT, ['🦉' + RIT, '🦔' + LIT]),
    'Momo et Lulu !': ('🐤🧸', ['🐤🐞', '🦔🧸']),
    'Momo a marché.': ('🐤🚶', ['🐤' + RIT, '🦔🚶']),
    'Le chou a roulé.': ('🥬⤵️', ['🚲⤵️', '🥬' + RIT]),
    'Le chou a roulé sur le sol.': ('🥬⤵️🟫', ['🐺⤵️🟫', '🥬⤵️🪣']),
    'Le cheval a lavé le vélo.': ('🐴🧼🚲', ['🦙🧼🚲', '🐴🧼🥬']),
    'Le chou est mou et Momo a ri.': ('🥬 🐤' + RIT, ['🥬 🐤' + LIT, '🥬 🦔' + RIT]),
    'Momo est sur le vélo.': ('🐤🚲', ['🧸🚲', '🐤🥬']),
    'Papa est sur le vélo.': ('🐻🚲', ['🐤🚲', '🐻🥬']),
    # review p3: Papi Ours is a bear with glasses (👴 showed a man); Papa Ours is the bear without them
    'Papi a ri.': (PAPI + RIT, [PAPI + LIT, '🐻' + RIT]),
    'Papi a lu.': (PAPI + LIT, [PAPI + RIT, '🐻' + LIT]),
    'Papa a ri.': ('🐻' + RIT, ['🐻' + LIT, '🐤' + RIT]),
}
