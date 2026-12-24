// Knowledge graph, drawn with d3 from graph.json (written by hooks.py).
// graph/?tag=least-squares opens with that tag selected.
(async () => {
  const COLORS = { 'linear-algebra': '#3b8fd0', optimization: '#e08a2c', control: '#3fa66b', probability: '#a06cd5', modeling: '#d0525f', 'trajectory-generation': '#1fa8a8' };
  const SPARE = ['#b08d1e', '#c65fa8', '#7a8f2a', '#6b7fd7']; // for new subjects
  const base = new URL(document.currentScript.dataset.base.replace(/\/?$/, '/'), location.href);
  const box = document.getElementById('graph');
  const data = await (await fetch(new URL('graph.json', base))).json();
  const words = (s) => s.replaceAll('-', ' ');

  const used = new Set(data.nodes.map((n) => n.subject));
  const subjects = [...Object.keys(COLORS).filter((s) => used.has(s)), ...[...used].filter((s) => !COLORS[s]).sort()];
  const color = (s) => COLORS[s] ?? SPARE[subjects.filter((x) => !COLORS[x]).indexOf(s) % SPARE.length];
  const tags = [...new Set(data.nodes.flatMap((n) => n.tags))].map((t) => ({ id: `#${t}`, title: words(t), tag: true }));

  box.innerHTML = `<div class="bar">${subjects.map((s) => `<span><i style="background:${color(s)}"></i>${words(s)}</span>`).join('')}<label><input type="checkbox" checked> show tags</label></div>`;
  const showTags = box.querySelector('input');
  const svg = d3.select(box).append('svg');
  const view = svg.append('g');
  let relabel = () => {};
  const zoom = d3.zoom().scaleExtent([0.2, 5]).on('zoom', (event) => { view.attr('transform', event.transform); relabel(); });
  svg.call(zoom).on('dblclick.zoom', null);
  let selected = `#${new URLSearchParams(location.search).get('tag')}`;

  function draw() {
    relabel = () => {};
    view.selectAll('*').remove();
    const width = svg.node().clientWidth, height = svg.node().clientHeight;
    const nodes = [...data.nodes, ...(showTags.checked ? tags : [])].map((n) => ({ ...n }));
    const links = data.links.map(([source, target]) => ({ source, target }));
    if (showTags.checked) for (const n of data.nodes) for (const t of n.tags) links.push({ source: n.id, target: `#${t}`, tag: true });

    const near = new Map(nodes.map((n) => [n.id, new Set([n.id])]));
    for (const { source, target } of links) { near.get(source).add(target); near.get(target).add(source); }
    const degree = (n) => near.get(n.id).size - 1;
    const radius = (n) => (n.tag ? 4 : 5 + Math.sqrt(degree(n)) * 1.3);

    // Pull harder across the short side, so the graph takes the shape of the window.
    const narrow = Math.min(1, width / height);
    d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((n) => n.id).distance((l) => (l.tag ? 48 : 60)).strength(0.32))
      .force('charge', d3.forceManyBody().strength(-230))
      .force('x', d3.forceX().strength(0.05 / narrow ** 2))
      .force('y', d3.forceY().strength(0.09 * narrow))
      .force('collide', d3.forceCollide(13))
      .stop().tick(350);

    const line = view.append('g').selectAll('line').data(links).join('line').attr('class', (l) => (l.tag ? 'to-tag' : null));
    const dot = view.append('g').selectAll('g').data(nodes).join('g').attr('class', (n) => (n.tag ? 'tag' : 'note'));
    dot.append('circle').attr('r', radius).attr('fill', (n) => (n.tag ? '#8a949c' : color(n.subject)));
    dot.append('title').text((n) => n.title);
    const label = dot.append('text').text((n) => (n.title.length > 40 ? `${n.title.slice(0, 38)}…` : n.title));
    const place = () => {
      line.attr('x1', (l) => l.source.x).attr('y1', (l) => l.source.y).attr('x2', (l) => l.target.x).attr('y2', (l) => l.target.y);
      dot.attr('transform', (n) => `translate(${n.x},${n.y})`);
    };
    place();

    // Show labels beside, above or below their dot, and skip those that do not fit.
    function placeLabels(wanted, first) {
      const now = d3.zoomTransform(svg.node());
      const size = 13 / now.k;
      const [left, top] = now.invert([0, 0]), [right, bottom] = now.invert([width, height]);
      const taken = nodes.map((n) => [n.x - radius(n), n.y - radius(n), n.x + radius(n), n.y + radius(n)]);
      const free = (b) => b[0] > left && b[2] < right && b[1] > top && b[3] < bottom && !taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
      label.style('display', 'none').style('font-size', `${size}px`);
      const order = label.filter(wanted).nodes().map((el) => [el, d3.select(el).datum()])
        .sort(([, a], [, b]) => (b === first) - (a === first) || degree(b) - degree(a));
      for (const [el, n] of order) {
        el.style.display = '';
        const w = el.getComputedTextLength(), gap = radius(n) + 5 / now.k;
        const spot = [[gap, size * 0.35], [-gap - w, size * 0.35], [-w / 2, -gap], [-w / 2, gap + size * 0.8]]
          .map(([x, y]) => ({ x, y, box: [n.x + x, n.y + y - size * 0.8, n.x + x + w, n.y + y + size * 0.2] }))
          .find((s) => free(s.box));
        if (!spot) { el.style.display = 'none'; continue; }
        el.setAttribute('x', spot.x);
        el.setAttribute('y', spot.y);
        taken.push(spot.box);
      }
    }

    let current = null;
    function focus(n) {
      current = n;
      const group = n && near.get(n.id);
      dot.classed('dim', (m) => group && !group.has(m.id));
      line.classed('dim', (l) => n && l.source !== n && l.target !== n);
      placeLabels((m) => (group ? group.has(m.id) : m.tag), n);
    }
    relabel = () => focus(current);

    // Fit a group of dots into the view.
    function fit(group, margin) {
      const [x0, x1] = d3.extent(group, (n) => n.x), [y0, y1] = d3.extent(group, (n) => n.y);
      const k = Math.min(1.8, (width - 2 * margin) / (x1 - x0 + 1), (height - 60) / (y1 - y0 + 1));
      svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2 - (k * (x0 + x1)) / 2, height / 2 - (k * (y0 + y1)) / 2).scale(k));
    }
    const wide = width > 600;
    let pinned = null;
    function pin(n) {
      pinned = n;
      selected = n?.id;
      focus(n);
      if (n) fit(nodes.filter((m) => near.get(n.id).has(m.id)), wide ? 200 : 60);
      else fit(nodes, wide ? 70 : 20);
    }
    pin(nodes.find((n) => n.id === selected) ?? null);

    const touch = matchMedia('(hover: none)').matches;
    dot.on('mouseenter', (event, n) => { if (!touch) focus(n); })
      .on('mouseleave', () => { if (!touch) focus(pinned); })
      .on('click', (event, n) => {
        event.stopPropagation();
        // Without a mouse, the first tap shows a note's name and the second opens it.
        if (n.tag || (touch && pinned !== n)) pin(pinned === n ? null : n);
        else location.href = new URL(n.url, base);
      })
      .call(d3.drag().on('drag', (event, n) => { n.x = event.x; n.y = event.y; place(); relabel(); }));
    svg.on('click', () => { if (pinned) pin(null); });
  }

  draw();
  showTags.addEventListener('change', draw);
  let last = box.clientWidth;
  addEventListener('resize', () => { if (box.clientWidth !== last) { last = box.clientWidth; draw(); } });
})();
