// Store-app bridge: Apple / Google in-app purchase for the Full Game, full-screen status bar.
import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Share } from '@capacitor/share';

const ID = 'cashdiamond_full_game';
const T = PURCHASE_TYPE.INAPP;
const good = p => p.productIdentifier === ID && (Capacitor.getPlatform() !== 'android' || p.purchaseState === '1' || p.purchaseState == null);

window.CDN = {
  native: Capacitor.isNativePlatform(),
  platform: Capacitor.getPlatform(),
  store: Capacitor.getPlatform() === 'ios' ? 'App Store' : 'Google Play',
  async price() {
    const { products } = await NativePurchases.getProducts({ productIdentifiers: [ID], productType: T });
    return products && products[0] ? products[0].priceString : null;
  },
  async buy() {
    const t = await NativePurchases.purchaseProduct({ productIdentifier: ID, productType: T, quantity: 1 });
    return !!t && good({ ...t, productIdentifier: t.productIdentifier || ID });
  },
  async owned() {
    const { purchases } = await NativePurchases.getPurchases({ productType: T });
    return (purchases || []).some(good);
  },
  async restore() {
    await NativePurchases.restorePurchases();
    return this.owned();
  },
};

// Online Vs "Share invite link" uses Capacitor.Plugins.Share when the WebView has no navigator.share
if (window.CDN.native && window.Capacitor) (window.Capacitor.Plugins = window.Capacitor.Plugins || {}).Share = Share;

if (window.CDN.native) {
  StatusBar.hide().catch(() => {});
  addEventListener('load', () => setTimeout(() => SplashScreen.hide().catch(() => {}), 300));
}

// ---- Bottom banner ad (Google AdMob), BIRCO banner directive 2026-12-12 ----
// ONE banner in a fixed slot at the bottom, shown only on menus and results screens (the game decides when: _src/ads.js).
// No video, interstitial, app-open or rewarded ads. Kids game: every request is child-directed, under-age-of-consent,
// max rating General, non-personalized (npa), and Apple's tracking prompt is never shown.
// SWITCH: ads load only when the build ran with CD_ADS=on and the AdMob ids came from the environment (app/ads-apply.mjs).
// With the switch off (the default) nothing below ever calls AdMob.
import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
/* global __CD_ADS__ */
const CFG = __CD_ADS__; // { on, androidBanner, iosBanner, pastBuyersBefore } written at build time, ids never in git
const KIDS = true;
const UNIT = Capacitor.getPlatform() === 'ios' ? CFG.iosBanner : CFG.androidBanner;
const ON = !!(CFG.on && UNIT && window.CDN.native);
let start = null, loaded = false, shown = false, want = false;
const init = () => start || (start = (async () => {
  await AdMob.initialize({ tagForChildDirectedTreatment: KIDS, tagForUnderAgeOfConsent: KIDS, maxAdContentRating: 'General' });
  const info = await AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: KIDS }); // Google UMP (EEA / UK)
  if (info.isConsentFormAvailable && info.status === 'REQUIRED') await AdMob.showConsentForm();
  return true;
})().catch(e => { start = null; throw e }));

window.CDN.ads = {
  available: ON,
  pastBuyersBefore: CFG.pastBuyersBefore || '',
  slot: 50, // px: the 320x50 banner. The game keeps this space (plus the safe area) free on menu screens.
  // on = this screen may carry the banner. The first show loads one ad; after that it is only hidden and shown again,
  // so the ad never refreshes while something is on screen (also turn auto-refresh OFF on the AdMob ad unit).
  async banner(on) {
    want = !!on; if (!ON) return false;
    try {
      if (want && !shown) {
        await init(); if (!want) return false;
        if (!loaded) { loaded = true; await AdMob.showBanner({ adId: UNIT, adSize: BannerAdSize.BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, npa: true }).catch(e => { loaded = false; throw e }) }
        else await AdMob.resumeBanner();
        shown = true; if (!want) { await AdMob.hideBanner(); shown = false }
      } else if (!want && shown) { await AdMob.hideBanner(); shown = false }
    } catch (e) { return false }
    return shown;
  },
  async privacy() { // "Ad privacy choices" link (required by UMP when the player is in a consent region)
    if (!ON) return false;
    try { const i = await AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: KIDS }); if (i.privacyOptionsRequirementStatus !== 'REQUIRED') return false; await AdMob.showPrivacyOptionsForm(); return true } catch (e) { return false }
  },
  async privacyNeeded() { if (!ON) return false; try { return (await AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: KIDS })).privacyOptionsRequirementStatus === 'REQUIRED' } catch (e) { return false } },
};

// Past buyers stay ad-free (Edgar 2026-12-12): a Full Game bought before the banner release keeps "no ads".
// pastBuyersBefore is the banner release day; store purchases are checked by their original purchase date.
window.CDN.pastBuyer = async () => {
  const cut = Date.parse(CFG.pastBuyersBefore || ''); if (!cut) return false;
  const { purchases } = await NativePurchases.getPurchases({ productType: T });
  return (purchases || []).some(p => good(p) && Date.parse(p.originalPurchaseDate || p.purchaseDate || '') < cut);
};
