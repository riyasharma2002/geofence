# Geofence Event Processing Service

A simple location-based service for a taxi company.  
It tracks vehicles and detects when they enter or exit geographic zones based on GPS coordinates.

## Tech Stack

- Node.js
- Express
- In-memory storage (Map)
- Hardcoded rectangular zones (`src/zones.js`)

## Setup & Run

```bash
npm install
npm start   # or: npm run dev for auto-restart with nodemon
