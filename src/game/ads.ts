/**
 * Arrow Logic — Ad Manager (AdMob)
 *
 * ✅ Google Test Ad Units (Official)
 * These show real test ads on Android devices.
 *
 * Banner:   ca-app-pub-3940256099942544/6300978111
 * Rewarded: ca-app-pub-3940256099942544/5224354917
 *
 * When building for Android (Capacitor / Cordova):
 *   1. Install @capacitor-community/admob
 *   2. Initialize with these ad unit IDs
 *   3. The functions below will call the native SDK
 */

export const AD_CONFIG = {
  BANNER_ID: "ca-app-pub-3940256099942544/6300978111",
  REWARDED_ID: "ca-app-pub-3940256099942544/5224354917",
} as const;

export type RewardedCallback = {
  onCompleted: () => void;
  onFailed: (reason: string) => void;
  onDismissed: () => void;
};

/* ═══════════════════════════════════════════
   STATE
   ═══════════════════════════════════════════ */
let initialized = false;
let rewardedReady = false;
let rewardedShowing = false;
let bannerVisible = false;

/* ═══════════════════════════════════════════
   CAPACITOR ADMOB BRIDGE
   When running inside Android via Capacitor,
   window.capacitorAdMob will be available.
   ═══════════════════════════════════════════ */
interface CapacitorAdMob {
  initialize(options: { testingDevices?: string[]; initializeForTesting: boolean }): Promise<void>;
  showBanner(options: { adId: string; adSize: string }): Promise<void>;
  hideBanner(): Promise<void>;
  prepareInterstitial(options: { adId: string }): Promise<void>;
  showInterstitial(): Promise<void>;
  prepareReward(options: { adId: string; isTesting?: boolean }): Promise<void>;
  showReward(options: { isTesting?: boolean }): Promise<void>;
  addListener(event: string, listenerFunc: (info: any) => void): void;
}

function getAdMob(): CapacitorAdMob | null {
  // Try Capacitor AdMob plugin
  const Plugins = (window as any).Capacitor?.Plugins;
  if (Plugins?.AdMob) return Plugins.AdMob as CapacitorAdMob;
  // Try global capacitorAdMob
  if ((window as any).capacitorAdMob) return (window as any).capacitorAdMob as CapacitorAdMob;
  return null;
}



/* ═══════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════ */
export function initializeAdSdk() {
  if (initialized) return;
  initialized = true;

  const admob = getAdMob();
  if (admob) {
    // Native Android — initialize AdMob SDK
    admob.initialize({ initializeForTesting: true })
      .then(() => {
        console.log("[AdMob] SDK initialized");
        rewardedReady = true;
      })
      .catch((err: Error) => {
        console.warn("[AdMob] Init failed:", err);
      });
  } else {
    // Web browser — AdMob SDK not available
    // Game continues to work normally
    console.log("[AdMob] Web mode — ads available on Android only");
    console.log(`  Banner:   ${AD_CONFIG.BANNER_ID}`);
    console.log(`  Rewarded: ${AD_CONFIG.REWARDED_ID}`);
  }
}

/* ═══════════════════════════════════════════
   REWARDED ADS
   ═══════════════════════════════════════════ */
export function loadRewardedAd() {
  if (!initialized) initializeAdSdk();
  const admob = getAdMob();
  if (admob) {
    admob.prepareReward({ adId: AD_CONFIG.REWARDED_ID })
      .then(() => { rewardedReady = true; })
      .catch(() => { rewardedReady = false; });
  }
}

export function showRewardedAd(cb: RewardedCallback) {
  if (!initialized) initializeAdSdk();
  if (rewardedShowing) { cb.onFailed("Ad already showing"); return; }

  const admob = getAdMob();
  if (admob) {
    rewardedShowing = true;
    rewardedReady = false;

    // Listen for reward event
    admob.addListener("onRewardedVideoReward", () => {
      cb.onCompleted();
    });

    // Listen for close event
    admob.addListener("onRewardedVideoDismissed", () => {
      rewardedShowing = false;
      cb.onDismissed();
      // Preload next ad
      setTimeout(() => loadRewardedAd(), 1000);
    });

    // Listen for failed event
    admob.addListener("onRewardedVideoFailed", (err: any) => {
      rewardedShowing = false;
      cb.onFailed(err?.message || "Ad failed to show");
    });

    admob.showReward({})
      .catch(() => {
        rewardedShowing = false;
        cb.onFailed("Ad not ready");
      });
    return;
  }

  // Web — no AdMob SDK available
  cb.onFailed("Ads available on Android only");
}

export function isRewardedReady() { return rewardedReady && !rewardedShowing; }
export function isRewardedShowing() { return rewardedShowing; }

/* ═══════════════════════════════════════════
   BANNER ADS
   ═══════════════════════════════════════════ */
export function showBanner(containerId: string) {
  if (!initialized) initializeAdSdk();
  if (bannerVisible) return;

  const admob = getAdMob();
  if (admob) {
    admob.showBanner({
      adId: AD_CONFIG.BANNER_ID,
      adSize: "BANNER",
    })
    .then(() => { bannerVisible = true; })
    .catch(() => { /* Banner failed silently */ });
    return;
  }

  // Web — create a clean placeholder so layout doesn't break
  const target = document.getElementById(containerId);
  if (target) {
    target.style.display = "none";
    target.style.height = "50px";
  }
}

export function hideBanner() {
  if (!bannerVisible) return;
  bannerVisible = false;

  const admob = getAdMob();
  if (admob) {
    admob.hideBanner().catch(() => {});
  }

  const target = document.getElementById("banner-global");
  if (target) {
    target.style.display = "none";
    target.innerHTML = "";
  }
}

export function destroyAds() {
  hideBanner();
  initialized = false;
  rewardedReady = false;
  rewardedShowing = false;
}
