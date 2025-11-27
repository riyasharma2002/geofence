// src/geofence.js

const { zonesForPoint } = require("./zones");
const { getVehicleState, setVehicleState } = require("./store");

function processLocationEvent(event) {
  const { vehicleId, latitude, longitude, timestamp } = event;

  const eventTime = timestamp ? new Date(timestamp) : new Date();
  if (Number.isNaN(eventTime.getTime())) {
    throw new Error("Invalid timestamp");
  }

  const previousState = getVehicleState(vehicleId);
  const previousZoneIds = new Set(previousState?.currentZoneIds || []);

  // Which zones does this new point belong to?
  const currentZones = zonesForPoint(latitude, longitude);
  const currentZoneIds = currentZones.map((z) => z.id);
  const currentZoneIdSet = new Set(currentZoneIds);

  // Zones entered now that were not previously occupied
  const enteredZoneIds = currentZoneIds.filter((id) => !previousZoneIds.has(id));

  // Zones exited that were previously occupied but not anymore
  const exitedZoneIds = [...previousZoneIds].filter((id) => !currentZoneIdSet.has(id));

  const newState = {
    vehicleId,
    lastLocation: {
      latitude,
      longitude,
      timestamp: eventTime.toISOString()
    },
    currentZoneIds,
    updatedAt: eventTime.toISOString()
  };

  setVehicleState(vehicleId, newState);

  return {
    state: newState,
    enteredZoneIds,
    exitedZoneIds
  };
}

module.exports = {
  processLocationEvent
};
