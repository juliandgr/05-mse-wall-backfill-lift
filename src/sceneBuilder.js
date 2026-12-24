import * as THREE from 'three';
import { SLIP_ANGLE_DEG } from './mseMath.js';

function matteMat(color, roughness = 0.88, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness,
    metalness,
    ...extra,
  });
}

export const UNITS_PER_FT = 1 / 1.5;

/**
 * Upgraded high-detail Snowy Winter Pass MSE Wall Cutaway Diorama:
 * - Crisp directional winter shadows on trees, rocks, guardrail, panels, barriers & snow
 * - Upper 2-lane highway with proper lane markings, edge stripes, rumble edge, headlights & 2 lane-correct trucks
 * - Lower frontage road below the MSE wall toe (curb, storm inlet, asphalt lane, snow banks, MUTCD drums, pipe staging)
 * - Staggered precast concrete MSE panels with coping cap, exposed leveling pad, drainage gravel chimney & weephole streams
 * - Clean didactic groundwater phreatic surface + meniscus line confined behind backfill
 * - Smooth damped gravity-driven slip wedge settlement & panel bulge physics
 */
export function buildMseDiorama(scene, options = {}) {
  const isMobile = Boolean(options.isMobile);

  scene.background = new THREE.Color('#C4D6E4');
  scene.fog = new THREE.Fog('#CFDDE9', 80, 180);

  const hemiLight = new THREE.HemisphereLight('#ECF4FB', '#66717D', 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFF3E0', 2.15);
  sunLight.position.set(28, 38, 30);
  sunLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 130;
  const sd = 30;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#9BBAD6', 0.48);
  rimLight.position.set(-30, 20, -24);
  scene.add(rimLight);

  const SLAB_D = 18.0;

  // =========================================================================
  // 1. FOUNDATION & LOWER FRONTAGE ROAD BELOW THE MSE WALL (+X TOE AREA)
  // =========================================================================
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(42, 4.4, SLAB_D),
    matteMat('#4B5158', 0.95, 0.04)
  );
  foundation.position.set(-5.0, -2.2, 0);
  foundation.receiveShadow = true;
  scene.add(foundation);

  // Subtle rock strata banding along front cutaway foundation face
  const strataBand = new THREE.Mesh(
    new THREE.BoxGeometry(42, 1.35, SLAB_D + 0.04),
    matteMat('#3D4249', 0.96, 0.03)
  );
  strataBand.position.set(-5.0, -3.1, 0);
  scene.add(strataBand);

  // Concrete leveling pad beneath MSE wall toe
  const levelingPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.58, SLAB_D - 0.08),
    matteMat('#ADB4BA', 0.87, 0.05)
  );
  levelingPad.position.set(0.0, 0.16, 0);
  levelingPad.castShadow = true;
  levelingPad.receiveShadow = true;
  scene.add(levelingPad);

  // Lower toe snow verge + concrete curb & gutter + lower paved service lane!
  const snowGroundMat = matteMat('#E6EFF5', 0.88, 0.02);
  const lowerApron = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.36, SLAB_D),
    snowGroundMat
  );
  lowerApron.position.set(3.1, 0.18, 0);
  lowerApron.receiveShadow = true;
  scene.add(lowerApron);

  // Lower curb & gutter flanking the service road
  const curbMat = matteMat('#B8BEC4', 0.86, 0.04);
  const lowerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, SLAB_D), curbMat);
  lowerCurb.position.set(5.2, 0.26, 0);
  lowerCurb.castShadow = true;
  lowerCurb.receiveShadow = true;
  scene.add(lowerCurb);

  // Lower storm drain drop inlet grate
  const inlet = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.08, 1.8),
    matteMat('#2E343B', 0.72, 0.45)
  );
  inlet.position.set(5.9, 0.22, 3.2);
  scene.add(inlet);

  // Lower paved service road
  const lowerRoad = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.28, SLAB_D),
    matteMat('#464D56', 0.88, 0.05)
  );
  lowerRoad.position.set(8.9, 0.14, 0);
  lowerRoad.receiveShadow = true;
  scene.add(lowerRoad);

  // Dashed lane stripe on lower frontage road
  for (let z = -7.2; z <= 7.2; z += 3.0) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.04, 1.4),
      new THREE.MeshBasicMaterial({ color: '#DDE4EA' })
    );
    dash.position.set(8.9, 0.3, z);
    scene.add(dash);
  }

  // Far-east snow bank border & boulders
  const eastBank = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.52, SLAB_D), snowGroundMat);
  eastBank.position.set(14.25, 0.26, 0);
  eastBank.receiveShadow = true;
  scene.add(eastBank);

  // Staging props on lower apron (perforated drainage pipe + jersey barrier + MUTCD drums)
  const pipeStackMat = matteMat('#353B42', 0.75, 0.14);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 4.4, 8).rotateX(Math.PI / 2),
      pipeStackMat
    );
    p.position.set(3.2 + (i % 2) * 0.58, i < 2 ? 0.62 : 1.08, -5.0);
    p.castShadow = true;
    p.receiveShadow = true;
    scene.add(p);
  }

  // MUTCD-style traffic drums with rubber bases & white reflective collars along lower road
  const drumBaseMat = matteMat('#23272B', 0.92, 0.05);
  const drumOrangeMat = matteMat('#E06B22', 0.74, 0.08);
  const refWhiteMat = new THREE.MeshBasicMaterial({ color: '#F2F6F9' });
  [2.5, 6.2].forEach((dz) => {
    const dg = new THREE.Group();
    dg.position.set(4.5, 0.36, dz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.14, 8), drumBaseMat);
    base.position.y = 0.07;
    base.castShadow = true;
    dg.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.95, 8), drumOrangeMat);
    body.position.y = 0.6;
    body.castShadow = true;
    dg.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.3, 0.16, 8), refWhiteMat);
    band.position.y = 0.72;
    dg.add(band);
    scene.add(dg);
  });

  // Lower concrete boulder / snow-dusted granite rocks along east verge
  const rockGeo = new THREE.DodecahedronGeometry(0.75, 0);
  const graniteMat = matteMat('#6E767E', 0.94, 0.04);
  [-5.8, -1.2, 4.8].forEach((rz, i) => {
    const rock = new THREE.Mesh(rockGeo, graniteMat);
    rock.position.set(13.8, 0.72, rz);
    rock.scale.set(1.1 + (i % 2) * 0.3, 0.72, 1.0);
    rock.rotation.set(i * 0.4, i * 1.1, 0.2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  });

  // =========================================================================
  // 2. REINFORCED BACKFILL, DRAINAGE CHIMNEY, RETAINED SLOPE & WATER TABLE
  // =========================================================================
  const backfillBody = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 1.0, SLAB_D - 0.16),
    matteMat('#96826C', 0.93, 0.03)
  );
  backfillBody.receiveShadow = true;
  scene.add(backfillBody);

  // Crushed-stone drainage chimney directly behind precast concrete facing wall
  const chimneyMat = matteMat('#B5BAC0', 0.94, 0.03);
  const drainageChimney = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.0, SLAB_D - 0.1),
    chimneyMat
  );
  scene.add(drainageChimney);

  // White perforated underdrain pipe at wall heel (visible in cutaway!)
  const underdrainPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, SLAB_D + 0.12, 10).rotateX(Math.PI / 2),
    matteMat('#E3E9EE', 0.7, 0.1)
  );
  underdrainPipe.position.set(-0.95, 0.58, 0);
  scene.add(underdrainPipe);

  // Retained native winter mountain rock slope behind reinforced zone
  const rearSlope = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 1.0, SLAB_D - 0.12),
    matteMat('#646C75', 0.94, 0.04)
  );
  rearSlope.castShadow = true;
  rearSlope.receiveShadow = true;
  scene.add(rearSlope);

  // Snow blanket cap resting cleanly atop retained slope
  const snowCap = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.52, SLAB_D),
    snowGroundMat
  );
  snowCap.castShadow = true;
  snowCap.receiveShadow = true;
  scene.add(snowCap);

  // Clean didactic groundwater table strictly inside reinforced backfill + glowing phreatic line
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#2D88C8',
    roughness: 0.22,
    metalness: 0.14,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const waterBlock = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 1.0, SLAB_D - 0.04),
    waterMat
  );
  scene.add(waterBlock);

  // Crisp bright-blue water surface meniscus line on front cutaway face
  const phreaticGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-14.2, 1, SLAB_D / 2 + 0.06),
    new THREE.Vector3(-0.6, 1, SLAB_D / 2 + 0.06),
  ]);
  const phreaticLine = new THREE.Line(
    phreaticGeo,
    new THREE.LineBasicMaterial({ color: '#58CCF2' })
  );
  scene.add(phreaticLine);

  // =========================================================================
  // 3. UPPER 2-LANE WINTER HIGHWAY, GUARDRAIL, PROPER LANE TRAFFIC & PINES
  // =========================================================================
  const crestGroup = new THREE.Group();
  const crestAsphalt = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.44, SLAB_D),
    matteMat('#424850', 0.88, 0.05)
  );
  crestAsphalt.position.set(-7.6, 0.22, 0);
  crestAsphalt.receiveShadow = true;
  crestGroup.add(crestAsphalt);

  // Proper 2-lane markings: double yellow centerlines at x = -7.6, white edge stripes!
  const yellowLineMat = new THREE.MeshBasicMaterial({ color: '#E2AF37' });
  const whiteLineMat = new THREE.MeshBasicMaterial({ color: '#E8EEF2' });
  [-7.78, -7.42].forEach((lx) => {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, SLAB_D - 0.1), yellowLineMat);
    cl.position.set(lx, 0.45, 0);
    crestGroup.add(cl);
  });
  [-13.8, -1.6].forEach((ex) => {
    const el = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, SLAB_D - 0.1), whiteLineMat);
    el.position.set(ex, 0.45, 0);
    crestGroup.add(el);
  });

  // W-beam guardrail + wooden posts along crest edge (casts crisp winter shadows!)
  const railMat = matteMat('#B8C0C8', 0.58, 0.35);
  const railBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, SLAB_D - 0.3), railMat);
  railBeam.position.set(-0.65, 1.18, 0);
  railBeam.castShadow = true;
  crestGroup.add(railBeam);
  for (let z = -7.8; z <= 7.8; z += 2.6) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.32, 0.2), matteMat('#635446'));
    post.position.set(-0.65, 0.72, z);
    post.castShadow = true;
    crestGroup.add(post);
  }

  // Helper: detailed lane-correct highway vehicle with headlights, rims & contact shadow
  function buildVehicle({ color, cabColor, isBoxTruck }) {
    const g = new THREE.Group();
    const len = isBoxTruck ? 5.8 : 3.6;
    const contactShad = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, len + 0.6).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#15191D', transparent: true, opacity: 0.36, depthWrite: false })
    );
    contactShad.position.set(0.15, 0.46, 0.15);
    g.add(contactShad);

    const tireMat = matteMat('#1F2327', 0.92, 0.05);
    const rimMat = matteMat('#A8B1B8', 0.42, 0.48);
    const wGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.36, 10).rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.38, 8).rotateZ(Math.PI / 2);
    const zAxles = isBoxTruck ? [1.75, -1.65] : [1.15, -1.15];
    zAxles.forEach((az) => {
      [-1.02, 1.02].forEach((ax) => {
        const w = new THREE.Group();
        w.position.set(ax, 0.88, az);
        w.add(new THREE.Mesh(wGeo, tireMat));
        w.add(new THREE.Mesh(rGeo, rimMat));
        g.add(w);
      });
    });

    if (isBoxTruck) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.35, 4.1), matteMat(color, 0.72, 0.14));
      box.position.set(0, 2.15, -0.82);
      g.add(box);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.72, 1.55), matteMat(cabColor, 0.7, 0.18));
      cab.position.set(0, 1.78, 2.08);
      g.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.08), matteMat('#587992', 0.28, 0.25));
      win.position.set(0, 2.12, 2.86);
      g.add(win);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.85, 3.6), matteMat(color, 0.65, 0.2));
      body.position.set(0, 1.28, 0);
      g.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.75, 1.75), matteMat('#2A343E', 0.35, 0.25));
      cab.position.set(0, 2.0, -0.15);
      g.add(cab);
    }

    // Headlights (+Z front) & red tail lights (-Z rear)
    const hlMat = new THREE.MeshBasicMaterial({ color: '#FFF5C8' });
    const tlMat = new THREE.MeshBasicMaterial({ color: '#EB4236' });
    const fZ = isBoxTruck ? 2.86 : 1.82;
    const rZ = isBoxTruck ? -2.88 : -1.82;
    [-0.68, 0.68].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), hlMat);
      hl.position.set(lx, 1.24, fZ);
      g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), tlMat);
      tl.position.set(lx, 1.24, rZ);
      g.add(tl);
    });
    return g;
  }

  // Vehicle 1: East lane (x = -4.6) traveling +Z
  const boxTruck = buildVehicle({ color: '#E8EFF4', cabColor: '#DF7F24', isBoxTruck: true });
  boxTruck.position.set(-4.6, 0, -2.5);
  crestGroup.add(boxTruck);

  // Vehicle 2: West lane (x = -10.8) traveling -Z (rotated 180 deg!)
  const pickup = buildVehicle({ color: '#3F79AD', cabColor: '#3F79AD', isBoxTruck: false });
  pickup.rotation.y = Math.PI;
  pickup.position.set(-10.8, 0, 4.0);
  crestGroup.add(pickup);

  // Snow-capped evergreen pines WITH REAL CAST SHADOWS!
  const trunkMat = matteMat('#544334', 0.94, 0.02);
  const pineMat = matteMat('#325442', 0.92, 0.02);
  const snowTreeMat = matteMat('#EEF5FA', 0.9, 0.02);
  [-7.2, -3.2, 1.6, 6.2].forEach((tz, idx) => {
    const tg = new THREE.Group();
    const s = 0.88 + (idx % 2) * 0.24;
    tg.position.set(-17.8 - (idx % 2) * 2.6, 0.45, tz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 2.2 * s, 6), trunkMat);
    tr.position.y = 1.05 * s;
    tr.castShadow = true;
    tg.add(tr);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.48 * s, 2.9 * s, 6), pineMat);
    c1.position.y = 2.65 * s;
    c1.castShadow = true;
    c1.receiveShadow = true;
    tg.add(c1);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.0 * s, 1.5 * s, 6), snowTreeMat);
    cap.position.y = 3.6 * s;
    cap.castShadow = true;
    tg.add(cap);
    crestGroup.add(tg);
  });
  scene.add(crestGroup);

  // =========================================================================
  // 4. STAGGERED PRECAST CONCRETE MSE PANELS & WEEP-HOLE WATER STREAMS
  // =========================================================================
  const PANEL_ROWS = 6;
  const PANEL_COLS = 4;
  const panelMatA = matteMat('#BDC3C9', 0.86, 0.04);
  const panelMatB = matteMat('#AEB5BC', 0.88, 0.04);
  const panelWarnMat = matteMat('#D39C94', 0.84, 0.04);
  const panelRows = [];

  for (let r = 0; r < PANEL_ROWS; r++) {
    const rowGroup = new THREE.Group();
    const colW = (SLAB_D - 0.14) / PANEL_COLS;
    const meshes = [];
    for (let c = 0; c < PANEL_COLS; c++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 1.0, colW - 0.08),
        (r + c) % 2 === 0 ? panelMatA : panelMatB
      );
      m.position.z = -SLAB_D / 2 + 0.07 + colW * (c + 0.5);
      m.castShadow = true;
      m.receiveShadow = true;
      rowGroup.add(m);
      meshes.push(m);
    }
    scene.add(rowGroup);
    panelRows.push({
      group: rowGroup,
      meshes,
      curOutX: 0,
      curTiltZ: 0,
    });
  }

  // Concrete coping cap along top edge of MSE wall
  const copingCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.42, SLAB_D - 0.04),
    matteMat('#C8CED3', 0.85, 0.05)
  );
  copingCap.castShadow = true;
  copingCap.receiveShadow = true;
  scene.add(copingCap);

  // Drainage weepholes + animated water trickle arcs when draining!
  const weepMat = new THREE.MeshBasicMaterial({ color: '#44CBE0' });
  const trickleMat = new THREE.MeshBasicMaterial({ color: '#61D4FA', transparent: true, opacity: 0.72 });
  const trickles = [];
  [-6.2, -2.0, 2.0, 6.2].forEach((wz) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 8).rotateZ(Math.PI / 2), weepMat);
    w.position.set(0.52, 0.65, wz);
    scene.add(w);
    const trickle = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.16), trickleMat);
    trickle.position.set(0.95, 0.52, wz);
    trickle.rotation.z = -0.35;
    scene.add(trickle);
    trickles.push(trickle);
  });

  // =========================================================================
  // 5. GEOGRID STRAPS, 61° SLIP PLANE & 3D LATERAL FORCE BARS
  // =========================================================================
  const strapMeshes = [];
  for (let r = 0; r < PANEL_ROWS; r++) {
    const sMat = new THREE.MeshBasicMaterial({ color: '#39B8B0', transparent: true, opacity: 0.96 });
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, SLAB_D + 0.08), sMat);
    scene.add(strap);
    strapMeshes.push({ mesh: strap, mat: sMat });
  }

  const slipPlaneGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, SLAB_D / 2 + 0.1),
    new THREE.Vector3(-5, 10, SLAB_D / 2 + 0.1),
  ]);
  const slipPlaneMat = new THREE.LineBasicMaterial({ color: '#F2B83B' });
  const slipLine = new THREE.Line(slipPlaneGeo, slipPlaneMat);
  scene.add(slipLine);

  const wedgeRibbonMat = new THREE.MeshBasicMaterial({
    color: '#F2B83B',
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wedgeRibbon = new THREE.Mesh(new THREE.PlaneGeometry(1.0, SLAB_D - 0.1).rotateX(-Math.PI / 2), wedgeRibbonMat);
  scene.add(wedgeRibbon);

  const BAR_COUNT = 6;
  const forceBarsGroup = new THREE.Group();
  const forceBars = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    const bm = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.34, 0.36),
      new THREE.MeshBasicMaterial({ color: i >= 4 ? '#3489C7' : '#E86A3B' })
    );
    forceBarsGroup.add(bm);
    forceBars.push(bm);
  }
  scene.add(forceBarsGroup);

  // Subtle winter snowfall flurries
  const SNOW_COUNT = isMobile ? 60 : 105;
  const snowInst = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.11, 0),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.78 }),
    SNOW_COUNT
  );
  scene.add(snowInst);
  const snowSeeds = Array.from({ length: SNOW_COUNT }, (_, i) => ({
    x: -22 + ((i * 37.3) % 40),
    z: -10 + ((i * 23.1) % 20),
    y: (i * 11.7) % 22,
    spd: 1.6 + (i % 5) * 0.35,
    ph: i * 0.7,
  }));
  const dummy = new THREE.Object3D();

  let boxTruckZ = -3.0;
  let pickupZ = 4.2;
  let curCrestDrop = 0;
  let curCrestTilt = 0;
  let _lastTime = 0;
  let _snowAccum = 0;

  return {
    update(state, mse, timeSec) {
      const dt = Math.min(0.05, Math.max(0, timeSec - _lastTime));
      _lastTime = timeSec;
      const damp = Math.min(1, dt * 6.0); // smooth damped gravity settlement!

      const wallHUnits = mse.H * UNITS_PER_FT;
      const gridLUnits = mse.L * UNITS_PER_FT;
      const baseTopY = 0.32;

      backfillBody.scale.set(1, wallHUnits, 1);
      backfillBody.position.set(-8.1, baseTopY + wallHUnits * 0.5, 0);
      drainageChimney.scale.set(1, wallHUnits, 1);
      drainageChimney.position.set(-0.95, baseTopY + wallHUnits * 0.5, 0);

      rearSlope.scale.set(1, wallHUnits, 1);
      rearSlope.position.set(-20.4, baseTopY + wallHUnits * 0.5, 0);
      snowCap.position.set(-20.4, baseTopY + wallHUnits + 0.24, 0);

      // Damped gravity settlement of active soil crest when FS < 1.5
      const targetDrop = mse.isCritical ? mse.severity * 0.65 : 0;
      const targetTilt = mse.isCritical ? -mse.severity * 0.032 : 0;
      curCrestDrop += (targetDrop - curCrestDrop) * damp;
      curCrestTilt += (targetTilt - curCrestTilt) * damp;
      crestGroup.position.y = baseTopY + wallHUnits - curCrestDrop;
      crestGroup.rotation.z = curCrestTilt;

      // Lane-correct oncoming winter traffic!
      boxTruckZ += 4.2 * dt;
      if (boxTruckZ > SLAB_D / 2 - 2.2) boxTruckZ = -SLAB_D / 2 + 2.2;
      boxTruck.position.z = boxTruckZ;

      pickupZ -= 5.1 * dt;
      if (pickupZ < -SLAB_D / 2 + 2.0) pickupZ = SLAB_D / 2 - 2.0;
      pickup.position.z = pickupZ;

      // Didactic hydrostatic water table strictly inside backfill + crisp meniscus line
      const hwUnits = Math.max(0.06, mse.hw * UNITS_PER_FT);
      const showWater = mse.effectiveWaterRatio > 0.03;
      waterBlock.visible = showWater;
      phreaticLine.visible = showWater;
      if (showWater) {
        waterBlock.scale.set(1, hwUnits, 1);
        waterBlock.position.set(-7.6, baseTopY + hwUnits * 0.5, 0);
        const pArr = phreaticGeo.attributes.position.array;
        const wy = baseTopY + hwUnits;
        pArr[1] = wy; pArr[4] = wy;
        phreaticGeo.attributes.position.needsUpdate = true;
      }

      // Weephole drainage indicator + trickle stream
      weepMat.color.set(state.drainageOn ? '#44CBE0' : '#E04D3F');
      const showTrickle = state.drainageOn && state.waterPct >= 15;
      for (let i = 0; i < trickles.length; i++) {
        trickles[i].visible = showTrickle;
        if (showTrickle) {
          trickles[i].scale.x = 0.65 + Math.sin(timeSec * 6 + i) * 0.15;
        }
      }

      // Smooth damped gravity bulge/tilt on staggered concrete facing panels
      const rowH = wallHUnits / PANEL_ROWS;
      const bulgeScaleUnits = (mse.bulgeIn / 12.0) * UNITS_PER_FT * 2.2;

      for (let r = 0; r < PANEL_ROWS; r++) {
        const yFrac = (r + 0.5) / PANEL_ROWS;
        const yCenter = baseTopY + yFrac * wallHUnits - curCrestDrop * yFrac * 0.5;
        const belly = Math.sin(yFrac * Math.PI);
        const topTilt = yFrac * mse.severity * 0.65;
        const targetOutX = (belly * 0.85 + topTilt * 0.6) * bulgeScaleUnits;
        const targetTiltZ = -mse.severity * 0.14 * yFrac;

        const pr = panelRows[r];
        pr.curOutX += (targetOutX - pr.curOutX) * damp;
        pr.curTiltZ += (targetTiltZ - pr.curTiltZ) * damp;
        pr.group.position.set(pr.curOutX, yCenter, 0);
        pr.group.rotation.z = pr.curTiltZ;
        for (let c = 0; c < pr.meshes.length; c++) {
          const m = pr.meshes[c];
          m.scale.set(1, rowH - 0.06, 1);
          m.material = mse.isCritical ? panelWarnMat : (r + c) % 2 === 0 ? panelMatA : panelMatB;
        }

        const sm = strapMeshes[r];
        const depthBelowCrestFt = (1 - yFrac) * mse.H;
        const reqReachFt = depthBelowCrestFt / mse.tanSlip;
        const strapOk = mse.L >= reqReachFt * 1.05;
        sm.mesh.scale.set(gridLUnits, 1, 1);
        sm.mesh.position.set(pr.curOutX - gridLUnits * 0.5 - 0.35, yCenter, 0);
        sm.mat.color.set(strapOk ? '#39B8B0' : mse.isCritical ? '#F25A4B' : '#F2B83B');
      }

      const topRow = panelRows[PANEL_ROWS - 1];
      copingCap.position.set(topRow.curOutX, baseTopY + wallHUnits + 0.18 - curCrestDrop * 0.5, 0);
      copingCap.rotation.z = topRow.curTiltZ;

      // 61° Rankine slip plane
      const wedgeTopX = -mse.wedgeTopWidthFt * UNITS_PER_FT;
      slipLine.visible = state.showSlipPlane;
      wedgeRibbon.visible = state.showSlipPlane;
      if (state.showSlipPlane) {
        const pArr = slipPlaneGeo.attributes.position.array;
        pArr[0] = 0.0; pArr[1] = baseTopY; pArr[2] = SLAB_D / 2 + 0.12;
        pArr[3] = wedgeTopX; pArr[4] = baseTopY + wallHUnits; pArr[5] = SLAB_D / 2 + 0.12;
        slipPlaneGeo.attributes.position.needsUpdate = true;
        slipPlaneMat.color.set(mse.isCritical ? '#F25A4B' : '#F2B83B');
        wedgeRibbonMat.color.set(mse.isCritical ? '#F25A4B' : '#F2B83B');

        const wedgeLen = Math.hypot(wedgeTopX, wallHUnits);
        wedgeRibbon.scale.set(wedgeLen, 1, 1);
        wedgeRibbon.position.set(wedgeTopX * 0.5, baseTopY + wallHUnits * 0.5, 0);
        wedgeRibbon.rotation.z = Math.PI - (SLIP_ANGLE_DEG * Math.PI) / 180;
      }

      // 3D lateral force bars
      forceBarsGroup.visible = state.showForceBars;
      if (state.showForceBars) {
        for (let i = 0; i < BAR_COUNT; i++) {
          const frac = (i + 0.5) / BAR_COUNT;
          const yPos = baseTopY + (1 - frac) * wallHUnits;
          const pSoil = mse.pBaseSoilPsf * frac;
          const pSur = mse.pBaseSurchargePsf;
          const waterDepthFrac = Math.max(0, (mse.hw - (1 - frac) * mse.H) / Math.max(0.1, mse.H));
          const pWater = mse.pBaseWaterPsf * waterDepthFrac;
          const barLenUnits = Math.min(5.6, Math.max(0.28, ((pSoil + pSur + pWater) / 520.0) * 3.2));

          const bm = forceBars[i];
          bm.scale.set(barLenUnits, 1, 1);
          bm.position.set(1.0 + barLenUnits * 0.5, yPos, SLAB_D / 2 - 0.15);
          bm.material.color.set(pWater > 35 ? '#3489C7' : mse.isCritical ? '#F25A4B' : '#E88A38');
        }
      }

      // Gentle falling snow
      snowInst.visible = state.showSnow;
      _snowAccum += dt;
      if (state.showSnow && _snowAccum >= 0.032) {
        for (let i = 0; i < SNOW_COUNT; i++) {
          const ss = snowSeeds[i];
          ss.y -= ss.spd * _snowAccum;
          if (ss.y < 0.2) ss.y = 22.0;
          dummy.position.set(ss.x + Math.sin(timeSec * 0.8 + ss.ph) * 0.5, ss.y, ss.z);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          snowInst.setMatrixAt(i, dummy.matrix);
        }
        snowInst.instanceMatrix.needsUpdate = true;
        _snowAccum = 0;
      }
    },
  };
}
