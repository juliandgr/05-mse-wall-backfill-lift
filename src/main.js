import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';

import { buildMseDiorama } from './sceneBuilder.js';
import { computeMseStability } from './mseMath.js';
import { formatInches, formatLength, formatPressure, formatThrust } from './units.js';
import { ShowcaseRecorder } from './recorder.js';

const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
const isMobileViewport = () => window.innerWidth <= 780;

// =========================================================================
// 1. STATE & PRESETS
// =========================================================================
const PRESETS = {
  stable: { wallHeightFt: 16, gridRatio: 0.75, surchargePsf: 250, waterPct: 15, drainageOn: true  },
  short:  { wallHeightFt: 18, gridRatio: 0.45, surchargePsf: 300, waterPct: 20, drainageOn: true  },
  hydro:  { wallHeightFt: 18, gridRatio: 0.50, surchargePsf: 400, waterPct: 85, drainageOn: false },
};

const state = {
  ...PRESETS.stable,
  showForceBars: true,
  showSlipPlane: true,
  showSnow: true,
  unitSystem: 'us',
};

// =========================================================================
// 2. RENDERER, SCENE & ORTHOGRAPHIC ISOMETRIC CAMERA
// =========================================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const BASE_FRUSTUM = 38;
function getEffectiveFrustum(aspect) {
  return aspect < 1 ? BASE_FRUSTUM / Math.max(0.58, aspect) : BASE_FRUSTUM;
}

const initAspect = window.innerWidth / window.innerHeight;
const initFrustum = getEffectiveFrustum(initAspect);
const camera = new THREE.OrthographicCamera(
  (-initFrustum * initAspect) / 2,
  (initFrustum * initAspect) / 2,
  initFrustum / 2,
  -initFrustum / 2,
  0.1,
  240
);
camera.position.set(22, 18, 42);

function updateFrustum(aspect) {
  const f = getEffectiveFrustum(aspect);
  camera.left = (-f * aspect) / 2;
  camera.right = (f * aspect) / 2;
  camera.top = f / 2;
  camera.bottom = -f / 2;
  camera.updateProjectionMatrix();
}

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI / 2.04;
controls.minPolarAngle = 0.22;
controls.minZoom = 0.65;
controls.maxZoom = 2.6;
controls.target.set(-3.0, 5.2, 0.0);
controls.update();

const elLoadingScreen = document.getElementById('loading-screen');
const elLoadingSub = document.getElementById('loading-sub');
if (elLoadingSub) elLoadingSub.textContent = 'Building winter pass MSE wall…';

const diorama = buildMseDiorama(scene, { isMobile: isCoarsePointer });
// Pose all dynamic heights once before baking the initial static shadow map!
diorama.update(state, computeMseStability(state), 0);
renderer.shadowMap.needsUpdate = true;

if (elLoadingSub) elLoadingSub.textContent = 'Compiling shaders…';
renderer.compile(scene, camera);

// =========================================================================
// 3. DOM BINDINGS & FREE-ORBIT CAMERA VIEWS
// =========================================================================
const elStatusPill = document.getElementById('status-pill');
const elStatusText = document.getElementById('status-text');
const elMetricSlide = document.getElementById('metric-slide');
const elMetricOt = document.getElementById('metric-ot');
const elMetricThrust = document.getElementById('metric-thrust');
const elMetricRatio = document.getElementById('metric-ratio');
const elMetricBulge = document.getElementById('metric-bulge');
const elAdvisory = document.getElementById('panel-advisory');

const ctrlHeight = document.getElementById('ctrl-height');
const ctrlRatio = document.getElementById('ctrl-ratio');
const ctrlSurcharge = document.getElementById('ctrl-surcharge');
const ctrlWater = document.getElementById('ctrl-water');

const valHeight = document.getElementById('val-height');
const valRatio = document.getElementById('val-ratio');
const valSurcharge = document.getElementById('val-surcharge');
const valWater = document.getElementById('val-water');

const chkDrain = document.getElementById('chk-drain');
const chkPressure = document.getElementById('chk-pressure');
const chkWedge = document.getElementById('chk-wedge');
const chkSnow = document.getElementById('chk-snow');

const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
const camBtns = Array.from(document.querySelectorAll('.cam-btn'));
const unitBtns = Array.from(document.querySelectorAll('.unit-toggle button'));
const controlPanel = document.getElementById('control-panel');
const btnPanelToggle = document.getElementById('btn-panel-toggle');

if (isMobileViewport()) {
  controlPanel.classList.add('is-collapsed');
  btnPanelToggle.setAttribute('aria-expanded', 'false');
}
btnPanelToggle.addEventListener('click', () => {
  const collapsed = controlPanel.classList.toggle('is-collapsed');
  btnPanelToggle.setAttribute('aria-expanded', String(!collapsed));
});

const CAM_VIEWS = {
  overview: { pos: new THREE.Vector3(22, 18, 42), target: new THREE.Vector3(-3.0, 5.2, 0.0), zoom: 1.0 },
  cutaway:  { pos: new THREE.Vector3(-1.5, 6.2, 44), target: new THREE.Vector3(-1.8, 5.4, 0.0), zoom: 1.12 },
  facing:   { pos: new THREE.Vector3(36, 10.5, 16), target: new THREE.Vector3(-2.0, 5.5, 0.0), zoom: 1.25 },
};
let camTransition = null;
controls.addEventListener('start', () => { camTransition = null; });
camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const view = CAM_VIEWS[btn.dataset.cam];
    if (!view) return;
    camBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    camTransition = view;
  });
});

function syncReadouts() {
  valHeight.textContent = formatLength(state.wallHeightFt, state.unitSystem, 1);
  valRatio.textContent = `${state.gridRatio.toFixed(2)} H`;
  valSurcharge.textContent = formatPressure(state.surchargePsf, state.unitSystem);
  valWater.textContent = `${state.waterPct}%`;
  elMetricRatio.textContent = `${state.gridRatio.toFixed(2)}H`;
}

function clearPresets() { presetBtns.forEach((b) => b.classList.remove('is-active')); }
function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  Object.assign(state, p);
  ctrlHeight.value = String(state.wallHeightFt);
  ctrlRatio.value = String(state.gridRatio);
  ctrlSurcharge.value = String(state.surchargePsf);
  ctrlWater.value = String(state.waterPct);
  chkDrain.checked = state.drainageOn;
  presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === name));
  renderer.shadowMap.needsUpdate = true;
  syncReadouts();
}

presetBtns.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
ctrlHeight.addEventListener('input', () => { state.wallHeightFt = Number(ctrlHeight.value); renderer.shadowMap.needsUpdate = true; clearPresets(); syncReadouts(); });
ctrlRatio.addEventListener('input', () => { state.gridRatio = Number(ctrlRatio.value); clearPresets(); syncReadouts(); });
ctrlSurcharge.addEventListener('input', () => { state.surchargePsf = Number(ctrlSurcharge.value); clearPresets(); syncReadouts(); });
ctrlWater.addEventListener('input', () => { state.waterPct = Number(ctrlWater.value); clearPresets(); syncReadouts(); });

chkDrain.addEventListener('change', () => { state.drainageOn = chkDrain.checked; clearPresets(); });
chkPressure.addEventListener('change', () => (state.showForceBars = chkPressure.checked));
chkWedge.addEventListener('change', () => (state.showSlipPlane = chkWedge.checked));
chkSnow.addEventListener('change', () => (state.showSnow = chkSnow.checked));

unitBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.unitSystem = btn.dataset.unit;
    unitBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    syncReadouts();
  });
});

syncReadouts();

// =========================================================================
// 4. FPS PILL & DISCREET VIDEO RECORDER
// =========================================================================
const fpsPill = document.getElementById('fps-pill');
const fpsDot = document.getElementById('fps-dot');
const fpsText = document.getElementById('fps-text');
fpsPill.addEventListener('click', () => fpsPill.classList.toggle('is-minimized'));

const recordModal = document.getElementById('record-modal');
const recordBanner = document.getElementById('record-banner');
const recordStatusText = document.getElementById('record-status-text');
const mobileRecHint = document.getElementById('mobile-rec-hint');
const btnFooterRec = document.getElementById('btn-footer-rec');
const btnRecordClose = document.getElementById('btn-record-close');
const btnRecordCancel = document.getElementById('btn-record-cancel');
const btnRecordStart = document.getElementById('btn-record-start');
const btnRecordStop = document.getElementById('btn-record-stop');
const aspectBtns = Array.from(document.querySelectorAll('.aspect-btn'));
const resBtns = Array.from(document.querySelectorAll('.res-btn'));
const lblAspect1x1 = document.getElementById('lbl-aspect-1x1');
const lblAspect16x9 = document.getElementById('lbl-aspect-16x9');

let selectedAspect = '1:1';
let selectedRes = '2k';
if (isCoarsePointer) mobileRecHint.hidden = false;

const recorder = new ShowcaseRecorder({
  renderer,
  onProgress(p) {
    recordStatusText.textContent = `Recording ${selectedAspect} ${selectedRes.toUpperCase()} orbit… ${Math.round(p * 100)}%`;
  },
  onComplete() { recordBanner.hidden = true; },
  onError(msg) { recordBanner.hidden = true; elAdvisory.textContent = msg; },
});

function syncAspectLabels() {
  const c1 = recorder.getPresetConfig('1:1', selectedRes);
  const c16 = recorder.getPresetConfig('16:9', selectedRes);
  lblAspect1x1.textContent = `${c1.w} × ${c1.h}`;
  lblAspect16x9.textContent = `${c16.w} × ${c16.h}`;
}
syncAspectLabels();

function openRecordModal() {
  if (recorder.recording) {
    recorder.stop({ camera, controls, updateFrustum });
    recordBanner.hidden = true;
    return;
  }
  recordModal.hidden = false;
}
function closeRecordModal() { recordModal.hidden = true; }

aspectBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedAspect = btn.dataset.aspect;
    aspectBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
  });
});
resBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedRes = btn.dataset.res;
    resBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    syncAspectLabels();
  });
});

btnFooterRec?.addEventListener('click', openRecordModal);
btnRecordClose.addEventListener('click', closeRecordModal);
btnRecordCancel.addEventListener('click', closeRecordModal);
recordModal.addEventListener('click', (ev) => { if (ev.target === recordModal) closeRecordModal(); });
btnRecordStart.addEventListener('click', () => {
  closeRecordModal();
  recordBanner.hidden = false;
  recordStatusText.textContent = `Recording ${selectedAspect} ${selectedRes.toUpperCase()} orbit… 0%`;
  recorder.start({ aspectMode: selectedAspect, resMode: selectedRes, camera, controls, updateFrustum });
});
btnRecordStop.addEventListener('click', () => {
  recorder.stop({ camera, controls, updateFrustum });
  recordBanner.hidden = true;
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'r' || ev.key === 'R') {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    openRecordModal();
  } else if (ev.key === 'Escape' && !recordModal.hidden) {
    closeRecordModal();
  }
});

window.addEventListener('resize', () => {
  if (recorder.recording) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  updateFrustum(w / h);
  if (!isMobileViewport() && controlPanel.classList.contains('is-collapsed')) {
    controlPanel.classList.remove('is-collapsed');
    btnPanelToggle.setAttribute('aria-expanded', 'true');
  }
});

// =========================================================================
// 5. MAIN LOOP
// =========================================================================
let lastHudTick = 0;
let fpsFrames = 0;
let fpsSampleStart = performance.now();
let warmupFrames = 0;
let latestTelemetry = {
  fsSlide: 2.0,
  fsOverturn: 2.8,
  pTotalKip: 6.0,
  bulgeIn: 0.2,
  isCritical: false,
  isMarginal: false,
};

function animate(nowMs) {
  requestAnimationFrame(animate);
  const timeSec = nowMs * 0.001;

  fpsFrames++;
  const fpsElapsed = nowMs - fpsSampleStart;
  if (fpsElapsed >= 500) {
    const fps = Math.round((fpsFrames * 1000) / fpsElapsed);
    fpsFrames = 0;
    fpsSampleStart = nowMs;
    fpsText.textContent = `${fps} FPS`;
    fpsDot.classList.toggle('is-warn', fps >= 30 && fps < 50);
    fpsDot.classList.toggle('is-low', fps < 30);
  }

  const mse = computeMseStability(state);
  diorama.update(state, mse, timeSec);

  latestTelemetry.fsSlide = mse.fsSlide;
  latestTelemetry.fsOverturn = mse.fsOverturn;
  latestTelemetry.pTotalKip = mse.pTotalKip;
  latestTelemetry.bulgeIn = mse.bulgeIn;
  latestTelemetry.isCritical = mse.isCritical;
  latestTelemetry.isMarginal = mse.isMarginal;

  if (nowMs - lastHudTick > 90) {
    lastHudTick = nowMs;
    elMetricSlide.textContent = mse.fsSlide.toFixed(2);
    elMetricOt.textContent = mse.fsOverturn.toFixed(2);
    elMetricThrust.textContent = formatThrust(mse.pTotalKip, state.unitSystem);
    elMetricBulge.textContent = formatInches(mse.bulgeIn, state.unitSystem, 1);

    elStatusPill.classList.remove('is-clear', 'is-caution', 'is-danger');
    if (mse.isCritical) {
      elStatusPill.classList.add('is-danger');
      elStatusText.textContent = state.drainageOn ? 'High Thrust / Short Grid' : 'Hydrostatic Thrust Fail';
      elAdvisory.textContent = `Conceptual FS below typical reference (Slide ${mse.fsSlide.toFixed(2)}, OT ${mse.fsOverturn.toFixed(2)}). ${state.drainageOn ? 'Lengthen geogrid behind the 61° slip plane.' : 'Blocked drainage builds hydrostatic pressure behind facing panels.'}`;
    } else if (mse.isMarginal) {
      elStatusPill.classList.add('is-caution');
      elStatusText.textContent = 'Marginal Stability';
      elAdvisory.textContent = `Approaching reference external stability ratios (Slide ${mse.fsSlide.toFixed(2)}, OT ${mse.fsOverturn.toFixed(2)}). Review geogrid ratio L/H and surcharge with Engineer of Record.`;
    } else {
      elStatusPill.classList.add('is-clear');
      elStatusText.textContent = 'Stable Conceptual Wall';
      elAdvisory.textContent = `Reinforced mass resists active thrust with drainage open (Slide ${mse.fsSlide.toFixed(2)}, OT ${mse.fsOverturn.toFixed(2)}). Try "Hydro Fail" to see hydrostatic bulging.`;
    }
  }

  if (recorder.recording) {
    recorder.tick({ camera, controls, scene, state, telemetry: latestTelemetry, updateFrustum });
  } else {
    if (camTransition) {
      camera.position.lerp(camTransition.pos, 0.12);
      controls.target.lerp(camTransition.target, 0.12);
      camera.zoom = THREE.MathUtils.lerp(camera.zoom, camTransition.zoom, 0.12);
      camera.updateProjectionMatrix();
      if (camera.position.distanceTo(camTransition.pos) < 0.12 && Math.abs(camera.zoom - camTransition.zoom) < 0.02) {
        camTransition = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  }

  if (warmupFrames < 3) {
    warmupFrames++;
    if (warmupFrames === 2 && elLoadingScreen) elLoadingScreen.classList.add('is-hidden');
  }
}

requestAnimationFrame(animate);
