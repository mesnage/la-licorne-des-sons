"""Generate the standalone parent review. Never pair edited text with an old recording."""
import json
from html import escape
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[2]
books = json.loads((here / "courtes.json").read_text())
game = json.loads((root / "content/parcours/parcours-v3.json").read_text())
parts = []
menu = []
for i, book in enumerate(books):
    title = escape(book["title"])
    menu.append(f'<option value="{i}">{i+1} · {title}</option>')
    parts.append(f'<section><h2>{title}</h2><p class="cast">{" · ".join(book["cast"])}</p>')
    for episode in book["episodes"]:
        day = episode["day"]
        old = game["missions"][day-1]
        text, q, yes, no = [escape(episode[k]) for k in ("tale", "question", "correct", "other")]
        parts.append(f"""<article id="m{day}"><small>MISSION {day:02d}</small>
<p>{text}</p><div class="edit"><b>{q}</b>
<div class="answers"><span>✓ {yes}</span> <span>{no}</span></div>
<details><summary>Comparer avec la version actuelle</summary><p>{escape(old['narr']['t'])}</p>{escape(old['q']['t'])}</details>
<textarea aria-label="Commentaire mission {day}" data-day="{day}" placeholder="Une suggestion pour cette mission ?"></textarea></div></article>""")
    parts.append('</section>')
page = """<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Les fables courtes · Relecture</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:18px;max-width:780px;background:#faf6ed;color:#262440;font:16px/1.5 system-ui}
h1,h2,p{font-family:Georgia,serif}h1{font-size:36px;margin-bottom:0}h2{font-size:32px;margin-bottom:0}
nav{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;padding:12px 0;background:#faf6ed}
button,select,textarea{font:inherit;color:inherit;padding:10px;border:1px solid #d5cedf;border-radius:12px;background:white;max-width:100%}
button,select,summary{cursor:pointer}select{flex:1;min-width:210px}#save{background:#46346f;color:white}small,.cast,summary{color:#655087;font:600 14px system-ui}
article{background:white;border:1px solid #ede2d8;padding:22px;border-radius:18px;margin:12px 0}
p{font-size:23px;margin:10px 0 16px}.answers{margin:12px 0;display:flex;gap:8px;flex-wrap:wrap}
span{background:#f1eef6;padding:6px 12px;border-radius:10px}span:first-child{color:#195345;background:#def3e8}
details p{font-size:18px}textarea{width:100%;margin-top:16px}body.read .edit,body.read small{display:none}
body.read article{background:none;border:none;padding:0}article{break-inside:avoid}
@media print{nav,header,textarea,details,footer{display:none}section[hidden]{display:block}section{break-before:page}}
</style>
<header><h1>Les fables courtes</h1>100 missions à lire ensemble · Version de travail sans audio</header>
<nav><select aria-label="Fable">MENU</select><button id="mode">Lecture seule</button><button id="save">Exporter en JSON</button></nav>
<footer>La réponse correcte est cochée. Les commentaires restent dans ce navigateur si le stockage est disponible. Exportez-les avant de fermer la page. <strong role="status"></strong></footer>
BOOKS
<button id="next">Fable suivante →</button>
<script>
const $=s=>document.querySelector(s), menu=$('select'), sections=[...document.querySelectorAll('section')];
function show(){
  sections.forEach((s,i)=>s.hidden=i!==menu.selectedIndex);
  $('#next').hidden=menu.selectedIndex===sections.length-1;
  window.scrollTo(0,0);
}
menu.onchange=show;
$('#next').onclick=()=>{menu.selectedIndex++;show()};
$('#mode').onclick=()=>{$('#mode').textContent=document.body.classList.toggle('read')?'Questions et notes':'Lecture seule'};
const notes={}, key='licorne.courtes.relecture.v1';
for(const el of document.querySelectorAll('textarea')){
 const id=el.dataset.day;
 try{el.value=localStorage.getItem(key+'.'+id)||''}catch{}
 if(el.value)notes[id]=el.value;
 el.oninput=()=>{
   if(el.value.trim())notes[id]=el.value;else delete notes[id];
   try{localStorage.setItem(key+'.'+id,el.value)}catch{$('strong').textContent='Stockage indisponible. Exportez vos notes.'}
 };
}
$('#save').onclick=()=>{
 const link=document.createElement('a');
 const comments=Object.entries(notes).map(([id,comment])=>({day:Number(id),tale:$('#m'+id+' p').textContent,question:$('#m'+id+' b').textContent,comment}));
 const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,comments},null,2)],{type:'application/json'}));
 link.download='commentaires-fables.json';link.href=url;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
};
show();
</script></html>"""
(root / 'docs/fables-courtes.html').write_text(page.replace('MENU', ''.join(menu)).replace('BOOKS', ''.join(parts)))
