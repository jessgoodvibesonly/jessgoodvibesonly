(function () {
  if (window.__jessBookingTracking) return;
  window.__jessBookingTracking = true;
  const readingURL = 'https://calendly.com/aspiritualwarriorspath/intuitive-clarity-reading-for-entrepreneurs-creators';
  const sent = new Set();
  window.jessTrackSuccess = function (kind, id) {
    if (!['reading', 'wedding'].includes(kind) || !/^[a-zA-Z0-9_-]{8,100}$/.test(id)) return;
    const key = 'jess-conversion:' + kind + ':' + id;
    if (sent.has(key)) return;
    try { if (sessionStorage.getItem(key)) return; } catch (_) {}
    if (typeof window.gtag !== 'function') return;
    const destination = kind === 'reading' ? 'AW-11557080765/I6KfCP7r2MEdEL2d7IYr' : 'AW-11557080765/1pMyCNmj4cEdEL2d7IYr';
    window.gtag('event', 'conversion', {send_to: destination, transaction_id: kind + '-' + id});
    sent.add(key);
    try { sessionStorage.setItem(key, '1'); } catch (_) {}
  };
  document.querySelectorAll('a').forEach(link => {
    if (link.href !== readingURL) return;
    link.setAttribute('aria-haspopup', 'dialog');
    const label = link.getAttribute('aria-label');
    if (label) link.setAttribute('aria-label', label.replace(' (opens in a new tab)', ' (opens booking dialog)'));
  });
  let loading;
  function loadCalendly() {
    if (window.Calendly) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://assets.calendly.com/assets/external/widget.js';
      script.onload = resolve;
      script.onerror = () => { script.remove(); loading = null; reject(new Error('unavailable')); };
      document.head.appendChild(script);
    });
    return loading;
  }
  let dialog, embed, opener;
  function close() { if (dialog) { dialog.close(); dialog.remove(); dialog = null; embed = null; opener?.focus(); } }
  document.addEventListener('click', async function (event) {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.dataset.directBooking) return;
    if (link.href !== readingURL) return;
    event.preventDefault();
    if (dialog) return;
    opener = link;
    dialog = document.createElement('dialog');
    dialog.className = 'reading-dialog';
    dialog.setAttribute('aria-label', 'Book your Intuitive Clarity Reading');
    dialog.innerHTML = '<div class="reading-dialog-bar"><strong>Book your reading · 45 minutes · CA$111</strong><button type="button" aria-label="Close booking">Close ×</button></div><p class="reading-dialog-fallback">Having trouble? <a data-direct-booking="true" target="_blank" rel="noopener noreferrer">Open Calendly in a new tab</a></p><div class="reading-embed"><p>Loading appointment times…</p></div>';
    dialog.querySelector('a').href = readingURL;
    dialog.querySelector('button').onclick = close;
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    document.body.appendChild(dialog);
    embed = dialog.querySelector('.reading-embed');
    dialog.showModal();
    const current = dialog;
    try {
      await loadCalendly();
      if (dialog !== current) return;
      embed.replaceChildren();
      window.Calendly.initInlineWidget({url: readingURL, parentElement: embed});
    } catch (_) {
      if (dialog === current) embed.textContent = 'Calendly could not load. Please use the direct link above.';
    }
  });
  window.addEventListener('message', function (event) {
    if (event.origin !== 'https://calendly.com' || !embed || !dialog?.open) return;
    const frame = embed.querySelector('iframe');
    if (!frame || event.source !== frame.contentWindow || event.data?.event !== 'calendly.event_scheduled') return;
    const uri = event.data.payload?.invitee?.uri;
    const match = typeof uri === 'string' && uri.match(/^https:\/\/api\.calendly\.com\/scheduled_events\/[a-f0-9-]+\/invitees\/([a-f0-9-]+)$/i);
    if (match) window.jessTrackSuccess('reading', match[1]);
  });
})();
