# Film textures

Used by the films only; the site keeps its 2K versions in `static/explore/textures/`.

| File | Source | Licence | Changes |
|---|---|---|---|
| `earth_day`, `earth_night`, `earth_clouds`, `earth_sea` (8192 × 4096), `earth_normal` (4096 × 2048) | Solar System Scope, https://www.solarsystemscope.com/textures/ (from NASA imagery and elevation data) | CC BY 4.0 | converted to WebP; clouds and sea mask to one channel; relief halved in size |
| `moon_color` (8192 × 4096) | NASA's Scientific Visualization Studio, CGI Moon Kit, https://svs.gsfc.nasa.gov/4720/ (`lroc_color_poles_8k`; LRO camera data) | public domain | converted to WebP |
| `moon_normal` (5760 × 2880) | same (`ldem_16_uint`; LOLA laser altimeter) | public domain | slopes computed from the heights, exaggerated 1.6 times |

Below the detail of these maps (about 5 km on Earth, 1.3 km on the Moon) craters, soil, cloud texture and streets are generated in
`src/planets.ts`. They are plausible, not real places.
