const zones = [{
    
    id: "zone-1",
    name: "Downtown",
    minLat: 12.95,
    maxLat: 13.00,
    minLng: 77.55,
    maxLng: 77.60

},
{
    id: "zone-2",
    name: "Airport",
    minLat: 13.00,
    maxLat: 13.05,
    minLng: 77.60,
    maxLng: 77.65
  },
  {
    id: "zone-3",
    name: "Suburbs",
    minLat: 12.90,
    maxLat: 12.95,
    minLng: 77.50,
    maxLng: 77.55
  }

];
// Check if a point lies inside a zone rectangle
function pointInZone(latitude, longitude, zone) {
  return (
    latitude >= zone.minLat &&
    latitude <= zone.maxLat &&
    longitude >= zone.minLng &&
    longitude <= zone.maxLng
  );
}

// Return all zones that contain this point
function zonesForPoint(latitude, longitude) {
  return zones.filter((zone) => pointInZone(latitude, longitude, zone));
}

module.exports = {
  zones,
  zonesForPoint
};