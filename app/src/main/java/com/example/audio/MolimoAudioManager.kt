package com.example.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.SoundPool
import android.os.SystemClock
import com.example.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.sin

enum class UiAudioId {
    SELECT,
    ENTER,
    EXIT
}

/**
 * Strict 3-sound policy UI audio driver using SoundPool (UI_Select, UI_Enter, UI_Exit).
 * ZERO audio on UI transitions, Level transitions, or Loading screens.
 * Optional gentle desolate royal drone chord for Cutscene playback only.
 */
class MolimoAudioManager(context: Context) {
    private val soundPool: SoundPool
    private val selectId: Int
    private val enterId: Int
    private val exitId: Int

    @Volatile var masterVolume: Float = 0.85f
    @Volatile var uiVolume: Float = 0.85f
    @Volatile var isMuted: Boolean = false

    private var lastSelectMs: Long = 0L
    private var droneJob: Job? = null
    private val audioScope = CoroutineScope(Dispatchers.Default)

    init {
        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_GAME)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        soundPool = SoundPool.Builder()
            .setMaxStreams(4)
            .setAudioAttributes(attrs)
            .build()

        selectId = soundPool.load(context, R.raw.ui_select, 1)
        enterId = soundPool.load(context, R.raw.ui_enter, 1)
        exitId = soundPool.load(context, R.raw.ui_exit, 1)
    }

    fun configure(master: Float? = null, ui: Float? = null, muted: Boolean? = null) {
        master?.let { masterVolume = it.coerceIn(0f, 1f) }
        ui?.let { uiVolume = it.coerceIn(0f, 1f) }
        muted?.let { isMuted = it }
    }

    fun play(id: UiAudioId, gainMultiplier: Float = 1f) {
        if (isMuted) return
        val now = SystemClock.uptimeMillis()
        if (id == UiAudioId.SELECT) {
            if (now - lastSelectMs < 55L) return
            lastSelectMs = now
        }
        val finalVol = (masterVolume * uiVolume * gainMultiplier).coerceIn(0f, 1f)
        if (finalVol <= 0.001f) return

        val sampleId = when (id) {
            UiAudioId.SELECT -> selectId
            UiAudioId.ENTER -> enterId
            UiAudioId.EXIT -> exitId
        }
        soundPool.play(sampleId, finalVol, finalVol, 1, 0, 1.0f)
    }

    fun startCutsceneDrone(volumePercent: Int) {
        stopCutsceneDrone()
        val gain = ((volumePercent / 100f) * 0.055f).coerceIn(0f, 0.12f)
        if (gain <= 0.001f || isMuted) return

        droneJob = audioScope.launch {
            val sampleRate = 22050
            val minBuf = AudioTrack.getMinBufferSize(
                sampleRate,
                AudioFormat.CHANNEL_OUT_MONO,
                AudioFormat.ENCODING_PCM_16BIT
            ).coerceAtLeast(2048)

            val track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(minBuf)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()

            try {
                val buffer = ShortArray(1024)
                var sampleIndex = 0L
                val freqs = doubleArrayOf(73.42, 110.0, 174.61) // D2 + A2 + F3
                val weights = doubleArrayOf(0.45, 0.25, 0.25)
                track.play()
                while (isActive) {
                    val env = (sampleIndex.toDouble() / (sampleRate * 0.8)).coerceAtMost(1.0)
                    for (i in buffer.indices) {
                        val t = (sampleIndex + i).toDouble() / sampleRate
                        var s = 0.0
                        for (f in freqs.indices) {
                            s += sin(2.0 * PI * freqs[f] * t) * weights[f]
                        }
                        buffer[i] = (s * gain * env * Short.MAX_VALUE).toInt()
                            .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
                    }
                    sampleIndex += buffer.size
                    track.write(buffer, 0, buffer.size)
                }
            } catch (_: Exception) {
                // Ignore AudioTrack interruptions cleanly
            } finally {
                try {
                    track.stop()
                    track.release()
                } catch (_: Exception) {
                }
            }
        }
    }

    fun stopCutsceneDrone() {
        droneJob?.cancel()
        droneJob = null
    }

    fun release() {
        stopCutsceneDrone()
        soundPool.release()
    }
}
