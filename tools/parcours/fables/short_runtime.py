"""Compile the two-character edition alongside the complete literary source."""
import hashlib
import json
from pathlib import Path

COUNT = [
    'Lili rit.', 'Momo mime.', 'Paillette saute.', 'Nina chante.', 'Lulu joue.',
    'Lola marche vite.', 'La tortue marche.', 'Le loup court.', 'Le chat dort.',
    'La lune brille.', 'Le lion dort.', 'Le rat marche.', 'Le renard saute.',
    'Le rat dort.', 'Le chat miaule.', 'Le chien joue.', 'La fourmi avance.',
    'Le lapin saute.', 'La cigale chante.', 'Le chien aboie.', 'Le renard court.',
    'Le soleil brille.', 'Le vent souffle.', 'La pluie tombe.', 'Le renard mange.',
    'Le petit rat dort.', 'La tortue marche doucement.', 'Le lion ouvre les yeux.',
]


def compile_short(plan):
    def clip(text):
        key = 'PFS:' + hashlib.sha256(text.encode()).hexdigest()[:18]
        plan.setdefault(key, dict(key=key, text=text, kind='fable', day=day))
        return key

    day = 1
    books = {}
    lines = dict(next=clip('Écoute la suite de ton histoire.'), play=clip('À toi de jouer !'),
                 end=clip('Bravo, tu as terminé cette histoire !'), review=clip('On révise ensemble ?'),
                 green=clip('Bravo, ta pierre est verte !'))
    counts = [dict(a=clip(t), n=len(t.split())) for t in COUNT]
    for book in json.loads(Path(__file__).with_name('courtes.json').read_text(encoding='utf-8')):
        days = {}
        for e in book['episodes']:
            day = e['day']
            days[day] = {k: clip(e[k]) for k in ('tale', 'question', 'correct', 'other')}
        books[book['id']] = dict(title=clip(book['title']), days=days, pages=[clip(t) for t in PAGES[book['id']].split('|')])
    return dict(books=books, lines=lines, counts=counts)


# One very short reading cue per unlocked page, independent of the quiz answers.
PAGES = {
    'lievre-tortue': 'Le pré|Une course|Un arbre|Il file|Une sieste|Il dort|Il court|Bravo !',
    'cigale-fourmi': 'Une graine|La fourmi|Les feuilles|La neige|Toc, toc !|Elle chante|La porte',
    'loup-chien': 'Le loup|La gamelle|Le cou|Le collier|La niche|Il court|Libre !',
    'lion-rat': 'Le lion|La patte|Le rat|Le filet|Il accourt|Les dents|La corde casse|Merci !',
    'rat-ville-champs': 'Deux noix|Il croque|En ville|Le fromage|Boum !|Au calme|Le pré',
    'renard-raisins': 'Le raisin|Les pattes|Il saute|Une feuille|Trop haut !|La vigne|Le ventre vide',
    'chene-roseau': 'Le tronc|Le roseau|Les nuages|La tempête|Le chêne|Les racines|Le calme',
    'corbeau-renard': 'Le renard|Le corbeau|Le fromage|Il chante|Le bec|Il mange|La ruse',
    'renard-cigogne': 'La soupe|Une assiette|La cigogne|Un vase|Le museau|Les oreilles|Le renard',
    'grenouille-boeuf': 'La grenouille|Le bœuf|Encore petite|Les pattes|Attention !|Le souffle|Elle saute',
}
