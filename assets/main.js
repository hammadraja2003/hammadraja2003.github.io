// The hero demo: one sale posts to stock, the ledger and a tax invoice.
(() => {
  const book = document.querySelector('.book');
  if (!book) return;
  const $ = k => book.querySelector(`[data-k="${k}"]`);
  const rs = n => 'Rs ' + n.toLocaleString('en-PK');
  const items = [
    { key: 'filter', qty: 2, price: 410, cost: 300 },
    { key: 'pads', qty: 1, price: 670, cost: 480 },
    { key: 'oil', qty: 4, price: 900, cost: 740 }
  ];
  const start = { filter: 24, pads: 15, oil: 32 };
  const reorder = { filter: 10, pads: 6, oil: 12 };
  const sum = f => items.reduce((t, i) => t + i.qty * i[f], 0);
  const net = sum('price'), cost = sum('cost'), tax = Math.round(net * 0.18);
  let stock = { ...start }, n = 0, timers = [];

  const put = (k, v) => {
    const el = $(k);
    if (!el || el.textContent === v) return;
    el.textContent = v;
    const row = el.closest('li');
    if (row) { row.classList.remove('hit'); void row.offsetWidth; row.classList.add('hit'); }
  };
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  $('sell').addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = [];
    book.classList.remove('closed');
    const refill = items.some(i => stock[i.key] < i.qty);
    if (refill) stock = { ...start };
    n += 1;
    put('no', 'Bill ' + (1042 + n));
    items.forEach(i => { stock[i.key] -= i.qty; });
    later(() => items.forEach(i =>
      put(i.key, stock[i.key] + (stock[i.key] <= reorder[i.key] ? ', reorder' : ' left'))), 150);
    later(() => {
      put('cash', rs((net + tax) * n)); put('sales', rs(net * n)); put('tax', rs(tax * n));
      put('cogs', rs(cost * n)); put('inv', rs(cost * n));
    }, 500);
    put('status', 'Draft');
    later(() => put('status', 'Validated'), 850);
    later(() => {
      put('status', 'Posted'); put('ino', 'INV-' + (1042 + n)); put('count', String(n));
      $('live').textContent = `Bill ${1042 + n} posted to stock, the ledger and the tax invoice.`;
    }, 1300);
  });

  // The copies slide out of the book once, when the page opens.
  if (matchMedia('(prefers-reduced-motion:no-preference) and (min-width:1021px)').matches) {
    book.classList.add('closed');
    setTimeout(() => book.classList.remove('closed'), 650);
  }
})();
