# Cliocus spec · part 19 · app config

## 19. App config

`app.json` (merge into the generated one):
```json
{
  "expo": {
    "name": "cliocus",
    "slug": "cliocus",
    "scheme": "cliocus",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "automatic",
    "android": {
      "package": "cliocus.cliona.app",
      "allowBackup": true,
      "adaptiveIcon": { "backgroundColor": "#F5F1E8" }
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-notifications",
      ["expo-build-properties", { "android": { "targetSdkVersion": 36, "compileSdkVersion": 37 } }],
      ["@react-native-community/datetimepicker"]
    ]
  }
}
```
Keep any other plugins the template already lists. `android.package` is `cliocus.cliona.app` (decided by Sravan, permanent once uploaded to Play). Do not change it.

`eas.json`:
```json
{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal", "android": { "buildType": "apk" } },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "android": { "buildType": "app-bundle" } }
  }
}
```

`package.json` scripts: `"start": "expo start --dev-client --tunnel"`, `"test": "jest --passWithNoTests"`, `"typecheck": "tsc --noEmit"`. Jest: `"jest": { "preset": "jest-expo" }`.
