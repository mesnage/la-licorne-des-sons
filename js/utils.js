/* La Licorne des Sons — petits outils du moteur audio (js/audio.js). */
const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));

export { $, wait };
