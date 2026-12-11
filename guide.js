'use strict';

const $ = selector => document.querySelector(selector);
const cards = [...document.querySelectorAll('.grid li')];
const filters = [...document.querySelectorAll('.filters button')];
const search = $('#search');
const dialog = $('dialog');
const storageKey = 'lvr-guide-v1';
let type = 'All';
let savedOnly = false;
let current;

function loadPreferences() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    const valid = cards.map(card => card.dataset.ntl);
    return {
      saved: new Set(data.saved.filter(id => valid.includes(id))),
      night: data.night === true
    };
  } catch {
    return { saved: new Set(), night: false };
  }
}
const preferences = loadPreferences();

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      saved: [...preferences.saved], night: preferences.night
    }));
  } catch {
    $('#message').textContent = 'Storage unavailable. Changes apply to this page only.';
  }
}

function render() {
  const query = search.value.toLowerCase().trim().replace(/\s+/g, ' ');
  let count = 0;
  for (const card of cards) {
    const id = card.dataset.ntl;
    const name = card.querySelector('h3').textContent;
    const saved = preferences.saved.has(id);
    const matches = name.toLowerCase().includes(query) ||
      ('ntl ' + id).includes(query) || ('ntl' + id).includes(query);
    card.hidden = !matches || (savedOnly && !saved) ||
      (type !== 'All' && type !== card.dataset.type);
    if (!card.hidden) count++;
    const button = card.querySelector('.bookmark');
    button.setAttribute('aria-pressed', saved);
    button.title = saved ? 'Remove from saved' : 'Save ' + name;
  }
  for (const button of filters) button.setAttribute('aria-pressed', type === button.dataset.type);
  $('#heading').textContent = savedOnly ? 'Saved assets' : 'Asset directory';
  $('#saved').setAttribute('aria-pressed', savedOnly);
  $('#savedCount').textContent = preferences.saved.size;
  $('#count').textContent = count + (count === 1 ? ' asset' : ' assets');
  $('#empty').hidden = count > 0;
  $('#empty p').textContent = savedOnly && !preferences.saved.size
    ? 'Use the bookmark on an asset to save it here.'
    : 'Try a different name, NTL number or type.';
}

function reset(onlySaved) {
  type = 'All';
  search.value = '';
  savedOnly = onlySaved;
  render();
}

function toggleSave(card) {
  const id = card.dataset.ntl;
  const name = card.querySelector('h3').textContent;
  const remove = preferences.saved.has(id);
  if (remove) preferences.saved.delete(id);
  else preferences.saved.add(id);
  $('#message').textContent = name + (remove ? ' removed.' : ' saved.');
  persist();
  render();
  if (dialog.open) updateDetailButton();
  else if (card.hidden) search.focus({ preventScroll: true });
}

function updateDetailButton() {
  $('#saveDetail').textContent = preferences.saved.has(current.dataset.ntl)
    ? 'Remove from saved' : 'Save asset';
}

function showDetails(card) {
  current = card;
  const { setting, mark } = card.dataset;
  $('dialog .art').replaceChildren(card.querySelector('img').cloneNode());
  $('dialog .meta').replaceWith(card.querySelector('.meta').cloneNode(true));
  $('#assetTitle').textContent = card.querySelector('h3').textContent;
  $('dialog .text').textContent = card.querySelector('.description').textContent;
  $('dd:first-of-type').textContent = setting;
  $('dd:last-of-type').textContent = mark;
  updateDetailButton();
  dialog.showModal();
  dialog.scrollTop = 0;
}

search.addEventListener('input', render);
for (const button of filters) {
  button.addEventListener('click', () => {
    type = button.dataset.type;
    render();
  });
}
for (const card of cards) {
  card.querySelector('.details').addEventListener('click', () => showDetails(card));
  card.querySelector('.bookmark').addEventListener('click', () => toggleSave(card));
}
$('#saved').addEventListener('click', () => {
  reset(!savedOnly);
  $('#directory').scrollIntoView();
});
for (const link of document.querySelectorAll('.browse, .home, .brand')) {
  link.addEventListener('click', () => reset(false));
}
$('#empty button').addEventListener('click', () => {
  reset(false);
  search.focus({ preventScroll: true });
});
$('#saveDetail').addEventListener('click', () => toggleSave(current));
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (current.hidden) search.focus({ preventScroll: true });
});

function applyTheme() {
  document.documentElement.classList.toggle('night', preferences.night);
  $('#theme').setAttribute('aria-pressed', preferences.night);
  $('#theme').title = preferences.night ? 'Use day mode' : 'Use night mode';
}
$('#theme').addEventListener('click', () => {
  preferences.night = !preferences.night;
  applyTheme();
  persist();
});
applyTheme();
render();
