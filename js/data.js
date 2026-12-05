/* ==========================================================================
   REPA Rider — Datos Compartidos del Turno y Persistencia de Estado
   ========================================================================== */

window.RepaData = (() => {
  const STORAGE_KEY = 'repa_rider_state_v1';

  const RIDER = {
    name: 'Mateo',
    fullName: 'Mateo Fernández',
    email: 'repartidor@ejemplo.com',
    shift: 'Turno Mañana • Activo',
    battery: '88%',
    rating: '4.94',
    vehicle: 'Moto eléctrica • Patente A184KLM',
    zone: 'Palermo Chico • Recoleta • Belgrano',
    hub: {
      name: 'Hub REPA Palermo',
      address: 'Honduras 5120',
      status: 'Carga lista'
    }
  };

  const STOPS = [
    {
      id: 1,
      code: '#9082',
      store: 'Tienda Gourmet BA',
      customer: 'Martín Giménez',
      initials: 'MG',
      rating: '4.9',
      ordersCount: 38,
      addressShort: 'Av. Santa Fe 3240, 4° B',
      addressStreet: 'Av. Santa Fe 3240',
      addressDetail: 'Piso 4, Departamento B • Timbre 402',
      phone: '+5491123456789',
      paymentLabel: 'Pagado Online',
      paymentShort: 'Online OK',
      paymentType: 'online',
      window: '10:00 - 10:45',
      distanceLabel: '1.4 km',
      distanceFromPrev: '1.4 km del Hub',
      etaMinutes: '6 min',
      etaClock: '10:18 AM',
      weight: '1.8 kg',
      packages: '1 bulto • Repuesto electrónico frágil',
      note: 'Recibe portero o titular directo',
      instructions: 'Tocar timbre 4B, dejar en portería con guardia si no responde.',
      maneuverDist: 'En 150 m',
      maneuverNext: 'Luego recto',
      maneuverStreet: 'Doblar a la derecha en Av. Coronel Díaz',
      defaultPin: '8421',
      zone: 'Palermo',
      coords: { lat: -34.5882, lng: -58.4106 }
    },
    {
      id: 2,
      code: '#9083',
      store: 'Librería & Deco Sur',
      customer: 'Lucía Varela',
      initials: 'LV',
      rating: '5.0',
      ordersCount: 24,
      addressShort: 'Thames 1820, timbre 2',
      addressStreet: 'Thames 1820',
      addressDetail: 'Timbre 2 • Planta Baja',
      phone: '+5491134567890',
      paymentLabel: 'Cobro al entregar',
      paymentShort: 'Cobro al entregar',
      paymentType: 'cod',
      window: '10:20 - 11:00',
      distanceLabel: '2.1 km',
      distanceFromPrev: '1.4 km de #1',
      etaMinutes: '8 min',
      etaClock: '10:32 AM',
      weight: '2.4 kg',
      packages: '2 bultos • Ropa & Accesorios',
      note: 'Llamar antes de llegar.',
      instructions: 'Llamar 2 minutos antes; local sobre Thames entre Costa Rica y El Salvador.',
      maneuverDist: 'En 220 m',
      maneuverNext: 'Luego derecha',
      maneuverStreet: 'Continuar por Thames hasta El Salvador',
      defaultPin: '5190',
      zone: 'Palermo Soho',
      coords: { lat: -34.5876, lng: -58.4278 }
    },
    {
      id: 3,
      code: '#9084',
      store: 'Café & Roasters',
      customer: 'Julián Peralta',
      initials: 'JP',
      rating: '4.8',
      ordersCount: 15,
      addressShort: 'Gurruchaga 1450',
      addressStreet: 'Gurruchaga 1450',
      addressDetail: 'Local a la calle • Depósito',
      phone: '+5491145678901',
      paymentLabel: 'Pagado Online',
      paymentShort: 'Online OK',
      paymentType: 'online',
      window: '10:45 - 11:15',
      distanceLabel: '800 m',
      distanceFromPrev: '800 m de #2',
      etaMinutes: '4 min',
      etaClock: '10:46 AM',
      weight: '3.1 kg',
      packages: '1 caja • Granos de café envasados',
      note: 'Entregar en barra principal.',
      instructions: 'Ingresar por puerta lateral si hay fila en mostrador.',
      maneuverDist: 'En 180 m',
      maneuverNext: 'Luego izquierda',
      maneuverStreet: 'Girar a la izquierda en Gorriti',
      defaultPin: '3304',
      zone: 'Palermo',
      coords: { lat: -34.5905, lng: -58.4312 }
    }
  ];

  // Remaining 15 stops summary for expandable list
  const EXTRA_STOPS = [
    { id: 4, store: 'Farmacia Norte', addressShort: 'Av. Las Heras 2410', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '1.1 km de #3', zone: 'Recoleta' },
    { id: 5, store: 'Óptica Callao', addressShort: 'Av. Callao 1520, PB', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '650 m de #4', zone: 'Recoleta' },
    { id: 6, store: 'Estudio Baires', addressShort: 'Ayacucho 1845, 3° A', paymentShort: 'Cobro al entregar', paymentType: 'cod', distanceFromPrev: '500 m de #5', zone: 'Recoleta' },
    { id: 7, store: 'Casa Botánica', addressShort: 'Juncal 2190', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '700 m de #6', zone: 'Recoleta' },
    { id: 8, store: 'Mercado Orgánico', addressShort: 'Peña 2640', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '820 m de #7', zone: 'Recoleta' },
    { id: 9, store: 'Tech Depot BA', addressShort: 'Av. Pueyrredón 1910', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '600 m de #8', zone: 'Recoleta' },
    { id: 10, store: 'Atelier Textil', addressShort: 'Guido 1780, 1° C', paymentShort: 'Cobro al entregar', paymentType: 'cod', distanceFromPrev: '900 m de #9', zone: 'Recoleta' },
    { id: 11, store: 'Vinoteca Alvear', addressShort: 'Av. Alvear 1650', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '550 m de #10', zone: 'Recoleta' },
    { id: 12, store: 'Bazar Cabildo', addressShort: 'Av. Cabildo 1840', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '3.2 km de #11', zone: 'Belgrano' },
    { id: 13, store: 'Deportes Urbanos', addressShort: 'Juramento 2315', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '600 m de #12', zone: 'Belgrano' },
    { id: 14, store: 'Panadería Masa Madre', addressShort: 'Echeverría 2540', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '450 m de #13', zone: 'Belgrano' },
    { id: 15, store: 'Pet Shop Belgrano', addressShort: 'Ciudad de la Paz 2120', paymentShort: 'Cobro al entregar', paymentType: 'cod', distanceFromPrev: '700 m de #14', zone: 'Belgrano' },
    { id: 16, store: 'Electrónica Sur', addressShort: 'Vuelta de Obligado 2480', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '520 m de #15', zone: 'Belgrano' },
    { id: 17, store: 'Tienda Minimal', addressShort: 'Mendoza 2290, 2° D', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '610 m de #16', zone: 'Belgrano' },
    { id: 18, store: 'Cerámica del Río', addressShort: 'Av. del Libertador 6120', paymentShort: 'Online OK', paymentType: 'online', distanceFromPrev: '1.3 km de #17', zone: 'Belgrano' }
  ];

  const TOTAL_STOPS = 18;

  const defaultState = () => ({
    riderEmail: RIDER.email,
    completedIds: [],
    currentStopId: 1,
    lastCompletedId: null,
    earningsEstimate: 14200,
    totalDistanceKm: 24.5,
    routeStarted: false
  });

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  function saveState(patch) {
    const next = { ...loadState(), ...patch };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode failures
    }
    return next;
  }

  function getStopById(id) {
    const num = Number(id);
    return STOPS.find((s) => s.id === num) || STOPS[0];
  }

  function markStopCompleted(id) {
    const state = loadState();
    const num = Number(id);
    const completed = Array.from(new Set([...state.completedIds, num]));
    const nextId = Math.min(num + 1, TOTAL_STOPS);
    return saveState({
      completedIds: completed,
      lastCompletedId: num,
      currentStopId: nextId,
      routeStarted: true
    });
  }

  function resetState() {
    const fresh = defaultState();
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    return fresh;
  }

  return {
    RIDER,
    STOPS,
    EXTRA_STOPS,
    TOTAL_STOPS,
    loadState,
    saveState,
    getStopById,
    markStopCompleted,
    resetState
  };
})();
