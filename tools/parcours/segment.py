"""French grapheme segmenter + skill tagging for the Paillette parcours (v3).

segment(word) -> list of (letters, skill_id). Rules are deliberately conservative: anything the
rules cannot classify returns skill 'UNKNOWN' so the validator rejects it instead of guessing.
"""
import re, unicodedata

VOWELS = set("aeiouyéèêàâîôûë")

# skill -> mission where it becomes available (single source of truth, mirrors the plan table)
SKILL_DAY = {
    # review p3: three correspondences at most in each block of five missions of 1-30 (3/3/3/3/3/2)
    # World 1
    'a': 1, 'i': 2, 'l': 3, 'r': 6, 'o': 7, 'm': 9, 'é': 11, 'u': 12,
    # World 2
    's': 15, 'f': 16, 'n': 18, 'e_schwa': 19, 'ch': 21, 'ou': 22, 'v': 26,
    # World 3
    'p': 29, 't': 31, 'e_silent': 33, 'on': 35, 'j': 37, 'CL1': 38, 'd': 39,
    # World 4
    'an': 43, 'c': 45, 'in': 47, 'b': 49, 'CL2': 51, 'silent_final': 53,
    # World 5
    'g': 57, 'CL3': 57, 'qu': 58, 'oi': 59, 'è': 61, 'ê': 61, 'e_closed': 63, 'double': 63, 'au': 65, 'en': 67,
    # World 6
    'ai': 71, 'ei': 71, 'eau': 73, 's_z': 75, 'ss': 75, 'c_soft': 77, 'ç': 77, 'g_soft': 79, 'eu': 81,
    'er_final': 82, 'ez_final': 82,
    # World 7
    # review E1 (A3): « ille » after a consonant (fille: i + [j]) on 88, then ail, eil, euil, ouil as single units on 89
    'un': 85, 'gn': 86, 'ille': 88, 'ail': 89, 'eil': 89, 'euil': 89, 'ouil': 89, 'ain': 91, 'ein': 91, 'm_nasal': 92,
    'ph': 94, 'oin': 95, 'ien': 95, 'ent_verb': 96,
}
CL1 = {'pl', 'pr', 'tr', 'fl', 'fr', 'vr'}
CL2 = {'bl', 'br', 'cl', 'cr', 'dr'}
CL3 = {'gl', 'gr'}

# Fables Phase 0 (3 Dec, committee reports /home/claude/fables/*.md): spellings the path does NOT teach (yet) now have a
# name instead of a guess, so the check is honest. « boeuf » was read o + eu (decodable on 81, wrong), « maître » ma-i
# (38, wrong: « aî » is the ai of 71), « filet » / « hiver » / « haut » were UNKNOWN without saying why. These skills
# have no SKILL_DAY: a word with one of them is never decodable (999) until a mission or a note teaches it; their tiles
# say nothing either (tile_ph None, as before), so no picture pool, foil or invented word changes. NOTE_PROPOSAL is the
# day a note COULD teach each one (an owner decision, BIBLE.md); planned_day() uses it for planning only, never the
# validator.
PENDING_SKILLS = {'oe_u': '2', 'oe': None, 'et_final': 'E', 'h_muet': None}
NOTE_PROPOSAL = {'oe_u': 91, 'et_final': 82, 'h_muet': 99}

# Function words taught as whole units (exceptions) before they are decodable.
FUNCTION_WORDS = {'et': 24, 'est': 24, 'un': 36, 'les': 54, 'des': 54, "c'est": 55, 'dans': 54, 'avec': 45}   # review E1: c'est on 55
# Fables (owner, 4 Dec 2026): « bœuf » is read in fable 10 after a short « œu = eu » note (content_w5_w7.NOTES[92], the
# first sentence that reads it). Taught as this one whole word, like the exceptions above: putting `oe_u` in SKILL_DAY
# instead would make build_runtime.py offer an F1 grapheme card labelled « oe_u » in every wake-up from that day (its
# card map has no entry for it), and would drill « œu » as a spelling of /eu/, more than the owner's short note.
FUNCTION_WORDS['bœuf'] = 92
FUNCTION_WORDS['sœur'] = 92   # Fables F1 (science review r1): a second word with « œu », named by the note, read in M94
# words whose pronunciation the rules get wrong: explicit segmentation
OVERRIDES = {
    'mer': [('m', 'm'), ('e', 'e_closed'), ('r', 'r')],
    'fer': [('f', 'f'), ('e', 'e_closed'), ('r', 'r')],
    'ver': [('v', 'v'), ('e', 'e_closed'), ('r', 'r')],
    # hiver: silent h (never taught), then i-v-è-r like « fier » / « mer » (« er » here is not the é of « dîner »)
    'hiver': [('h', 'h_muet'), ('i', 'i'), ('v', 'v'), ('e', 'e_closed'), ('r', 'r')],
    'fier': [('f', 'f'), ('i', 'i'), ('e', 'e_closed'), ('r', 'r')],
    'sel': [('s', 's'), ('e', 'e_closed'), ('l', 'l')],
    'ciel': [('c', 'c_soft'), ('i', 'i'), ('e', 'e_closed'), ('l', 'l')],
    'loup': [('l', 'l'), ('ou', 'ou'), ('p', 'silent_final')],
    'drap': [('d', 'd'), ('r', 'r'), ('a', 'a'), ('p', 'silent_final'), ('', 'CL2')],
    'sirop': [('s', 's'), ('i', 'i'), ('r', 'r'), ('o', 'o'), ('p', 'silent_final')],
    'ours': [('ou', 'ou'), ('r', 'r'), ('s', 's')],
    'temps': [('t', 't'), ('em', 'm_nasal'), ('p', 'silent_final'), ('s', 'silent_final')],
    'igloo': [('i', 'i'), ('g', 'g'), ('l', 'l'), ('oo', 'ou'), ('', 'CL3')],
    'femme': None, 'monsieur': None, 'ville': None, 'mille': None,
    # function words read as whole units: one tile per sound, the silent letters inside the tile that sounds
    # (« et » = /é/, « est » = /è/, « les » = l + /é/); never a letter shown as silent when it is the sound
    'et': [('et', 'FW:et')], 'est': [('est', 'FW:est')], "c'est": [("c'", 'c_soft'), ('est', 'FW:est')],
    'les': [('l', 'l'), ('es', 'FW:les')], 'des': [('d', 'd'), ('es', 'FW:des')],
}
# verbs whose final -ent is silent (3rd person plural) are marked with a trailing '+' in content: "chantent+"


def strip(w):
    return w.lower().strip(".,!?;:«»\"")


def segment(word):
    raw = word
    verb3pl = word.endswith('+')
    w = strip(word.rstrip('+'))
    if w in OVERRIDES:
        return OVERRIDES[w] or [(w, 'UNKNOWN')]
    if w.startswith(("l'", "d'")):
        return [(w[0], w[0] if w[0] == 'l' else 'd')] + segment(w[2:])
    out = []
    i, n = 0, len(w)

    def nxt(k=0):
        return w[i + k] if i + k < n else ''

    def is_v(ch):
        return ch in VOWELS

    while i < n:
        rest = w[i:]
        prev = w[i - 1] if i else ''
        # verb ending -ent
        if verb3pl and rest == 'ent':
            out.append(('ent', 'ent_verb')); break
        # Fables Phase 0: spellings not taught yet get their own name (PENDING_SKILLS), never a wrong reading
        if rest.startswith(('œu', 'oeu')):                 # bœuf, cœur, sœur, nœud, œuf (« boeuf » without the ligature)
            g = 'œu' if rest.startswith('œu') else 'oeu'
            out.append((g, 'oe_u')); i += len(g); continue
        if rest.startswith('œ'):                           # œil
            out.append(('œ', 'oe')); i += 1; continue
        if rest[:2] == 'aî':                               # maître, chaîne: the « ai » of 71 with a hat, not a + i
            out.append(('aî', 'ai')); i += 2; continue
        if rest == 'et' and i >= 1:                        # filet, poulet, jouet: « et » at the end says è, t silent
            out.append(('et', 'et_final')); break
        if w[i] == 'h' and (i == 0 or prev == 't'):        # hibou, haut, herbe, thé: h says nothing
            out.append(('h', 'h_muet')); i += 1; continue
        # nasal candidates (not followed by vowel or by same nasal consonant)
        def nasal(g, skill, extra_ok=True):
            j = i + len(g)
            after = w[j] if j < n else ''
            if after and (is_v(after) or after in 'nm'):
                return False
            return extra_ok
        took = False
        for g, sk in (('eau', 'eau'), ('ain', 'ain'), ('ein', 'ein'), ('aim', 'ain'), ('eim', 'ein'), ('oin', 'oin')):   # Fables F1: faim = f + aim (/ɛ̃/), never f + ai + m
            if rest.startswith(g) and (g == 'eau' or nasal(g, sk)):
                out.append((g, sk)); i += len(g); took = True; break
        if took: continue
        if rest.startswith('ien') and nasal('ien', 'ien'):
            out.append(('ien', 'ien')); i += 3; continue
        # review E1 (A3): one tile for each unit, the same as the card and the model: « ouill » / « euill » (grenouille,
        # feuille), « aill » / « eill » (paille, abeille), « ail » / « eil » at the end (travail, soleil); « ille » after a
        # consonant (fille, bille: i + [j], one tile with its silent e)
        if rest.startswith(('ouill', 'euill')) or rest in ('ouil', 'euil'):
            g = rest[:5] if rest.startswith(('ouill', 'euill')) else rest
            out.append((g, g[:2] + 'il')); i += len(g); continue
        if rest[:4] in ('aill', 'eill') or rest in ('ail', 'eil'):  # ail(le), eil(le) = one unit
            g = rest[:4] if rest[:4] in ('aill', 'eill') else rest
            out.append((g, g[0] + 'il')); i += len(g); continue
        if rest.startswith('ille') and prev and (not is_v(prev) or w[i - 2:i] == 'qu'):  # fille, bille, quille
            out.append(('ille', 'ille')); i += 4; continue
        if rest[:2] in ('oû', 'où'):      # goûter, où: the accent sits on the u of « ou »
            out.append((rest[:2], 'ou')); i += 2; continue
        two = rest[:2]
        if two == 'um' and i + 2 == n:   # parfum: « um » at the end sounds like « un »
            out.append(('um', 'un')); i += 2; continue
        if two in ('ch', 'ph', 'gn', 'qu', 'ou', 'oi', 'au', 'ai', 'ei', 'eu', 'ss'):
            out.append((two, two)); i += 2; continue
        if two in ('on', 'an', 'en', 'in', 'un') and nasal(two, two):
            out.append((two, two)); i += 2; continue
        if two in ('am', 'om', 'em', 'im') and nxt(2) in ('p', 'b'):
            out.append((two, 'm_nasal')); i += 2; continue
        if (two == 'er' and i + 2 == n and n > 3) or (two == 'ez' and i + 2 == n):
            out.append((two, two + '_final')); i += 2; continue
        if two in ('ll', 'mm', 'nn', 'tt', 'pp', 'rr', 'ff') :
            out.append((two, 'double')); i += 2; continue
        ch = w[i]
        if ch in 'aiouàâîôû':
            out.append((ch, {'à': 'a', 'â': 'a', 'î': 'i', 'ô': 'o', 'û': 'u'}.get(ch, ch))); i += 1; continue
        if ch in 'éèê':
            out.append((ch, ch)); i += 1; continue
        if ch == 'ç':
            out.append((ch, 'ç')); i += 1; continue
        if ch == 'e':
            last = i == n - 1
            if last:
                # monosyllable C(C)e = schwa (le, je, que, de); else silent
                cons_before = all(not is_v(c) for c in w[:i]) and i > 0
                if cons_before or w in ('que',):
                    out.append(('e', 'e_schwa'))
                elif prev and (not is_v(prev) or prev in 'iuéo'):
                    out.append(('e', 'e_silent'))
                else:
                    out.append(('e', 'UNKNOWN'))
                i += 1; continue
            if w[i:] in ('es',) and i > 0:
                if all(not is_v(c) for c in w[:i]):  # les, des, mes: handled as function words
                    out.append(('es', 'UNKNOWN')); i += 2; continue
                out.append(('e', 'e_silent')); out.append(('s', 'silent_final')); i += 2; continue
            # inside a word
            a1, a2 = nxt(1), nxt(2)
            if a1 and not is_v(a1) and (a2 == '' or (a2 and not is_v(a2) and (a1 + a2) not in CL1 | CL2 | CL3 | {'ch', 'ph', 'gn'})):
                # closed syllable: e + consonant + (end or consonant)
                if a1 == a2:
                    out.append(('e', 'e_closed'))
                elif a2 == '' and a1 in 'cflr':
                    out.append(('e', 'e_closed'))
                elif a2 == '':
                    out.append(('e', 'UNKNOWN'))
                else:
                    out.append(('e', 'e_closed'))
            else:
                out.append(('e', 'e_schwa'))
            i += 1; continue
        # consonants
        if ch == 's':
            if prev and is_v(prev) and nxt(1) and is_v(nxt(1)):
                out.append(('s', 's_z'))
            elif i == n - 1 and n > 2:
                out.append(('s', 'silent_final'))
            else:
                out.append(('s', 's'))
            i += 1; continue
        if ch == 'c':
            out.append(('c', 'c_soft' if nxt(1) in ('e', 'i', 'é', 'è', 'ê') else 'c')); i += 1; continue
        if ch == 'g' and i == n - 1 and out and out[-1][1] in ('an', 'en', 'on', 'in', 'oin', 'm_nasal'):   # sang, long, poing
            out.append((ch, 'silent_final')); i += 1; continue
        if ch == 'g':
            out.append(('g', 'g_soft' if nxt(1) in ('e', 'i', 'é', 'è', 'ê') else 'g')); i += 1; continue
        if ch in 'tdx' and (i == n - 1 or (i == n - 2 and w[-1] == 's' and n > 3)):   # chat, chats, enfants
            out.append((ch, 'silent_final')); i += 1; continue
        if ch in 'lrmnfvpbtdj':
            out.append((ch, ch)); i += 1; continue
        out.append((ch, 'UNKNOWN')); i += 1
    # clusters
    tags = []
    for k in range(len(out) - 1):
        pair = out[k][0] + out[k + 1][0]
        if pair in CL1: tags.append('CL1')
        elif pair in CL2: tags.append('CL2')
        elif pair in CL3: tags.append('CL3')
    return out + [('', t) for t in tags]


def skills_of(word):
    w = strip(word.rstrip('+'))
    if w in FUNCTION_WORDS:
        return {'FW:' + w}
    return {sk for _, sk in segment(word)}


def available_day(word):
    """Earliest mission at which the written word is decodable (or 999 if never / unknown)."""
    w = strip(word.rstrip('+'))
    days = []
    if w in FUNCTION_WORDS:
        # a function word is available from its own mission, or earlier if fully decodable
        dec = max((SKILL_DAY.get(sk, 999) for _, sk in segment(w)), default=999)
        return min(FUNCTION_WORDS[w], dec)
    for _, sk in segment(word):
        days.append(SKILL_DAY.get(sk, 999))
    return max(days) if days else 999


def planned_day(word):
    """Planning only (BIBLE.md): the day the word would be decodable if the notes of NOTE_PROPOSAL were added."""
    w = strip(word.rstrip('+'))
    if w in FUNCTION_WORDS:
        return available_day(word)
    days = [SKILL_DAY.get(sk, NOTE_PROPOSAL.get(sk, 999)) for _, sk in segment(word)]
    return max(days) if days else 999


def tiles(word):
    return [g for g, sk in segment(word) if g]


# ---- pronunciation of each tile (phoneme tokens), the single source for tile sounds and sound comparisons
# tokens: a i o y(u) u(ou) e(é) E(è) @(e) 2(eu) O~ A~ E~ j w  b d f g k l m n p R s S(ch) t v z Z(j) J(gn)
SILENT_SKILLS = {'e_silent', 'silent_final', 'ent_verb'}
PH = {
    'a': 'a', 'i': 'i', 'o': 'o', 'au': 'o', 'eau': 'o', 'u': 'y', 'ou': 'u', 'é': 'e', 'er_final': 'e', 'ez_final': 'e',
    'è': 'E', 'ê': 'E', 'ai': 'E', 'ei': 'E', 'e_closed': 'E', 'e_schwa': '@', 'eu': '2', 'on': 'O~', 'an': 'A~',
    'en': 'A~', 'in': 'E~', 'un': 'E~', 'ain': 'E~', 'ein': 'E~',
    'b': 'b', 'c': 'k', 'qu': 'k', 'd': 'd', 'f': 'f', 'ph': 'f', 'g': 'g', 'g_soft': 'Z', 'j': 'Z', 'l': 'l', 'm': 'm',
    'n': 'n', 'p': 'p', 'r': 'R', 's': 's', 'ss': 's', 'c_soft': 's', 'ç': 's', 's_z': 'z', 't': 't', 'v': 'v',
    'ch': 'S', 'gn': 'J', 'FW:et': 'e', 'FW:est': 'E', 'FW:les': 'e', 'FW:des': 'e',
}
ILL_PH = {'ille': ['i', 'j'], 'ail': ['a', 'j'], 'eil': ['E', 'j'], 'euil': ['2', 'j'], 'ouil': ['u', 'j']}
MULTI = {'oi': ['w', 'a'], 'oin': ['w', 'E~'], 'ien': ['j', 'E~']}
NASAL_M = {'am': 'A~', 'em': 'A~', 'om': 'O~', 'im': 'E~'}
VOWEL_PH = {'a', 'i', 'o', 'y', 'u', 'e', 'E', '@', '2', 'O~', 'A~', 'E~'}


def tile_ph(g, sk):
    """Phonemes one tile says (list, [] when silent), or None when the tile cannot be read."""
    if sk in SILENT_SKILLS or sk.startswith('CL') or not g:
        return []
    if sk == 'm_nasal':
        return [NASAL_M[g]]
    if sk == 'double':
        return [PH[g[0]]] if g[0] in PH else None
    if sk in ILL_PH:          # review E1: « ille » = /i/ + /j/; « ail(le) » = /a/ + /j/; « eil(le) » = /è/ + /j/…
        return list(ILL_PH[sk])
    if sk in MULTI:
        return list(MULTI[sk])
    return [PH[sk]] if sk in PH else None


def phonemes(word):
    """Phonemes of a written word as its tiles say them, or None when a tile cannot be read."""
    out = []
    for g, sk in segment(word):
        p = tile_ph(g, sk)
        if p is None:
            return None
        out += p
    return out


def sound_key(ph):
    """Comparison key for « does it sound the same? », cautious about accents: é/è, e/eu and un/in count as the
    same sound (many speakers merge them), so a foil that differs only there is treated as a homophone."""
    if ph is None:
        return None
    m = {'E': 'e', '@': '2'}
    return ' '.join(m.get(p, p) for p in ph)


if __name__ == '__main__':
    for t in ['ami', 'lama', 'Momo', 'banane', 'mouton', 'chantent+', 'fille', 'soleil', 'maison', 'cerise',
              'girafe', 'petit', 'avec', 'mer', 'elle', 'lampe', 'pain', 'chien', 'tulipe', 'les', 'nez', 'laver',
              'poisson', 'garçon', 'tables', 'enfant', 'menton', 'bonbon', "l'ami", 'que', 'le', 'rue', 'joie']:
        print(t, segment(t), available_day(t))
