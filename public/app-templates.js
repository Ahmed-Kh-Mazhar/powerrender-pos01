/* <!-- LOGO PRINT HEADER: TEMPLATE DATA — shared receipt/invoice/tracking field sets, saved labels, and applying them to print blocks and the tracking page. --> */
(() => {
  'use strict';
  const STORAGE = 'orp_document_templates_v1';
  const ESC = (value) => String(value ?? '').replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FIELD_SETS = {
    receipt: [
      ['store_name', 'Store name'], ['store_address', 'Store address'], ['store_contact', 'Store phone and email'],
      ['document_title', 'Receipt title'], ['document_number', 'Receipt number'], ['date', 'Date'],
      ['customer', 'Customer'], ['device', 'Device and serial'], ['problem', 'Problem'], ['estimate', 'Estimate'],
      ['due_date', 'Due date'], ['deposit', 'Deposit paid'], ['custom', 'Custom ticket fields'], ['tracking', 'Tracking link'],
      ['terms', 'Terms and conditions'], ['signature', 'Customer signature'],
    ],
    invoice: [
      ['store_name', 'Store name'], ['store_address', 'Store address'], ['store_contact', 'Store phone and email'],
      ['document_title', 'Invoice / receipt title'], ['document_number', 'Invoice number'], ['date', 'Date'],
      ['customer', 'Customer name and contact'], ['ticket', 'Repair ticket and warranty'], ['items', 'Line items'],
      ['subtotal', 'Subtotal'], ['discount', 'Discount'], ['tax', 'Tax'], ['total', 'Total'],
      ['paid', 'Paid'], ['balance', 'Balance'], ['overpaid', 'Overpayment notice'], ['payments', 'Payment history'], ['terms', 'Terms and conditions'],
    ],
    tracking: [
      ['store_name', 'Store name'], ['ticket_number', 'Ticket number'], ['device', 'Device'], ['status', 'Repair status'],
      ['due_date', 'Estimated ready date'], ['estimate', 'Estimate'], ['updates', 'Technician updates'],
      ['questions', 'Store contact details'], ['powered_by', 'Powered-by footer'],
    ],
  };
  const DEFAULTS = Object.fromEntries(Object.entries(FIELD_SETS).map(([name, fields]) => [name, Object.fromEntries(fields.map(([key, label]) => [key, { enabled: true, label }]))]));
  let templates = load();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) || '{}');
      return Object.fromEntries(Object.entries(DEFAULTS).map(([name, fields]) => [name, Object.fromEntries(Object.entries(fields).map(([key, defaults]) => {
        const value = saved?.[name]?.[key];
        return [key, { enabled: typeof value?.enabled === 'boolean' ? value.enabled : defaults.enabled, label: typeof value?.label === 'string' ? value.label.slice(0, 60) : defaults.label }];
      }))]));
    } catch { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  const cfg = (template, key) => templates?.[template]?.[key] || DEFAULTS[template]?.[key] || { enabled: true, label: key };
  function save() {
    try { localStorage.setItem(STORAGE, JSON.stringify(templates)); notice('Template saved in this browser.'); }
    catch { notice('Could not save template; browser storage may be full.', true); }
  }
  function notice(message, error = false) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message; toast.className = 'toast' + (error ? ' err' : ''); toast.hidden = false;
    clearTimeout(notice.timer); notice.timer = setTimeout(() => { toast.hidden = true; }, error ? 5000 : 2400);
  }

  function alterPrintField(node, template, key) {
    const option = cfg(template, key);
    node.style.display = option.enabled ? '' : 'none';
    if (!option.enabled || !option.label) return;
    const bold = node.querySelector('b');
    if (bold && /:\s*$/.test(bold.textContent)) bold.textContent = `${option.label}:`;
  }
  function splitLabelledParagraph(p, template, names) {
    if (p.dataset.orpTemplateProcessed) return;
    p.dataset.orpTemplateProcessed = 'true';
    const chunks = p.innerHTML.split(/<br\s*\/?>/i);
    if (chunks.length < 2) return;
    p.innerHTML = chunks.map((chunk) => {
      const match = chunk.match(/<b>\s*([^<:]+):\s*<\/b>/i);
      if (!match) return chunk;
      const key = names[match[1].trim().toLowerCase()];
      if (!key) return chunk;
      const option = cfg(template, key);
      if (!option.enabled) return '';
      return chunk.replace(match[0], `<b>${ESC(option.label)}:</b>`);
    }).filter(Boolean).join('<br>');
  }
  function applyPrintTemplate(doc) {
    const title = doc.querySelector('.head > div:nth-child(2)')?.textContent?.toLowerCase() || '';
    const template = title.includes('invoice') ? 'invoice' : title.includes('receipt') ? 'receipt' : '';
    if (!template || doc.dataset.orpTemplate === template) return;
    doc.dataset.orpTemplate = template;
    const head = doc.querySelector('.head');
    if (head) {
      const store = head.firstElementChild;
      const storeParts = [...(store?.children || [])];
      if (storeParts[0]) alterPrintField(storeParts[0], template, 'store_name');
      if (storeParts[1]) alterPrintField(storeParts[1], template, 'store_address');
      if (storeParts[2]) alterPrintField(storeParts[2], template, 'store_contact');
      const docInfo = head.children[1];
      if (docInfo?.children[0]) alterPrintField(docInfo.children[0], template, 'document_title');
      if (docInfo?.children[1]) alterPrintField(docInfo.children[1], template, 'document_number');
      if (docInfo?.children[2]) alterPrintField(docInfo.children[2], template, 'date');
    }
    const paragraphs = [...doc.querySelectorAll(':scope > p')];
    if (template === 'receipt') {
      splitLabelledParagraph(paragraphs[0], template, { customer: 'customer', device: 'device', problem: 'problem', estimate: 'estimate', due: 'due_date', 'deposit paid': 'deposit' });
      paragraphs[1] && alterPrintField(paragraphs[1], template, 'tracking');
      paragraphs[2] && alterPrintField(paragraphs[2], template, 'terms');
      const signature = doc.querySelector('img[src*="data:image/png"], .doc > p:last-child');
      if (signature && signature !== paragraphs[2]) alterPrintField(signature, template, 'signature');
    } else {
      splitLabelledParagraph(paragraphs[0], template, { 'bill to': 'customer', 'repair ticket': 'ticket' });
      const tables = [...doc.querySelectorAll(':scope > table')];
      if (tables[0]) alterPrintField(tables[0], template, 'items');
      const totalRows = tables[1] ? [...tables[1].querySelectorAll('tr')] : [];
      const keys = { subtotal: 'subtotal', discount: 'discount', tax: 'tax', total: 'total', paid: 'paid', balance: 'balance', 'deposit exceeded': 'overpaid' };
      totalRows.forEach((row) => {
        const text = row.cells[0]?.textContent?.trim().toLowerCase() || '';
        const key = Object.keys(keys).find((candidate) => text.startsWith(candidate));
        if (key) alterPrintField(row, template, keys[key]);
      });
      paragraphs.slice(1).forEach((p) => {
        const text = p.textContent.toLowerCase();
        if (text.startsWith('payments:')) alterPrintField(p, template, 'payments');
        else if (text.includes('warranty') || text.includes('data loss')) alterPrintField(p, template, 'terms');
      });
    }
  }

  function applyTrackingTemplate() {
    if (!location.pathname.startsWith('/track/')) return;
    const app = document.getElementById('app');
    if (!app || app.dataset.orpTemplateApplied === 'true') return;
    const heading = app.querySelector('h1');
    if (!heading) return;
    app.dataset.orpTemplateApplied = 'true';
    const field = (key, node) => {
      if (!node) return;
      const option = cfg('tracking', key);
      node.style.display = option.enabled ? '' : 'none';
      if (!option.enabled) return;
      const label = node.querySelector('h2');
      if (label) label.textContent = option.label;
    };
    field('store_name', heading);
    const subtitle = heading.nextElementSibling;
    if (subtitle) {
      const option = cfg('tracking', 'ticket_number');
      subtitle.style.display = option.enabled ? '' : 'none';
      if (option.enabled) subtitle.innerHTML = `${ESC(option.label)} · ${subtitle.innerHTML.replace(/^Repair\s+/i, '')}`;
    }
    const cards = [...app.querySelectorAll('.card')];
    if (cards[0]) {
      field('status', cards[0]);
      const paragraphs = [...cards[0].querySelectorAll(':scope > p')];
      paragraphs.forEach((p) => {
        if (/Estimated ready:/i.test(p.textContent)) { const option = cfg('tracking', 'due_date'); p.style.display = option.enabled ? '' : 'none'; if (option.enabled) p.querySelector('b')?.parentNode?.insertBefore(document.createTextNode(`${option.label}: `), p.querySelector('b')); }
        if (/Estimate:/i.test(p.textContent)) { const option = cfg('tracking', 'estimate'); p.style.display = option.enabled ? '' : 'none'; if (option.enabled) p.querySelector('b')?.parentNode?.insertBefore(document.createTextNode(`${option.label}: `), p.querySelector('b')); }
      });
    }
    const updates = cards.find((card) => card.querySelector('h2')?.textContent.toLowerCase().includes('updates'));
    field('updates', updates);
    const questions = cards.find((card) => card.querySelector('h2')?.textContent.toLowerCase().includes('questions'));
    field('questions', questions);
    const footer = app.querySelector('p[style*="text-align:center"]');
    field('powered_by', footer);
  }

  function applyTemplates() {
    document.querySelectorAll('#print-area .doc').forEach(applyPrintTemplate);
    applyTrackingTemplate();
  }
  const observer = new MutationObserver(applyTemplates);
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
  window.addEventListener('hashchange', () => setTimeout(applyTemplates, 0));
  window.addEventListener('storage', () => { templates = load(); applyTemplates(); });
  applyTemplates();
})();
