const root = document.querySelector('.prog');

if (root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const barTitle = root.querySelector('.prog-bar-title');
  const barNote = root.querySelector('.prog-bar-note');

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* Pestañas */
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    barTitle.textContent = tab.querySelector('.prog-tab-name').textContent;
    barNote.hidden = tab.id === 'tab-idea';
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      const next = {
        ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      select(target);
      target.focus();
    });
  });

  /* CRM */
  const stages = ['Consulta', 'Presupuesto', 'Vendido'];
  const leads = [
    { name: 'Mesa de roble', note: 'Llegó por WhatsApp', stage: 0 },
    { name: 'Placard a medida', note: 'Llegó por la web', stage: 0 },
    { name: 'Seis sillas', note: 'Llegó por Instagram', stage: 0 },
    { name: 'Rack de TV', note: 'Esperando respuesta', stage: 1 },
    { name: 'Biblioteca', note: 'Entrega coordinada', stage: 2 }
  ];
  const board = root.querySelector('.crm');
  const drawBoard = moved => {
    board.replaceChildren(...stages.map((stage, s) => {
      const column = el('div');
      const inStage = leads.filter(l => l.stage === s);
      const title = el('p', 'crm-title', stage);
      title.append(el('span', '', inStage.length));
      const cards = el('div', 'crm-cards');
      inStage.forEach(lead => {
        const card = el('button', 'crm-card');
        const next = (s + 1) % stages.length;
        card.type = 'button';
        card.append(el('strong', '', lead.name), el('span', '', lead.note));
        card.setAttribute('aria-label', `${lead.name}, en ${stage}. Pasar a ${stages[next]}`);
        card.addEventListener('click', () => {
          lead.stage = next;
          drawBoard(lead);
        });
        if (lead === moved) card.classList.add('is-new');
        cards.append(card);
      });
      column.append(title, cards);
      return column;
    }));
    if (moved) board.querySelector('.is-new').focus({ preventScroll: true });
  };
  drawBoard();

  /* Cotizador */
  const quote = root.querySelector('.quote');
  const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  const drawQuote = () => {
    const fabric = quote.querySelector('[name="tela"]:checked');
    const sewing = quote.elements.confeccion;
    const meters = Number(quote.elements.metros.value);
    const perMeter = Number(fabric.value) + (sewing.checked ? Number(sewing.value) : 0);
    quote.querySelector('.quote-meters').textContent = `${meters} m`;
    quote.querySelector('.quote-detail').textContent =
      `${fabric.dataset.name}${sewing.checked ? ' con confección' : ''}: ${money.format(perMeter)} por metro`;
    quote.querySelector('.quote-price').textContent = money.format(perMeter * meters);
  };
  quote.addEventListener('input', drawQuote);
  quote.addEventListener('submit', e => e.preventDefault());
  drawQuote();

  /* Buscador */
  const homes = [
    { type: 'Casa', zone: 'Escobar', info: '3 ambientes, con jardín' },
    { type: 'Casa', zone: 'Maschwitz', info: '4 ambientes, con pileta' },
    { type: 'Departamento', zone: 'Escobar', info: '2 ambientes, con balcón' },
    { type: 'Departamento', zone: 'Garín', info: '1 ambiente, a estrenar' },
    { type: 'Lote', zone: 'Maschwitz', info: '600 m², en esquina' }
  ];
  const finder = root.querySelector('.finder');
  const drawHomes = () => {
    const type = finder.elements.tipo.value;
    const zone = finder.elements.zona.value;
    const found = homes.filter(h => (!type || h.type === type) && (!zone || h.zone === zone));
    root.querySelector('.finder-count').textContent = found.length
      ? `${found.length} ${found.length === 1 ? 'propiedad' : 'propiedades'}`
      : 'No hay propiedades con esos filtros. Probá con otra zona.';
    root.querySelector('.finder-list').replaceChildren(...found.map(h => {
      const row = el('li');
      row.append(el('strong', '', `${h.type} en ${h.zone}`), el('span', '', h.info));
      return row;
    }));
  };
  finder.addEventListener('input', drawHomes);
  finder.addEventListener('submit', e => e.preventDefault());
  drawHomes();

  /* Tu idea */
  root.querySelector('.idea').addEventListener('submit', e => {
    e.preventDefault();
    const idea = document.getElementById('idea-text').value.trim();
    const text = idea ? `Hola, quiero un programa para mi negocio. ${idea}` : 'Hola, quiero un programa para mi negocio.';
    window.open(`https://wa.me/541134583302?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}
