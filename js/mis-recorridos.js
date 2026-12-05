/* ==========================================================================
   Vista 2 — Mis Recorridos
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  window.RepaUI.boot('recorridos');

  const state = window.RepaData.loadState();
  const total = window.RepaData.TOTAL_STOPS;
  const completedCount = state.completedIds.length;
  const remainingCount = Math.max(0, total - completedCount);
  const progressPct = Math.round((completedCount / total) * 100);

  // Sync dynamic progress UI
  const pctBadge = document.getElementById('progress-pct');
  const progressFill = document.getElementById('progress-fill');
  const progressCompleted = document.getElementById('progress-completed');
  const progressRemaining = document.getElementById('progress-remaining');
  const startRouteLabel = document.getElementById('start-route-label');

  if (pctBadge) pctBadge.textContent = `${progressPct}%`;
  if (progressFill) progressFill.style.width = `${progressPct}%`;
  if (progressCompleted) {
    progressCompleted.textContent = `${completedCount} de ${total} entregas completadas`;
  }
  if (progressRemaining) {
    progressRemaining.textContent = `${remainingCount} pendientes`;
  }
  if (startRouteLabel) {
    startRouteLabel.textContent =
      completedCount > 0
        ? `Continuar Recorrido (${remainingCount} restantes)`
        : `Iniciar Recorrido (${total} entregas)`;
  }

  // Update stop cards if stops were already completed in session
  window.RepaData.STOPS.forEach((stop) => {
    const card = document.querySelector(`[data-stop-card="${stop.id}"]`);
    if (!card) return;

    const isDone = state.completedIds.includes(stop.id);
    const isNext = !isDone && stop.id === state.currentStopId;

    card.classList.toggle('stop-card--done', isDone);
    card.classList.toggle('stop-card--next', isNext);

    const badge = card.querySelector('.stop-badge');
    const pill = card.querySelector('.stop-pill-sm');

    if (badge) {
      badge.className = 'stop-badge ' + (isDone ? 'stop-badge--done' : isNext ? 'stop-badge--primary' : 'stop-badge--neutral');
      badge.textContent = isDone ? '✓' : `#${stop.id}`;
    }

    if (pill) {
      if (isDone) {
        pill.className = 'stop-pill-sm stop-pill-sm--done';
        pill.textContent = 'Entregada';
      } else if (isNext) {
        pill.className = 'stop-pill-sm stop-pill-sm--primary';
        pill.textContent = 'Próxima';
      } else {
        pill.className = 'stop-pill-sm stop-pill-sm--muted';
        pill.textContent = 'En espera';
      }
    }

    card.addEventListener('click', () => {
      window.RepaData.saveState({ currentStopId: stop.id, routeStarted: true });
      window.location.href = `navegacion-ruta.html?stop=${stop.id}`;
    });
  });

  // Lista / Mapa OSM view switcher
  const listBtn = document.getElementById('view-list-btn');
  const mapBtn = document.getElementById('view-map-btn');
  const mapContainer = document.getElementById('map-preview-container');

  if (listBtn && mapBtn && mapContainer) {
    const setMode = (mode) => {
      const showMap = mode === 'map';
      mapContainer.hidden = !showMap;
      mapBtn.classList.toggle('is-active', showMap);
      mapBtn.setAttribute('aria-pressed', String(showMap));
      listBtn.classList.toggle('is-active', !showMap);
      listBtn.setAttribute('aria-pressed', String(!showMap));
    };

    mapBtn.addEventListener('click', () => setMode('map'));
    listBtn.addEventListener('click', () => setMode('list'));
  }

  // Expandable "+15 entregas más en secuencia"
  const moreBtn = document.getElementById('toggle-extra-stops');
  const extraList = document.getElementById('extra-stops-list');
  if (moreBtn && extraList) {
    let rendered = false;
    moreBtn.addEventListener('click', () => {
      const expanded = moreBtn.getAttribute('aria-expanded') === 'true';
      if (!rendered) {
        const frag = document.createDocumentFragment();
        window.RepaData.EXTRA_STOPS.forEach((s) => {
          const item = document.createElement('div');
          item.className = 'stop-card';
          item.innerHTML = `
            <div class="stop-card__left">
              <div class="stop-badge stop-badge--neutral">#${s.id}</div>
              <div class="stop-card__info">
                <div class="stop-card__title-row">
                  <span class="stop-card__name">${s.store}</span>
                  <span class="stop-pill-sm stop-pill-sm--muted">${s.zone}</span>
                </div>
                <span class="stop-card__addr">${s.addressShort}</span>
              </div>
            </div>
            <div class="stop-card__right">
              <span class="t-label-sm" style="color:${s.paymentType === 'online' ? 'var(--color-secondary)' : 'var(--color-primary)'};font-weight:700;">${s.paymentShort}</span>
              <span class="t-body-sm" style="color:var(--color-on-surface-variant);">${s.distanceFromPrev}</span>
            </div>
          `;
          frag.appendChild(item);
        });
        extraList.appendChild(frag);
        rendered = true;
      }

      moreBtn.setAttribute('aria-expanded', String(!expanded));
      extraList.hidden = expanded;
    });
  }

  // Start route CTA -> Vista 3 (Navegación en Ruta)
  const startBtn = document.getElementById('start-route-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      startBtn.disabled = true;
      startBtn.classList.remove('btn--primary-container');
      startBtn.classList.add('btn--secondary');
      startBtn.innerHTML = `
        <svg class="anim-spin" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
        </svg>
        <span class="t-label-lg" style="text-transform:uppercase;">Iniciando Turno...</span>
      `;
      window.RepaData.saveState({ routeStarted: true });
      setTimeout(() => {
        window.location.href = `navegacion-ruta.html?stop=${state.currentStopId}`;
      }, 550);
    });
  }

  // Bottom nav tabs (Rutas, Historial, Perfil — En curso links straight to Vista 3)
  const navItems = document.querySelectorAll('.bottom-nav__item[data-tab]');
  const panels = document.querySelectorAll('.tab-panel[data-panel]');

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      navItems.forEach((item) => {
        const active = item.getAttribute('data-tab') === target;
        item.classList.toggle('is-active', active);
        if (active) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute('data-panel') !== target;
      });
      if (target === 'historial') renderHistory();
    });
  });

  function renderHistory() {
    const container = document.getElementById('history-list');
    if (!container) return;
    const latest = window.RepaData.loadState();
    if (latest.completedIds.length === 0) {
      container.innerHTML = `
        <div class="surface-card" style="text-align:center;padding:28px 18px;">
          <p class="t-headline-sm" style="margin-bottom:6px;">Sin entregas finalizadas aún</p>
          <p class="t-body-md" style="color:var(--color-on-surface-variant);">
            Iniciá tu recorrido para registrar entregas completadas en tiempo real.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = latest.completedIds
      .map((id) => {
        const s = window.RepaData.getStopById(id);
        return `
          <div class="stop-card">
            <div class="stop-card__left">
              <div class="stop-badge stop-badge--done">✓</div>
              <div class="stop-card__info">
                <div class="stop-card__title-row">
                  <span class="stop-card__name">${s.customer}</span>
                  <span class="stop-pill-sm stop-pill-sm--done">Completada</span>
                </div>
                <span class="stop-card__addr">${s.addressShort}</span>
              </div>
            </div>
            <div class="stop-card__right">
              <span class="t-label-sm" style="color:var(--color-secondary);font-weight:700;">${s.code}</span>
              <span class="t-body-sm" style="color:var(--color-on-surface-variant);">Hoy</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Reset demo state button inside Perfil tab
  const resetDemoBtn = document.getElementById('reset-demo-btn');
  if (resetDemoBtn) {
    resetDemoBtn.addEventListener('click', () => {
      window.RepaData.resetState();
      window.RepaUI.showToast('Jornada reiniciada a 0 de 18 entregas', 'success');
      setTimeout(() => window.location.reload(), 600);
    });
  }
});
