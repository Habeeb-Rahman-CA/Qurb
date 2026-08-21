# Apple Watch (SwiftUI + WatchKit) — Next Steps

Companion watch app for watchOS. Receives prayer schedules from the phone (Flutter/iOS app), shows widgets/complications, fires local notifications, and lets the user log prayers/tasbeeh on the wrist.

**This module can only be built on macOS with Xcode. Nothing here builds on Windows.**

## 0. Install prerequisites (on a Mac)

- [ ] macOS Ventura or newer
- [ ] Xcode 15+ with watchOS 10 SDK
- [ ] Apple Developer account (needed for real-device testing and TestFlight)
- [ ] CocoaPods **only if** Firebase pods used natively — otherwise SwiftPM is enough

## 1. Scaffold the app

In Xcode: **File → New → Project → watchOS → App**.
- Product name: `PrayerReminder`
- Interface: SwiftUI
- Language: Swift
- "Include Companion iOS App": **No** (the Flutter app is the companion)
- Bundle identifier: match the Flutter iOS app's bundle ID + `.watchkitapp`
- Save the generated project into this `apple-watch/` folder

## 2. Base dependencies

Prefer Swift Package Manager for everything:
- `Adhan-Swift` — offline prayer time math (mirror of the server lib)
- `swift-collections` — ordered dicts
- (Optional) `Firebase iOS SDK` — only if the watch talks to backend directly; otherwise the phone owns Firebase

Built-in frameworks to use:
- `SwiftUI`, `WatchKit`
- `WatchConnectivity` — phone ↔ watch bridge
- `UserNotifications` — local notifications
- `CoreMotion` + `CoreLocation` — Qibla heading (watchOS has `CLLocationManager.heading` on Series 5+)
- `WidgetKit` + `ClockKit` — complications for the watch face
- `HealthKit`? no — not needed
- `Intents` — voice/Siri suggestions

## 3. Backend integration model

Same as Wear OS: the **phone owns auth and the backend connection**. Flow:
1. iOS app calls `GET /prayer-times` for today
2. Sends payload to watch via `WCSession.transferUserInfo` (or `sendMessage` when reachable)
3. Watch persists via a small JSON file in the shared App Group
4. When phone is offline/unreachable: watch computes prayer times with `Adhan-Swift`

If you later ship a standalone watch build, use `URLSession` with the Firebase ID token from `Auth.auth().currentUser?.getIDToken()`.

## 4. Features to implement

| # | Feature | How |
|---|---|---|
| 1 | Show today's schedule | SwiftUI `List` reading the cached payload |
| 2 | Countdown to next prayer | `TimelineView(.periodic(from:by:))` |
| 3 | Rich notifications | `UNNotificationCategory` with actions ("Mark prayed", "Snooze"), custom sound bundled in the app |
| 4 | Custom watch face | `WidgetKit` complication family (`.accessoryCircular`, `.accessoryCorner`, `.accessoryRectangular`) showing next prayer + remaining time |
| 5 | Qibla compass | `CLLocationManager.startUpdatingHeading()` + cached Qibla bearing from phone |
| 6 | Prayer log tap | On watch button tap: enqueue log → `WCSession.transferUserInfo` → iOS forwards to `POST /prayer-logs` |
| 7 | Friday + Al-Kahf reminders | Server FCM → iOS → forward to watch, or scheduled locally on watch |
| 8 | Tasbeeh counter | `DigitalCrownRotation` for count-up; syncs via `WCSession` |
| 9 | Morning/Evening Azkar | Paged `TabView` (`.tabViewStyle(.page)`); content cached from phone |
| 10 | Ramadan mode | UI variant with Suhoor / Iftar countdown |
| 11 | Silent-mode automation | Not really possible on watchOS (no DND API for third-party apps). Best effort: haptic-only notifications during prayer window |

## 5. Suggested Xcode target layout

```
apple-watch/
  PrayerReminder Watch App/
    PrayerReminderApp.swift
    Views/
      HomeView.swift            # next prayer + countdown
      ScheduleView.swift
      QiblaView.swift
      TasbeehView.swift
      AzkarView.swift
      SettingsView.swift
    Model/
      PrayerSchedule.swift
      PrayerPreferences.swift
    Services/
      WatchConnectivityBridge.swift
      NotificationScheduler.swift
      QiblaCalculator.swift
      OfflinePrayerTimes.swift   # Adhan-Swift wrapper
    Complications/
      NextPrayerComplication.swift
    Assets.xcassets
    Info.plist
  PrayerReminder WidgetExtension/  # complications live here (WidgetKit)
```

## 6. Notifications and background

- Register categories at launch with tap actions
- Schedule up to 64 pending `UNCalendarNotificationTrigger` — the watch can hold ~64 pending
- Refresh nightly via `WKApplicationRefreshBackgroundTask`
- Complications use `WidgetKit` timelines — provide up to 100 entries (24 h worth) per refresh

## 7. Info.plist keys you'll need

- `NSLocationWhenInUseUsageDescription` — Qibla + optional standalone location
- `NSMotionUsageDescription` — compass
- `NSHealthShareUsageDescription` — only if you add fasting tracking later
- `WKBackgroundModes` — `remote-notification` if using FCM
- `NSSupportsLiveActivities` — Yes (for Dynamic Island / Live Activity of countdown, optional)

## 8. Manual test checklist (when the app is ready)

- [ ] Installs from paired iPhone, launches on watch
- [ ] Receives schedule from iPhone within a few seconds of a manual sync
- [ ] Fires notification within a minute of prayer time (haptic + sound)
- [ ] Complication updates on the watch face at least every 15 min
- [ ] Qibla arrow rotates smoothly when the watch turns
- [ ] Tasbeeh count sync survives Force Quit on watch
- [ ] Airplane mode: cached schedule + `Adhan-Swift` fallback still work

## Open decisions to revisit

- Whether to ship a standalone watch build (needs its own Firebase config + APNs entitlement) or stay phone-tethered for v1
- Complication styles to ship first (start with `.accessoryCircular` + `.accessoryRectangular`)
- Whether to add Live Activities on the paired iPhone lock screen (Dynamic Island countdown to next prayer)
