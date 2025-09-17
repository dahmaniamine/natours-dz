/* eslint-disable  */

export const displayMap = (locations) => {
  mapboxgl.accessToken =
    'pk.eyJ1IjoiZWxncmFuZGVteW5vIiwiYSI6ImNtZGVvMXRheTA1YXUyanBlOWo2NWdxMGsifQ.YnSCwZYsqxQkK4joFYYptg';
  let map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/light-v11',
    scrollZoom: false,
    //zoom: 15,
    // center: [30, 15],
  });

  const bounds = new mapboxgl.LngLatBounds();

  locations.forEach((loc) => {
    // Create
    const el = document.createElement('div');
    el.className = 'marker';

    new mapboxgl.Marker({
      element: el,
      anchor: 'bottom',
    })
      .setLngLat(loc.coordinates)
      .addTo(map);

    // Add popup
    new mapboxgl.Popup({
      offset: 30,
    })
      .setLngLat(loc.coordinates)
      .setHTML(`<p> Day ${loc.day} ${loc.description}</p>`)
      .addTo(map);
    //Exetnds map bounds to includ location
    bounds.extend(loc.coordinates);
  });

  map.fitBounds(bounds, {
    padding: { top: 200, bottom: 150, left: 100, right: 100 },
    maxZoom: 10,
    scrollTo: false,
  });
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 400);
};
