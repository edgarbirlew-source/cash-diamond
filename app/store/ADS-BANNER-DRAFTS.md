# Cash Diamond banner ads: drafts for Edgar's approval (2026-12-12)

Status: DRAFT. Ads stay off (CD_ADS switch) until Edgar approves these words. Nothing here is live yet.

## 1. Privacy policy (privacy.html): replaces the "short version" line and the "Ads" section

**Short version:** BIRCO doesn't collect personal information. There are no accounts, no analytics and no tracking. The Apple App Store and Google Play versions show one small, child-safe banner ad from Google AdMob on the menu and results screens (never personalized). The web version has no ads.

**Ads (store apps only)**
The store apps show one small banner at the bottom of the main menu and of the results screen after a game. No ad ever appears while you play, in the shop, in Online Vs, or on any purchase or grown-up screen. There are no video ads and no pop-up ads.

The banner comes from Google AdMob, set up in child-safe mode for every player: each ad request is marked as directed to children under 13 and as under the age of consent, ads are never personalized, there is no tracking or remarketing, and only ads rated for general audiences are shown. We also block ads for gambling, dating, alcohol, adult content and competing games. The app never asks for permission to track you. Google uses the limited technical information needed to deliver a child-directed ad (such as the device's internet address, used to send the ad and to count and stop fraud) under its own rules for children's apps; see Google's advertising policy.

Players who bought the Full Game before [banner release date] never see ads. The web version has no ads.

**Children (one sentence changes):** The banner ads run in child-safe mode for every player, as described above, so they are never personalized and never used to track a child.

## 2. Consent and in-app wording

- No Apple tracking prompt (ATT): Cash Diamond is a kids game and never tracks, so the prompt is never shown.
- Google consent (UMP, EEA / UK only): the existing AdMob message "Cash Diamond EEA consent" stays. Every request is tagged under the age of consent, so Google serves only limited, non-personalized ads there.
- Menu link (shows only where the law needs it), inside More from BIRCO: **Ad privacy choices**
- Full Game card, price line: **$3.99 one time. No subscription.** (the old "Removes all ads" line is already removed in the code)

## 3. Store text

- Google Play "Contains ads": Yes. Listing line: **Contains a small banner ad on menus. Never during play.**
- Google Play Data safety: no change (device or other IDs, app interactions, diagnostics, collected by the ad SDK, not linked to the user).
- Apple App Privacy: no change (not used for tracking).
- Full Game in-app product description: **Unlock every league, Derby level and Pitch Challenge stage.** (no ad claim)

## 4. Go-live steps (after approval; Claude does these)

1. AdMob: create a Banner unit for each app, auto-refresh OFF; Blocking controls: sensitive categories gambling, dating, alcohol, plus adult categories; block competitor game URLs; confirm child-directed treatment and max rating G on both apps.
2. GitHub secrets ADMOB_ANDROID_APP_ID, ADMOB_IOS_APP_ID, ADMOB_ANDROID_BANNER, ADMOB_IOS_BANNER; repo variable CD_ADS=on.
3. Set app/ads.config.json pastBuyersBefore to the release date; publish the privacy and store text above.
4. Run `node _src/test-ads.mjs` (must say ALL PASSED), build 1.3.0, Play first, then Apple.
