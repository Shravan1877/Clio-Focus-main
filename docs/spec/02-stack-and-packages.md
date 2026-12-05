# Cliocus spec · part 02 · stack and packages

## 2. Stack and packages

| Part | Choice |
|---|---|
| Framework | Expo (latest SDK), React Native, TypeScript strict |
| Routing | expo-router (file-based, in `app/`) |
| State | zustand |
| Database | expo-sqlite (async API: `openDatabaseAsync`, `execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`) |
| Notifications | expo-notifications (local only) |
| Animation (Clio) | lottie-react-native, playing the Lottie JSON copies of the `.lottie` files, inside `ClioStage` (`docs/spec/07-clio.md`) |
| Animation (UI) | React Native's built-in `Animated` API, `useNativeDriver: true` |
| Drawing | react-native-svg (glow, ground oval, motion lines) |
| Icons | lucide-react-native |
| Font | Nunito via @expo-google-fonts/nunito |
| Other Expo packages | expo-dev-client, expo-build-properties, expo-keep-awake, expo-haptics, expo-audio, expo-file-system, expo-sharing, expo-document-picker |
| Date picker | @react-native-community/datetimepicker |
| Native code | One local Expo module: `modules/screen-state` (Kotlin, Android only) |
| Tests | jest-expo + jest |
| Builds | EAS Build, `development` profile, Android APK |

Not allowed: Rive, Reanimated (don't import it even though the template ships it), any UI kit, any state library other than zustand, any analytics or ads SDK.

Android: `targetSdkVersion` must be 36 or higher (Google Play rule since 31 Aug 2026). Set it with expo-build-properties (`docs/spec/15-notifications.md`).
