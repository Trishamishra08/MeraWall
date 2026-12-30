const MESSAGES = (instead) => ({
  1: `Location permission was denied. Allow it in your phone settings, or ${instead}.`,
  2: `Your location could not be found. Turn on GPS, or ${instead}.`,
  3: `Finding your location took too long. Try again outdoors, or ${instead}.`,
});

/** `instead`: what the person can do when GPS does not work. */
export function currentLocation(instead = 'enter the coordinates below') {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation || !window.isSecureContext) {
      reject(new Error(`GPS is not available here. Please ${instead}.`));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude.toFixed(6), lng: coords.longitude.toFixed(6) }),
      (err) => reject(new Error(MESSAGES(instead)[err.code])),
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
    );
  });
}
