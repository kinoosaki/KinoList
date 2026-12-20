# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## v2.0.15

### Fixed

- **Profile follow counts (`profileFollowCount`):** Wait for `.user .banner-content` whose `h1.name` matches the target profile instead of attaching to a previous user's banner during SPA navigation, observe and re-attach the badge if Vue replaces `.banner-content` (on cold loads, route transitions, or same-profile tab switches), retry transient API/rate-limit failures (`429`, `503`, `5xx`, and network errors) instead of giving up silently or displaying `"65536+"`, keep optimistic follow/unfollow count updates across banner re-renders, and prevent stale observer timeouts from disconnecting a newer profile's observer.
- **Social follow counts (`addFollowCount`):** Reuse the `hohFollowersCount<id>` / `hohFollowingCount<id>` cache keys and request `{id name}` in `hohIDlookup` so `/social` shares cached data with profile banners instead of firing duplicate requests, and skip rendering on `503`, `5xx`, or missing responses instead of showing `"65536+"`.
- **API caching (`anilistAPI`):** Guard `checkCache()` against storage read failures, stop caching HTTP 200 GraphQL responses that contain `errors`, and deduplicate concurrent in-flight requests sharing the same `cacheKey`, auth, and schema flags.

## v2.0.14

### Fixed

- **API & caching:** Failed API requests are no longer written to the cache (which previously made retries return `null` for the full cache lifetime), malformed API-backoff and cache-check values are ignored instead of throwing, and local/session cache write failures no longer break response callbacks. `queryPacker()` now escapes inlined string variables safely, only replaces whole variable names, reports errors as `null` callbacks, and still invokes its completion callback when every packed query came from cache.
- **Settings:** Corrupt or imported `colourSettings`, `bannedUpdates`, `softBlock`, and notification-colour values are normalized instead of crashing startup. Notification colours are now cloned so editing them cannot mutate the built-in defaults used by "reset all".
- **Modules:** Added missing response/DOM guards in completed-score, entry-score, new-chapters, manga-guess, range-setter, forum-like, social-feed, relation-dot, recommendation, statistics, profile-background, and custom-CSS code. New-chapter API queries are now batched correctly in groups of two. The keep-alive module no longer logs the AniList CSRF token to the console.
- **Utilities & queries:** `returnList()` no longer turns missing scores into `NaN`, and compatibility checks handle lists with fewer than two shared entries without dividing by zero. Compatibility lookups validate API responses before using them.

## v2.0.13

### Removed

- Removed the Firefox add-on build target, WebExtension manifest (`src/manifest.json`), `icons/`, CI packaging/upload steps, and all Firefox add-on-specific code (`updateChecker.js`, `tweets.js`, `scriptInfo.firefox`, `$update_downloadAddon`, and related docs).

## v2.0.12

### Fixed

- **Core & Userscript Metadata:** Fixed `oldURL` typo to `oldUrl` when clearing `window.onbeforeunload` on leaving `/edit` in `src/controller.js`, eliminated Temporal Dead Zone (`ReferenceError`) for `likeLoop`/`tweetLoop` during multi-instance shutdown across `src/modules/feedListLikes.js` and `src/modules/tweets.js`, normalized rate-limit header coercion and `window.al_token` references in `src/graphql.js`, added `// @connect myanimelist.net` in `src/kinolist.m4`, and corrected the `localisation.js` / `conditionalStyles.js` include order in `src/boneless.m4`.
- **Modules:** Fixed inverted parenthesis and missing activity/reply guards in `src/modules/singleActivityReplyLikes.js`, parameterized `$search` (preventing GraphQL syntax/injection failures on quotes in media titles) and guarded DOM controls in `src/modules/rangeSetter.js`, parameterized `$userId`/`$mediaId` and guarded missing list/activity fields in `src/modules/expandedListNotes.js`, set clickable `title.href` links and removed dead fallback assignment in `src/modules/betterListPreview.js`, wired `?activity=` filtering and invalid-date checks in `src/modules/termsFeed.js`, and added null/regex guards across `addSubTitleInfo.js`, `addProgressBar.js`, `mangaGuess.js`, `addFeedFilters.js`, `addForumMedia.js`, `dubMarker.js`, `addMoreStats.js`, `documentTitleManager.js`, `durationTooltip.js`, `filterStaffTabs.js`, `meanScoreBack.js`, `reinaDark.js`, and `addStudioBrowseSwitch.js`.
- **Stylesheets & Tooling:** Removed stray closing `}` braces in `src/css/displayBox.css` and `src/css/global.css` (and duplicate `display` rule), removed an extra semicolon in `src/css/verticalNav.css`, fixed backwards `429` rate-limit backoff and undefined `errors` logging in `src/data/sequel_scripts/getAnimeSequels.mjs`, updated Firefox `manifest.json` icon entries to standard sizes (`16`, `32`, `48`, `96`, `128`), and fixed incremental prerequisites plus `clean` / `.PHONY` / `mkdir -p` targets in `src/makefile`.

## v2.0.11

### Fixed

- **Core & Storage:** Prevented corrupted settings or imports from overwriting internal methods or prototypes, cloned `notificationColourDefaults` instead of sharing mutable object references, guarded missing `userObject` fields across startup/cache/settings, fixed missing `await` on `apiCache.setItem()` in `saveCache`/`updateCache` so quota-recovery catches rejections properly, prevented `handleResponse` from stalling rate limits when rate-limit headers are absent, guarded `al_token` internal header access, cleared list-cache locks on fetch/storage errors, fixed `nativeTimeElement` `"0 seconds ago"` overwrite bug, fixed `evalBackslash` state reset, guarded invalid regexes in `looseMatcher`, guarded null titles/media in `titlePicker` and `returnList`, escaped CSS values in `createAlias`, fixed `hoh-touch-device` class concatenation, fixed `colourPicker` checkbox reset bug and hex validation, detached `displayBox` document listeners on close, fixed non-array range crashes in `parseListJSON`, guarded SPA `/edit` `onbeforeunload` cleanup, guarded banner/title DOM lookups, and prevented multi-instance API shutdown errors.
- **Feed, Forum & Social:** Fixed undefined `blockWordValue` and missing `.status`/`.title` guards in `addFeedFilters`, removed broken `postRemover()` call in `addFeedFilters_user`, fixed malformed selector in `feedListLikes`, sanitized reply HTML in `socialTabFeed`, fixed `socialTab` TDZ/DOM guards and stopped background polling on navigation, fixed `addCompletedScores` username lookup when `.name` is absent, fixed `addActivityTimeline` score sorting key (`.score`), fixed `addActivityLinks` null activity/cache guards, fixed missing `/user/` link prefix and discarded slice in `addForumMediaNoAWC`, enabled `addDblclickZoom` initialization, and hardened `directEditorAccess` DOM traversal.
- **Media, Staff, Browse & Lists:** Fixed `staffRoles` TDZ crash (`voiceYear`) and missing character-role container guards, fixed `staff`/`studio` favourite count initialization (`favCount.parentNode`), fixed `cencorMediaPage` `NodeList.some` crash, fixed `mediaList` 3x3 close button crash/listener cleanup and mutation observer initialization order, fixed `extraDefaultSorts` retry flag and null selection guards, fixed `newChapters` unban `splice` bug, completion count, and chapter regex guard, fixed `addComparisionPage` user deletion (`scoreNormal` & `ratingMode`), cached normalization, and zero std-deviation handling, fixed `interestingRecs` upvote decrement check (`RATE_DOWN`), fixed `addReviewConfidence` / `addMediaReviewConfidence` card lookup and duplicate listeners, fixed `betterReviewRatings` tooltip attribute guard, fixed `characterBrowse`/`staffBrowse` pagination math and empty-page loop, fixed `viewAdvancedScores` null guard, fixed `addMALscore` anime/manga cache key collisions, fixed `addEntryScore` decimal rounding/revert/observer cleanup, fixed `anisongs` HTTP/navigation guards, fixed `hollowHearts` icon colour CSS, fixed `browseFilters` retry timing, fixed `scoreOverviewFixer` retry cap, fixed `termsFeed` new-entry GraphQL mutation syntax error and media/image fallback regexes, and fixed `addMoreStats` URL username matching.
- **Notifications, Settings, Imports & Profiles:** Prevented overlapping notification polling timers and added nullable DOM/activity guards, gated notification cake polling behind the notifications setting, fixed `keepAlive` token extraction (`token[1]`), fixed `clickableActivityHistory` month-end rollover bug, fixed `addSocialThemeSwitch` card-view toggle selector, fixed `extraFavs` tooltip/data guards, fixed `settingsPage` category/import/profile guards, and fixed `moreImports` JSON error handling, file-picker cancel handling, and `dataAnime` typo.
- **Editor & VV Tools:** Fixed `vvEditorTools` first-line selection offsets when toggling line prefixes, guarded disconnected anchors in `vv0Shared` popups, and stopped unclosed/empty edge cases in `addBrowseFilters` and `vvVerifiedUsers`.
- **Queries:** Fixed `BroomCat` typo (`chapters`), duplicate studio ID detection, and backwards rate-limit wait calculation; fixed `mostLikedStatus` redeclaration and short-list crash; fixed `notecleaner` empty list guard and indentation; guarded edge cases across `autorecs`, `popularFavourites`, `compatibility`, `datingMess`, `datingMessDanger`, `findMessage`, `findStatus`, `firstActivity`, `mediaStatistics`, `messageSpy`, `rank`, `seasonalStats`, and `submissionStats`.

### Changed

- Consolidated duplicate API cache quota-error handling into shared `writeCacheItem()` helper in `src/graphql.js`.
- Cleaned up all 31 ESLint warnings across source files (`no-use-before-define`, `no-extra-semi`, `compactBrowse.css` shorthand override) so `bun run lint` passes with 0 errors and 0 warnings.

## v2.0.10

### Changed

- Reduced the gap between the editor image-width slider and its numeric value.
- Centered the value in a smaller fixed-width box so the `%`/`px` toggle stays stable as the number changes.

## v2.0.9

### Fixed

- Anchored the dismiss-notifications speck to the notification badge's top-left corner so it cannot drift into the profile dropdown.
- Fixed notification-cake rebuilds after the cake was dismissed or removed.

### Removed

- Obsolete vertical-navbar dismiss-dot override.

## v2.0.8

### Added

- Shared `parseStoredJSON()` helper for safe reads from local and session storage.

### Fixed

- Corrupt stored JSON no longer breaks startup or individual modules; settings, caches, title aliases, block lists, and custom tags fall back safely.
- Full-backup restore no longer deletes keys that are missing from the backup.
- Settings import only applies known setting keys and cannot overwrite internal methods such as `save`.
- Notification colours and soft-block data are normalized after loading or importing settings.
- In-place upgrades from Automail migrate the `automailAPI` setting to `kinolistAPI`.
- Notifications: fixed a malformed selector, guarded nullable activity responses, handled failed reply publishing, corrected the like retry condition, stopped duplicate MutationObservers, cleared pending state on failures, and added missing DOM guards.
- Notification cake: fixed the shadowed function name that prevented rebuilds, restored hidden dots correctly, and removed stale sibling references.
- Relations: failed user-ID lookups retry, promise cleanup is identity-checked, only real 429 responses are retried, and the visible list refreshes after follow/unfollow.
- `returnList()` now returns an empty array instead of `null` when data is missing.
- The dismiss dot is correctly displayed in the vertical navbar.

### Changed

- Consolidated duplicate rate-limit detection in the relations module.
- Removed unused canvas/font detection and an unused binding from the settings page.

## v2.0.7

### Fixed

- Moved the dismiss-notifications dot under the user avatar in the horizontal navbar, away from the dropdown chevron.
- Preserved the vertical-navbar placement.

### Removed

- Reverted the ineffective notifications-page margin adjustment from v2.0.6.

## v2.0.6

### Fixed

- The notifications page's "Mark all as read" button no longer overlaps the fixed navbar or the user menu.
- The page now measures the actual navbar overlap and adds only the missing top offset.

## v2.0.5

### Fixed

- Follow/Unfollow requests that are rate-limited now retry automatically with a visible countdown instead of failing silently.
- Duplicate clicks are coalesced into one request, and follow state and counts stay in sync when the card grid re-renders.
- The KinoList settings section now gets its intended top margin.

## v2.0.4

### Fixed

- Full backups with malformed or non-object `hohSettings` JSON are rejected.
- Corrupt stored settings fall back to defaults with a warning instead of preventing startup.
- Restoring a full backup no longer deletes `hohUpdateDismissed` or `hohLastSeenVersion`.

## v2.0.3

### Fixed

- Removed an invalid sparse array from the additional-translation rules.
- List data is always cloned before processing, with a JSON fallback when `structuredClone` is unavailable.
- `hasOwn()` now uses `Object.prototype.hasOwnProperty.call` for older browsers.
- Full-backup validation now requires `hohSettings` to be a JSON string.
- Removed duplicate Japanese and Norwegian translation keys while preserving the effective values.
- Removed a trailing comma from the English (short) language file.
- Excluded the `settings.js` build fragment from ESLint.

## v2.0.2

### Fixed

- The persistent-storage hint on the Apps settings page no longer overflows the panel.
- The documentation URL is now a clickable link instead of a raw URL.

## v2.0.1

### Fixed

- v1.x full backups import correctly via the legacy `_automailFullBackup` marker.
- The `automailAPI` setting is migrated to `kinolistAPI` during backup restore and settings import.
- Full-backup and settings validation now share one code path.
- Malformed `hohSettings` data is preserved instead of aborting the restore.

## v2.0.0

### Changed

- Renamed the project from Automail to KinoList.
- Renamed the userscript, manifest, package, build outputs, icons, docs, and translations.
- Renamed the exposed API to `document.kinolistAPI`; the `automailAPI` setting becomes `kinolistAPI`.
- Storage identifiers now use the `kinolist` prefix; existing `hohSettings` and saved settings are preserved.
- Versioning restarted at 2.0.0 because storage identifiers and built asset names changed.

---

**Kinosaki fork (Automail)** — releases v1.0-v1.4.12 before the KinoList rebrand. Pre-release builds are omitted because they duplicate the stable releases that followed.

## v1.4.12

### Fixed

- Centered the numeric taskbar width readout vertically with the `px`/`%` button, matching the taskbar buttons' font, padding, and border height.
- Reduced the reply-button startup boost from 40×250ms to 20×500ms for lower overhead while keeping buttons prompt.
- Audited module IDs, English translation keys, and VV settings for duplicates or missing entries.

## v1.4.11

### Added

- The markdown editor taskbar now shows the current image width numerically next to the slider and unit button, e.g. `420 px` or `50 %`.
- The readout updates while dragging the slider, toggling `px`/`%`, or changing the width in the Image Host settings.

## v1.4.10

### Changed

- Darkened the markdown editor taskbar controls: upload, host select, settings gear, unit button, and Drafts now use dark surfaces with light text and a subtle blue border.
- Link/IMG toggles stay dark when off and use a dark blue-tinted active state; the width slider uses a neutral accent.

### Maintenance

- Removed the unused `keepAlive` branch from the fork.

## v1.4.9

### Fixed

- Hover popups (mini profile, mini media, image preview, and tooltips) now hide on page scroll, resize, blur, and tab visibility changes instead of staying stuck on screen.
- Scrolling inside a popup, such as the mini profile bio, no longer dismisses it.
- Popups whose anchor was removed by an AniList re-render now hide instead of appearing in the wrong place.

## v1.4.8

### Fixed

- Reply direct-link and mention buttons no longer appear late.
- DOM passes now preserve pending mutations and reschedule, schedule when a pass is registered, and observe `document.body` so SPA root changes do not stop them.
- Added a 10-second startup boost so reply buttons appear promptly after feed replies render.
- Reply mention lookup falls back to a single visible reply editor outside the activity container.

## v1.4.7

### Added

- Thin reply line: the reply collapse bar is now a 3px visible line with a 9px clickable area.
- Reply mention button (`@`) beside the direct reply link inserts `@author ` into the open reply editor.
- New `vvReplyMention` toggle under Feeds.
- If the reply editor is not open, the button shows a warning instead of guessing.

## v1.4.6

### Removed

- Removed the automatic piracy link filter completely: no external-link scanning, hashed bad-domain checks, link replacement, or unconditional `.sense-wrap` hiding.
- Removed the Nyaa button exemption and deleted `src/data/badDomains.json`.
- External links, including Nyaa/Sukebei and activity/forum links, are now left untouched.

## v1.4.5

### Fixed

- The Nyaa Linker button is exempt from the piracy-link filter, so its text and href no longer flicker.
- Nyaa title parsing falls back to general `.type` labels when the sidebar layout differs.
- Nyaa's observer watches the document body to keep the button stable through SPA/root re-renders.

## v1.4.4

### Fixed

- Fixed the Nyaa Linker button flickering and resetting because the anti-piracy filter was replacing its text and href every 2 seconds.
- The Nyaa button is explicitly marked as an allowed external link; other blocked links are still filtered.

## v1.4.3

### Added

- Nyaa Linker integration on anime and manga pages: a "Search on Nyaa" button under the cover, automatic Sukebei use for adult titles, hiding in SFW mode, and Romaji/English title matching with optional base-title matching.
- Nyaa settings under Media: filter, category, query style, sort field and order, custom search text, hide-button option, and hotkey settings.
- Ported from Nyaa Linker by Metacor/eva (GPL-3.0).

## v1.4.2

### Added

- Full backup export/import in Settings → Apps, including settings and module toggles, image-host configuration and API keys, the access token, the AniList `auth` entry, verified users and flags, custom markdown shortcuts, GIF keyboard media, drafts, block list, and title aliases.
- Disposable caches and update state are excluded; export warns about plaintext secrets and import confirms before overwriting.
- The normal "Export settings" remains shareable and redacts the access token.

## v1.4.1

### Fixed

- "Reset All Automail Data" now resets all Automail-owned data, not just `hohSettings`: image-host configuration and keys, verified users and flags, markdown shortcuts, collapsed replies, GIF media, drafts, block list, title aliases, and other `hoh*` keys.
- Added a confirmation prompt and updated the reset description.
- The reset keeps the VoidVerified auto-import guard and leaves the AniList login untouched; Automail's own token is cleared, so re-authorization may be needed.

## v1.4.0

### Added

- VoidVerified parity: imports settings, image-host credentials, mini media/profile configuration, time format, hotkeys, verified users, drafts, GIFs, and collapsed replies, with automatic import on a fresh install.
- VoidVerified markdown shortcut keymap with header, list, code block, YouTube, WebM, and image commands.
- Mini profile options (favourites count, bio/anime/manga/character/staff display, hover tags) and mini media hover/hide controls with relations, characters, and staff sections.
- Timestamp date format and 12-hour clock settings.
- Per-user verified flags: sign, copy colour, activity/reply highlight, and link colour.
- Paste image-link wrapping, single-line input uploads, and taskbar wrap-link, wrap-image, width, and `px`/`%` controls with reply-aware character limits.

### Fixed

- Toggling a setting no longer wipes module CSS; restored the profile follower/following box, two-column feed layout, and other module styles.
- Moved shared hover popup, tooltip, and loading styles to global CSS so disabling toasts no longer breaks previews or tooltips.
- Split mini profile, mini media, image preview, reply tools, taskbar, GIF keyboard, shortcuts, and host-modal styles by owning module, so toggling one feature cannot break another.
- Two-column feed layout updates dynamically when the vertical-nav preference changes.
- GIF and shortcut controls no longer wrap onto a second toolbar row.
- Taskbar link/IMG toggles show the correct state, and the missing tooltip translation is fixed.
- Preserved per-user verified flags during the in-modal VoidVerified import.
- Ignored repeated and IME-composing keydown events for markdown shortcuts.
- Narrowed paste/drop binding to text entry fields and excluded Automail's own dialogs and taskbar.
- Fixed two-column feed CSS not being restored after settings changes.

## v1.3.5

### Changed

- DOM observer: prevented self-triggered re-runs, paused idle fallback checks while the tab is hidden, and relaxed the fallback interval from 1.5s to 3s.
- Verified user styles: added a `hasUserSelector` helper and skipped rewriting unchanged CSS.
- Activity indexing: skipped passes unless at least one dependent feature is enabled.
- Editor uploads: consolidated paste, drop, and file picker uploads into one helper.
- Update checker: extracted `buildFallbackRelease` to deduplicate fallback modal construction.

## v1.3.4

### Changed

- Removed the "Convert emojis so they work on anilist" (`unicodifier`) module and its localization and help link, as AniList now supports emojis natively.
- Added an inline Release notes button in Settings → Apps even when up to date, or when update checks fail or are disabled.

## v1.3.3

### Fixed

- Respect the unicodifier toggle when disabled instead of converting textarea emojis every 2 seconds.
- Avoid modifying textareas when no emojis need conversion.

## v1.3.2

### Fixed

- Hover previews: fixed the `bindAnchor is not a function` error by binding anchors directly; added HTTP(S) checks and hover-state validation on async image loads.
- Verified users: fixed the profile dropdown Verify/Unverify button capturing the first visited username across SPA navigation; fixed profile colour normalization.
- Activity tools: cancelled pending scroll-to-reply timers when navigating away.
- Editor tools: replaced `:is(...)` selectors in GIF like buttons for older Chrome/Safari; extended markdown taskbar support to `.markdown-editor + .input.el-textarea`; added safe JSON error parsing for ImgBB/Imgur; fixed hotkey Reset state reuse; capped in-memory drafts at 50.

## v1.3.1

### Fixed

- Removed the Install update button from the release notes modal when viewing the installed or an older version.
- Made the changelog-on-update setting opt-in (`updateShowChangelog`, false by default).
- Added update checks every 15 minutes (30-minute cache) and on tab refocus; stale update banners clear once up to date.

## v1.3

### Added

- Verified users and styling: customizable verified badges, profile Verify/Unverify option, automatic profile colour copying, Manage Verified Users modal with VoidVerified import, activity/reply highlight borders, and coloured activity/reply links.
- Activity and reply tools: collapsible replies with remembered state, Reply To text-selection quoting, direct reply links, URL reply auto-scroll, and locale-formatted timestamp tooltips.
- Hover previews: mini profile card, media overview card, and image preview popup.
- Markdown editor and uploads: editor taskbar with drafts, character/word count, and image uploads; customizable shortcuts; GIF and image keyboard with like buttons; clipboard and drag-drop uploads (Catbox, ImgBB, Imgur).
- Script utilities: toast notifications, repeated API error backoff, and automatic changelog display on update.
- NEW badges and category indicator dots for new settings, with a configurable 1-5 day expiry.

## v1.2

### Added

- Native userscript `@updateURL` and `@downloadURL` headers for automatic stable updates.
- In-script update checker with a Check for updates button on `anilist.co/settings/apps`, release notes modal, 1-click update links, and a dismissible banner.
- Opt-in "Include pre-release builds when checking for updates" toggle (`updateIncludePrerelease`, off by default).
- `api.github.com` host permission so update checks also work in the Firefox add-on.

### Removed

- Removed the legacy "Newly Added" category tab while keeping all modules under their regular categories.

## v1.1

### Added

- Overhauled the social page relations feature with Not Following You and You Don't Follow tabs, plus Mutuals, Shared Following, and Shared Followers.
- Live username search, sorting, refresh, readable card/list views, and one-click Follow, Follow Back, and Unfollow actions when signed in.
- Automatic rate-limit retry with a live countdown, Retry Now button, and resume-from-last-page progress, packing 3 pages per GraphQL request.

### Fixed

- Status text overlap, SPA navigation race conditions, pagination, and list/card layout issues.

### Changed

- GitHub Actions build workflow now runs on pushes to `dev` as well as `master`.

## v1.0

### Added

- Follower and following counters on every profile banner, with live Follow/Unfollow updates and direct links to the Social tab.

### Fixed

- Follow counter bugs on the Social tab and banner layout across screen sizes and RTL.

### Changed

- Rebranded fork metadata and updated links to the Kinosaki repository.

---

Entries below use upstream Automail's version numbering (v10.x and earlier) and predate the Kinosaki fork. Some upstream tags are not individually listed because upstream did not document them.

## v10.0 [Unreleased]

### Changed

New API wrapper (synthtech)

## v9.99.82

### Changed

- Updated Japanese translation (fill in name here later)

## v9.99.78

### Fixed

- Fixed broken genres and tags table broken in v9.99.75

## v9.99.77

### Fixed

- Stopped pinned activities from carrying over to other profiles in some cases

## v9.99.76

### Added

- More Title Case aliases

## v9.99.75

### Changed

- Changed mobile tag voting, to work with the native site change
- Updated Portuguese translation. (samOAK)

### Removed

- Removed forum comment collapse, as that's now a native feature
- Removed tag descriptions when adding thats, as that's now a native feature

### Broken

- Genres and tags table accidentally affected by tag description change. Upgrade to v9.99.78

## v9.99.73

### Fixed

- Fixed Safari compatibility lost in v9.99.72

## v9.99.72

### Changed

- Better Anime-Planet list import (nzoba)

### Fixed

- Fixed a bug where some tag descriptions failed to show (synthtech)

### Broken

- Safari compatibility accidentally lost. Use v9.99.73 or stay on v9.99.70

## v9.99.70

### Added

- Added Spanish translation. (MrJako2001)
- Added English "short" translation.
- Added a very basic notification interface and activity viewer to the terms feed.
- Extended translation now also applies to feeds.

### Changed

- Translator credits now visible on the settings page

### Fixed

- Green manga titles for relative URLs. (nfitzen)
- Missing standalone "dropped" translation keys added

## v9.99.69

### Added

- More translation keys, especially for the forum and menus.

### Changed

- Updated Portuguese translation. (samOAK)

### Removed

- Removed the unfinished Yiffdog watchdog query.

## v9.99.67

### Changed

- Many internal site links now load faster as they no longer require a page reload
- Clickable activity history now assumes UTC as a temporary workaround for JST no longer being the standard

## v9.99.66

### Fixed

- Translation errors for English and Norwegian cleaned up

## v9.99.65

### Fixed

- Vertical navbar accidentally activating part of the green manga module. The two should now be fully independent

## v9.99.64

### Added

- Added support for the new rewatched and reread activity types in the feeds

### Fixed

- Better parsing of MAL recommendations (synthtech)
- Stopped banner download links from sometimes appear on the wrong page

## v9.99.63 

### Added

- Added support for the new data change notifications

### Fixed

- Made custom CSS work for private profiles

## v9.99.62

## v9.99.61

### Added

- Added expanded like view of forum likes (synthtech)
- More short romaji aliases

## v9.99.60

## v9.99.59

### Removed

- Firefox addon no longer published on the mozilla addons page due to loss of account. You can still install the addon from releases on Github or build it from source.


## Ancient

- Renamed the project from Aniscripts

## Prehistoric

- Made a script that improves the notification page. Supplements a userstyle for version 3 of the Anilist UI.
