# Android builds

Bloom's Android app is built locally with Gradle. `android/` is generated
(and git-ignored): always regenerate it with `--clean`.

## One-time setup

- **JDK 17** (React Native 0.81 needs 17): `brew install openjdk@17`
- **Android SDK** in `~/Library/Android/sdk` (platform 36, build-tools 36,
  NDK 27.1.12297006). Android Studio installs these, or `sdkmanager`.
- **Upload key** — run this yourself in Terminal; it asks for a password and
  writes nothing into the repo:

  ```bash
  bash scripts/android-upload-key.sh
  ```

  It creates `~/.bloom/bloom-upload.jks` and adds the `BLOOM_UPLOAD_*`
  settings to `~/.gradle/gradle.properties`. Back up the key file and its
  password. Without it, release builds are signed with the debug key: fine
  for installing on a phone, refused by Google Play.

## Build

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export ANDROID_HOME=~/Library/Android/sdk
npx expo prebuild -p android --clean
cd android
./gradlew :app:assembleRelease :app:bundleRelease
```

- APK (install directly on a phone): `android/app/build/outputs/apk/release/app-release.apk`
- AAB (upload to Google Play): `android/app/build/outputs/bundle/release/app-release.aab`

If Gradle fails with "No route to host" while downloading, Java is trying
IPv6: add `JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true`.

Before each Play upload, raise `android.versionCode` in `app.json`.

## Google Play

1. Create the app in the Play Console (package `com.healthbloom.app`; the iPhone app stays `com.sarbah.bloom`) and turn
   on **Play App Signing** (the default): Google keeps the app signing key,
   your upload key only proves uploads are yours.
2. Upload the AAB to **Internal testing** first.
3. Fill in Data safety (health data, collected only with consent, never
   sold or shared for ads), the content rating, and the privacy policy URL.

## What's different on Android

- No home screen widget, Apple Health, Siri/Shortcuts or app icon menu yet.
- Bloom Assistant answers from Bloom's articles (no on-device model).
- Sign in with Apple is iOS only; Google sign-in needs the web client ID.
