package co.workezzy.shield

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.VpnService

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val prefs = context.getSharedPreferences("cybershield_auth", Context.MODE_PRIVATE)
        val vpnWanted = prefs.getBoolean("vpnEnabled", false)
        val activeEntitlement = prefs.getString("entitlement", "") == "ACTIVE"
        if (vpnWanted && activeEntitlement && VpnService.prepare(context) == null) {
            context.startForegroundService(Intent(context, CyberShieldVpnService::class.java))
        }
    }
}
