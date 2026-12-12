/* LOGO PRINT HEADER: brand print documents and the public tracking page with static images from /images. No user-uploaded logo. */
(() => {
  'use strict';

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
    const heading = app?.querySelector('h1');
    if (!heading || app.querySelector('.orp-tracking-logo')) return;
    const img = document.createElement('img');
    img.className = 'orp-tracking-logo';
    img.src = '/images/logo-track.png';
    img.alt = 'Store logo';
    img.style.cssText = 'display:block;max-width:220px;max-height:100px;object-fit:contain;margin:0 auto 14px';
    img.onerror = () => img.remove();
    heading.parentNode.insertBefore(img, heading);
  }

  function updateBranding() {
    brandPrintArea();
    brandTrackingPage();
  }
  const observer = new MutationObserver(updateBranding);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  updateBranding();
})();
