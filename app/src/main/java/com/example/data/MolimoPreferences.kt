package com.example.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.molimoDataStore by preferencesDataStore(name = "molimo_prefs")

class MolimoPreferences(private val context: Context) {
    private object Keys {
        val SAVE_SLOTS = stringPreferencesKey("molimo_save_slots_v2")
        val ACTIVE_SLOT = intPreferencesKey("molimo_active_slot_v2")
        val CTRL_DEADZONE = floatPreferencesKey("ctrl_deadzone")
        val CTRL_SENSITIVITY = floatPreferencesKey("ctrl_sensitivity")
        val CTRL_VIBRATION = booleanPreferencesKey("ctrl_vibration")
        val AUDIO_MASTER = intPreferencesKey("audio_master")
        val AUDIO_MUSIC = intPreferencesKey("audio_music")
        val AUDIO_SFX = intPreferencesKey("audio_sfx")
        val AUDIO_UI = intPreferencesKey("audio_ui")
        val DISP_RES = stringPreferencesKey("disp_res")
        val DISP_MODE = stringPreferencesKey("disp_mode")
        val DISP_VSYNC = booleanPreferencesKey("disp_vsync")
    }

    val saveSlotsFlow: Flow<List<SaveSlotData>> = context.molimoDataStore.data.map { prefs ->
        val raw = prefs[Keys.SAVE_SLOTS] ?: return@map MolimoCatalog.DEFAULT_SAVE_SLOTS
        parseSaveSlots(raw)
    }

    val activeSlotFlow: Flow<Int> = context.molimoDataStore.data.map { prefs ->
        (prefs[Keys.ACTIVE_SLOT] ?: 1).coerceIn(1, 4)
    }

    val settingsFlow: Flow<MolimoSettingsState> = context.molimoDataStore.data.map { prefs ->
        val resName = prefs[Keys.DISP_RES]
        val modeName = prefs[Keys.DISP_MODE]
        MolimoSettingsState(
            control = ControlSettings(
                deadzone = prefs[Keys.CTRL_DEADZONE] ?: 0.15f,
                sensitivity = prefs[Keys.CTRL_SENSITIVITY] ?: 1.0f,
                vibration = prefs[Keys.CTRL_VIBRATION] ?: true
            ),
            audio = AudioSettings(
                masterVolume = prefs[Keys.AUDIO_MASTER] ?: 85,
                musicVolume = prefs[Keys.AUDIO_MUSIC] ?: 75,
                sfxVolume = prefs[Keys.AUDIO_SFX] ?: 85,
                uiVolume = prefs[Keys.AUDIO_UI] ?: 85
            ),
            display = DisplaySettings(
                resolution = DisplayResolution.entries.firstOrNull { it.name == resName } ?: DisplayResolution.FHD,
                displayMode = DisplayMode.entries.firstOrNull { it.name == modeName } ?: DisplayMode.FULLSCREEN,
                vSync = prefs[Keys.DISP_VSYNC] ?: true
            )
        )
    }

    suspend fun persistSaveSlots(slots: List<SaveSlotData>) {
        val arr = JSONArray()
        slots.forEach { slot ->
            val obj = JSONObject().apply {
                put("slotId", slot.slotId)
                put("isOccupied", slot.isOccupied)
                put("playerName", slot.playerName)
                put("currentLevelDisplayName", slot.currentLevelDisplayName)
                put("playtimeSeconds", slot.playtimeSeconds)
                put("lastSavedIso", slot.lastSavedIso)
                put("progressPercent", slot.progressPercent)
                put("aurumBalance", slot.aurumBalance)
            }
            arr.put(obj)
        }
        context.molimoDataStore.edit { prefs ->
            prefs[Keys.SAVE_SLOTS] = arr.toString()
        }
    }

    suspend fun persistActiveSlot(slotId: Int) {
        context.molimoDataStore.edit { prefs ->
            prefs[Keys.ACTIVE_SLOT] = slotId.coerceIn(1, 4)
        }
    }

    suspend fun persistSettings(settings: MolimoSettingsState) {
        context.molimoDataStore.edit { prefs ->
            prefs[Keys.CTRL_DEADZONE] = settings.control.deadzone
            prefs[Keys.CTRL_SENSITIVITY] = settings.control.sensitivity
            prefs[Keys.CTRL_VIBRATION] = settings.control.vibration
            prefs[Keys.AUDIO_MASTER] = settings.audio.masterVolume
            prefs[Keys.AUDIO_MUSIC] = settings.audio.musicVolume
            prefs[Keys.AUDIO_SFX] = settings.audio.sfxVolume
            prefs[Keys.AUDIO_UI] = settings.audio.uiVolume
            prefs[Keys.DISP_RES] = settings.display.resolution.name
            prefs[Keys.DISP_MODE] = settings.display.displayMode.name
            prefs[Keys.DISP_VSYNC] = settings.display.vSync
        }
    }

    private fun parseSaveSlots(raw: String): List<SaveSlotData> {
        return try {
            val arr = JSONArray(raw)
            if (arr.length() != 4) return MolimoCatalog.DEFAULT_SAVE_SLOTS
            (0 until 4).map { i ->
                val obj = arr.getJSONObject(i)
                SaveSlotData(
                    slotId = obj.optInt("slotId", i + 1).coerceIn(1, 4),
                    isOccupied = obj.optBoolean("isOccupied", false),
                    playerName = obj.optString("playerName", ""),
                    currentLevelDisplayName = obj.optString("currentLevelDisplayName", "Santuário Exterior de Solis"),
                    playtimeSeconds = obj.optInt("playtimeSeconds", 0),
                    lastSavedIso = obj.optString("lastSavedIso", ""),
                    progressPercent = obj.optInt("progressPercent", 0),
                    aurumBalance = obj.optInt("aurumBalance", 0)
                )
            }
        } catch (_: Exception) {
            MolimoCatalog.DEFAULT_SAVE_SLOTS
        }
    }
}
