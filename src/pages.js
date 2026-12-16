import { scanners } from './scanners.js';

const brand = 'Разбор вилок';
const source = 'https://bookmaker-ratings.ru/forks-scanners/';
const escape = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const domain = (url) => new URL(url).hostname.replace(/^www\./, '');
const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const external = (url, label, style) => `<a class="${style}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`;
const logo = '<span class="brand-mark" aria-hidden="true">↗</span>';

export const reviews = scanners.map(([name, url, rating, sourceSlug, description, tags, paragraphs]) => ({
  name, url, rating, description, tags, paragraphs,
  sourceUrl: sourceSlug && `${source}obzor-skanera-bukmekerskih-vilok-${sourceSlug}/`,
  path: `/reviews/${url ? slug(domain(url)) : slug(name)}`,
  legacy: slug(name),
  title: `${name}: обзор сканера вилок | ${brand}`,
}));

export const home = {
  path: '/',
  title: `Сканеры вилок букмекеров: каталог и обзоры | ${brand}`,
  description: 'Каталог сканеров букмекерских вилок: Workbet и другие сервисы. Сравните функции, прочитайте обзоры и проверьте, где доступен прематч или лайв.',
};

const [workbet, ...competitors] = reviews;
const categories = [...new Set(reviews.flatMap((item) => item.tags))];
const tags = (item) => `<ul class="tags" aria-label="Возможности">${item.tags.map((tag) => `<li>${tag}</li>`).join('')}</ul>`;
const badge = (item) => item.rating === null
  ? '<span class="badge featured">Наш сервис</span>'
  : `<span class="badge score" aria-label="Оценка Рейтинга Букмекеров: ${item.rating} из 5"><span aria-hidden="true">★</span> ${item.rating}/5</span>`;
const icon = (item) => `<span class="tile-icon" aria-hidden="true">${escape(item.name[0])}</span>`;

function card(item) {
  return `<article class="card${item === workbet ? ' card-featured' : ''}" data-tags="${escape(item.tags.join('|'))}" data-name="${escape(item.name)}" data-rating="${item.rating ?? -1}">
    <header class="card-head">${icon(item)}<div><h3>${escape(item.name)}</h3><span class="muted">${item.url ? escape(domain(item.url)) : 'Сайт не подтверждён'}</span></div>${badge(item)}</header>
    <p>${escape(item.description)}</p>${tags(item)}
    <div class="card-actions"><a class="button secondary" data-legacy="${item.legacy}" href="${item.path}" aria-label="Обзор ${escape(item.name)}">Обзор</a>${item.url ? external(item.url, 'Открыть сайт', 'button primary') : ''}</div>
  </article>`;
}

function layout(body, isHome) {
  return `<header class="topbar"><div class="container topbar-inner"><a href="/" class="brand">${logo}Каталог сканеров вилок</a>
      <nav aria-label="Основная навигация"><a href="${isHome ? '' : '/'}#catalog">Каталог</a><a href="${isHome ? '' : '/'}#guide">Чек-лист</a><a href="${workbet.path}">Обзор Workbet</a></nav></div></header>
    ${body}
    <footer><div class="container footer-inner"><a href="/" class="brand">${logo}${brand}</a><p>Образовательный каталог команды Workbet. 18+.</p><a href="${source}">Источник: «Рейтинг Букмекеров»</a></div></footer>`;
}

function catalog() {
  return `<main>
    <section class="hero"><div class="container hero-grid"><div><span class="badge featured">${reviews.length} сервисов с обзорами</span>
      <h1>Сканеры вилок <span>в одном каталоге</span></h1>
      <p>Сравните сервисы мониторинга букмекерских коэффициентов: от прематчевых линий до лайв-сигналов. Откройте обзор, чтобы узнать возможности и ограничения каждого сканера.</p>
      <div class="hero-actions"><a class="button primary" href="#catalog">Смотреть каталог <span aria-hidden="true">↓</span></a><a class="button secondary" href="#guide">Как выбрать сканер</a></div></div>
      <aside class="hero-panel"><header class="card-head">${icon(workbet)}<div><strong>Workbet</strong><span class="muted">workbet.info</span></div>${badge(workbet)}</header>
      <h2>Прематч или лайв?</h2><p>Начните с режима, который подходит вашему темпу работы.</p>
      <div class="mode-grid"><div><strong>Прематч</strong><span>До начала события</span></div><div><strong>Live</strong><span>Во время события</span></div></div>
      <a class="text-link" href="${workbet.path}">Посмотреть обзор Workbet →</a></aside>
    </div></section>
    <section class="editorial" aria-labelledby="editorial-title"><div class="container editorial-inner">
      <img class="editorial-portrait" src="https://static-uploads.prod.bookmaker-ratings.ru/2024/02/1-15.png?width=160" alt="" width="80" height="80" loading="lazy" decoding="async">
      <div><span class="badge featured">Автор исходной подборки</span>
        <h2 id="editorial-title">Дмитрий Маторкин</h2>
        <p><strong>Редактор отдела прогнозов и ставок «РБ».</strong> Специализируется на спортивных ставках, пишет обзоры букмекерских контор и статьи о букмекерах, публикует прогнозы на английский футбол.</p>
        <a class="text-link" href="https://bookmaker-ratings.ru/author/dmitrii-m/">Профиль автора в «Рейтинге Букмекеров» <span aria-hidden="true">↗</span></a>
      </div>
    </div></section>
    <section class="container catalog" id="catalog"><div id="comparison"></div>
      <div class="controls" id="catalog-controls" hidden>
        <div class="control-row"><label>Поиск <input id="search" type="search" placeholder="Название или домен"></label><label>Сортировка <select id="sort"><option value="rating">По оценке РБ</option><option value="name">По названию</option></select></label></div>
        <div class="filters" aria-label="Фильтры">${['Все', ...categories].map((tag, index) => `<button type="button" class="chip" data-filter="${tag}" aria-pressed="${index === 0}">${tag}</button>`).join('')}</div>
      </div>
      <div class="section-heading"><h2>Каталог сканеров</h2><span class="muted" id="count" role="status">Сервисов: ${reviews.length}</span></div>
      <div class="cards" id="cards">${reviews.map(card).join('\n')}</div><p class="panel" id="empty" hidden>По этим условиям ничего не найдено.</p>
    </section>
    <section class="guide" id="guide"><div class="container guide-grid"><div class="panel"><span class="badge featured">Перед подпиской</span><h2>Как выбрать сканер</h2><ol class="checklist"><li><strong>Покрытие.</strong> Сверьте нужные виды спорта, рынки и букмекеров.</li><li><strong>Задержка.</strong> Проверьте, как быстро обновляются сигналы после движения линии.</li><li><strong>Правила.</strong> Уточните лимиты, тарифы и расчёт при отмене события.</li></ol><p>Сигнал сканера не гарантирует прибыль. Лайв-коэффициенты могут измениться до принятия ставки.</p></div>
      <aside class="panel"><h2>Высокая оценка РБ</h2><ul class="related">${competitors.filter((item) => item.rating === 4).map((item) => `<li><a href="${item.path}">${escape(item.name)}</a>${badge(item)}</li>`).join('')}</ul></aside></div></section>
  </main>`;
}

function review(item) {
  const related = reviews.filter((entry) => entry !== item).sort((a, b) => b.tags.filter((tag) => item.tags.includes(tag)).length - a.tags.filter((tag) => item.tags.includes(tag)).length).slice(0, 3);
  return `<main class="container review"><nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="/#catalog">Каталог</a><span aria-hidden="true">/</span><span aria-current="page">${escape(item.name)}</span></nav>
    <article><header class="panel review-head"><div class="card-head">${icon(item)}<div><span class="muted">Обзор сканера вилок</span><h1>${escape(item.name)}</h1></div>${badge(item)}</div>
      <p>${escape(item.description)}</p>${tags(item)}${item.url ? external(item.url, 'Открыть сайт', 'button primary') : '<p class="muted">Актуальный официальный сайт не подтверждён.</p>'}</header>
    <div class="review-grid"><section class="panel"><h2>Возможности сервиса</h2>${item.paragraphs.map((text) => `<p>${escape(text)}</p>`).join('')}
      ${item.sourceUrl ? `<small>Источник фактов: <a href="${item.sourceUrl}">обзор ${escape(item.name)} в «Рейтинге Букмекеров»</a>. Сведения могли измениться с момента публикации.</small>` : '<small>Обзор подготовлен командой Workbet. Это описание нашего продукта, а не независимая оценка.</small>'}</section>
      <aside class="panel"><h2>Другие обзоры</h2><ul class="related">${related.map((entry) => `<li><a href="${entry.path}">${escape(entry.name)}</a>${badge(entry)}</li>`).join('')}</ul><a href="/#catalog" class="text-link">← Все сканеры</a></aside></div>
    </article></main>`;
}

export function render(template, page, origin, verification, noindex) {
  const isHome = page === home;
  const url = `${origin}${page.path}`;
  const data = isHome ? { '@type': 'CollectionPage', name: page.title, url, mainEntity: {
    '@type': 'ItemList', itemListElement: reviews.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: origin + item.path })),
  } } : { '@type': 'Article', headline: `${page.name}: обзор сканера вилок`, description: page.description, mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'Команда Workbet', url: workbet.url } };
  const json = JSON.stringify({ '@context': 'https://schema.org', inLanguage: 'ru', ...data }).replace(/</g, '\\u003c');
  return template.replace('<!--HEAD-->', () => `<title>${escape(page.title)}</title>
    <meta name="description" content="${escape(page.description)}">
    <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
    ${verification && !noindex ? `<meta name="google-site-verification" content="${escape(verification)}">` : ''}
    <link rel="canonical" href="${escape(url)}">
    <meta property="og:type" content="${isHome ? 'website' : 'article'}">
    <meta property="og:locale" content="ru_RU">
    <meta property="og:title" content="${escape(page.title)}">
    <meta property="og:description" content="${escape(page.description)}">
    <meta property="og:url" content="${escape(url)}">
    <meta property="og:site_name" content="${brand}">
    <meta name="twitter:card" content="summary">
    <script type="application/ld+json">${json}</script>`)
    .replace('<!--CONTENT-->', () => layout(isHome ? catalog() : review(page), isHome));
}
