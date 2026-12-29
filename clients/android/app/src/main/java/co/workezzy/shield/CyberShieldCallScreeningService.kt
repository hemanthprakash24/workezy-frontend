package co.workezzy.shield

import android.os.Build
import android.telecom.Call
import android.telecom.CallScreeningService

class CyberShieldCallScreeningService : CallScreeningService() {
    override fun onScreenCall(callDetails: Call.Details) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
        val number = callDetails.handle?.schemeSpecificPart ?: ""
        val verdict = RuleStore.classifyCaller(this, number)
        val isScam = verdict == RuleStore.CallerVerdict.KNOWN_SCAM
        val response = CallResponse.Builder()
            .setDisallowCall(isScam)
            .setRejectCall(isScam)
            .setSkipNotification(false)
            .build()
        respondToCall(callDetails, response)
    }
}
