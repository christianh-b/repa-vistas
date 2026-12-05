/* ==========================================================================
   REPA Rider — Utilidades UI & Buenas Prácticas Web Modernas
   - Sincronización ARIA para :user-invalid + fallback para navegadores antiguos
   - Light-dismiss fallback para <dialog closedby="any">
   - Fallback accesible para <input type="checkbox" switch>
   - Toasts flotantes con región live accesible
   - Barra de acceso rápido entre vistas en escritorio
   ========================================================================== */

window.RepaUI = (() => {
  let toastContainer = null;
  let liveRegion = null;

  function ensureLiveRegion() {
    if (liveRegion) return liveRegion;
    liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'visually-hidden';
    document.body.appendChild(liveRegion);
    return liveRegion;
  }

  function announce(message) {
    const region = ensureLiveRegion();
    region.textContent = '';
    requestAnimationFrame(() => {
      region.textContent = message;
    });
  }

  function showToast(message, variant = 'default', duration = 2800) {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'floating-toast-stack';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `floating-toast${variant !== 'default' ? ` floating-toast--${variant}` : ''}`;
    toast.setAttribute('role', 'status');

    const iconMap = {
      success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#895600" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      default: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6cf8bb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const span = document.createElement('span');
    span.textContent = message;
    toast.innerHTML = iconMap[variant] || iconMap.default;
    toast.appendChild(span);

    toastContainer.appendChild(toast);
    announce(message);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-6px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, duration);
  }

  /* ------------------------------------------------------------------------
     Native <dialog> light-dismiss fallback & clean returnValue handling
     ------------------------------------------------------------------------ */
  function initDialogs() {
    const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;

    document.querySelectorAll('dialog.repa-dialog').forEach((dialog) => {
      if (!supportsClosedBy && dialog.getAttribute('closedby') === 'any') {
        let pressedOutside = false;
        const isOutside = (e) => {
          const rect = dialog.getBoundingClientRect();
          return (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          );
        };
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = isOutside(e);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && isOutside(e)) {
            dialog.close('');
          }
        });
      }

      dialog.addEventListener('close', () => {
        // Reset returnValue after listeners read it in next microtask
        queueMicrotask(() => {
          dialog.returnValue = '';
        });
      });
    });

    // Wire data-open-dialog triggers
    document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-dialog');
        const dialog = document.getElementById(id);
        if (dialog && typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Native <input type="checkbox" switch> progressive fallback
     ------------------------------------------------------------------------ */
  function initSwitches() {
    const supportsSwitch = 'switch' in HTMLInputElement.prototype;
    document.querySelectorAll('input[type="checkbox"][switch].repa-switch').forEach((input) => {
      if (!supportsSwitch) {
        input.classList.add('switch-fallback');
        input.setAttribute('role', 'switch');
        const sync = () => input.setAttribute('aria-checked', String(input.checked));
        sync();
        input.addEventListener('change', sync);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Deferred Form Validation (:user-invalid + ARIA aria-invalid / aria-describedby)
     ------------------------------------------------------------------------ */
  function initFormValidation(form) {
    if (!form) return;
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncField = (el, forceShow = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      let isInvalid = false;

      if (supportsUserInvalid) {
        isInvalid = forceShow ? !el.validity.valid : el.matches(':user-invalid');
      } else {
        const state = dirtyState.get(el);
        const interacted = forceShow || (state && state.hasInteracted && state.hasBlurred);
        isInvalid = interacted && !el.validity.valid;
        el.classList.toggle('user-invalid-fallback', isInvalid);
        el.classList.toggle('user-valid-fallback', interacted && el.validity.valid);
      }

      el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      linkError(el, isInvalid);
      const container = el.closest('.form-field');
      if (container) {
        container.classList.toggle('has-error', isInvalid);
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    form.addEventListener('input', (e) => {
      const el = e.target;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
      syncField(el);
    });

    form.addEventListener('blur', (e) => {
      const el = e.target;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(el, state);
      syncField(el);
    }, true);

    form.addEventListener('invalid', (e) => {
      dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
      syncField(e.target, true);
    }, true);
  }

  /* ------------------------------------------------------------------------
     Desktop Quick-View Switcher Dock (All 5 Views + Hub)
     ------------------------------------------------------------------------ */
  function initViewDock(activeKey) {
    if (!document.body.classList.contains('mobile-view-page')) return;

    const views = [
      { key: 'hub', label: 'Inicio', href: 'index.html' },
      { sep: true },
      { key: 'login', label: '1. Login', href: 'login.html' },
      { key: 'recorridos', label: '2. Recorridos', href: 'mis-recorridos.html' },
      { key: 'navegacion', label: '3. Navegación', href: 'navegacion-ruta.html' },
      { key: 'modal', label: '4. Entrega', href: 'modal-entrega.html' },
      { key: 'siguiente', label: '5. Siguiente', href: 'siguiente-entrega.html' }
    ];

    const nav = document.createElement('nav');
    nav.className = 'view-dock';
    nav.setAttribute('aria-label', 'Navegación rápida entre las 5 vistas');

    views.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement('span');
        sep.className = 'view-dock__sep';
        sep.setAttribute('aria-hidden', 'true');
        nav.appendChild(sep);
        return;
      }
      const a = document.createElement('a');
      a.className = 'view-dock__link';
      a.href = item.href;
      a.textContent = item.label;
      if (item.key === activeKey) {
        a.setAttribute('aria-current', 'page');
      }
      nav.appendChild(a);
    });

    document.body.appendChild(nav);
  }

  function boot(activeKey) {
    initDialogs();
    initSwitches();
    initViewDock(activeKey);
  }

  return {
    boot,
    announce,
    showToast,
    initFormValidation
  };
})();
