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
