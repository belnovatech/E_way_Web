# Location Access & Nearby Station Discovery Report

## 1. Fixes Applied
- **Eliminated Default `'Hyderabad'` Search Filter Bug**:
  - `src/pages/Customer/FindChargers/FindChargers.tsx` previously initialized `searchQuery` to `'Hyderabad'`, resulting in `GET /v1/stations?search=Hyderabad` returning `[]` because backend stations are currently seeded across Andhra Pradesh cities. Default `searchQuery` is now `''`.
- **Non-Blocking Browser Geolocation Flow**:
  - Added a clear pre-permission prompt banner in `FindChargers.tsx`:
    `"Allow VoltGrid EV to access your location to find nearby charging stations."`
    with **Allow Location** and **Enter Location Manually** actions.
  - Permission is only requested when the user explicitly clicks **Allow Location** (or automatically on `Dashboard.tsx` only if `navigator.permissions.query({ name: 'geolocation' })` is already `'granted'`).
  - Handles all Geolocation outcomes cleanly without blocking navigation, wallet access, charging, or history:
    - Permission granted -> stores coordinates in component state, centers map, displays pulsing blue current-location dot on `RealMap`, fetches distance-sorted nearby stations (`centerLat`, `centerLng`, `radiusKm`).
    - Permission denied -> shows clear non-blocking message and opens manual city selection (`All Cities`, `Vijayawada`, `Visakhapatnam`, `Tirupati`, `Guntur`, `Nellore`, `Kurnool`, `Rajahmundry`, `Amaravati`).
    - Position unavailable / timeout / non-HTTPS context -> surfaces descriptive fallback guidance and keeps manual discovery active.
- **Map & Charger Quick-Start Integration**:
  - `RealMap.tsx` & `RealMap.css` render a distinct pulsing user GPS marker when `userLocation` is available.
  - `StationDetailsDrawer.tsx` fixes connector status labels (`Available`, `Charging`, `Reserved`, `Offline`) and wires an explicit **`⚡ Charge Now`** button on available points directly to `/customer/charging` with `preselectedCharger` state.
