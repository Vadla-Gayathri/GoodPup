let map;
let markers = [];

function initMap(lat, lon) {
  map = L.map("map").setView([lat, lon], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  // User marker
  L.marker([lat, lon])
    .addTo(map)
    .bindPopup("📍 You are here")
    .openPopup();
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

function searchPlaces() {
  const query = document.getElementById("searchInput").value;
  if (!query) return alert("Enter a search term");

  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;

    fetch(
      `https://goodpup-backend.onrender.com/api/places?lat=${latitude}&lon=${longitude}&query=${query}`
    )
      .then(res => res.json())
      .then(data => {
        clearMarkers();

        data.forEach(place => {
          if (!place.lat || !place.lon) return;

          const marker = L.marker([place.lat, place.lon])
            .addTo(map)
            .bindPopup(
              `<strong>${place.name}</strong><br>${place.address}`
            );

          markers.push(marker);
        });

        if (data.length === 0) {
          alert("No places found nearby");
        }
      });
  });
}

// Init on load
navigator.geolocation.getCurrentPosition(pos => {
  initMap(pos.coords.latitude, pos.coords.longitude);
});

