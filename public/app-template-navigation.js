/* <!-- LOGO PRINT HEADER: navigate directly to the template editor without asking the core SPA router to resolve a non-core route. --> */
(() => {
  'use strict';
  const STORAGE = 'orp_document_templates_v1';
  const FIELDS = {
    receipt: [['store_name','Store name'],['store_address','Store address'],['store_contact','Store phone and email'],['document_title','Receipt title'],['document_number','Receipt number'],['date','Date'],['customer','Customer'],['device','Device and serial'],['problem','Problem'],['estimate','Estimate'],['due_date','Due date'],['deposit','Deposit paid'],['custom','Custom ticket fields'],['tracking','Tracking link'],['terms','Terms and conditions'],['signature','Customer signature']],
    invoice: [['store_name','Store name'],['store_address','Store address'],['store_contact','Store phone and email'],['document_title','Invoice / receipt title'],['document_number','Invoice number'],['date','Date'],['customer','Customer name and contact'],['ticket','Repair ticket and warranty'],['items','Line items'],['subtotal','Subtotal'],['discount','Discount'],['tax','Tax'],['total','Total'],['paid','Paid'],['balance','Balance'],['overpaid','Overpayment notice'],['payments','Payment history'],['terms','Terms and conditions']],
    tracking: [['store_name','Store name'],['ticket_number','Ticket number'],['device','Device'],['status','Repair status'],['due_date','Estimated ready date'],['estimate','Estimate'],['updates','Technician updates'],['questions','Store contact details'],['powered_by','Powered-by footer']],
  };
  const DEFAULTS = Object.fromEntries(Object.entries(FIELDS).map(([type, fields]) => [type, Object.fromEntries(fields.map(([key, label]) => [key, { enabled: true, label }]))]));
  const TITLES = { receipt: 'Receipt template', invoice: 'Invoice template', tracking: 'Tracking page template' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  let templates;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || '{}');
    templates = Object.fromEntries(Object.entries(DEFAULTS).map(([type, defaults]) => [type, Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, { enabled: typeof saved?.[type]?.[key]?.enabled === 'boolean' ? saved[type][key].enabled : true, label: typeof saved?.[type]?.[key]?.label === 'string' ? saved[type][key].label : value.label }]))]));
  } catch { templates = JSON.parse(JSON.stringify(DEFAULTS)); }
  const value = (type, key) => templates[type]?.[key] || DEFAULTS[type][key];

  function preview(type) {
    const row = (key, content) => value(type, key).enabled ? `<p><b>${esc(value(type, key).label)}:</b> ${content}</p>` : '';
    if (type === 'tracking') return `<div class="orp-tpl-paper"><h2>${value(type,'store_name').enabled ? 'Sample Repair Shop' : ''}</h2><h3>Repair status</h3>${row('ticket_number','T-1042')}${row('device','Apple iPhone 15')}<hr><h3>${esc(value(type,'status').label)}</h3><ol><li>New</li><li>In repair</li><li>Ready for pickup</li></ol>${row('due_date','Dec 12, 2026')}${row('estimate','$129.00')}${row('updates','Screen replacement completed.')}${row('questions','555-0100 · 123 Main Street')}${row('powered_by','OpenRepairPOS')}</div>`;
    const isReceipt = type === 'receipt';
    return `<div class="orp-tpl-paper"><header class="orp-tpl-head"><div>${value(type,'store_name').enabled ? '<strong>Sample Repair Shop</strong>' : ''}${row('store_address','123 Main Street')}${row('store_contact','555-0100 · shop@example.com')}</div><div><h2>${esc(value(type,'document_title').label)}</h2>${row('document_number',isReceipt?'T-1042':'INV-1001')}${row('date','Dec 7, 2026')}</div></header>${row('customer','Alex Customer · 555-0199')}${isReceipt ? `${row('device','Apple iPhone 15 · Serial 12345')}${row('problem','Cracked screen')}${row('estimate','$129.00')}${row('due_date','Dec 12, 2026')}${row('deposit','$25.00')}${row('custom','Color: Black')}${row('tracking','example.com/track/…')}${row('terms','Repairs carry a warranty on parts and labor.')}${row('signature','____________________')}` : `${value(type,'items').enabled?'<table><tr><th>Description</th><th>Qty</th><th>Amount</th></tr><tr><td>Screen replacement</td><td>1</td><td>$129.00</td></tr></table>':''}${row('ticket','T-1042 · Warranty 90 days')}${row('subtotal','$129.00')}${row('discount','$0.00')}${row('tax','$10.32')}${row('total','$139.32')}${row('paid','$25.00')}${row('balance','$114.32')}${row('overpaid','')}${row('payments','Cash $25.00')}${row('terms','Repairs carry a warranty on parts and labor.')}`}</div>`;
  }
  function render(type) {
    const host = document.querySelector('#main #tab');
    if (!host) return;
    host.innerHTML = `<!-- LOGO PRINT HEADER: left-side template field controls and right-side live preview. -->
      <div class="orp-template-editor"><section class="card"><h2>${TITLES[type]}</h2><p class="small muted">Choose fields and edit their labels. Changes apply to this browser and are reflected in the preview.</p>
      ${FIELDS[type].map(([key,label]) => `<div class="orp-template-field"><label class="check"><input type="checkbox" data-on="${key}" ${value(type,key).enabled?'checked':''}> ${esc(label)}</label><input data-label="${key}" aria-label="${esc(label)} label" value="${esc(value(type,key).label)}" maxlength="60"></div>`).join('')}
      <button class="btn primary" id="orp-template-save">Save ${TITLES[type]}</button></section><section class="card"><h2>Preview</h2><div id="orp-template-preview">${preview(type)}</div></section></div>`;
    const update = () => {
      for (const [key,label] of FIELDS[type]) templates[type][key] = { enabled: host.querySelector(`[data-on="${key}"]`).checked, label: host.querySelector(`[data-label="${key}"]`).value.trim() || label };
      host.querySelector('#orp-template-preview').innerHTML = preview(type);
    };
    host.querySelectorAll('[data-on],[data-label]').forEach((input) => input.addEventListener('input', update));
    host.querySelector('#orp-template-save').onclick = () => {
      update();
      try { localStorage.setItem(STORAGE, JSON.stringify(templates)); document.getElementById('toast')?.replaceChildren('Template saved in this browser.'); const toast=document.getElementById('toast'); if(toast){toast.hidden=false;toast.className='toast';} }
      catch { alert('Could not save this template. Browser storage may be full.'); }
    };
  }
  function tabs() {
    const nav = document.querySelector('#main .tabs');
    if (!nav || nav.querySelector('[data-template-nav]')) return;
    for (const [type,title] of Object.entries(TITLES)) {
      const a = document.createElement('a'); a.href = `#/settings/${type}-template`; a.textContent = title; a.dataset.templateNav = type; nav.appendChild(a);
    }
  }
  // Capture the click so the existing SPA router never treats these extension tabs as unknown pages.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-template-nav]');
    if (!link) return;
    event.preventDefault();
    const type = link.dataset.templateNav;
    document.querySelectorAll('#main .tabs a').forEach((a) => a.classList.toggle('on', a === link));
    history.replaceState(null, '', link.href);
    render(type);
  }, true);
  const observer = new MutationObserver(tabs);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  tabs();
})();
