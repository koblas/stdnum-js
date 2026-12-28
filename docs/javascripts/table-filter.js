// Adds a filter box above the table in each .table-filter block. Without
// JavaScript the whole table shows.
(() => {
  const plain = text =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();

  const add = block => {
    if (block.querySelector('.table-filter-input')) return;
    const rows = [...block.querySelectorAll('tbody tr')];
    if (!rows.length) return;
    const texts = rows.map(row => plain(row.textContent));

    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'table-filter-input';
    input.placeholder = 'Filter, for example "Brazil" or "VAT"';
    input.setAttribute('aria-label', 'Filter the table');
    const count = document.createElement('p');
    count.className = 'table-filter-count';
    count.setAttribute('aria-live', 'polite');

    const update = () => {
      const words = plain(input.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      rows.forEach((row, i) => {
        const match = words.every(word => texts[i].includes(word));
        row.hidden = !match;
        if (match) shown += 1;
      });
      count.textContent = `${shown} of ${rows.length} rows`;
    };
    input.addEventListener('input', update);
    block.prepend(input, count);
    update();
  };

  const start = () => document.querySelectorAll('.table-filter').forEach(add);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
