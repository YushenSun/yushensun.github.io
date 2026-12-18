'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const nav = $('#nav');
const toggle = $('.menu-toggle');
const links = $$('a', nav);
const sections = links.map(link => $(link.hash));

function showMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('#masthead')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});

let frame;
function highlightSection() {
  frame = null;
  const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 3;
  const idx = atBottom ? links.length-1 : Math.max(0, sections.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .31 + 28));
  links.forEach((link, i) => i === idx ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
}
function highlightOnFrame() {
  if (!frame) frame = requestAnimationFrame(highlightSection);
}
window.addEventListener('scroll', highlightOnFrame, {passive: true});
window.addEventListener('resize', highlightOnFrame);

const controls = $$('.field select');
const cards = $$('.project');
const list = $('#project-list');
const summary = $('.selections');
const modes = $$('.modes button');

function renderFilters() {
  const active = controls.filter(ctrl => ctrl.value);
  const chosen = $('.selected-filters');
  chosen.replaceChildren();
  for (const control of controls) {
    const field = control.closest('.field');
    field.classList.toggle('filtered', !!control.value);
    const label = $('span',field);
    label.dataset.width = control.options[0].text;
    label.textContent = control.value ? {topic:'Topic',method:'Method',type:'Type'}[control.name] : control.options[0].text;
    if (!control.value) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.textContent = control.value;
    button.setAttribute('aria-label', 'Remove filter '+control.value);
    button.append($('.close', toggle).cloneNode(true));
    button.addEventListener('click', () => {
      control.value = '';
      renderFilters();
      control.focus({preventScroll:true});
    });
    chosen.append(button);
  }
  let count = 0;
  const filters = Object.fromEntries(controls.map(ctrl=>[ctrl.name,ctrl.value]));
  for (const card of cards) {
    const project = {topics:card.dataset.topics.split('|'), methods:card.dataset.methods.split('|'), type:card.dataset.type};
    card.hidden = !matches(project,filters);
    if (!card.hidden) count++;
  }
  const msg = count + ' of ' + cards.length + ' projects';
  const tally = document.createElement('span');
  tally.textContent = msg;
  chosen.prepend(tally);
  $('#results').textContent = msg;
  summary.hidden = active.length===0;
  $('.empty').hidden = count!==0;
  highlightOnFrame();
}
function reset() {
  controls.forEach(c=>c.value='');
  renderFilters();
  controls[0].focus({preventScroll:true});
  if ($('#portfolio').getBoundingClientRect().top < 0) $('#portfolio').scrollIntoView();
}
$('#clear').addEventListener('click',reset);
$('#restore').addEventListener('click',reset);
controls.forEach(c => c.addEventListener('change',renderFilters));
modes.forEach(m => m.addEventListener('click', () => {
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b===m)));
  list.classList.toggle('rows',m.dataset.view==='list');
  highlightOnFrame();
}));

// The same predicate powers the preflight checks and all three browser controls.
function matches(project, filters) {
  return (!filters.topic || project.topics.includes(filters.topic))
    && (!filters.method || project.methods.includes(filters.method))
    && (!filters.type || project.type === filters.type);
}
renderFilters();

const dialog = $('#detail');
const records = new Map($$('.record').map(record => ['#' + record.id, record]));
let sourceLink = null;

function openRecord(record) {
  const copy = record.cloneNode(true);
  $('h2', copy).id = 'detail-title';
  $('.dialog-content', dialog).replaceChildren(...copy.childNodes);
  $('.status', dialog).textContent = record.dataset.status;
  dialog.classList.toggle('is-proposal', record.closest('article').classList.contains('proposed'));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  document.documentElement.classList.add('modal-open');
}

function dismissRecord() {
  if (!dialog.open) return;
  dialog.close();
  document.documentElement.classList.remove('modal-open');
  if (sourceLink?.isConnected && !sourceLink.closest('[hidden]')) {
    sourceLink.focus({preventScroll: true});
  }
  sourceLink = null;
}

function matchRecordToURL() {
  const record = records.get(location.hash);
  if (record) openRecord(record);
  else dismissRecord();
}

// Close the dialog even when a file viewer restricts access to browser history.
function closeProject() {
  const directVisit = !sourceLink;
  dismissRecord();
  if (!records.has(location.hash)) return;
  if (!directVisit && history.state?.projectEntry) {
    history.back();
    return;
  }
  location.replace('#portfolio');
  $('#portfolio').scrollIntoView();
}

for (const link of $$('.open-project')) {
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const record = records.get(link.hash);
    if (!record) return;
    event.preventDefault();
    sourceLink = link;
    openRecord(record);
    if (window.top !== window || !['http:', 'https:'].includes(location.protocol)) return;
    try {
      history.pushState({projectEntry:true}, '', link.hash);
    } catch {
      // A sandboxed document can still display and dismiss records.
    }
  });
}
$('.close-modal', dialog).addEventListener('click', closeProject);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeProject();
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    closeProject();
  }
});
window.addEventListener('hashchange', matchRecordToURL);
window.addEventListener('pageshow', () => {
  renderFilters();
  matchRecordToURL();
});
matchRecordToURL();
highlightSection();
