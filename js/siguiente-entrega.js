/* ==========================================================================
   Vista 5 — Siguiente Entrega
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  window.RepaUI.boot('siguiente');

  const params = new URLSearchParams(window.location.search);
  const state = window.RepaData.loadState();
  const completedId = Number(params.get('completed')) || state.lastCompletedId || 1;
  const completedCount = Math.max(1, state.completedIds.length || 1);
  const total = window.RepaData.TOTAL_STOPS;
  const remaining = Math.max(0, total - completedCount);

  const nextStopId = Math.min(completedId + 1, window.RepaData.STOPS.length);
  const nextStop = window.RepaData.getStopById(nextStopId);

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('toast-title', `¡Entrega #${completedId} completada! 🎉`);
  setText('toast-sub', `${completedCount} de ${total} completadas • Quedan ${remaining}`);
  setText('map-dest-pill', `Parada #${nextStop.id}`);
  setText('next-stop-header', `Siguiente parada: ${nextStop.id} de ${total}`);
  setText('next-eta-min', nextStop.etaMinutes);
  setText('next-dist', nextStop.distanceLabel);
  setText('next-clock', nextStop.etaClock);
  setText('next-initials', nextStop.initials);
  setText('next-customer', nextStop.customer);
  setText('next-address', nextStop.addressShort);
  setText('next-packages', nextStop.packages);
  setText('next-note', nextStop.note);
  setText('cta-dest-street', `Continuar a ${nextStop.addressStreet}`);

  const callLink = document.getElementById('next-call-link');
  if (callLink) {
    callLink.href = `tel:${nextStop.phone}`;
    callLink.setAttribute('aria-label', `Llamar a ${nextStop.customer}`);
  }

  // Dismiss completion banner
  const dismissBtn = document.getElementById('dismiss-toast-btn');
  const toastWrap = document.getElementById('completion-toast');
  if (dismissBtn && toastWrap) {
    dismissBtn.addEventListener('click', () => {
      toastWrap.classList.add('is-dismissed');
    });
  }

  // Route recalculation banner transition
  const calcBannerText = document.getElementById('calc-banner-text');
  const calcSpinner = document.getElementById('calc-banner-spinner');
  setTimeout(() => {
    if (calcBannerText) {
      calcBannerText.textContent = `Ruta óptima lista hacia Parada #${nextStop.id} (${nextStop.etaMinutes})`;
    }
    if (calcSpinner) {
      calcSpinner.classList.remove('anim-spin');
    }
  }, 1900);

  // Open in OpenStreetMap external button
  const osmBtn = document.getElementById('open-osm-btn');
  if (osmBtn) {
    osmBtn.addEventListener('click', () => {
      const { lat, lng } = nextStop.coords;
      const url = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Auto-advance countdown (5 seconds) with smooth progress bar
  let secondsLeft = 5;
  const countdownLabel = document.getElementById('countdown-label');
  const progressBar = document.getElementById('countdown-progress');
  const advanceBtn = document.getElementById('auto-advance-btn');
  let navigated = false;

  const goToNextNavigation = () => {
    if (navigated) return;
    navigated = true;
    clearInterval(timer);
    window.RepaData.saveState({ currentStopId: nextStop.id });
    if (countdownLabel) countdownLabel.textContent = '¡Ruta iniciada! Conduzca seguro.';
    if (progressBar) progressBar.style.width = '0%';
    setTimeout(() => {
      window.location.href = `navegacion-ruta.html?stop=${nextStop.id}`;
    }, 450);
  };

  if (countdownLabel) {
    countdownLabel.textContent = `Iniciando navegación en ${secondsLeft}s...`;
  }
  if (progressBar) {
    requestAnimationFrame(() => {
      progressBar.style.width = '100%';
    });
  }

  const timer = setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft > 0) {
      if (countdownLabel) {
        countdownLabel.textContent = `Iniciando navegación en ${secondsLeft}s...`;
      }
      if (progressBar) {
        progressBar.style.width = `${(secondsLeft / 5) * 100}%`;
      }
    } else {
      clearInterval(timer);
      if (countdownLabel) {
        countdownLabel.textContent = '¡Ruta lista! Tocá para iniciar navegación.';
      }
      if (progressBar) {
        progressBar.style.width = '0%';
      }
    }
  }, 1000);

  if (advanceBtn) {
    advanceBtn.addEventListener('click', goToNextNavigation);
  }
});
