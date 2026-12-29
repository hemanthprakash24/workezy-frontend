package co.workezzy.shield

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.nio.ByteBuffer
import kotlin.concurrent.thread

class CyberShieldVpnService : VpnService() {
    private var vpnInterface: ParcelFileDescriptor? = null
    @Volatile private var running = false

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "STOP") {
            stopVpn()
            return START_NOT_STICKY
        }
        startForegroundNotification()
        startVpn()
        return START_STICKY
    }

    private fun startForegroundNotification() {
        val channelId = "cybershield_vpn"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(
                NotificationChannel(channelId, "CyberShield DNS Firewall", NotificationManager.IMPORTANCE_LOW)
            )
            val notification = Notification.Builder(this, channelId)
                .setContentTitle("Workezzy CyberShield Active")
                .setContentText("DNS domain blocking firewall is running")
                .setSmallIcon(android.R.drawable.ic_lock_lock)
                .build()
            startForeground(1930, notification)
        }
    }

    private fun startVpn() {
        if (running) return
        val builder = Builder()
            .setSession("Workezzy CyberShield DNS Firewall")
            .addAddress("10.193.0.2", 32)
            .addRoute("10.193.0.1", 32)
            .addDnsServer("10.193.0.1")
            .setMtu(1500)

        vpnInterface = builder.establish() ?: return
        running = true

        thread(name = "CyberShield-VPN-DNS") {
            val fd = vpnInterface ?: return@thread
            val input = FileInputStream(fd.fileDescriptor)
            val output = FileOutputStream(fd.fileDescriptor)
            val buffer = ByteArray(32767)
            while (running) {
                val len = runCatching { input.read(buffer) }.getOrDefault(-1)
                if (len <= 0) break
                handlePacket(buffer, len, output)
            }
        }
    }

    private fun handlePacket(pkt: ByteArray, len: Int, output: FileOutputStream) {
        if (len < 28) return
        val version = (pkt[0].toInt() ushr 4) and 0x0F
        if (version != 4) return
        val ihl = (pkt[0].toInt() and 0x0F) * 4
        val proto = pkt[9].toInt() and 0xFF
        if (proto != 17 || len < ihl + 8) return // UDP only (DNS)
        val dstPort = ((pkt[ihl + 2].toInt() and 0xFF) shl 8) or (pkt[ihl + 3].toInt() and 0xFF)
        if (dstPort != 53) return

        val dnsOffset = ihl + 8
        val dnsLen = len - dnsOffset
        if (dnsLen < 12) return

        val domain = extractDnsQueryDomain(pkt, dnsOffset + 12, len)
        if (domain != null && RuleStore.isDomainBlocked(this, domain)) {
            RuleStore.incrementBlockedCount(this)
            val nx = buildNxDomainResponse(pkt, len, ihl, dnsOffset)
            runCatching { output.write(nx) }
            return
        }

        // Forward safe DNS query to upstream 1.1.1.1 via protected socket
        runCatching {
            DatagramSocket().use { sock ->
                protect(sock)
                sock.soTimeout = 3000
                val query = pkt.copyOfRange(dnsOffset, len)
                sock.send(DatagramPacket(query, query.size, InetAddress.getByName("1.1.1.1"), 53))
                val respBuf = ByteArray(4096)
                val respPkt = DatagramPacket(respBuf, respBuf.size)
                sock.receive(respPkt)
                val ipResp = wrapUdpIpResponse(pkt, ihl, respBuf, respPkt.length)
                output.write(ipResp)
            }
        }
    }

    private fun extractDnsQueryDomain(pkt: ByteArray, start: Int, end: Int): String? {
        val sb = StringBuilder()
        var idx = start
        while (idx < end) {
            val labelLen = pkt[idx].toInt() and 0xFF
            if (labelLen == 0) break
            idx++
            if (idx + labelLen > end) return null
            if (sb.isNotEmpty()) sb.append('.')
            sb.append(String(pkt, idx, labelLen, Charsets.US_ASCII))
            idx += labelLen
        }
        return sb.toString().takeIf { it.isNotEmpty() }
    }

    private fun buildNxDomainResponse(req: ByteArray, len: Int, ihl: Int, dnsOffset: Int): ByteArray {
        val dnsPayload = req.copyOfRange(dnsOffset, len)
        dnsPayload[2] = (dnsPayload[2].toInt() or 0x80).toByte() // QR = 1 (Response)
        dnsPayload[3] = ((dnsPayload[3].toInt() and 0xF0) or 0x03).toByte() // RCODE = 3 (NXDOMAIN)
        return wrapUdpIpResponse(req, ihl, dnsPayload, dnsPayload.size)
    }

    private fun wrapUdpIpResponse(req: ByteArray, ihl: Int, dnsPayload: ByteArray, dnsLen: Int): ByteArray {
        val totalLen = 20 + 8 + dnsLen
        val out = ByteBuffer.allocate(totalLen)
        // IPv4 header (swap src/dst)
        out.put(0x45.toByte())
        out.put(0x00.toByte())
        out.putShort(totalLen.toShort())
        out.putShort(0)
        out.putShort(0)
        out.put(64.toByte())
        out.put(17.toByte()) // UDP
        out.putShort(0) // checksum filled below
        out.put(req, 16, 4) // new src = old dst
        out.put(req, 12, 4) // new dst = old src
        // UDP header (swap ports)
        out.put(req, ihl + 2, 2)
        out.put(req, ihl, 2)
        out.putShort((8 + dnsLen).toShort())
        out.putShort(0)
        out.put(dnsPayload, 0, dnsLen)
        val arr = out.array()
        var sum = 0
        for (i in 0 until 20 step 2) {
            sum += ((arr[i].toInt() and 0xFF) shl 8) or (arr[i + 1].toInt() and 0xFF)
        }
        while ((sum ushr 16) != 0) sum = (sum and 0xFFFF) + (sum ushr 16)
        val csum = sum.inv() and 0xFFFF
        arr[10] = (csum ushr 8).toByte()
        arr[11] = (csum and 0xFF).toByte()
        return arr
    }

    private fun stopVpn() {
        running = false
        runCatching { vpnInterface?.close() }
        vpnInterface = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        stopVpn()
        super.onDestroy()
    }
}
