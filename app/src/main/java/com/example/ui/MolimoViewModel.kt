package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.audio.MolimoAudioManager
import com.example.audio.UiAudioId
import com.example.data.MolimoCatalog
import com.example.data.MolimoPreferences
import com.example.data.MolimoSettingsState
import com.example.data.SaveSlotData
import com.example.data.SectionView
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.Instant

data class MolimoUiState(
    val activeView: SectionView = SectionView.MAIN_MENU,
    val saveSlots: List<SaveSlotData> = MolimoCatalog.DEFAULT_SAVE_SLOTS,
    val activeSlotId: Int = 1,
    val settings: MolimoSettingsState = MolimoCatalog.DEFAULT_SETTINGS,
    val showGrid: Boolean = false,
    val showVeins: Boolean = true,
    val reviewModalOpen: Boolean = false,
    val approvedPillars: Map<String, Boolean> = mapOf(
        "hud" to true,
        "inventory" to true,
        "equipment" to true,
        "shop" to true,
        "palette" to true,
        "borders" to true
    ),
    val soundKitMuted: Boolean = false
) {
    val activeSlot: SaveSlotData
        get() = saveSlots.firstOrNull { it.slotId == activeSlotId } ?: saveSlots.first()
    val sessionPlayerName: String
        get() = if (activeSlot.isOccupied) activeSlot.playerName else ""
    val sessionHasSave: Boolean
        get() = saveSlots.any { it.isOccupied }
}

class MolimoViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = MolimoPreferences(application.applicationContext)
    val audio = MolimoAudioManager(application.applicationContext)

    private val _uiState = MutableStateFlow(MolimoUiState())
    val uiState: StateFlow<MolimoUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            prefs.saveSlotsFlow.collect { slots ->
                _uiState.update { it.copy(saveSlots = slots) }
            }
        }
        viewModelScope.launch {
            prefs.activeSlotFlow.collect { slotId ->
                _uiState.update { it.copy(activeSlotId = slotId) }
            }
        }
        viewModelScope.launch {
            prefs.settingsFlow.collect { settings ->
                _uiState.update { it.copy(settings = settings) }
                audio.configure(
                    master = settings.audio.masterVolume / 100f,
                    ui = settings.audio.uiVolume / 100f
                )
            }
        }
    }

    fun selectView(view: SectionView) {
        _uiState.update { it.copy(activeView = view) }
    }

    fun toggleVeins() {
        _uiState.update { it.copy(showVeins = !it.showVeins) }
    }

    fun toggleGrid() {
        _uiState.update { it.copy(showGrid = !it.showGrid) }
    }

    fun setReviewModalOpen(open: Boolean) {
        _uiState.update { it.copy(reviewModalOpen = open) }
    }

    fun togglePillar(key: String) {
        _uiState.update { state ->
            val current = state.approvedPillars[key] ?: false
            state.copy(approvedPillars = state.approvedPillars + (key to !current))
        }
    }

    fun setActiveSlot(slotId: Int) {
        val safe = slotId.coerceIn(1, 4)
        _uiState.update { it.copy(activeSlotId = safe) }
        viewModelScope.launch { prefs.persistActiveSlot(safe) }
    }

    fun saveIntoSlot(playerName: String, targetSlotId: Int = _uiState.value.activeSlotId) {
        val cleanName = playerName.trim()
        val nowIso = Instant.now().toString()
        val updated = _uiState.value.saveSlots.map { slot ->
            if (slot.slotId == targetSlotId) {
                SaveSlotData(
                    slotId = targetSlotId,
                    isOccupied = true,
                    playerName = cleanName,
                    currentLevelDisplayName = "Santuário Exterior de Solis",
                    playtimeSeconds = 0,
                    lastSavedIso = nowIso,
                    progressPercent = 1,
                    aurumBalance = 250
                )
            } else slot
        }
        _uiState.update { it.copy(saveSlots = updated, activeSlotId = targetSlotId) }
        viewModelScope.launch {
            prefs.persistSaveSlots(updated)
            prefs.persistActiveSlot(targetSlotId)
        }
    }

    fun seedDemoSave() {
        val nowIso = Instant.now().toString()
        val updated = _uiState.value.saveSlots.map { slot ->
            if (slot.slotId == 1) {
                SaveSlotData(
                    slotId = 1,
                    isOccupied = true,
                    playerName = "KIM",
                    currentLevelDisplayName = "Santuário Exterior de Solis",
                    playtimeSeconds = 4920,
                    lastSavedIso = nowIso,
                    progressPercent = 34,
                    aurumBalance = 1450
                )
            } else slot
        }
        _uiState.update { it.copy(saveSlots = updated, activeSlotId = 1) }
        viewModelScope.launch {
            prefs.persistSaveSlots(updated)
            prefs.persistActiveSlot(1)
        }
    }

    fun clearAllSaves() {
        val empty = MolimoCatalog.DEFAULT_SAVE_SLOTS
        _uiState.update { it.copy(saveSlots = empty, activeSlotId = 1) }
        viewModelScope.launch {
            prefs.persistSaveSlots(empty)
            prefs.persistActiveSlot(1)
        }
    }

    fun updateSettings(next: MolimoSettingsState) {
        _uiState.update { it.copy(settings = next) }
        audio.configure(
            master = next.audio.masterVolume / 100f,
            ui = next.audio.uiVolume / 100f
        )
        viewModelScope.launch { prefs.persistSettings(next) }
    }

    fun updateAudioQuick(masterFloat: Float, uiFloat: Float, muted: Boolean) {
        audio.configure(master = masterFloat, ui = uiFloat, muted = muted)
        _uiState.update { it.copy(soundKitMuted = muted) }
    }

    fun playUi(id: UiAudioId, gain: Float = 1f) {
        audio.play(id, gain)
    }

    override fun onCleared() {
        super.onCleared()
        audio.release()
    }
}
