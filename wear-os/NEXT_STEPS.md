# Wear OS (Kotlin + Jetpack Compose for Wear) — Next Steps

Companion watch app. Receives prayer schedules from the phone (Flutter app), displays tiles/watch faces, fires local notifications, and lets the user log prayers/tasbeeh on the wrist.

## 0. Install prerequisites

- [ ] Android Studio (Hedgehog or newer)
- [ ] JDK 17
- [ ] Android SDK 34+ with Wear OS system images
- [ ] Create a Wear OS AVD (round, small round, and square variants for testing)

## 1. Scaffold the module

In Android Studio: **New Project → Wear OS → Empty Wear App**, then move the generated project into this folder. Or from CLI:

```bash
# Generate a standalone Wear OS project, then copy into wear-os/
```

Target config:
- `minSdk = 30` (Wear OS 3)
- `targetSdk = 34`
- Kotlin, Jetpack Compose for Wear
- Standalone app (works without phone), but pairs with the Flutter app via Data Layer API

## 2. Base dependencies (`libs.versions.toml` / `build.gradle.kts`)

- `androidx.wear.compose:compose-material`
- `androidx.wear.compose:compose-navigation`
- `androidx.wear.tiles:tiles` + `tiles-material`
- `androidx.wear.watchface:watchface-complications-data-source-ktx`
- `androidx.wear:wear-input`
- `com.google.android.gms:play-services-wearable` — Data Layer API (phone bridge)
- `androidx.work:work-runtime-ktx` — WorkManager for periodic refresh
- `androidx.datastore:datastore-preferences` — settings + cached schedule
- `com.batoulapps.adhan:adhan` — offline prayer time math (mirror of server lib)
- `com.google.android.horologist:horologist-compose-layout` (optional, nice defaults)

## 3. Backend integration

The watch does **not** talk to NestJS directly — the phone owns auth. Flow:
1. Phone fetches `GET /prayer-times` for today
2. Phone pushes payload to watch via Data Layer API (`DataClient.putDataItem("/prayer-schedule")`)
3. Watch caches in DataStore, schedules local notifications via AlarmManager
4. When the phone is unreachable, watch computes prayer times locally with `adhan` lib

If you later want the watch to talk to backend directly (standalone watch, no phone nearby), reuse the same Firebase ID token flow the phone uses.

## 4. Features to implement

| # | Feature | How |
|---|---|---|
| 1 | Show today's schedule | Compose screen reading DataStore |
| 2 | Countdown to next prayer | `TimeText` + `remember`ed ticker |
| 3 | Rich notifications | `NotificationCompat` with `Notification.CATEGORY_ALARM`, custom vibration pattern from prefs |
| 4 | Custom watch face | Separate `WatchFaceService` module — next prayer + remaining time complication |
| 5 | Qibla compass | `SensorManager` (rotation vector) + heading math using cached Qibla bearing from phone |
| 6 | Prayer log tap | Log via Data Layer → phone forwards to `POST /prayer-logs` |
| 7 | Friday + Al-Kahf reminders | Backend FCM → phone → forward via Data Layer, or scheduled locally from received flag |
| 8 | Tasbeeh counter | Standalone screen, uses side button / rotary input; syncs via Data Layer |
| 9 | Morning/Evening Azkar | Scrollable list; content cached from phone |
| 10 | Ramadan mode | UI variant showing Suhoor countdown / Iftar countdown |
| 11 | Silent-mode automation | Request `NotificationManager.INTERRUPTION_FILTER_PRIORITY` around each prayer window |

## 5. Suggested module layout

```
wear-os/
  app/
    src/main/
      java/com/yourorg/prayer/wear/
        MainActivity.kt
        presentation/
          navigation/
          screens/
            home/            # next prayer + countdown
            schedule/
            qibla/
            tasbeeh/
            azkar/
            settings/
        data/
          bridge/            # Data Layer client (phone sync)
          local/             # DataStore + cached schedule
          prayer/            # adhan wrapper for offline math
        service/
          PrayerAlarmScheduler.kt
          PrayerNotificationBuilder.kt
          SilentModeController.kt
      res/
      AndroidManifest.xml
  tiles/                     # separate Tile service
  watchface/                 # separate WatchFaceService
```

## 6. Notifications, alarms, and Doze

- Use `AlarmManager.setExactAndAllowWhileIdle` for prayer notifications — schedule the next 24 h at a time, refresh via WorkManager `PeriodicWorkRequest`
- Request `SCHEDULE_EXACT_ALARM` permission on Android 12+
- Foreground service is not needed for one-shot alarms
- Vibration patterns come from `User.prayerPrefs` (fetched by phone, mirrored to watch)

## 7. Watch face

Build as a separate `com.google.android.wearable:watchface` service. Show:
- Time (large)
- Next prayer name + remaining time (complication data source)
- Optional Hijri date

## 8. Manual test checklist (when the app is ready)

- [ ] Runs standalone (airplane mode on phone)
- [ ] Pairs with phone, receives schedule via Data Layer
- [ ] Fires notification within a minute of prayer time
- [ ] Vibration pattern respects per-prayer settings
- [ ] Silent mode toggles DND correctly
- [ ] Battery: measured drain over 24 h vs baseline

## Open decisions to revisit

- Which watch face style (analog vs digital) — likely both, ship one first
- Whether the tasbeeh counter uses rotary crown vs touch (rotary feels better on Wear 3)
