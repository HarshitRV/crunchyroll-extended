// popup.ts — Crunchyroll Extended popup
export {};

interface SkipperSettings {
  enabled: boolean;
  skipRecap: boolean;
  skipIntro: boolean;
  skipOutro: boolean;
  autoNext: boolean;
}

const DEFAULT_SETTINGS: SkipperSettings = {
  enabled: true,
  skipRecap: true,
  skipIntro: true,
  skipOutro: true,
  autoNext: true,
};

function getEl<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function loadSettings(): Promise<SkipperSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS), (result) => {
      resolve({ ...DEFAULT_SETTINGS, ...result });
    });
  });
}

function saveSettings(settings: Partial<SkipperSettings>): void {
  chrome.storage.sync.set(settings);
}

async function init(): Promise<void> {
  const settings = await loadSettings();

  const masterToggle = getEl<HTMLInputElement>("toggle-enabled");
  const recapToggle = getEl<HTMLInputElement>("toggle-recap");
  const introToggle = getEl<HTMLInputElement>("toggle-intro");
  const outroToggle = getEl<HTMLInputElement>("toggle-outro");
  const autoNextToggle = getEl<HTMLInputElement>("toggle-auto-next");
  const statusDot = getEl("status-dot");
  const statusText = getEl("status-text");
  const subToggles = getEl("sub-toggles");

  // Apply loaded settings to UI
  masterToggle.checked = settings.enabled;
  recapToggle.checked = settings.skipRecap;
  introToggle.checked = settings.skipIntro;
  outroToggle.checked = settings.skipOutro;
  autoNextToggle.checked = settings.autoNext;

  function updateUI(): void {
    const on = masterToggle.checked;
    statusDot.className = on ? "dot dot--on" : "dot dot--off";
    statusText.textContent = on ? "Active" : "Paused";
    subToggles.style.opacity = on ? "1" : "0.4";
    subToggles.style.pointerEvents = on ? "auto" : "none";
  }

  updateUI();

  masterToggle.addEventListener("change", () => {
    saveSettings({ enabled: masterToggle.checked });
    updateUI();
  });

  recapToggle.addEventListener("change", () => {
    saveSettings({ skipRecap: recapToggle.checked });
  });

  introToggle.addEventListener("change", () => {
    saveSettings({ skipIntro: introToggle.checked });
  });

  outroToggle.addEventListener("change", () => {
    saveSettings({ skipOutro: outroToggle.checked });
  });

  autoNextToggle.addEventListener("change", () => {
    saveSettings({ autoNext: autoNextToggle.checked });
  });
}

document.addEventListener("DOMContentLoaded", init);
