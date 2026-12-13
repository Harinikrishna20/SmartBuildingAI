import { Capacitor } from '@capacitor/core'
import { Geolocation } from '@capacitor/geolocation'

const permissionError = 'Location permission was denied. Enable location access in settings or enter your location manually.'

const explainGeolocationError = (error) => {
  if (error?.code === 1 || /permission|denied/i.test(error?.message || '')) return permissionError
  if (error?.code === 3 || /timeout/i.test(error?.message || '')) return 'Location request timed out. Check that GPS is enabled and try again.'
  if (error?.code === 2 || /unavailable/i.test(error?.message || '')) return 'Your location is unavailable. Check GPS settings and try again.'
  return 'Unable to get your location. Check GPS settings and try again.'
}

const isPositionUnavailable = (error) =>
  error?.code === 2 || /unavailable/i.test(error?.message || '')

async function getPosition(getCurrentPosition) {
  try {
    return await getCurrentPosition(true)
  } catch (error) {
    if (!isPositionUnavailable(error)) throw error
    return getCurrentPosition(false)
  }
}

export async function getCurrentCoordinates() {
  try {
    if (Capacitor.isNativePlatform()) {
      let permissions = await Geolocation.checkPermissions()
      if (permissions.location !== 'granted' && permissions.coarseLocation !== 'granted') {
        permissions = await Geolocation.requestPermissions()
      }
      if (permissions.location !== 'granted' && permissions.coarseLocation !== 'granted') {
        throw new Error(permissionError)
      }

      const position = await getPosition((enableHighAccuracy) =>
        Geolocation.getCurrentPosition({ enableHighAccuracy, timeout: 15000 }))
      return { latitude: position.coords.latitude, longitude: position.coords.longitude }
    }

    if (!navigator.geolocation) throw new Error('Location is not supported by this device or browser.')

    const position = await getPosition((enableHighAccuracy) => new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy,
        timeout: 15000,
        maximumAge: 0,
      })
    }))
    return { latitude: position.coords.latitude, longitude: position.coords.longitude }
  } catch (error) {
    throw new Error(error.message === permissionError ? permissionError : explainGeolocationError(error))
  }
}

export async function getAddressFromCoordinates({ latitude, longitude }) {
  const query = new URLSearchParams({
    format: 'jsonv2',
    lat: String(latitude),
    lon: String(longitude),
    zoom: '18',
    addressdetails: '1',
  })
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`, {
    headers: { 'Accept-Language': navigator.language || 'en' },
  })

  if (!response.ok) {
    throw new Error(`Address lookup failed (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!result.display_name) {
    throw new Error('No street address was found for this location.')
  }

  return result.display_name
}