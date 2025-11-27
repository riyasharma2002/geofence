// src/server.js

const express = require("express");
const { zones } = require("./zones");
const { processLocationEvent } = require("./geofence");
const { getVehicleState } = require("./store");

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON body
app.use(express.json());

// Simple request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });
  next();
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// List all zones (for debugging)
app.get("/zones", (req, res) => {
  res.json(zones);
});

// Accept location events
app.post("/events/location", (req, res) => {
  try {
    const { vehicleId, latitude, longitude, timestamp } = req.body || {};

    // Input validation
    if (!vehicleId || typeof vehicleId !== "string") {
      return res.status(400).json({
        error: "vehicleId is required and must be a string"
      });
    }
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res.status(400).json({
        error: "latitude and longitude must be numbers"
      });
    }
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: "Invalid latitude/longitude range"
      });
    }

    const { state, enteredZoneIds, exitedZoneIds } = processLocationEvent({
      vehicleId,
      latitude,
      longitude,
      timestamp
    });

    // Map zone IDs to full zone objects
    const currentZones = zones.filter((z) => state.currentZoneIds.includes(z.id));
    const enteredZones = zones.filter((z) => enteredZoneIds.includes(z.id));
    const exitedZones = zones.filter((z) => exitedZoneIds.includes(z.id));

    // Log transitions explicitly
    if (enteredZones.length || exitedZones.length) {
      console.log(
        `Vehicle ${vehicleId} transitions at ${state.lastLocation.timestamp}: ` +
          `entered=[${enteredZones.map((z) => z.id).join(",")}] ` +
          `exited=[${exitedZones.map((z) => z.id).join(",")}]`
      );
    }

    return res.json({
      vehicleId: state.vehicleId,
      timestamp: state.lastLocation.timestamp,
      currentZones,
      enteredZones,
      exitedZones
    });
  } catch (err) {
    console.error("Error processing location event:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get current status for a vehicle
app.get("/vehicles/:vehicleId/status", (req, res) => {
  const { vehicleId } = req.params;
  const state = getVehicleState(vehicleId);

  if (!state) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  const currentZones = zones.filter((z) => state.currentZoneIds.includes(z.id));

  return res.json({
    vehicleId: state.vehicleId,
    lastLocation: state.lastLocation,
    currentZones
  });
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Geofence service listening on port ${PORT}`);
});
