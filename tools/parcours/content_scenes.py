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
