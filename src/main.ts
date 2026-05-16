import { WebGLRenderer, PerspectiveCamera } from 'three';

import RunningScene from './scenes/RunningScene';
import MainMenuScene from './scenes/MainMenuScene';
import CharacterSelectionScene from './scenes/CharacterSelectionScene';
import Hyperspeed, { hyperspeedPresets } from './Hyperspeed';

const fallbackCountryCodes = [
  'NG', 'US', 'GB', 'CA', 'IN', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'SE',
  'NO', 'DK', 'CH', 'IE', 'PT', 'AE', 'SA', 'ZA', 'EG', 'KE', 'GH', 'MA',
  'TR', 'RU', 'CN', 'JP', 'KR', 'SG', 'MY', 'TH', 'ID', 'PH', 'AU', 'NZ',
  'BR', 'MX', 'AR', 'CL',
];

const hyperspeedOptions = hyperspeedPresets.one;

const populateCountryDropdown = () => {
  const countrySelect = document.getElementById('country') as HTMLSelectElement | null;
  if (!countrySelect) {
    return;
  }

  const displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const codes = fallbackCountryCodes;

  const countries = [...new Set(codes)]
    .map((code) => ({
      code,
      name: displayNames.of(code) || code,
    }))
    .filter((country) => country.name !== country.code)
    .sort((a, b) => a.name.localeCompare(b.name));

  const options = countries
    .map((country) => `<option value="${country.code}">${country.name}</option>`)
    .join('');

  countrySelect.innerHTML = '<option value="" selected disabled>Select your country</option>';
  countrySelect.insertAdjacentHTML('beforeend', options);

  if (countries.some((country) => country.code === 'NG')) {
    countrySelect.value = 'NG';
  }
};

const width = window.innerWidth;
const height = window.innerHeight;

const renderer = new WebGLRenderer({
  canvas: document.getElementById('app') as HTMLCanvasElement,
  antialias: true,
  precision: 'mediump',
});

const applyRendererSize = () => {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
};

applyRendererSize();

let currentScene:MainMenuScene | RunningScene | CharacterSelectionScene;

const mainCamera = new PerspectiveCamera(60, width / height, 0.1, 1000);

function onWindowResize() {
  mainCamera.aspect = window.innerWidth / window.innerHeight;
  mainCamera.updateProjectionMatrix();

  applyRendererSize();
}

window.addEventListener('resize', onWindowResize);

populateCountryDropdown();

const loadingBackgroundHost = document.getElementById('loading-hyperspeed') as HTMLDivElement | null;
let loadingHyperspeed: Hyperspeed | null = null;
if (loadingBackgroundHost) {
  try {
    loadingHyperspeed = new Hyperspeed(loadingBackgroundHost, hyperspeedOptions);
  } catch (error) {
    loadingHyperspeed = null;
  }
}

const runningScene = new RunningScene();
const mainMenuScene = new MainMenuScene();
const characterSelectionScene = new CharacterSelectionScene();

const switchToRunningScene = () => {
  currentScene.hide();
  currentScene = runningScene;
  currentScene.initialize();
};

const switchToMainMenuScene = () => {
  currentScene.hide();
  currentScene = mainMenuScene;
  currentScene.initialize();
};

const switchToCharacterSelectionScene = () => {
  currentScene.hide();
  currentScene = characterSelectionScene;
  currentScene.initialize();
};
(document.getElementById('play-game-button')as HTMLInputElement).onclick = () => {
  switchToRunningScene();
};
(document.querySelector('#quit-button')as HTMLInputElement).onclick = () => {
  (document.getElementById('game-over-modal')as HTMLInputElement).style.display = 'none';
  switchToMainMenuScene();
};

(document.querySelector('#game-over-quit-button')as HTMLInputElement).onclick = () => {
  (document.getElementById('game-over-modal')as HTMLInputElement).style.display = 'none';
  switchToMainMenuScene();
};

currentScene = mainMenuScene;
const render = () => {
  currentScene.update();
  renderer.render(currentScene, mainCamera);
  requestAnimationFrame(render);
};

(document.querySelector('#Characters-selection-button')as HTMLInputElement).onclick = () => {
  switchToCharacterSelectionScene();
};
(document.querySelector('.home-menu')as HTMLInputElement).onclick = () => {
  switchToMainMenuScene();
};

const main = async () => {
  const loadErrors: string[] = [];

  const safeLoad = async (label: string, loader: () => Promise<void>) => {
    try {
      await loader();
    } catch (error) {
      loadErrors.push(label);
      // Keep local dev interactive even when one scene fails to load.
      // eslint-disable-next-line no-console
      console.error(`[load] ${label} failed`, error);
    }
  };

  try {
    await safeLoad('running-scene', () => runningScene.load());
    await safeLoad('main-menu-scene', () => mainMenuScene.load());
    await safeLoad('character-selection-scene', () => characterSelectionScene.load());
  } finally {
    loadingHyperspeed?.dispose();
    (document.querySelector('.loading-container') as HTMLInputElement).style.display = 'none';
  }

  try {
    currentScene.initialize();
    render();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[init] failed after loading', error, loadErrors);
  }
};

main();
