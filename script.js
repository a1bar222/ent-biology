const T = {
  ru: {title:'Биология: подготовка к ЕНТ', choose:'Выберите тему', all:'Все темы', next:'Дальше', result:'Ваш результат', home:'К темам', error:'Не удалось загрузить вопросы. Откройте сайт через GitHub Pages.'},
  kz: {title:'Биология: ҰБТ-ға дайындық', choose:'Тақырыпты таңдаңыз', all:'Барлық тақырып', next:'Келесі', result:'Сіздің нәтижеңіз', home:'Тақырыптарға', error:'Сұрақтар жүктелмеді. Сайтты GitHub Pages арқылы ашыңыз.'}
};
let lang = 'ru', data, quiz = null, index = 0, score = 0, picked = null;
const app = document.getElementById('app');

function el(tag, text, onClick, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (onClick) node.onclick = onClick;
  if (cls) node.className = cls;
  return node;
}

function start(topic) {
  quiz = data.questions.filter(q => !topic || q.topic === topic);
  index = 0; score = 0; picked = null;
  render();
}

function render() {
  const t = T[lang];
  document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  document.getElementById('title').textContent = t.title;
  document.querySelectorAll('[data-lang]').forEach(b => b.className = b.dataset.lang === lang ? 'on' : '');
  app.replaceChildren();
  if (!data) return;
  const list = el('div', '', null, 'list');

  if (!quiz) {
    for (const [id, name] of Object.entries(data.topics))
      list.append(el('button', name[lang], () => start(id)));
    list.append(el('button', t.all, () => start()));
    app.append(el('h2', t.choose), list);
    return;
  }
  const home = el('button', t.home, () => { quiz = null; render(); });
  if (index >= quiz.length) {
    app.append(el('h2', `${t.result}: ${score} / ${quiz.length}`), home);
    return;
  }
  const q = quiz[index];
  q.options[lang].forEach((option, i) => {
    let cls = '';
    if (picked !== null) cls = i === q.correct ? 'ok' : i === picked ? 'bad' : '';
    const button = el('button', option, () => {
      picked = i;
      if (i === q.correct) score++;
      render();
    }, cls);
    button.disabled = picked !== null;
    list.append(button);
  });
  app.append(el('p', `${index + 1} / ${quiz.length}`), el('h2', q.question[lang]), list);
  if (picked !== null)
    app.append(el('p', q.explanation[lang]), el('button', t.next, () => { index++; picked = null; render(); }), ' ');
  app.append(home);
}

document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; render(); });
render();
fetch('questions.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(json => { data = json; render(); })
  .catch(() => app.replaceChildren(el('p', T[lang].error)));
