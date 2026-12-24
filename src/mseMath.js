/**
 * Simplified Rankine Active Earth Pressure & External Stability Model for an MSE Wall.
 * Conceptual educational visualization only — not for retaining wall design or PE sign-off.
 */
const PHI_DEG = 32;
const GAMMA_SOIL_PCF = 125;
const GAMMA_WATER_PCF = 62.4;
const KA = Math.pow(Math.tan(((45 - PHI_DEG / 2) * Math.PI) / 180), 2); // ~0.3073
const MU_SLIDE = Math.tan(((0.8 * PHI_DEG) * Math.PI) / 180); // ~0.479
export const SLIP_ANGLE_DEG = 45 + PHI_DEG / 2; // 61 deg from horizontal
const TAN_SLIP = Math.tan((SLIP_ANGLE_DEG * Math.PI) / 180);

export function computeMseStability(state) {
  const H = state.wallHeightFt;
  const L = state.gridRatio * H;

  // Effective hydrostatic water height behind facing wall
  const effectiveWaterRatio = state.drainageOn
    ? Math.min(0.08, state.waterPct / 100)
    : state.waterPct / 100;
  const hw = effectiveWaterRatio * H;

  // Driving horizontal forces (kips per linear foot)
  const pSoilKip = (0.5 * KA * GAMMA_SOIL_PCF * H * H) / 1000;
  const pSurchargeKip = (KA * state.surchargePsf * H) / 1000;
  const pWaterKip = (0.5 * GAMMA_WATER_PCF * hw * hw) / 1000;
  const pTotalKip = Math.max(0.1, pSoilKip + pSurchargeKip + pWaterKip);

  // Resisting mass weight of reinforced zone (kips per linear foot)
  const wReinforcedKip = (GAMMA_SOIL_PCF * H * L) / 1000;

  // External stability factors of safety (conceptual reference: Slide >= 1.5, OT >= 2.0)
  const fsSlide = (wReinforcedKip * MU_SLIDE) / pTotalKip;
  const mResist = wReinforcedKip * (L * 0.5);
  const mOverturn = Math.max(
    0.1,
    pSoilKip * (H / 3) + pSurchargeKip * (H / 2) + pWaterKip * (hw / 3)
  );
  const fsOverturn = mResist / mOverturn;

  // Maximum pressure intensity at base (psf) for 3D force-bar diagram scaling
  const pBaseSoilPsf = KA * GAMMA_SOIL_PCF * H;
  const pBaseSurchargePsf = KA * state.surchargePsf;
  const pBaseWaterPsf = GAMMA_WATER_PCF * hw;

  // Conceptual panel bulge (in) & normalized failure severity [0..1]
  const slideDeficit = Math.max(0, 1.55 - fsSlide);
  const otDeficit = Math.max(0, 2.05 - fsOverturn);
  const hydroExtra = state.drainageOn ? 0 : effectiveWaterRatio * 0.85;
  const severity = Math.min(1.0, slideDeficit * 0.95 + otDeficit * 0.45 + hydroExtra * 0.4);
  const bulgeIn = Math.min(9.5, Math.max(0.1, 0.12 + severity * 7.8));

  const isCritical = fsSlide < 1.5 || fsOverturn < 2.0;
  const isMarginal = !isCritical && (fsSlide < 1.8 || fsOverturn < 2.4 || state.gridRatio < 0.7);

  // Required reinforcement reach behind Rankine active slip wedge at toe/mid/top
  const wedgeTopWidthFt = H / TAN_SLIP;

  return {
    H,
    L,
    hw,
    effectiveWaterRatio,
    pSoilKip,
    pSurchargeKip,
    pWaterKip,
    pTotalKip,
    pBaseSoilPsf,
    pBaseSurchargePsf,
    pBaseWaterPsf,
    fsSlide,
    fsOverturn,
    bulgeIn,
    severity,
    isCritical,
    isMarginal,
    wedgeTopWidthFt,
    tanSlip: TAN_SLIP,
  };
}
