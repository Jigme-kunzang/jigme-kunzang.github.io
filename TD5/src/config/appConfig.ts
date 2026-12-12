export const APP_CONFIG = {
  headingSmoothing: 0.8,
  calibrationThresholdDegrees: 25,
  simulatedSensorIntervalMs: 50,
  sensorFirstReadingTimeoutMs: 3000,
  cameraLongSideFovDegrees: 63,
  detection: {
    intervalMs: 150,
    minimumScore: 0.5,
  },
  gestures: {
    intervalMs: 100,
    requiredFrames: 3,
  },
  voiceListenTimeoutMs: 8000,
  namedPlaces: [
    { name: "Tour Eiffel", latitude: 48.8584, longitude: 2.2945 },
    { name: "Notre-Dame", latitude: 48.853, longitude: 2.3499 },
    { name: "Arc de Triomphe", latitude: 48.8738, longitude: 2.295 },
    { name: "Sacré-Cœur", latitude: 48.8867, longitude: 2.3431 },
    { name: "Louvre", latitude: 48.8606, longitude: 2.3376 },
  ],
} as const;
