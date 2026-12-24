export function formatFt(ft, unitSystem, dec = 1) {
  if (unitSystem === 'si') {
    return `${(ft * 0.3048).toFixed(dec)} m`;
  }
  return `${ft.toFixed(dec)} ft`;
}

export function formatIn(inches, unitSystem) {
  if (unitSystem === 'si') {
    return `${(inches * 25.4).toFixed(0)} mm`;
  }
  return `${inches.toFixed(2)} in`;
}

export function formatPsf(psf, unitSystem) {
  if (unitSystem === 'si') {
    return `${(psf * 0.04788).toFixed(1)} kPa`;
  }
  return `${psf.toFixed(0)} psf`;
}

export function formatThrust(kipPerFt, unitSystem) {
  if (unitSystem === 'si') {
    // 1 kip/ft = 14.5939 kN/m
    return `${(kipPerFt * 14.5939).toFixed(0)} kN/m`;
  }
  return `${kipPerFt.toFixed(1)} kip/ft`;
}
