const vehicleStates = new Map();
function getVehicleState(vehicleId) {
  return vehicleStates.get(vehicleId) || null;
}

function setVehicleState(vehicleId, state) {
  vehicleStates.set(vehicleId, state);
}

function getAllVehicleStates() {
  return Array.from(vehicleStates.values());
}

module.exports = {
  getVehicleState,
  setVehicleState,
  getAllVehicleStates
};