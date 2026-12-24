/**
 * Conceptual FHWA GEC-11 / AASHTO LRFD Mechanically Stabilized Earth (MSE) Wall
 * Geotechnical Stability Model (educational visualization only).
 *
 * Computes:
 * - Rankine active earth pressure coefficient Ka = tan^2(45° - phi/2)
 * - Rankine active slip plane angle theta = 45° + phi/2
 * - Lateral soil thrust, traffic surcharge thrust, and hydrostatic water thrust (when drainage fails!)
 * - External Sliding Factor of Safety (FS_slide, ref >= 1.50)
 * - External Overturning Factor of Safety (FS_ot, ref >= 2.00)
 * - Effective reinforcement anchorage length Le beyond the Rankine active wedge
 * - Conceptual facing bulge & highway crest settlement when stability drops below reference thresholds
 */

export const SOIL_PROFILES = {
  granular: {
    label: 'Select Granular (φ = 36°)',
    phiDeg: 36,
    gammaPcf: 125,
    colorHex: '#A68863',
    altHex: '#967956',
  },
  silty: {
    label: 'Silty Sand (φ = 30°)',
    phiDeg: 30,
    gammaPcf: 118,
    colorHex: '#8E7458',
    altHex: '#7D654B',
  },
  clay: {
    label: 'Wet Clay Fill (φ = 22°)',
    phiDeg: 22,
    gammaPcf: 112,
    colorHex: '#6F5542',
    altHex: '#5F4837',
  },
};

export function evaluateMseWall(state) {
  const soil = SOIL_PROFILES[state.soilType] || SOIL_PROFILES.granular;
  const H = state.wallHeightFt;
  const L = H * state.strapRatio; // reinforcement length L
  const q = state.surchargePsf; // highway traffic surcharge (psf)
  const phiRad = (soil.phiDeg * Math.PI) / 180;

  // Rankine active earth pressure coefficient Ka & slip angle (45 + phi/2)
  const Ka = Math.pow(Math.tan(Math.PI / 4 - phiRad / 2), 2);
  const rankineDeg = 45 + soil.phiDeg * 0.5;
  const rankineRad = (rankineDeg * Math.PI) / 180;
  // Horizontal distance from wall facing to where Rankine failure plane daylights at crest
  const wedgeCrestXFt = H / Math.tan(rankineRad);

  // Hydrostatic water height behind wall facing (ft)
  const gammaW = 62.4; // pcf
  const waterHeightFt = state.drainageOn
    ? Math.min(1.5, H * 0.07 * (state.moisturePct / 100))
    : H * (state.moisturePct / 100) * 0.85;

  // Effective unit weight reduction from submergence
  const subRatio = waterHeightFt / Math.max(1, H);
  const gammaEff = soil.gammaPcf - subRatio * 0.55 * gammaW;

  // Driving lateral forces per linear foot of wall (lb/ft -> kip/ft)
  const pSoilLb = 0.5 * Ka * gammaEff * H * H;
  const pSurchargeLb = Ka * q * H;
  const pWaterLb = 0.5 * gammaW * waterHeightFt * waterHeightFt;
  const pTotalKipFt = (pSoilLb + pSurchargeLb + pWaterLb) / 1000;

  // Stabilizing weight of reinforced MSE soil block (width = L, height = H)
  const wBlockLb = gammaEff * L * H;
  const muBase = Math.tan(phiRad * 0.88); // base friction coefficient
  const rSlideLb = (wBlockLb + q * L * 0.5) * muBase;
  const fsSlide = rSlideLb / Math.max(100, pSoilLb + pSurchargeLb + pWaterLb);

  // Overturning moments about the wall toe
  const mDrive = pSoilLb * (H / 3) + pSurchargeLb * (H / 2) + pWaterLb * (waterHeightFt / 3);
  const mResist = wBlockLb * (L / 2);
  const fsOverturn = mResist / Math.max(100, mDrive);

  // Anchorage length beyond Rankine active wedge at mid-height (0.5 H)
  const wedgeMidXFt = (H * 0.5) / Math.tan(rankineRad);
  const effectiveAnchorFt = L - wedgeMidXFt;
  const strapsAnchored = state.strapRatio >= 0.68 && effectiveAnchorFt >= 3.0;

  // Instability index (0 = rock-solid, 1 = severe distress/collapse)
  const slideDeficit = Math.max(0, (1.50 - fsSlide) / 0.85);
  const otDeficit = Math.max(0, (2.00 - fsOverturn) / 1.15);
  const strapDeficit = Math.max(0, (0.68 - state.strapRatio) / 0.30);
  const instability = Math.min(1, Math.max(slideDeficit, otDeficit * 0.85, strapDeficit * 0.7));

  // Conceptual physical deformations
  const facingBulgeIn = instability * 5.8 + (waterHeightFt > H * 0.35 ? 0.9 : 0);
  const crestSettleIn = instability * 4.4;

  let overallStatus = 'ok';
  let statusLabel = 'Within Ref Margin';
  let advisory = `Select backfill (${soil.phiDeg}°), L/H = ${state.strapRatio.toFixed(2)}, and active chimney drainage keep FS_slide (${fsSlide.toFixed(2)}) and FS_ot (${fsOverturn.toFixed(2)}) above FHWA ref thresholds.`;

  if (fsSlide < 1.25 || fsOverturn < 1.55 || state.strapRatio < 0.52) {
    overallStatus = 'fail';
    if (!state.drainageOn && pWaterLb > pSoilLb * 0.45) {
      statusLabel = 'Hydrostatic Failure';
      advisory = `Blocked drainage trapped ${waterHeightFt.toFixed(1)} ft of snowmelt behind panels, adding ${(pWaterLb / 1000).toFixed(1)} kip/ft hydrostatic thrust (FS_slide = ${fsSlide.toFixed(2)} < 1.50 ref). Restore chimney drain & weepholes.`;
    } else if (!strapsAnchored) {
      statusLabel = 'Pullout / Short Straps';
      advisory = `Geogrid straps (L/H = ${state.strapRatio.toFixed(2)} < 0.70 FHWA ref) fail to anchor past the ${rankineDeg.toFixed(0)}° Rankine slip plane, driving panel bulging and crest tension cracking.`;
    } else {
      statusLabel = 'Sliding Instability';
      advisory = `Lateral thrust (${pTotalKipFt.toFixed(1)} kip/ft) exceeds reinforced block resistance (FS_slide = ${fsSlide.toFixed(2)} < 1.50 ref). Use select granular fill, longer straps, and open drainage.`;
    }
  } else if (fsSlide < 1.50 || fsOverturn < 2.00 || state.strapRatio < 0.70 || !state.drainageOn) {
    overallStatus = 'warn';
    statusLabel = 'Marginal Stability';
    advisory = !state.drainageOn
      ? `Drainage chimney disabled — hydrostatic pressure is building behind panels (FS_slide = ${fsSlide.toFixed(2)}).`
      : `Approaching conceptual FHWA GEC-11 limits (FS_slide = ${fsSlide.toFixed(2)}, L/H = ${state.strapRatio.toFixed(2)}). Review select backfill and strap length with Geotechnical PE.`;
  }

  return {
    soil,
    H,
    L,
    Ka,
    rankineDeg,
    rankineRad,
    wedgeCrestXFt,
    waterHeightFt,
    pSoilKipFt: pSoilLb / 1000,
    pSurchargeKipFt: pSurchargeLb / 1000,
    pWaterKipFt: pWaterLb / 1000,
    pTotalKipFt,
    fsSlide,
    fsOverturn,
    effectiveAnchorFt,
    strapsAnchored,
    instability,
    facingBulgeIn,
    crestSettleIn,
    overallStatus,
    statusLabel,
    advisory,
  };
}
