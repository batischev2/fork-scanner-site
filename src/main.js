const controls = document.querySelector('#catalog-controls');

if (controls) {
  const grid = document.querySelector('#cards');
  const cards = [...grid.children];
  const search = document.querySelector('#search');
  const sort = document.querySelector('#sort');
  const filters = [...controls.querySelectorAll('[data-filter]')];
  let filter = 'Все';

  function update() {
    const query = search.value.trim().toLowerCase();
    const sorted = sort.value === 'name'
      ? [...cards].sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, 'ru'))
      : cards;
    let count = 0;
    for (const card of sorted) {
      card.hidden = !card.querySelector('.card-head').textContent.toLowerCase().includes(query)
        || (filter !== 'Все' && !card.dataset.tags.split('|').includes(filter));
      if (!card.hidden) count++;
      grid.append(card);
    }
    document.querySelector('#count').textContent = `Сервисов: ${count}`;
    document.querySelector('#empty').hidden = count !== 0;
  }

  search.addEventListener('input', update);
  sort.addEventListener('change', update);
  for (const button of filters) button.addEventListener('click', () => {
    filter = button.dataset.filter;
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    update();
  });
  controls.hidden = false;

  function redirectLegacyReview() {
    const slug = location.hash.match(/^#review\/([a-z0-9-]+)$/)?.[1];
    const link = slug && grid.querySelector(`[data-legacy="${slug}"]`);
    if (link) location.replace(link.href);
  }
  window.addEventListener('hashchange', redirectLegacyReview);
  redirectLegacyReview();
}
