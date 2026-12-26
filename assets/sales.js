// Example sales dashboard. All data is invented. Amounts are in thousands.
const DATA = {
  north: {sales: [27, 26, 29, 29, 32, 32, 31, 34, 34, 37, 41, 46], target: [27, 26, 29, 28, 30, 29, 28, 31, 31, 33, 37, 41], previous: 330, lines: [179, 139, 80], funnel: [420, 252, 160, 88]},
  south: {sales: [21, 21, 24, 24, 25, 24, 24, 26, 27, 29, 32, 36], target: [22, 21, 23, 22, 24, 23, 23, 24, 25, 26, 29, 33], previous: 284, lines: [156, 94, 63], funnel: [340, 204, 128, 68]},
  east: {sales: [17, 16, 18, 18, 20, 20, 19, 21, 22, 23, 26, 29], target: [17, 16, 18, 17, 19, 18, 18, 19, 19, 21, 23, 25], previous: 236, lines: [100, 87, 62], funnel: [270, 162, 104, 56]},
  west: {sales: [18, 17, 17, 15, 15, 14, 13, 13, 13, 12, 13, 14], target: [15, 14, 16, 16, 17, 16, 16, 17, 17, 18, 20, 23], previous: 190, lines: [52, 52, 70], funnel: [290, 160, 100, 35]}
};

{
  const pt = document.documentElement.lang === 'pt-BR';
  const text = pt ? {
    all: 'Todas', north: 'Norte', south: 'Sul', east: 'Leste', west: 'Oeste',
    months: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    stages: ['Contatos', 'Qualificados', 'Propostas', 'Vendas fechadas'], line: 'Linha',
    sales: 'Vendas', target: 'Meta', ofTarget: 'da meta', ofPrevious: 'da etapa anterior', month: 'Mês',
    tiles: ['Vendas no ano', 'Meta atingida', 'Propostas fechadas', 'Venda média'],
    versus: 'contra o ano anterior', goal: 'meta de', closed: (won, sent) => `${won} de ${sent} propostas`, deals: 'vendas no ano',
    headAll: (p, r) => `As vendas passaram a meta em ${p}%, mas a região ${r} ficou abaixo`,
    headOne: (r, p, up) => `A região ${r} terminou o ano ${p}% ${up ? 'acima' : 'abaixo'} da meta`,
    note: (r, a, lo, hi) => `A região ${r} fecha ${a}% das propostas. As outras fecham de ${lo}% a ${hi}%.`,
  } : {
    all: 'All', north: 'North', south: 'South', east: 'East', west: 'West',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    stages: ['Leads', 'Qualified', 'Proposals', 'Deals won'], line: 'Line',
    sales: 'Sales', target: 'Target', ofTarget: 'of target', ofPrevious: 'of previous stage', month: 'Month',
    tiles: ['Sales for the year', 'Target reached', 'Proposals won', 'Average deal'],
    versus: 'vs previous year', goal: 'target', closed: (won, sent) => `${won} of ${sent} proposals`, deals: 'deals in the year',
    headAll: (p, r) => `Sales beat the target by ${p}%, but ${r} fell short`,
    headOne: (r, p, up) => `${r} finished the year ${p}% ${up ? 'above' : 'below'} target`,
    note: (r, a, lo, hi) => `${r} wins ${a}% of its proposals. The other regions win ${lo}% to ${hi}%.`,
  };

  const regions = Object.keys(DATA);
  const sum = list => list.reduce((a, b) => a + b, 0);
  const add = lists => lists[0].map((_, i) => sum(lists.map(l => l[i])));
  const share = (a, b) => Math.round(a / b * 100);
  const number = (n, digits = 0) => n.toLocaleString(pt ? 'pt-BR' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const money = k => {
    const big = k >= 1000, value = big ? number(k / 1000, 2) : number(k, k < 10 ? 1 : 0);
    return pt ? `R$\u00a0${value}\u00a0${big ? 'mi' : 'mil'}` : `$${value}${big ? 'M' : 'k'}`;
  };
  const el = id => document.getElementById(id);
  const winRate = r => share(DATA[r].funnel[3], DATA[r].funnel[2]);
  const reached = r => sum(DATA[r].sales) / sum(DATA[r].target);
  const weakest = regions.reduce((a, b) => reached(b) < reached(a) ? b : a);

  const row = (name, note, value, top, label, target, muted) => `
    <div class="row" tabindex="0" data-tip="${name}: ${label}${note ? ` (${note})` : ''}">
      <span class="name">${name}${note ? `<small>${note}</small>` : ''}</span>
      <span class="track"><i class="${muted ? 'muted' : ''}" style="width:${value / top * 100}%"></i>${target ? `<b style="left:${target / top * 100}%"></b>` : ''}</span>
      <span class="value">${label}</span>
    </div>`;

  const columns = (sales, target) => {
    const width = Math.max(300, el('months').clientWidth), height = 250, left = 34, base = height - 26;
    const step = [2, 5, 10, 20, 50].find(s => Math.max(...sales, ...target) / s <= 5);
    const top = Math.ceil(Math.max(...sales, ...target) / step) * step;
    const y = v => base - v / top * (base - 12), slot = (width - left) / 12, bar = Math.min(24, slot * .6);
    let svg = '';
    for (let v = 0; v <= top; v += step) svg += `<path class="grid" d="M${left} ${y(v)}H${width}"/><text x="${left - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    sales.forEach((v, i) => {
      const middle = left + slot * (i + .5), x = middle - bar / 2, r = Math.min(4, base - y(v));
      svg += `<g tabindex="0" data-tip="${text.months[i]}: ${money(v)}, ${text.target.toLowerCase()} ${money(target[i])}">
        <rect class="hit" x="${left + slot * i}" y="0" width="${slot}" height="${height}"/>
        <path class="bar" d="M${x} ${base}V${y(v) + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>
        <path class="goal" d="M${middle - bar / 2 - 4} ${y(target[i])}h${bar + 8}"/>
        ${width > 420 || i % 2 === 0 ? `<text x="${middle}" y="${height - 6}" text-anchor="middle">${text.months[i]}</text>` : ''}</g>`;
    });
    el('months').innerHTML = `<svg viewBox="0 0 ${width} ${height}" height="${height}" role="group" aria-label="${el('months-title').textContent}">${svg}</svg>`;
  };

  let selected = 'all';
  const draw = () => {
    const picked = selected === 'all' ? regions : [selected];
    const get = key => add(picked.map(r => DATA[r][key]));
    const sales = get('sales'), target = get('target'), lines = get('lines'), funnel = get('funnel');
    const total = sum(sales), goal = sum(target), previous = sum(picked.map(r => DATA[r].previous));
    const gap = share(total, goal) - 100, growth = share(total, previous) - 100;

    el('finding').textContent = selected === 'all' ? text.headAll(gap, text[weakest]) : text.headOne(text[selected], Math.abs(gap), gap >= 0);
    const others = regions.filter(r => r !== weakest).map(winRate);
    el('note').textContent = text.note(text[weakest], winRate(weakest), Math.min(...others), Math.max(...others));

    const tiles = [
      [money(total), `${growth < 0 ? '−' : '+'}${Math.abs(growth)}% ${text.versus}`],
      [`${share(total, goal)}%`, `${text.goal} ${money(goal)}`],
      [`${share(funnel[3], funnel[2])}%`, text.closed(funnel[3], funnel[2])],
      [money(total / funnel[3]), `${funnel[3]} ${text.deals}`],
    ];
    el('tiles').innerHTML = tiles.map(([value, sub], i) => `<div><span>${text.tiles[i]}</span><strong>${value}</strong><small>${sub}</small></div>`).join('');

    columns(sales, target);
    const topRegion = Math.max(...regions.map(r => Math.max(sum(DATA[r].sales), sum(DATA[r].target))));
    el('regions').innerHTML = regions.map(r => row(text[r], `${share(sum(DATA[r].sales), sum(DATA[r].target))}% ${text.ofTarget}`,
      sum(DATA[r].sales), topRegion, money(sum(DATA[r].sales)), sum(DATA[r].target), selected !== 'all' && r !== selected)).join('');
    el('funnel').innerHTML = funnel.map((v, i) => row(text.stages[i], i ? `${share(v, funnel[i - 1])}% ${text.ofPrevious}` : '', v, funnel[0], number(v))).join('');
    el('lines').innerHTML = lines.map((v, i) => row(`${text.line} ${'ABC'[i]}`, '', v, Math.max(...lines), money(v))).join('');
    el('table').innerHTML = `<thead><tr><th>${text.month}</th><th>${text.sales}</th><th>${text.target}</th></tr></thead><tbody>${
      sales.map((v, i) => `<tr><td>${text.months[i]}</td><td>${money(v)}</td><td>${money(target[i])}</td></tr>`).join('')}</tbody>`;
  };

  el('filter').innerHTML = ['all', ...regions].map(r => `<button type="button" data-region="${r}" aria-pressed="${r === 'all'}">${text[r]}</button>`).join('');
  el('filter').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    selected = button.dataset.region;
    for (const b of el('filter').children) b.setAttribute('aria-pressed', b === button);
    draw();
  });

  const tip = el('tip');
  const show = event => {
    const mark = event.target.closest('[data-tip]');
    tip.hidden = !mark;
    if (!mark) return;
    tip.textContent = mark.dataset.tip;
    const box = mark.getBoundingClientRect(), half = tip.offsetWidth / 2 + 8;
    tip.style.left = `${Math.min(innerWidth - half, Math.max(half, box.left + box.width / 2))}px`;
    tip.style.top = `${Math.max(44, box.top)}px`;
  };
  for (const type of ['pointerover', 'focusin']) el('board').addEventListener(type, show);
  for (const type of ['pointerleave', 'focusout']) el('board').addEventListener(type, () => { tip.hidden = true; });
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

  draw();
  let drawn = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== drawn) { drawn = innerWidth; draw(); } });
}
