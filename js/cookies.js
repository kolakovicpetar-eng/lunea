  // ============ Obavijest o kolačićima + odgođeno učitavanje karte ============
  (function () {
    const KEY = 'lunea_cookie_consent';

    function loadMap() {
      document.querySelectorAll('.booking-map[data-map-src]').forEach(function (wrap) {
        const iframe = document.createElement('iframe');
        iframe.src = wrap.dataset.mapSrc;
        iframe.width = '100%';
        iframe.height = '100%';
        iframe.style.cssText = 'border:0; display:block;';
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        iframe.title = 'LUNÈA beauty salon na karti';
        wrap.innerHTML = '';
        wrap.appendChild(iframe);
      });
    }

    let consent = null;
    try { consent = localStorage.getItem(KEY); } catch (e) { /* localStorage nedostupan */ }

    if (consent === 'accepted') { loadMap(); return; }
    if (consent === 'rejected') return;

    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Obavijest o kolačićima');
    banner.innerHTML =
      '<p>Ova stranica koristi kolačiće kako bismo vam pružili najbolje iskustvo. Više u <a href="politika-kolacica.html">Politici kolačića</a>.</p>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="btn btn--small cookie-accept">Prihvati</button>' +
      '<button type="button" class="btn btn--small btn--neutral cookie-reject">Odbij</button>' +
      '</div>';
    document.body.appendChild(banner);

    function choose(value) {
      try { localStorage.setItem(KEY, value); } catch (e) { /* ignoriraj */ }
      banner.remove();
      if (value === 'accepted') loadMap();
    }

    banner.querySelector('.cookie-accept').addEventListener('click', function () { choose('accepted'); });
    banner.querySelector('.cookie-reject').addEventListener('click', function () { choose('rejected'); });
  })();
