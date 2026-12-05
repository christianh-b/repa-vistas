/* ==========================================================================
   Vista 3 — Navegación en Ruta
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  window.RepaUI.boot('navegacion');

  const params = new URLSearchParams(window.location.search);
  const state = window.RepaData.loadState();
  const stopId = Number(params.get('stop')) || state.currentStopId || 1;
  const stop = window.RepaData.getStopById(stopId);

  // Persist active stop
  window.RepaData.saveState({ currentStopId: stop.id, routeStarted: true });

  // Populate active stop info
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('hud-dist', stop.maneuverDist);
  setText('hud-next', stop.maneuverNext);
  setText('hud-street', stop.maneuverStreet);
  setText('hud-minutes', stop.etaMinutes);
  setText('hud-km', stop.distanceLabel);
  setText('hud-eta', stop.etaClock);
  setText('pin-stop-label', `PARADA #${stop.id}`);
  setText('pin-next-label', `PARADA #${Math.min(stop.id + 1, window.RepaData.TOTAL_STOPS)}`);
  setText('sheet-stop-badge', `PARADA ${stop.id} DE ${window.RepaData.TOTAL_STOPS}`);
  setText('sheet-payment', stop.paymentLabel);
  setText('sheet-code', stop.code);
  setText('sheet-address', stop.addressShort);
  setText('sheet-customer', stop.customer);
  setText('sheet-weight', stop.weight);
  setText('sheet-instructions', stop.instructions);
  setText('sheet-packages', stop.packages);

  const callLink = document.getElementById('sheet-call-link');
  const waLink = document.getElementById('sheet-wa-link');
  if (callLink) callLink.href = `tel:${stop.phone}`;
  if (waLink) {
    waLink.href = `https://wa.me/${stop.phone.replace(/\D/g, '')}`;
  }

  // Audio voice guidance toggle
  const audioBtn = document.getElementById('audio-toggle-btn');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');
  let isMuted = false;

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      isMuted = !isMuted;
      audioBtn.setAttribute('aria-pressed', String(isMuted));
      audioBtn.setAttribute(
        'aria-label',
        isMuted ? 'Activar instrucciones de voz' : 'Silenciar instrucciones de voz'
      );
      if (iconSoundOn && iconSoundOff) {
        iconSoundOn.hidden = isMuted;
        iconSoundOff.hidden = !isMuted;
      }
      window.RepaUI.showToast(
        isMuted ? 'Guía por voz silenciada' : 'Guía por voz activada',
        'default',
        1800
      );
    });
  }

  // Recenter GPS animation
  const recenterBtn = document.getElementById('recenter-btn');
  const riderMarker = document.getElementById('rider-marker');
  if (recenterBtn && riderMarker) {
    recenterBtn.addEventListener('click', () => {
      riderMarker.style.transform = 'translate(-50%, -50%) scale(1.22)';
      setTimeout(() => {
        riderMarker.style.transform = 'translate(-50%, -50%) scale(1)';
      }, 300);
      window.RepaUI.showToast('GPS centrado • Precisión 3m', 'default', 1800);
    });
  }

  // Report incident dialog
  const incidentForm = document.getElementById('incident-form');
  const incidentDialog = document.getElementById('incident-dialog');
  if (incidentForm && incidentDialog) {
    incidentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      incidentDialog.close('reported');
      window.RepaUI.showToast('Ruta alternativa calculada (+1 min)', 'warning', 2800);
    });
  }

  // Giant CTA: Llegué al destino -> Vista 4 (Modal de Entrega)
  const arrivalBtn = document.getElementById('arrival-btn');
  if (arrivalBtn) {
    arrivalBtn.addEventListener('click', () => {
      arrivalBtn.disabled = true;
      arrivalBtn.classList.remove('btn--secondary');
      arrivalBtn.classList.add('btn--primary-container');
      arrivalBtn.innerHTML = `
        <svg class="anim-spin" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
        </svg>
        <span>Confirmando parada...</span>
      `;

      setTimeout(() => {
        arrivalBtn.classList.remove('btn--primary-container');
        arrivalBtn.classList.add('btn--secondary');
        arrivalBtn.innerHTML = `
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <span>¡En el lugar! Abriendo entrega...</span>
        `;
        setTimeout(() => {
          window.location.href = `modal-entrega.html?stop=${stop.id}`;
        }, 550);
      }, 650);
    });
  }
});
