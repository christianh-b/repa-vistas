# REPA Rider — Vistas HTML, CSS y JS

Implementación de las 5 vistas de la aplicación móvil **REPA Rider** utilizando únicamente **HTML5, CSS3 y JavaScript vanilla** (sin frameworks ni dependencias externas).

## Estructura del proyecto

```text
repa-rider-vistas/
├── index.html                # Selector / portada con acceso a las 5 vistas
├── login.html                # Vista 1: Login Rider
├── mis-recorridos.html       # Vista 2: Mis Recorridos (Lista / Mapa OSM + 18 paradas)
├── navegacion-ruta.html      # Vista 3: Navegación en Ruta (HUD giro a giro + mapa)
├── modal-entrega.html        # Vista 4: Modal de Entrega (PIN, DNI, foto y confirmación)
├── siguiente-entrega.html    # Vista 5: Siguiente Entrega (confirmación y cuenta regresiva)
├── css/
│   ├── tokens.css            # Tokens del REPA Rider Design System
│   ├── base.css              # Reset, tipografía, validación y controles accesibles
│   ├── components.css        # Header, navegación inferior, botones, chips y toasts
│   └── views.css             # Estilos específicos de cada vista
└── js/
    ├── data.js               # Datos compartidos del turno y persistencia en sessionStorage
    ├── ui.js                 # Utilidades UI, diálogos, switches y barra rápida
    ├── login.js
    ├── mis-recorridos.js
    ├── navegacion-ruta.js
    ├── modal-entrega.js
    └── siguiente-entrega.js
```

## Uso local o en GitHub Pages

- **Directo en navegador:** abrí `index.html` o cualquiera de las 5 vistas.
- **Servidor local:**
  ```bash
  python3 -m http.server 8765
  ```
- **GitHub Pages:** todas las rutas son relativas, por lo que funciona directamente al publicar esta carpeta desde la rama `main` en GitHub Pages.
