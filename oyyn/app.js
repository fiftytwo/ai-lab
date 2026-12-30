'use strict';
const samples = [
  {source:'Осталось <b>{tries}</b> попыток', context:'Счётчик попыток', maxChars:22,
    draft:'<b>{try}</i> әрекет қалды', answer:'<b>{tries}</b> әрекет қалды'},
  {source:'Find <b>{count}</b> stars before time runs out.', context:'Задание на время',
    answer:'Уақыт біткенше <b>{count}</b> жұлдыз табыңыз.'},
  {source:"Shh! You'll wake the dragon!", context:'Девочка шёпотом предупреждает друга',
    answer:'Тс-с! Айдаһарды оятасың!'},
  {source:'Skip cutscene', context:'Кнопка во время сюжетного ролика', maxChars:6,
    draft:'Бейнероликті өткізу', answer:'Өткізу'}
];
const get = id => document.getElementById(id);
const source = get('source'), target = get('target'), contextField = get('context');
const limit = get('limit'), number = get('number'), answer = get('answer');
const tabs = [...document.querySelectorAll('[data-example]')];
let selected, previous, toastTimer;
function sample() {
  if (selected && source.value === selected.source && contextField.value === selected.context &&
      limit.value === String(selected.maxChars || '') && limit.validity.valid) return selected;
}
function preview() {
  const text = target.value.trim() ? target.value : source.value;
  const rendered = get('rendered');
  rendered.replaceChildren();
  let at = 0, token = '', bold = false;
  function add(s) {
    if (!s) return;
    const el = document.createElement(bold ? 'strong' : 'span');
    el.textContent = s;
    rendered.append(el);
  }
  for (const match of text.matchAll(pattern)) {
    add(text.slice(at, match.index));
    const part = match[0];
    at = match.index + part.length;
    if (part.startsWith('<')) {
      if (/^<\/?b>$/i.test(part)) bold = part[1] !== '/';
      if (/^<br\s*\/?>$/i.test(part)) add('\n');
    } else if (/^[{%]/.test(part)) {
      if (!token) token = part;
      add(token === part && number.value && number.validity.valid ? number.value : part);
    } else add(part.endsWith('t') ? '\t' : '\n');
  }
  add(text.slice(at));
  if (!rendered.textContent.trim()) rendered.textContent = '…';
  get('token').textContent = token;
  get('numberRow').hidden = !token;
  get('gameLabel').textContent = !target.value.trim() && text ? 'Оригинал' : 'Предпросмотр';
}
function update() {
  const s = sample();
  const src = source.value, dst = target.value;
  const ready = Boolean(src.trim() && dst.trim());
  const max = limit.validity.valid ? Number(limit.value) : 0;
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(s === samples[i])));
  get('own').setAttribute('aria-pressed', String(!s));
  answer.textContent = !s ? 'Запрос для ИИ' :
    previous !== undefined ? 'Вернуть черновик' : 'Применить ответ AlemLLM';
  get('hint').textContent = s ? 'В примерах используются сохранённые ответы AlemLLM.' :
    'Новый перевод можно получить в TypingMind со своим подключением к модели.';
  get('copy').disabled = !dst.trim();
  const issues = get('issues');
  issues.replaceChildren();
  function report(message, flag) {
    const item = document.createElement('li');
    item.className = flag || '';
    item.textContent = message;
    issues.append(item);
  }
  const errors = check(src, dst, max);
  if (!limit.validity.valid) report('Лимит должен быть целым числом от 1 до 10 000.', 'warn');
  if (!ready) report(src.trim() ? (s ? 'Примените ответ AlemLLM или вставьте перевод.' :
    'Вставьте перевод для проверки или откройте запрос для ИИ.') : 'Введите оригинал и перевод.', 'neutral');
  else if (errors.length) errors.forEach(e => report(e, 'warn'));
  else {
    report('Переменные сохранены');
    report('Теги и переносы совпадают');
    if (max) report('Перевод укладывается в лимит');
  }
  const n = parseLine(dst).n;
  get('total').textContent = n + (max ? ' / ' + max : '') + ' зн.';
  get('total').className = max && n > max ? 'warn' : '';
  get('payload').value = src.trim() ? JSON.stringify({mode:'line', source:src,
    context:contextField.value.trim() || undefined, translation:dst.trim() ? dst : undefined,
    maxChars:max || undefined}) : '';
  get('copyRequest').disabled = !src.trim() || !limit.validity.valid;
  preview();
}
function choose(s) {
  selected = s;
  previous = undefined;
  source.value = s?.source || '';
  contextField.value = s?.context || '';
  limit.value = s?.maxChars || '';
  target.value = s?.draft || '';
  number.value = '3';
  update();
}
function request() {
  get('request').open = true;
  get('request').querySelector('summary').focus();
  get('request').scrollIntoView({block:'nearest'});
}
async function copy(input) {
  if (!input.value) return;
  let msg;
  try {
    await navigator.clipboard.writeText(input.value);
    msg = input === target ? 'Перевод скопирован' : 'Запрос скопирован';
  } catch {
    input.focus();
    input.select();
    msg = 'Скопируйте выделенный текст';
  }
  clearTimeout(toastTimer);
  get('toast').textContent = msg;
  toastTimer = setTimeout(() => { get('toast').textContent = ''; }, 2500);
}
tabs.forEach((tab,i) => tab.onclick = () => choose(samples[i]));
get('own').onclick = () => { choose(); source.focus(); };
for (const input of [source, target, contextField, limit]) {
  input.oninput = () => { previous = undefined; update(); };
}
number.oninput = preview;
answer.onclick = () => {
  const s = sample();
  if (!s) return request();
  if (previous !== undefined) {
    target.value = previous;
    previous = undefined;
  } else {
    previous = target.value;
    target.value = s.answer;
  }
  update();
};
get('copy').onclick = () => copy(target);
get('copyRequest').onclick = () => copy(get('payload'));
get('help').onclick = () => get('guide').showModal();
get('close').onclick = () => get('guide').close();
get('guideNext').onclick = () => { get('guide').close(); request(); };
choose(samples[0]);
