# Cliocus spec · part 12 · leave detection

## 12. Leave detection

### 12.1 Native module `modules/screen-state`

Created with `npx create-expo-module@latest --local screen-state` (answer prompts with defaults; package `expo.modules.screenstate`). Replace the generated Kotlin module with:

```kotlin
package expo.modules.screenstate

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.PowerManager
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenStateModule : Module() {
  private var lastScreenOffAt: Double? = null
  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("ScreenState")

    OnCreate {
      val ctx = appContext.reactContext ?: return@OnCreate
      val r = object : BroadcastReceiver() {
        override fun onReceive(c: Context?, intent: Intent?) {
          if (intent?.action == Intent.ACTION_SCREEN_OFF) lastScreenOffAt = System.currentTimeMillis().toDouble()
        }
      }
      ContextCompat.registerReceiver(ctx, r, IntentFilter(Intent.ACTION_SCREEN_OFF), ContextCompat.RECEIVER_NOT_EXPORTED)
      receiver = r
    }

    OnDestroy {
      val ctx = appContext.reactContext
      receiver?.let { r -> try { ctx?.unregisterReceiver(r) } catch (_: Exception) {} }
      receiver = null
    }

    Function("isInteractive") {
      val pm = appContext.reactContext?.getSystemService(Context.POWER_SERVICE) as? PowerManager
      pm?.isInteractive ?: true
    }

    Function("lastScreenOffAt") { lastScreenOffAt }
  }
}
```

TypeScript side `modules/screen-state/index.ts` exports `isInteractive(): boolean` and `lastScreenOffAt(): number | null`, and on non-Android platforms returns `true` / `null` without touching native code. Delete any generated view component, web file and example event code from the module.

### 12.2 Classifier (`src/core/leave.ts`, pure)

```ts
export function isLock(o: { platform: string; interactive: boolean; screenOffAt: number | null; bgAt: number }) {
  if (o.platform !== 'android') return true;           // iOS: never roast until an iOS module exists
  if (!o.interactive) return true;
  return o.screenOffAt !== null && Math.abs(o.screenOffAt - o.bgAt) <= LOCK_WINDOW_MS;
}
```

### 12.3 AppState wiring (`src/services/appState.ts`, started once in `_layout.tsx`)

```
on 'background':
  if store.t.phase !== 'focus' or paused → return
  bgAt = Date.now()
  pendingCheck = setTimeout(() => {
    if !isLock({ platform: Platform.OS, interactive: isInteractive(), screenOffAt: lastScreenOffAt(), bgAt })
      store.markLeft(bgAt)
  }, LEAVE_CHECK_DELAY_MS)
on 'active':
  clearTimeout(pendingCheck)
  store.handleReturn(Date.now())
```
Rest phases and paused focus never count as leaving.
