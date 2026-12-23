# STATUS.md — Cash Diamond (snapshot 2026-12-01)
- Owner (Edgar) paused all agent production on 2026-12-01; resume only on his explicit word (planned restart: 2026-12-02).

## Complete
- Store 1.2.0 / web v28: More from BIRCO, rewarded ads, Full Game removes ads.
- Android 1.2.0 (versionCode 4) signed Play upload bundle with real AdMob IDs.
- Child-safe AdMob ads + privacy policy/store answers (#9, 2026-11-19); iOS CI ad-hoc signing fix (#7).

- Bottom banner ad built behind the CD_ADS switch (OFF); tests pass (`node _src/test-ads.mjs`); privacy + consent drafts sent to Edgar 2026-12-12; ads stay off until he approves (app/store/ADS-BANNER-DRAFTS.md).

## Active bugs
- None recorded in the repo.

## Recent decisions
- Real BIRCO AdMob IDs replaced test IDs (2026-11-16); ads kept child-safe.

## Next 3 (derived from last commits; confirm with Edgar)
1. Wait for Edgar's go on 2026-12-02.
2. Confirm store status (Play and App Store) and publish if not live.
3. Add the game to the shared BIRCO games list with final store links.
