import * as THREE from 'three';

function matteMat(color, roughness = 0.88, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness,
    metalness,
    ...extra,
  });
}

// Uniform vertical/horizontal engineering scale: 1 ft = 0.36 scene units (22 ft wall = 7.92 units)
const FT_TO_U = 0.36;

/**
 * Ground-Up Redesign — Snowy Mountain Pass Highway & MSE Retaining Wall Cutaway Diorama.
 * Visually explains FHWA GEC-11 mechanics:
 * - Precast concrete facing panels on leveling pad + Jersey barrier coping (bulges & tilts on distress!)
 * - 6 alternating compacted backfill lift strata + 6 tiers of horizontal geogrid reinforcement straps
 * - Crushed-stone drainage chimney + perforated PVC underdrain + animated weephole trickles
 * - Glowing Rankine active slip plane (45° + phi/2) + hydrostatic groundwater wedge
 * - Upper 2-lane snowy highway (with crest tension crack & oncoming semi/SUV) + lower frontage road & toe ditch
 * - 24 snow-capped alpine pines, granite boulders & drifting winter snow flurries
 */
export function buildMseWallDiorama(scene, options = {}) {
  const isMobile = Boolean(options.isMobile);

  // Dark crisp winter architectural framing
  scene.background = new THREE.Color('#1E2B38');
  scene.fog = new THREE.Fog('#1E2B38', 100, 235);

  const hemiLight = new THREE.HemisphereLight('#DCECF9', '#5A6775', 0.96);
  scene.add(hemiLight);

  // Crisp cold winter afternoon sun casting clean architectural shadows
  const sunLight = new THREE.DirectionalLight('#FFF3E0', 2.35);
  sunLight.position.set(34, 48, 30);
  sunLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 155;
  const sd = 32;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const coolFill = new THREE.DirectionalLight('#9AC4E8', 0.58);
  coolFill.position.set(-30, 24, -24);
  scene.add(coolFill);

  // =========================================================================
  // 1. LAYERED WINTER PASS SLAB, LOWER FRONTAGE ROAD & TOE DRAINAGE DITCH
  // =========================================================================
  const SLAB_W = 44;
  const SLAB_D = 26;
  const X_WALL = 2.0; // Facing wall sits at x = +2.0; backfill is x in [-20, +2.0]; lower road is x in [+2.0, +22]

  // Deep granite bedrock + glacial till base below y = 0
  const bedrock = new THREE.Mesh(
    new THREE.BoxGeometry(SLAB_W, 2.4, SLAB_D),
    matteMat('#3A434D', 0.96, 0.02)
  );
  bedrock.position.set(0, -2.6, 0);
  scene.add(bedrock);

  const subBase = new THREE.Mesh(
    new THREE.BoxGeometry(SLAB_W, 1.4, SLAB_D),
    matteMat('#625A52', 0.94, 0.02)
  );
  subBase.position.set(0, -0.7, 0);
  subBase.receiveShadow = true;
  scene.add(subBase);

  // Snowy lower valley ground on the east side (x from X_WALL to +22)
  const snowMat = matteMat('#E7EFF5', 0.88, 0.02);
  const lowerSnow = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.24, SLAB_D), snowMat);
  lowerSnow.position.set(12.0, 0.12, 0);
  lowerSnow.receiveShadow = true;
  scene.add(lowerSnow);

  // Concrete leveling pad directly under the bottom course of MSE panels
  const concMat = matteMat('#C8CDD1', 0.86, 0.04);
  const levelingPad = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.34, SLAB_D - 0.3), concMat);
  levelingPad.position.set(X_WALL, 0.17, 0);
  levelingPad.receiveShadow = true;
  scene.add(levelingPad);

  // Concrete toe drainage ditch running parallel to the wall base (x = X_WALL + 1.5)
  const ditchMat = matteMat('#9FA7AE', 0.88, 0.04);
  const toeDitch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, SLAB_D - 0.2), ditchMat);
  toeDitch.position.set(X_WALL + 1.55, 0.22, 0);
  toeDitch.receiveShadow = true;
  scene.add(toeDitch);
  const ditchWater = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, SLAB_D - 0.3),
    matteMat('#4A93C2', 0.22, 0.25)
  );
  ditchWater.position.set(X_WALL + 1.55, 0.29, 0);
  scene.add(ditchWater);

  // Lower 2-lane Frontage Access Road (x from +5.5 to +14.5)
  const asphaltMat = matteMat('#3E454D', 0.88, 0.05);
  const stripeWhite = new THREE.MeshBasicMaterial({ color: '#EFF3F6' });
  const stripeYellow = new THREE.MeshBasicMaterial({ color: '#E8B838' });

  const lowerRoad = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, SLAB_D), asphaltMat);
  lowerRoad.position.set(10.0, 0.24, 0);
  lowerRoad.receiveShadow = true;
  scene.add(lowerRoad);
  const lowCL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, SLAB_D - 0.4), stripeYellow);
  lowCL.position.set(10.0, 0.33, 0);
  scene.add(lowCL);

  // =========================================================================
  // 2. DYNAMIC MSE BACKFILL LIFTS, CHIMNEY DRAIN, UNDERDRAIN & HYDROSTATIC WATER
  // =========================================================================
  const backW = 22.0; // x from -20.0 to X_WALL (+2.0)
  const backCenterX = -20.0 + backW * 0.5;

  // 6 Alternating Compacted Backfill Lift Strata (shows 8-in lift construction & soil type!)
  const liftCount = 6;
  const liftMeshes = [];
  const liftMatA = matteMat('#A68863', 0.92, 0.02);
  const liftMatB = matteMat('#967956', 0.92, 0.02);
  for (let i = 0; i < liftCount; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(backW - 1.3, 1.0, SLAB_D - 0.08), i % 2 === 0 ? liftMatA : liftMatB);
    m.receiveShadow = true;
    m.castShadow = true;
    scene.add(m);
    liftMeshes.push(m);
  }

  // Crushed-Stone Chimney Drain directly behind the MSE panels (x from X_WALL - 1.45 to X_WALL - 0.18)
  const drainStoneMat = matteMat('#8E97A0', 0.94, 0.04);
  const chimneyDrain = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, SLAB_D - 0.12), drainStoneMat);
  chimneyDrain.receiveShadow = true;
  scene.add(chimneyDrain);

  // Perforated White PVC Underdrain Collector Pipe at the wall heel + animated weephole trickles
  const underdrainPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, SLAB_D + 0.1, 10).rotateX(Math.PI / 2),
    matteMat('#EEF3F7', 0.65, 0.08)
  );
  underdrainPipe.position.set(X_WALL - 0.85, 0.55, 0);
  scene.add(underdrainPipe);

  const trickleMat = new THREE.MeshBasicMaterial({ color: '#6AC4FA', transparent: true, opacity: 0.8 });
  const weepTrickles = [];
  for (let i = 0; i < 6; i++) {
    const wz = -10.0 + i * 4.0;
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.4, 6).rotateZ(Math.PI * 0.42), trickleMat);
    jet.position.set(X_WALL + 0.72, 0.48, wz);
    scene.add(jet);
    weepTrickles.push({ mesh: jet, phase: i * 0.9 });
  }

  // Confined Translucent Blue Hydrostatic Groundwater Prism (strictly inside backfill x <= X_WALL - 0.25!)
  const waterPrismMat = new THREE.MeshStandardMaterial({
    color: '#2B8CE6',
    emissive: '#144B80',
    emissiveIntensity: 0.35,
    roughness: 0.20,
    metalness: 0.25,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const waterPrism = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, SLAB_D + 0.08), waterPrismMat);
  scene.add(waterPrism);

  // Bright cyan phreatic water line on the front cutaway face (+Z edge)
  const phreaticLine = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.12, 0.12),
    new THREE.MeshBasicMaterial({ color: '#6CD4FF' })
  );
  scene.add(phreaticLine);

  // =========================================================================
  // 3. 6 TIERS OF HORIZONTAL GEOGRID STRAPS & RANKINE ACTIVE FAILURE WEDGE
  // =========================================================================
  const strapTiers = [];
  for (let i = 0; i < 6; i++) {
    const strapMat = new THREE.MeshBasicMaterial({ color: '#3FD6A4' });
    // Main horizontal grid bar on the front cutaway face + embedded sheet
    const faceBar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.16), strapMat);
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.05, SLAB_D - 0.4),
      new THREE.MeshBasicMaterial({ color: '#3FD6A4', transparent: true, opacity: 0.24, depthWrite: false })
    );
    scene.add(faceBar, sheet);
    strapTiers.push({ faceBar, sheet, mat: strapMat });
  }

  // Glowing Rankine Active Slip Plane (45° + phi/2) slicing through the front cutaway!
  const rankineMat = new THREE.MeshBasicMaterial({ color: '#F2B83B', transparent: true, opacity: 0.92 });
  const rankineBar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 0.22), rankineMat);
  scene.add(rankineBar);

  // =========================================================================
  // 4. STAGGERED PRECAST CONCRETE MSE FACING PANELS (6 ROWS × 6 COLS) + BARRIER
  // =========================================================================
  const panelMat = matteMat('#D3D7DA', 0.85, 0.04);
  const panelJointMat = matteMat('#7C848C', 0.9, 0.04);
  const panels = [];
  const rows = 6;
  const cols = 6;
  const colW = (SLAB_D - 0.4) / cols;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, colW - 0.12), panelMat);
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      // Subtle recessed tie-back groove accent
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, colW - 0.35), panelJointMat);
      g.add(groove);
      scene.add(g);
      panels.push({ group: g, row: r, col: c });
    }
  }

  // Precast Concrete Coping Cap & Jersey Traffic Barrier along the top of the MSE wall
  const copingGroup = new THREE.Group();
  const coping = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, SLAB_D), matteMat('#BFC5CA', 0.84, 0.04));
  coping.castShadow = true;
  copingGroup.add(coping);
  const jerseyBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, SLAB_D), concMat);
  jerseyBase.position.set(-0.08, 0.38, 0);
  jerseyBase.castShadow = true;
  copingGroup.add(jerseyBase);
  const jerseyTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.65, SLAB_D), concMat);
  jerseyTop.position.set(-0.08, 0.90, 0);
  jerseyTop.castShadow = true;
  copingGroup.add(jerseyTop);
  scene.add(copingGroup);

  // =========================================================================
  // 5. UPPER 2-LANE SNOWY MOUNTAIN PASS HIGHWAY + CREST TENSION CRACK + TRAFFIC
  // =========================================================================
  const crestGroup = new THREE.Group();
  const upperSnow = new THREE.Mesh(new THREE.BoxGeometry(backW, 0.26, SLAB_D), snowMat);
  upperSnow.position.set(backCenterX, 0.13, 0);
  upperSnow.receiveShadow = true;
  crestGroup.add(upperSnow);

  const upperRoad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, SLAB_D), asphaltMat);
  upperRoad.position.set(-5.8, 0.24, 0);
  upperRoad.receiveShadow = true;
  crestGroup.add(upperRoad);

  // Double yellow centerline + white fog lines on upper mountain pass highway
  [-0.14, 0.14].forEach((dx) => {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, SLAB_D - 0.3), stripeYellow);
    cl.position.set(-5.8 + dx, 0.34, 0);
    crestGroup.add(cl);
  });
  [-10.8, -0.8].forEach((fx) => {
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, SLAB_D - 0.3), stripeWhite);
    fl.position.set(fx, 0.34, 0);
    crestGroup.add(fl);
  });

  // Far-edge W-beam steel guardrail + orange winter snow-marker stakes
  const railMat = matteMat('#9FA8B0', 0.52, 0.48);
  const guardRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, SLAB_D - 0.6), railMat);
  guardRail.position.set(-12.2, 0.92, 0);
  guardRail.castShadow = true;
  crestGroup.add(guardRail);
  for (let z = -11.5; z <= 11.5; z += 3.8) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), matteMat('#565E66'));
    post.position.set(-12.2, 0.55, z);
    crestGroup.add(post);
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 5), matteMat('#F06B22'));
    stake.position.set(-12.6, 0.92, z);
    crestGroup.add(stake);
  }

  // Crest Tension Crack & Pavement Settlement Strip (appears where Rankine wedge daylights!)
  const crackMat = new THREE.MeshBasicMaterial({ color: '#B52B22', transparent: true, opacity: 0.0 });
  const crestCrack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, SLAB_D - 0.8), crackMat);
  crestCrack.position.set(-5.0, 0.35, 0);
  crestGroup.add(crestCrack);

  // 14 Snow-Capped Alpine Pines on the upper snowy mountain shoulder (x in [-19.2, -13.8])
  const trunkMat = matteMat('#4E3B2C', 0.94, 0.02);
  const pineMatA = matteMat('#2D4D3B', 0.92, 0.02);
  const pineMatB = matteMat('#3A6049', 0.92, 0.02);
  function addSnowPine(parent, x, y, z, s, idx) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.21 * s, 1.7 * s, 5), trunkMat);
    tr.position.set(x, y + 0.85 * s, z);
    tr.castShadow = true;
    parent.add(tr);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.3 * s, 2.5 * s, 6), idx % 2 === 0 ? pineMatA : pineMatB);
    c1.position.set(x, y + 2.4 * s, z);
    c1.castShadow = true;
    parent.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.95 * s, 2.0 * s, 6), idx % 2 === 0 ? pineMatB : pineMatA);
    c2.position.set(x, y + 3.6 * s, z);
    c2.castShadow = true;
    parent.add(c2);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.65 * s, 0.95 * s, 6), snowMat);
    cap.position.set(x, y + 4.25 * s, z);
    parent.add(cap);
  }

  for (let i = 0; i < 14; i++) {
    const tx = -18.8 + (i % 2) * 3.2 + Math.sin(i * 2.1) * 0.5;
    const tz = -11.2 + Math.floor(i / 2) * 3.7 + (i % 2) * 1.1;
    addSnowPine(crestGroup, tx, 0.24, tz, 0.82 + (i % 3) * 0.14, i);
  }
  scene.add(crestGroup);

  // 10 Snow-Capped Alpine Pines on the lower snowy east shoulder (x in [+16.2, +20.8])
  for (let i = 0; i < 10; i++) {
    const tx = 16.6 + (i % 2) * 3.0 + Math.cos(i * 1.9) * 0.4;
    const tz = -10.8 + Math.floor(i / 2) * 5.2 + (i % 2) * 1.6;
    addSnowPine(scene, tx, 0.24, tz, 0.84 + (i % 3) * 0.14, i + 10);
  }

  // =========================================================================
  // 6. DETAILED LANE-CORRECT VEHICLES (UPPER SEMI + SUV, LOWER DOT PICKUP)
  // =========================================================================
  const darkMetal = matteMat('#252B32', 0.65, 0.4);
  const shadMat = new THREE.MeshBasicMaterial({ color: '#141A21', transparent: true, opacity: 0.36, depthWrite: false });
  const hlMat = new THREE.MeshBasicMaterial({ color: '#FFF5C4' });
  const tlMat = new THREE.MeshBasicMaterial({ color: '#EB4236' });
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 10).rotateZ(Math.PI / 2);

  // Upper Lane 1 (Southbound +Z, x = -8.4): Loaded Freight Semi-Truck
  const semiGroup = new THREE.Group();
  const semiShad = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 8.6).rotateX(-Math.PI / 2), shadMat);
  semiShad.position.y = 0.04;
  semiGroup.add(semiShad);
  const sTrailer = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.55, 5.4), matteMat('#EDF2F6', 0.72, 0.12));
  sTrailer.position.set(0, 1.72, -1.5);
  semiGroup.add(sTrailer);
  const sStripe = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.26, 5.42), matteMat('#2B72A6', 0.65, 0.15));
  sStripe.position.set(0, 1.35, -1.5);
  semiGroup.add(sStripe);
  const sCab = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.1, 2.2), matteMat('#D94B38', 0.62, 0.2));
  sCab.position.set(0, 1.45, 2.5);
  semiGroup.add(sCab);
  const sWin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.75, 0.12), matteMat('#354B60', 0.3, 0.28));
  sWin.position.set(0, 1.85, 3.62);
  semiGroup.add(sWin);
  [-0.65, 0.65].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), hlMat);
    hl.position.set(hx, 0.85, 3.62);
    semiGroup.add(hl);
  });
  [-3.2, -2.2, 1.8, 3.1].forEach((wz) => {
    [-0.98, 0.98].forEach((wx) => {
      const w = new THREE.Mesh(wheelGeo, darkMetal);
      w.position.set(wx, 0.38, wz);
      semiGroup.add(w);
    });
  });
  crestGroup.add(semiGroup);

  // Helper for compact SUV / DOT Pickup
  function buildCar(colorHex, parent) {
    const g = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.6).rotateX(-Math.PI / 2), shadMat);
    sh.position.y = 0.04;
    g.add(sh);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.68, 3.3), matteMat(colorHex, 0.58, 0.2));
    body.position.y = 0.56;
    g.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 1.8), matteMat('#2C3B4C', 0.32, 0.28));
    cab.position.set(0, 1.12, -0.15);
    g.add(cab);
    [-0.5, 0.5].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), hlMat);
      hl.position.set(hx, 0.58, 1.66);
      g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), tlMat);
      tl.position.set(hx, 0.58, -1.66);
      g.add(tl);
    });
    parent.add(g);
    return g;
  }

  // Upper Lane 2 (Northbound -Z, x = -3.2): Winter Blue SUV
  const upperSuv = buildCar('#3E82B0', crestGroup);
  upperSuv.rotation.y = Math.PI;

  // Lower Frontage Road (Northbound -Z, x = +12.2): Yellow DOT Inspection Pickup
  const lowerPickup = buildCar('#E6A824', scene);
  lowerPickup.rotation.y = Math.PI;

  // Gentle Drifting Winter Snow Flurries (single Points draw call!)
  const snowCount = isMobile ? 160 : 320;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3 + 0] = (Math.random() - 0.5) * 48;
    snowPos[i * 3 + 1] = Math.random() * 22;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: '#E8F2FA', size: 0.22, transparent: true, opacity: 0.62 })
  );
  scene.add(snowPoints);

  // Projected 3D Engineering Callout Anchors (cleanly separated!)
  const anchors = {
    rankine: new THREE.Vector3(-4.5, 5.2, 13.8),
    geogrid: new THREE.Vector3(-10.5, 2.2, 13.8),
    water: new THREE.Vector3(1.2, 2.4, 13.8),
    crest: new THREE.Vector3(-5.8, 9.2, -3.5),
  };

  let _lastTime = 0;
  let semiZ = -4.0;
  let suvZ = 6.0;
  let pickupZ = 2.0;

  return {
    anchors,
    update(state, evalRes, timeSec) {
      const dt = Math.min(0.05, Math.max(0, timeSec - _lastTime));
      _lastTime = timeSec;

      const wallH = evalRes.H * FT_TO_U;
      const strapLenU = Math.min(backW - 1.4, evalRes.L * FT_TO_U);
      const bulgeU = evalRes.facingBulgeIn * 0.15;
      const settleU = evalRes.crestSettleIn * 0.14;

      // 1. Update 6 Compacted Backfill Lifts & Soil Material Color
      liftMatA.color.set(evalRes.soil.colorHex);
      liftMatB.color.set(evalRes.soil.altHex);
      const liftH = wallH / liftCount;
      for (let i = 0; i < liftCount; i++) {
        const lm = liftMeshes[i];
        lm.scale.set(1, liftH, 1);
        lm.position.set(backCenterX - 0.65, (i + 0.5) * liftH, 0);
      }

      // 2. Update Crushed-Stone Chimney Drain & Weephole Trickles
      chimneyDrain.visible = state.drainageOn;
      chimneyDrain.scale.set(1, wallH, 1);
      chimneyDrain.position.set(X_WALL - 0.85, wallH * 0.5, 0);
      underdrainPipe.visible = state.drainageOn;

      const showTrickles = state.drainageOn && state.moisturePct > 8;
      weepTrickles.forEach(({ mesh, phase }) => {
        mesh.visible = showTrickles;
        if (showTrickles) {
          const pulse = 0.85 + Math.sin(timeSec * 6.0 + phase) * 0.25;
          mesh.scale.set(pulse, 1, pulse);
        }
      });

      // 3. Update Hydrostatic Groundwater Prism (strictly inside backfill x <= X_WALL - 0.28!)
      const waterH = evalRes.waterHeightFt * FT_TO_U;
      const showWater = waterH > 0.25;
      waterPrism.visible = showWater;
      phreaticLine.visible = showWater;
      if (showWater) {
        const wSpan = Math.min(backW - 1.2, strapLenU + 4.5);
        waterPrism.scale.set(wSpan, waterH, 1);
        waterPrism.position.set(X_WALL - 0.28 - wSpan * 0.5, waterH * 0.5, 0);
        phreaticLine.scale.set(wSpan, 1, 1);
        phreaticLine.position.set(X_WALL - 0.28 - wSpan * 0.5, waterH, SLAB_D * 0.5 + 0.14);
      }

      // 4. Update 6 Tiers of Horizontal Geogrid Straps (color-coded green anchored vs red short!)
      const strapColor = evalRes.strapsAnchored ? '#3FD6A4' : '#F04E40';
      for (let i = 0; i < strapTiers.length; i++) {
        const st = strapTiers[i];
        const sy = ((i + 0.5) / strapTiers.length) * wallH;
        const sx = X_WALL - 0.22 - strapLenU * 0.5;
        st.faceBar.scale.set(strapLenU, 1, 1);
        st.faceBar.position.set(sx, sy, SLAB_D * 0.5 + 0.10);
        st.sheet.scale.set(strapLenU, 1, 1);
        st.sheet.position.set(sx, sy, 0);
        st.mat.color.set(strapColor);
        st.sheet.material.color.set(strapColor);
      }

      // 5. Update Glowing Rankine Active Slip Plane (45° + phi/2) on Front Cutaway!
      const wedgeCrestU = Math.min(backW - 1.5, evalRes.wedgeCrestXFt * FT_TO_U);
      const slipLen = Math.hypot(wedgeCrestU, wallH);
      const slipAng = Math.atan2(wallH, -wedgeCrestU); // goes up-left from toe (X_WALL, 0) to (-wedgeCrestU, wallH)
      rankineBar.scale.set(slipLen, 1, 1);
      rankineBar.position.set(X_WALL - wedgeCrestU * 0.5, wallH * 0.5, SLAB_D * 0.5 + 0.18);
      rankineBar.rotation.z = slipAng;
      rankineMat.color.set(evalRes.overallStatus === 'fail' ? '#F04E40' : evalRes.overallStatus === 'warn' ? '#F2B83B' : '#4CE0B3');

      // 6. Update Staggered Precast MSE Panels (bulge peaks at 0.38 H!) & Coping Barrier
      const rowH = wallH / rows;
      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        const tH = (p.row + 0.5) / rows;
        const py = tH * wallH;
        const stagger = (p.row % 2) * (colW * 0.32);
        const pz = -SLAB_D * 0.5 + 0.2 + (p.col + 0.5) * colW + (p.col === cols - 1 ? 0 : stagger * 0.25);
        // Classic MSE mid-height bulge bell curve
        const bulgeProfile = Math.sin(tH * Math.PI);
        const px = X_WALL + bulgeU * bulgeProfile;
        p.group.position.set(px, py, THREE.MathUtils.clamp(pz, -SLAB_D * 0.48, SLAB_D * 0.48));
        p.group.scale.set(1, rowH - 0.06, 1);
        p.group.rotation.z = -bulgeU * 0.10 * (1 - tH * 0.5);
      }

      copingGroup.position.set(X_WALL + bulgeU * 0.35, wallH + 0.12 - settleU * 0.4, 0);
      copingGroup.rotation.z = -bulgeU * 0.06;

      // 7. Update Upper Snowy Highway Elevation & Crest Tension Crack
      crestGroup.position.y = wallH - settleU * 0.35;
      crestCrack.position.x = X_WALL - wedgeCrestU;
      crackMat.opacity = evalRes.instability > 0.22 ? Math.min(0.95, (evalRes.instability - 0.22) * 1.4) : 0.0;

      // 8. Animate Lane-Correct Vehicles on Upper & Lower Highways (zero overlap!)
      const spd = state.surchargePsf > 0 ? 4.2 : 0.0;
      semiZ += dt * spd;
      if (semiZ > 12.5) semiZ = -12.5;
      semiGroup.position.set(-8.4, 0.33, semiZ);
      semiGroup.visible = state.surchargePsf > 0;

      suvZ -= dt * (spd * 1.35);
      if (suvZ < -12.5) suvZ = 12.5;
      upperSuv.position.set(-3.2, 0.33, suvZ);
      upperSuv.visible = state.surchargePsf > 0;

      pickupZ -= dt * 3.8;
      if (pickupZ < -12.5) pickupZ = 12.5;
      lowerPickup.position.set(12.2, 0.32, pickupZ);

      // 9. Animate Gentle Winter Snow Flurries
      const sp = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        const o = i * 3;
        sp[o + 1] -= 2.2 * dt;
        sp[o + 0] += Math.sin(timeSec + i) * 0.5 * dt;
        if (sp[o + 1] < 0.0) {
          sp[o + 1] = 20 + Math.random() * 4;
          sp[o + 0] = (Math.random() - 0.5) * 48;
        }
      }
      snowGeo.attributes.position.needsUpdate = true;

      // 10. Update Projected 3D Callout Anchors (cleanly spaced!)
      anchors.rankine.set(X_WALL - wedgeCrestU * 0.55, wallH * 0.68, SLAB_D * 0.5 + 0.5);
      anchors.geogrid.set(X_WALL - strapLenU * 0.72, wallH * 0.24, SLAB_D * 0.5 + 0.5);
      anchors.water.set(X_WALL + 2.2, Math.max(1.4, waterH + 0.8), SLAB_D * 0.5 + 0.5);
      anchors.crest.set(-5.8, wallH + 2.6, -5.0);
    },
  };
}
