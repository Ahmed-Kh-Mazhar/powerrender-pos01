/* LOGO PRINT HEADER: static logo images from public/images folder. No upload feature. */
(() => {
  'use strict';
  const esc = (v) => String(v ?? '').replace(/[&<>']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Insert a logo image into a placeholder element, with a fallback message if the file is missing.
  function placeLogo(placeholder, src, message, style) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Store logo';
    img.style.cssText = style;
    img.addEventListener('error', () => {
      img.remove();
      const msg = document.createElement('span');
      msg.className = 'orp-logo-missing';
      msg.style.cssText = 'color:var(--muted, #666);font-size:11px;display:block;margin:4px 0';
      msg.textContent = message;
      placeholder.parentNode.insertBefore(msg, placeholder.nextSibling);
      placeholder.remove();
    });
    placeholder.parentNode.replaceChild(img, placeholder);
  }

  // Shell / side logo (left of store name in the app header)
  function brandShell() {
    $$('.orp-shell-logo').forEach((ph) => {
      if (ph.dataset.orpLogoPlaced) return;
      ph.dataset.orpLogoPlaced = '1';
      placeLogo(ph, '/images/logo-light.png', 'Add public/images/logo-light.png', 'display:inline-block;width:32px;height:32px;object-fit:contain;margin-right:6px;vertical-align:middle');
    });
  }

  // Print header logo (receipts and invoices)
  function brandPrintArea() {
    const area = document.getElementById('print-area');
    const head = area?.querySelector('.doc .head');
    if (!head) return;
    $$('.orp-print-logo', head).forEach((ph) => {
      if (ph.dataset.orpLogoPlaced) return;
      ph.dataset.orpLogoPlaced = '1';
      placeLogo(ph, '/images/logo-print.png', 'Add public/images/logo-print.png', 'display:block;max-width:150px;max-height:70px;object-fit:contain;margin:0 0 8px');
    });
  }

  function updateBranding() {
    brandShell();
    brandPrintArea();
  }

  const observer = new MutationObserver(updateBranding);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  updateBranding();
})();
