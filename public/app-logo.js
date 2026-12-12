/* LOGO PRINT HEADER: store the shop logo server-side, add Store settings controls, brand print documents and public tracking. */
(() => {
  'use strict';
  const esc = (v) => String(v ?? '').replace(/[&<>']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let logoCache = ''; // loaded from /api/settings/logo
  const getLogo = () => logoCache;
  const setNotice = (message, isError = false) => {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast' + (isError ? ' err' : '');
    toast.hidden = false;
    clearTimeout(setNotice.timer);
    setNotice.timer = setTimeout(() => { toast.hidden = true; }, isError ? 5000 : 2500);
  };
  const imageMarkup = (data, cls, style) => data
    ? `<img class="${cls}" src="${esc(data)}" alt="Store logo" style="${style}" onerror="this.hidden=true">`
    : '';

  async function loadLogo() {
    try {
      const r = await fetch('/api/settings/logo');
      if (r.ok) { const data = await r.json(); logoCache = data.logo || ''; }
    } catch { logoCache = ''; }
    updateBranding();
  }

  // <!-- LOGO PRINT HEADER: upload UI is added to Settings → Store without disturbing the existing settings form. -->
  function addStoreLogoControls() {
    const settingsTab = document.getElementById('tab');
    const form = settingsTab?.querySelector('#sf');
    if (!form || !form.querySelector('[name="store_name"]') || form.querySelector('#orp-logo-setting')) return;
    const section = document.createElement('section');
    section.id = 'orp-logo-setting';
    section.className = 'field';
    section.innerHTML = `<!-- LOGO PRINT HEADER: logo upload and preview -->\n      <label for="orp-logo-file">Store logo for receipts, invoices and tracking</label>\n      <input id="orp-logo-file" type="file" accept="image/png,image/jpeg,image/webp">\n      <p class="small muted">PNG, JPG or WebP; maximum 1 MB. The logo is saved for your shop.</p>\n      <div id="orp-logo-preview" style="margin:8px 0"></div>\n      <button type="button" class="btn sm" id="orp-logo-remove">Remove logo</button>`;
    const saveButton = form.querySelector('button[type="submit"], button:not([type])');
    if (saveButton) form.insertBefore(section, saveButton);
    else form.appendChild(section);

    const preview = section.querySelector('#orp-logo-preview');
    const drawPreview = () => {
      preview.innerHTML = imageMarkup(getLogo(), 'orp-logo-preview-image', 'display:block;max-width:180px;max-height:90px;object-fit:contain');
      section.querySelector('#orp-logo-remove').disabled = !getLogo();
    };
    section.querySelector('#orp-logo-file').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        setNotice('Choose a PNG, JPG or WebP image.', true);
        event.target.value = '';
        return;
      }
      if (file.size > 1024 * 1024) {
        setNotice('Logo must be 1 MB or smaller.', true);
        event.target.value = '';
        return;
      }
      const formData = new FormData();
      formData.append('logo', file);
      try {
        const r = await fetch('/api/settings/logo', { method: 'POST', body: formData });
        if (!r.ok) { const data = await r.json().catch(() => ({})); setNotice(data.error || 'Could not upload the logo.', true); event.target.value = ''; return; }
        const data = await r.json();
        logoCache = data.logo || '';
        drawPreview();
        setNotice('Logo saved for your shop.');
      } catch {
        setNotice('Could not upload the logo.', true);
        event.target.value = '';
      }
    });
    section.querySelector('#orp-logo-remove').addEventListener('click', async () => {
      try {
        const r = await fetch('/api/settings/logo', { method: 'DELETE' });
        if (!r.ok) throw new Error();
        logoCache = '';
        drawPreview();
        setNotice('Logo removed.');
      } catch {
        setNotice('Could not remove the logo.', true);
      }
    });
    drawPreview();
  }

  // <!-- LOGO PRINT HEADER: place the logo in the shared print header; store name remains the fallback. -->
  function brandPrintArea() {
    const area = document.getElementById('print-area');
    const head = area?.querySelector('.doc .head');
    if (!head || head.querySelector('.orp-print-logo')) return;
    const logo = getLogo();
    // Use repo logo-print.png as default if no custom logo uploaded
    const printLogo = logo || '/images/logo-print.png';
    const storeBlock = head.firstElementChild;
    if (!storeBlock) return;
    const img = document.createElement('img');
    img.className = 'orp-print-logo';
    img.src = printLogo;
    img.alt = 'Store logo';
    img.style.cssText = 'display:block;max-width:150px;max-height:70px;object-fit:contain;margin:0 0 8px';
    img.onerror = () => img.remove();
    storeBlock.insertBefore(img, storeBlock.firstChild);
  }

  // <!-- LOGO PRINT HEADER: display the same shop logo on the publicly shareable tracking page when available. -->
  function brandTrackingPage() {
    if (!location.pathname.startsWith('/track/')) return;
    const app = document.getElementById('app');
    const heading = app?.querySelector('h1');
    if (!heading || app.querySelector('.orp-tracking-logo')) return;
    const logo = getLogo();
    // Use repo logo-track.png as default if no custom logo uploaded
    const trackLogo = logo || '/images/logo-track.png';
    const img = document.createElement('img');
    img.className = 'orp-tracking-logo';
    img.src = trackLogo;
    img.alt = 'Store logo';
    img.style.cssText = 'display:block;max-width:220px;max-height:100px;object-fit:contain;margin:0 auto 14px';
    img.onerror = () => img.remove();
    heading.parentNode.insertBefore(img, heading);
  }

  function updateBranding() {
    addStoreLogoControls();
    brandPrintArea();
    brandTrackingPage();
  }
  const observer = new MutationObserver(updateBranding);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  loadLogo();
})();
