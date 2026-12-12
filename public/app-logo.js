/* LOGO PRINT HEADER: brand print documents and the public tracking page with static images from /images. No user-uploaded logo. */
(() => {
  'use strict';

  const html = document.documentElement;
  const saved = localStorage.getItem('orp_theme');
  if (saved === 'dark') html.classList.add('theme-dark');
  else if (saved === 'light') html.classList.add('theme-light');
  else if (window.matchMedia('(prefers-color-scheme: dark)').matches) html.classList.add('theme-dark');
  else html.classList.add('theme-light');

  function themeMatchesDark() {
    const saved = localStorage.getItem('orp_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function themeLogo() {
    return themeMatchesDark() ? '/images/logo-dark.png' : '/images/logo-light.png';
  }

  // <!-- LOGO PRINT HEADER: place the shop logo in print headers for receipts and invoices. -->
  function brandPrintArea() {
    const area = document.getElementById('print-area');
    const head = area?.querySelector('.doc .head');
    if (!head || head.querySelector('.orp-print-logo')) return;
    const storeBlock = head.firstElementChild;
    if (!storeBlock) return;
    const img = document.createElement('img');
    img.className = 'orp-print-logo';
    img.src = '/images/logo-print.png';
    img.alt = 'Store logo';
    img.style.cssText = 'display:block;max-width:150px;max-height:70px;object-fit:contain;margin:0 0 8px';
    img.onerror = () => img.remove();
    storeBlock.insertBefore(img, storeBlock.firstChild);
  }

  // <!-- LOGO PRINT HEADER: display the shop logo on the publicly shareable tracking page. -->
  function brandTrackingPage() {
    if (!location.pathname.startsWith('/track/')) return;
    const app = document.getElementById('app');
    if (!app) return;
    let img = app.querySelector('.orp-tracking-logo');
    if (!img) {
      img = document.createElement('img');
      img.className = 'orp-tracking-logo';
      img.alt = 'Store logo';
      img.style.cssText = 'display:block;width:100%;height:auto;object-fit:contain;margin:0 auto 14px';
      img.onerror = () => img.remove();
      app.insertBefore(img, app.firstChild);
    }
    img.src = themeLogo();
  }

  function updateBranding() {
    brandPrintArea();
    brandTrackingPage();
  }
  const observer = new MutationObserver(updateBranding);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  updateBranding();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { updateBranding(); });
})();
