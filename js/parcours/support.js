/* Paillette 100 jours — runs before the game (plain script, old syntax on purpose): an old browser gets a message
 * for the parents instead of « Paillette prépare le voyage… » forever. The game needs <dialog> (Safari 15.4,
 * iPadOS/iOS 15.4), ES modules and the syntax of 2020. */
(function () {
  var missing = [];
  try {
    if (typeof window.HTMLDialogElement !== 'function' || typeof window.HTMLDialogElement.prototype.showModal !== 'function') missing.push('dialog');
  } catch (e) { missing.push('dialog'); }
  try { if (!('noModule' in document.createElement('script'))) missing.push('modules'); } catch (e) { missing.push('modules'); }
  try { new Function('var a = {}; return a?.b ?? 1;')(); } catch (e) { missing.push('es2020'); }
  if (typeof window.fetch !== 'function' || typeof window.Promise !== 'function') missing.push('fetch');

  function tell(text, withReload) {
    var box = document.getElementById('bootStatus');
    if (!box) return;
    box.hidden = false;
    box.className = 'boot boot-problem';
    box.innerHTML = '';
    var p = document.createElement('p'); p.textContent = text; box.appendChild(p);
    if (withReload) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Recharger';
      b.onclick = function () { location.reload(); }; box.appendChild(b);
    }
    var a = document.createElement('a'); a.href = 'index.html'; a.textContent = 'Ouvrir les anciens jeux de Paillette'; box.appendChild(a);
  }
  window.__parcoursUnsupported = missing.length ? missing : null;
  function start() {
    if (missing.length) {
      tell('Pour les parents : ce navigateur est trop ancien pour le parcours de Paillette (il manque : ' + missing.join(', ') + '). '
        + 'Il faut un iPad ou un iPhone avec iPadOS / iOS 15.4 ou plus récent (Safari), ou un navigateur Chrome, Edge ou Firefox récent. '
        + 'Mettez l’appareil à jour si c’est possible.', false);
      return;
    }
    // the game hides this line when it is ready; if it never comes (a file did not load), say so instead of waiting forever
    var wait = 20000, m = /[?&]boottimeout=(\d+)/.exec(location.search);
    if (m) wait = Number(m[1]);
    setTimeout(function () {
      var box = document.getElementById('bootStatus');
      if (box && !box.hidden && !document.body.getAttribute('data-pscreen')) {
        tell('Pour les parents : le parcours ne se charge pas. Vérifiez la connexion, puis rechargez la page.', true);
      }
    }, wait);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}());
