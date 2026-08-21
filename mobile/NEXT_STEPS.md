# Mobile (Flutter) — Next Steps

Companion app for Android + iOS. Manages settings, auth, sync, and advanced config; the watches just display prayer info and fire local notifications.

## 0. Install prerequisites

- [ ] Flutter SDK (stable channel): https://docs.flutter.dev/get-started/install/windows
- [ ] Run `flutter doctor` — resolve every red X for Android + iOS toolchains
- [ ] Android Studio (for the Android emulator + SDK)
- [ ] Xcode (only on macOS — needed for iOS builds)

## 1. Scaffold the app

```bash
cd mobile
flutter create --org com.yourorg --project-name prayer_reminder --platforms=android,ios .
```

Then verify:

```bash
flutter run              # picks a device
flutter test
```

## 2. Base dependencies to add to `pubspec.yaml`

- **State/DI**: `flutter_riverpod` or `provider`
- **Networking**: `dio` + `retrofit` (or plain `http`)
- **Local DB**: `isar` (per project spec) — for offline prayer schedules + logs
- **Firebase**: `firebase_core`, `firebase_auth`, `cloud_firestore`, `firebase_messaging`
- **Location**: `geolocator`, `geocoding`
- **Sensors** (Qibla): `flutter_compass`
- **Notifications**: `flutter_local_notifications`, `timezone`
- **Maps** (mosque finder): `google_maps_flutter`
- **Watch bridge**: `watch_connectivity` (iOS ↔ watchOS), `wear_plus` (Android ↔ Wear OS)
- **Prayer math (offline)**: `adhan_dart` — mirrors the server's `adhan` npm lib

## 3. Firebase setup

- [ ] Create Firebase project → add Android app (upload `google-services.json` to `android/app/`)
- [ ] Add iOS app (upload `GoogleService-Info.plist` to `ios/Runner/`)
- [ ] Enable Email/Google/Apple sign-in in Firebase Auth
- [ ] Enable Cloud Messaging + generate APNs key for iOS

## 4. Backend integration

Base URL: whatever host runs the NestJS backend (dev: `http://10.0.2.2:3000/api` for Android emulator).
Every authenticated request must send `Authorization: Bearer <firebase-id-token>`.

Auth flow: sign in with Firebase → grab ID token → call `PATCH /users/me` once with `{ timezone, latitude, longitude, calcMethod }` after location permission.

## 5. Features to implement (mapped to backend endpoints)

| # | Feature | Backend endpoint(s) | Local-only |
|---|---|---|---|
| 1 | Auto prayer times (GPS or manual) | `GET /prayer-times` | Cache via Isar; fallback to `adhan_dart` when offline |
| 2 | Countdown to next prayer | `GET /prayer-times/next` | Compute locally between polls |
| 3 | Rich notifications + vibration | Preferences saved via `PATCH /users/me` → `prayerPrefs` JSON | Local notifications scheduled with `flutter_local_notifications` |
| 4 | Custom watch face | — | Wear OS + watchOS side |
| 5 | Qibla compass | `GET /qibla?lat&lng` | Combine with `flutter_compass` |
| 6 | Prayer history + streaks | `POST /prayer-logs`, `GET /prayer-logs`, `GET /prayer-logs/streaks` | Isar mirror for offline |
| 7 | Friday + Al-Kahf reminders | Server handles via `RemindersService` cron | Register FCM token via `POST /devices` |
| 8 | Tasbeeh counter | `POST/GET/PATCH/DELETE /tasbeeh` | Buffer offline, sync on reconnect |
| 9 | Morning/Evening Azkar | `GET /azkar/:period`, `POST /azkar/progress` | Cache content for offline |
| 10 | Ramadan mode | `GET /ramadan/times`, `GET /ramadan/status` | — |
| 11 | Mosque finder | `GET /mosques?lat&lng&radius` | Show pins on `google_maps_flutter` |
| 12 | Silent-mode automation | Prefs stored via `PATCH /users/me` (`silentModeEnabled/Start/EndOffset`) | Use `flutter_dnd` or platform channels for DND |
| 13 | Voice assistant | — | Android App Actions / iOS Siri Shortcuts (declare intents) |
| 14 | Weather for travellers | `GET /weather?lat&lng&units` | Cache last response |
| 15 | Offline storage + sync | All of the above | Isar as primary; Firestore optional for cross-device sync |

## 6. Wear OS / Apple Watch bridging

- [ ] On phone: after `GET /prayer-times`, push today's schedule to the paired watch via `wear_plus` (Android) or `watch_connectivity` (iOS)
- [ ] Watch schedules its own local notifications from the pushed payload
- [ ] Repeat push on user location change or day rollover

## 7. Suggested folder layout under `lib/`

```
lib/
  main.dart
  app/            # MaterialApp, routing, theme
  core/           # config, http client, auth interceptor, error handling
  features/
    auth/
    prayer_times/
    qibla/
    prayer_log/
    tasbeeh/
    azkar/
    ramadan/
    mosques/
    weather/
    settings/
  services/
    location_service.dart
    notification_service.dart
    watch_bridge_service.dart
    sync_service.dart
  data/
    api/          # generated retrofit clients
    local/        # Isar collections + repositories
```

## 8. Build + release checklist (later)

- [ ] Android: signing config, `applicationId`, ProGuard rules for `firebase_messaging`
- [ ] iOS: enable Background Modes → Remote notifications, add APNs entitlement
- [ ] Play Console + App Store Connect listings, screenshots, privacy policy

## Open decisions to revisit

- Firestore vs backend as source of truth for sync (currently backend authoritative; Firestore optional)
- Which auth providers to enable beyond Google (Apple sign-in is required for iOS if using any social login)
