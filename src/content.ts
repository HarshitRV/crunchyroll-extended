// content.ts — Crunchyroll Extended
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

// Maps aria-label values to settings keys
const SKIP_BUTTONS: { label: string; key: keyof Omit<SkipperSettings, "enabled" | "autoNext">; triggersNext?: boolean }[] = [
  { label: "Skip Recap", key: "skipRecap" },
  { label: "Skip Intro", key: "skipIntro" },
  { label: "Skip Outro", key: "skipOutro" },
  { label: "Skip Credits", key: "skipOutro", triggersNext: true },
];

let settings: SkipperSettings = { ...DEFAULT_SETTINGS };
let observer: MutationObserver | null = null;

// Load settings from chrome.storage.sync
function loadSettings(): Promise<SkipperSettings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS), (result) => {
      resolve({ ...DEFAULT_SETTINGS, ...result });
    });
  });
}

// Try to click a skip button if it's visible and enabled in settings
function trySkip(btn: HTMLElement, key: keyof Omit<SkipperSettings, "enabled" | "autoNext">, triggersNext = false): void {
  if (!settings.enabled || !settings[key]) return;

  // Check if the button is actually visible (Crunchyroll hides it with aria-hidden + opacity-0)
  const isHidden =
    btn.getAttribute("aria-hidden") === "true" ||
    btn.style.display === "none" ||
    btn.classList.contains("kat:opacity-0");

  // Even if aria-hidden, check computed opacity as the real visibility signal
  const computed = window.getComputedStyle(btn);
  const isInvisible = computed.opacity === "0" || computed.display === "none";

  if (isHidden && isInvisible) return; // Button not yet active

  // Override pointer-events block and click
  btn.style.pointerEvents = "auto";
  btn.removeAttribute("aria-hidden");
  btn.click();

  console.log(`[CR Extended] Clicked: ${btn.getAttribute("aria-label")}`);

  // After skipping credits, auto-click Next Episode if enabled
  if (triggersNext && settings.autoNext) {
    setTimeout(() => tryNextEpisode(), 1000);
  }
}

// Click the "Next Episode" button in the video player
function tryNextEpisode(): void {
  const nextBtn = document.querySelector<HTMLElement>('[aria-label="Next Episode"]');
  if (!nextBtn) {
    console.log("[CR Extended] Next Episode button not found");
    return;
  }
  nextBtn.click();
  console.log("[CR Extended] Clicked: Next Episode");
}

// Scan DOM for all known skip buttons and attempt to trigger them
function scanAndSkip(): void {
  for (const { label, key, triggersNext } of SKIP_BUTTONS) {
    const btn = document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
    if (btn) {
      trySkip(btn, key, triggersNext);
    }
  }
}

// Watch for DOM changes — Crunchyroll dynamically shows/hides the skip buttons
function startObserver(): void {
  if (observer) observer.disconnect();

  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      // Only care about attribute changes (aria-hidden toggled) or new nodes added
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "aria-hidden"
      ) {
        const target = mutation.target as HTMLElement;
        const label = target.getAttribute("aria-label") ?? "";
        const match = SKIP_BUTTONS.find((b) => b.label === label);
        if (match) {
          trySkip(target, match.key, match.triggersNext);
        }
      }

      if (mutation.type === "childList") {
        scanAndSkip();
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "class", "style"],
  });
}

// Listen for settings updates from the popup
chrome.storage.onChanged.addListener((changes) => {
  for (const key in changes) {
    if (key in settings) {
      (settings as unknown as Record<string, unknown>)[key] = changes[key].newValue;
    }
  }
  console.log("[CR Skipper] Settings updated:", settings);
});

// Boot
async function init(): Promise<void> {
  settings = await loadSettings();
  console.log("[CR Skipper] Loaded settings:", settings);
  startObserver();
  // Initial scan in case we loaded mid-episode
  scanAndSkip();
}

init();
