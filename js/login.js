/* ==========================================================================
   Vista 1 — Login Rider
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  window.RepaUI.boot('login');

  const form = document.getElementById('rider-login-form');
  const emailInput = document.getElementById('email');
  const pwdInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-password');
  const eyeOpen = document.getElementById('icon-eye-open');
  const eyeOff = document.getElementById('icon-eye-off');
  const loginBtn = document.getElementById('login-btn');
  const btnText = document.getElementById('btn-text');

  window.RepaUI.initFormValidation(form);

  // Pre-fill previously used email if returning
  const state = window.RepaData.loadState();
  if (emailInput && !emailInput.value && state.riderEmail) {
    emailInput.placeholder = state.riderEmail;
  }

  // Toggle password visibility
  if (toggleBtn && pwdInput) {
    toggleBtn.addEventListener('click', () => {
      const showing = pwdInput.type === 'text';
      pwdInput.type = showing ? 'password' : 'text';
      toggleBtn.setAttribute('aria-pressed', String(!showing));
      toggleBtn.setAttribute(
        'aria-label',
        showing ? 'Mostrar contraseña' : 'Ocultar contraseña'
      );
      if (eyeOpen && eyeOff) {
        eyeOpen.hidden = !showing;
        eyeOff.hidden = showing;
      }
    });
  }

  // Submit sign-in flow -> Vista 2 (Mis Recorridos)
  if (form && loginBtn && btnText) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      loginBtn.disabled = true;
      btnText.textContent = 'INGRESANDO...';

      window.RepaData.saveState({
        riderEmail: emailInput.value.trim()
      });

      window.RepaUI.announce('Iniciando sesión en REPA Rider');

      setTimeout(() => {
        window.location.href = 'mis-recorridos.html';
      }, 650);
    });
  }

  // Recover password dialog form
  const recoverForm = document.getElementById('recover-form');
  const recoverDialog = document.getElementById('recover-dialog');
  if (recoverForm && recoverDialog) {
    recoverForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const targetEmail = document.getElementById('recover-email')?.value.trim();
      recoverDialog.close('sent');
      window.RepaUI.showToast(
        `Enlace de recuperación enviado a ${targetEmail || 'tu correo'}`,
        'success'
      );
      recoverForm.reset();
    });
  }

  // Support dialog actions
  const supportDialog = document.getElementById('support-dialog');
  const supportTicketBtn = document.getElementById('support-ticket-btn');
  if (supportTicketBtn && supportDialog) {
    supportTicketBtn.addEventListener('click', () => {
      supportDialog.close('ticket');
      window.RepaUI.showToast('Chat con Mesa de Ayuda REPA iniciado', 'success');
    });
  }
});
