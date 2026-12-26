const MESSAGES = {
  1: 'Location permission was denied. Allow it in your phone settings, or enter the coordinates below.',
  2: 'Your location could not be found. Turn on GPS, or enter the coordinates below.',
  3: 'Finding your location took too long. Try again outdoors, or enter the coordinates below.',
};

export function currentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation || !window.isSecureContext) {
      reject(new Error('GPS is not available here. Please enter the coordinates below.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude.toFixed(6), lng: coords.longitude.toFixed(6) }),
      (err) => reject(new Error(MESSAGES[err.code])),
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
    );
  });
}
