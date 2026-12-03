// Cookie consent and analytics loader. Config comes from includes/analytics.php (window.SD_ANALYTICS).
(() => {
  const cfg = window.SD_ANALYTICS || {};
  const KEY = 'sd-consent';
  const box = document.querySelector('[data-consent]');
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode: ask again next visit */ } };
  let loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;
    if (cfg.ga4) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', cfg.ga4);
    }
    if (cfg.clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', cfg.clarity);
      window.clarity('consent');
    }
  }

  const track = (name, params) => {
    if (!loaded) return;
    if (window.gtag) window.gtag('event', name, params || {});
    if (window.clarity) window.clarity('event', name);
  };

  // Clicks people make to get in touch
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const where = a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : a.classList.contains('wa-float') ? 'floating_button' : 'page';
    if (/^https:\/\/wa\.me\//.test(href)) track('whatsapp_click', { link_location: where });
    else if (href.startsWith('tel:')) track('phone_click', { link_location: where });
    else if (href.startsWith('mailto:')) track('email_click', { link_location: where });
  });
  const form = document.querySelector('[data-contact-form]');
  if (form) form.addEventListener('submit', () => track('generate_lead', { method: 'contact_form' }));

  const show = (on) => { if (box) box.hidden = !on; };
  if (box) {
    box.querySelector('[data-consent-yes]').addEventListener('click', () => { set('yes'); show(false); load(); });
    box.querySelector('[data-consent-no]').addEventListener('click', () => { set('no'); show(false); });
  }
  document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    show(true);
    if (box) box.querySelector('[data-consent-yes]').focus();
  }));

  const choice = get();
  if (choice === 'yes') load();
  else if (choice !== 'no') show(true);
})();
