import json, sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
d = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'parcours-v3.json'))
M = {m['day']: m for m in d['missions']}
LABEL = {'e_schwa': 'e (le, me, ne, se)', 'e_silent': 'e muet final', 'CL1': 'pl pr tr fl fr vr', 'CL2': 'bl br cl cr dr',
         'CL3': 'gl gr', 'silent_final': 'lettres muettes finales (t, d, s, x) et pluriel -s', 'e_closed': 'e = /è/ (mer, elle) et lettres doubles',
         'double': None, 's_z': 's = /z/ entre voyelles, ss', 'ss': None, 'c_soft': 'c doux (ce, ci), ç', 'ç': None,
         'g_soft': 'g doux (ge, gi)', 'er_final': 'er, ez finaux', 'ez_final': None, 'ai': 'ai, ei', 'ei': None,
         'ain': 'ain, ein', 'ein': None, 'oin': 'oin, ien', 'ien': None, 'm_nasal': 'm devant p, b (am, om, em, im)',
         'ent_verb': '-ent des verbes (ils chantent)', 'è': 'è, ê', 'ê': None, 'un': 'un (variantes régionales acceptées)',
         'g': 'g dur (ga, go, gu)', 'c': 'c dur (ca, co, cu)', 'ill': 'ill, ail, eil'}
def lab(k): return LABEL.get(k, k)
by_day = {}
for k, v in d['skills'].items():
    if lab(k): by_day.setdefault(v, []).append(lab(k))
for w, day in d['function_words'].items():
    by_day.setdefault(day, []).append(f'*{w}* (mot-outil)')
ORAL = ['Syllabes, premier son, rimes', 'Dernier son, enlever une syllabe', 'Enlever ou changer un son',
        'Fusion orale de 3–4 sons', 'Qui fait quoi : phrases orales', 'Raconter avec des images', 'Raconter, inférer']
rows = []
for w in d['worlds']:
    ds = w['missions']
    new = ' · '.join(f"D{x} {', '.join(by_day[x])}" for x in ds if x in by_day)
    sample = ' · '.join(f"« {M[x]['story'][0]} »" for x in ds if M[x]['story'] and M[x]['kind'] == 'NEW')[:0]
    words = ['ami, mur, lama, Momo', 'chou, vélo, cheval, fini', 'lune, mouton, tulipe, jupe, plume', 'maman, lapin, banane, crabe, chat', 'tigre, roi, fête, pomme, enfant', 'maison, bateau, girafe, glace, feu', 'montagne, abeille, pain, lampe, éléphant, chien'][w['n']-1]
    rows.append(f"| {w['n']} {w['title']} ({ds[0]}–{ds[-1]}) | {new} | {ORAL[w['n']-1]} | {words} |")
seq = "| Monde (missions) | Nouveaux sons et règles, par mission | Jeu d'oreille | Exemples de mots |\n| --- | --- | --- | --- |\n" + '\n'.join(rows)
open(os.path.join(OUT, 'seq.md'), 'w').write(seq)

def cat(wn):
    w = d['worlds'][wn]
    out = [f"# Monde {w['n']} — {w['title']} (missions {w['missions'][0]}–{w['missions'][-1]})", '',
           "Lecture : **Mots à lire** et **Texte lu par l'enfant** passent le validateur pour la mission indiquée. "
           "Le *narrateur* peut tout dire. Les mots de licorne et les tuiles intruses sont gelés dans le JSON, en attente de revue.", '',
           "| Mission | Nouveau / consigne modèle | Mots à lire | Mots de licorne | Dictée (intrus) | Texte lu par l'enfant |", "| --- | --- | --- | --- | --- | --- |"]
    for x in w['missions']:
        m = M[x]
        model = (m['model'] or '—').replace('|', '/')
        build = '; '.join(f"{b['word'].rstrip('+')}" + (f" (+{', '.join(b['distractors'])})" if b['distractors'] else '') for b in m['build']) or '—'
        story = ' '.join(s.replace('+', '') for s in m['story']) or '— (narration seulement)'
        out.append(f"| **D{x:03d}** {m['title']} · {m['kind']} | {model} | {', '.join(t.rstrip('+') for t in m['words']) or '—'} | {', '.join(m['pseudo']) or '—'} | {build} | {story} |")
    out += ['', "| Mission | Jeu d'oreille | Histoire narrée | Question → réponse (images leurres) | Mot du jour | À la maison |", '| --- | --- | --- | --- | --- | --- |']
    for x in w['missions']:
        m = M[x]
        o = m['oral']
        oral = f"{o[0]}" + (f" /{o[1]}/" if o[1] else '') + (f" : {', '.join(o[2])}" if o[2] else '')
        v = f"*{m['vocab'][0]}* : {m['vocab'][1]}" if m['vocab'] else '—'
        out.append(f"| D{x:03d} | {oral} | {m['narr'].replace('[Paillette]', 'Paillette')} | {m['q']} → **{m['a']}** ({' / '.join(m['foils'])}) | {v} | {m['home']} |")
    return '\n'.join(out)
for i in range(7):
    open(os.path.join(OUT, f'cat{i+1}.md'), 'w').write(cat(i))
h = d['heldout']
t = ["# Tests de lecture hors jeu", "", "Ces mots ne sont jamais montrés dans le jeu. Un adulte les fait lire à voix haute et coche juste ou faux. Il ne donne pas d'aide.", "",
     "| Test | Quand | Vrais mots | Mots de licorne |", "| --- | --- | --- | --- |",
     f"| H1 | {h['H1']['when']} | {', '.join(h['H1']['real'])} | {', '.join(h['H1']['invented'])} |",
     f"| H7 | {h['H7']['when']} | {', '.join(h['H7']['real'])} | {', '.join(h['H7']['invented'])} |", "",
     "**Texte du test H7 :** " + ' '.join(h['H7']['text']), "", "**Questions :** " + ' · '.join(f"{q} → {a}" for q, a in h['H7']['questions'])]
open(os.path.join(OUT, 'tests.md'), 'w').write('\n'.join(t))
print(seq); print(len(cat(0)), len(cat(6)))
