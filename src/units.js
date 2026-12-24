export const FT_TO_M = 0.3048;
export const IN_TO_MM = 25.4;
export const PSF_TO_KPA = 0.0478803;
export const KIPFT_TO_KNM = 14.5939;

export function formatLength(feet, unitSystem, decimals = 1) {
  return unitSystem === 'si'
    ? `${(feet * FT_TO_M).toFixed(decimals)} m`
    : `${feet.toFixed(decimals)} ft`;
}

export function formatInches(inches, unitSystem, decimals = 1) {
  return unitSystem === 'si'
    ? `${Math.round(inches * IN_TO_MM)} mm`
    : `${inches.toFixed(decimals)} in`;
}

export function formatPressure(psf, unitSystem) {
  return unitSystem === 'si'
    ? `${(psf * PSF_TO_KPA).toFixed(1)} kPa`
    : `${Math.round(psf)} psf`;
}

export function formatThrust(kipFt, unitSystem) {
  return unitSystem === 'si'
    ? `${(kipFt * KIPFT_TO_KNM).toFixed(1)} kN/m`
    : `${kipFt.toFixed(1)} k/ft`;
}
