/* ==========================================================================
   Vista 4 — Modal de Entrega
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  window.RepaUI.boot('modal');

  const params = new URLSearchParams(window.location.search);
  const state = window.RepaData.loadState();
  const stopId = Number(params.get('stop')) || state.currentStopId || 1;
  const stop = window.RepaData.getStopById(stopId);

  // Hydrate stop customer details
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('customer-name', stop.customer);
  setText('customer-rating', `${stop.rating} • ${stop.ordersCount} pedidos`);
  setText('payment-pill-text', stop.paymentLabel);
  setText('address-street', stop.addressStreet);
  setText('address-detail', stop.addressDetail);
  setText('delivery-note', `Nota: ${stop.note}`);

  const callBtn = document.getElementById('delivery-call-btn');
  const waBtn = document.getElementById('delivery-wa-btn');
  if (callBtn) callBtn.href = `tel:${stop.phone}`;
  if (waBtn) waBtn.href = `https://wa.me/${stop.phone.replace(/\D/g, '')}`;

  // Single accessible numeric PIN input synchronized with 4 visual cells
  const pinInput = document.getElementById('pin-input');
  const pinCells = Array.from(document.querySelectorAll('.pin-cell'));
  const pinError = document.getElementById('pin-error');

  if (pinInput) {
    pinInput.value = stop.defaultPin || '8421';

    const syncPinCells = () => {
      const clean = pinInput.value.replace(/\D/g, '').slice(0, 4);
      if (pinInput.value !== clean) pinInput.value = clean;

      const focused = document.activeElement === pinInput;
      const activeIdx = Math.min(clean.length, 3);

      pinCells.forEach((cell, i) => {
        cell.textContent = clean[i] || '';
        cell.classList.toggle('is-active', focused && i === activeIdx);
        cell.classList.remove('is-error');
      });

      if (pinError && clean.length === 4) {
        pinError.hidden = true;
        pinInput.setAttribute('aria-invalid', 'false');
      }
    };

    pinInput.addEventListener('input', syncPinCells);
    pinInput.addEventListener('focus', syncPinCells);
    pinInput.addEventListener('blur', syncPinCells);
    syncPinCells();
  }

  // Optional DNI validation switch (<input type="checkbox" switch>)
  const dniSwitch = document.getElementById('dni-switch');
  const dniExtra = document.getElementById('dni-extra');
  const dniNumberInput = document.getElementById('dni-number');

  if (dniSwitch && dniExtra) {
    dniSwitch.addEventListener('change', () => {
      dniExtra.hidden = !dniSwitch.checked;
      if (dniSwitch.checked && dniNumberInput) {
        dniNumberInput.focus();
      }
    });
  }

  // Photo proof capture (supports real file selection OR instant simulated capture)
  const btnFoto = document.getElementById('btn-foto');
  const fotoLabel = document.getElementById('foto-label');
  const fotoInput = document.getElementById('foto-file-input');
  let hasPhoto = false;

  const markPhotoAttached = (fileName) => {
    hasPhoto = true;
    if (btnFoto) {
      btnFoto.classList.add('is-done');
      btnFoto.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <span>Adjuntada</span>
      `;
    }
    if (fotoLabel) {
      fotoLabel.textContent = fileName
        ? `Adjunto: ${fileName}`
        : '1 archivo adjuntado (fachada/puerta)';
    }
    window.RepaUI.showToast('Comprobante fotográfico adjuntado', 'success', 2000);
  };

  if (btnFoto) {
    btnFoto.addEventListener('click', () => {
      if (!hasPhoto) {
        markPhotoAttached();
      } else if (fotoInput) {
        fotoInput.click();
      }
    });
  }

  if (fotoInput) {
    fotoInput.addEventListener('change', () => {
      if (fotoInput.files && fotoInput.files[0]) {
        markPhotoAttached(fotoInput.files[0].name);
      }
    });
  }

  // Confirm Delivery form submission -> Vista 5 (Siguiente Entrega)
  const form = document.getElementById('delivery-confirm-form');
  const btnConfirmar = document.getElementById('btn-confirmar');
  const btnText = document.getElementById('btn-confirmar-text');

  if (form && btnConfirmar && btnText) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const code = (pinInput?.value || '').trim();
      if (!/^\d{4}$/.test(code)) {
        pinCells.forEach((c) => c.classList.add('is-error'));
        if (pinError) pinError.hidden = false;
        if (pinInput) {
          pinInput.setAttribute('aria-invalid', 'true');
          pinInput.focus();
        }
        window.RepaUI.announce('Ingresá los 4 dígitos del código de seguridad para confirmar.');
        return;
      }

      btnConfirmar.disabled = true;
      btnText.textContent = '¡Entrega Completada!';
      window.RepaData.markStopCompleted(stop.id);
      window.RepaUI.announce(`Entrega número ${stop.id} completada.`);

      setTimeout(() => {
        window.location.href = `siguiente-entrega.html?completed=${stop.id}`;
      }, 750);
    });
  }

  // Secondary action: Report issue / absent customer modal
  const issueForm = document.getElementById('issue-form');
  const issueDialog = document.getElementById('issue-dialog');
  if (issueForm && issueDialog) {
    issueForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const chosen = issueForm.querySelector('input[name="reason"]:checked');
      const label = chosen ? chosen.value : 'Novedad registrada';
      issueDialog.close('reported');
      window.RepaUI.showToast(`Novedad informada: ${label}`, 'warning', 3000);
    });
  }
});
