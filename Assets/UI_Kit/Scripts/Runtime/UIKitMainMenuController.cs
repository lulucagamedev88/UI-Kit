using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// 01. Main Menu (MOLIMO — THE ETERNAL LIGHT).
    /// Novo Jogo, Continuar, Definições (Controlo/Áudio/Idioma/Ecrã), Créditos editáveis, Sair e rodapé LULUCAGAMEDEV 2027.
    /// </summary>
    public class UIKitMainMenuController : MonoBehaviour
    {
        [Header("Painéis")]
        public UIKitWindowTransition mainPanel;
        public UIKitWindowTransition saveSlotsPanel;
        public UIKitWindowTransition settingsPanel;
        public UIKitWindowTransition creditsPanel;
        public UIKitWindowTransition quitModal;
        public UIKitWindowTransition overwriteModal;

        [Header("Main Buttons")]
        public Button newGameButton;
        public Button continueButton;
        public Button settingsButton;
        public Button creditsButton;
        public Button quitButton;
        public Button clearSavesButton;
        public TextMeshProUGUI resolutionMetaText;

        [Header("Save Slots (01..04)")]
        public List<Button> slotButtons = new List<Button>();
        public List<TextMeshProUGUI> slotTitleTexts = new List<TextMeshProUGUI>();
        public List<TextMeshProUGUI> slotMetaTexts = new List<TextMeshProUGUI>();
        public List<TextMeshProUGUI> slotPctTexts = new List<TextMeshProUGUI>();
        public Button saveSlotsBackButton;

        [Header("Modal Sobrescrever Slot")]
        public TextMeshProUGUI overwriteTitleText;
        public TextMeshProUGUI overwriteMetaText;
        public Button overwriteContinueButton;
        public Button overwriteConfirmButton;
        public Button overwriteCloseButton;

        [Header("Definições (4 Secções)")]
        public Button[] settingsNavButtons = new Button[4];
        public GameObject[] settingsSectionPanels = new GameObject[4];
        public Toggle mutedToggle;
        public Slider masterSlider;
        public TextMeshProUGUI masterValueText;
        public Slider musicSlider;
        public TextMeshProUGUI musicValueText;
        public Slider sfxSlider;
        public TextMeshProUGUI sfxValueText;
        public Slider uiSlider;
        public TextMeshProUGUI uiValueText;
        public Toggle vsyncToggle;
        public Button settingsResetButton;
        public Button settingsBackButton;
        public TextMeshProUGUI settingsMetaText;

        [Header("Créditos Editáveis")]
        public Button creditsEditButton;
        public TextMeshProUGUI creditsEditButtonLabel;
        public Button creditsBackButton;
        public TMP_InputField[] creditInputs = new TMP_InputField[4];

        [Header("Modal Sair")]
        public Button quitNoButton;
        public Button quitYesButton;

        private enum SubState { Main, SaveSlots, Settings, Credits }
        private SubState _sub = SubState.Main;
        private int _settingsSection;
        private bool _editingCredits;
        private UIKitSaveSlotData _pendingOverwriteSlot;

        private void Start()
        {
            WireEvents();
            ShowSub(SubState.Main, instant: true);
            SetSettingsSection(0);
            RefreshAll();
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.OnSessionChanged += RefreshAll;
        }

        private void OnDestroy()
        {
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.OnSessionChanged -= RefreshAll;
        }

        private void Update()
        {
            bool backPressed = false;
            if (Keyboard.current != null && Keyboard.current.escapeKey.wasPressedThisFrame)
                backPressed = true;
            if (Gamepad.current != null && Gamepad.current.buttonEast.wasPressedThisFrame)
                backPressed = true;

            if (backPressed)
            {
                if (quitModal != null && quitModal.IsOpen)
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                    quitModal.Close();
                }
                else if (overwriteModal != null && overwriteModal.IsOpen)
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                    overwriteModal.Close();
                }
                else if (_sub != SubState.Main)
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                    ShowSub(SubState.Main);
                }
            }

            if (_sub == SubState.Settings && Gamepad.current != null)
            {
                if (Gamepad.current.leftShoulder.wasPressedThisFrame)
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.TabSwitch);
                    SetSettingsSection((_settingsSection + 3) % 4);
                }
                else if (Gamepad.current.rightShoulder.wasPressedThisFrame)
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.TabSwitch);
                    SetSettingsSection((_settingsSection + 1) % 4);
                }
            }
        }

        private void WireEvents()
        {
            if (newGameButton != null) newGameButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Enter); ShowSub(SubState.SaveSlots); });
            if (continueButton != null) continueButton.onClick.AddListener(OnContinueLatest);
            if (settingsButton != null) settingsButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Enter); ShowSub(SubState.Settings); });
            if (creditsButton != null) creditsButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Enter); ShowSub(SubState.Credits); });
            if (quitButton != null) quitButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); if (quitModal != null) quitModal.Open(); });
            if (clearSavesButton != null) clearSavesButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); UIKitSession.Instance?.ClearAllSaves(); RefreshAll(); });
            if (saveSlotsBackButton != null) saveSlotsBackButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); ShowSub(SubState.Main); });

            for (int i = 0; i < slotButtons.Count; i++)
            {
                int slotIndex = i + 1;
                if (slotButtons[i] != null)
                    slotButtons[i].onClick.AddListener(() => OnSlotClicked(slotIndex));
            }

            if (overwriteContinueButton != null)
            {
                overwriteContinueButton.onClick.AddListener(() =>
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
                    if (overwriteModal != null) overwriteModal.Close();
                    if (_pendingOverwriteSlot != null && UIKitSession.Instance != null)
                    {
                        UIKitSession.Instance.activeSlotId = _pendingOverwriteSlot.slotId;
                        UIKitSession.Instance.activePlayerName = _pendingOverwriteSlot.playerName;
                        UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.hudSceneName);
                    }
                });
            }
            if (overwriteConfirmButton != null)
            {
                overwriteConfirmButton.onClick.AddListener(() =>
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                    if (overwriteModal != null) overwriteModal.Close();
                    if (_pendingOverwriteSlot != null && UIKitSession.Instance != null)
                    {
                        UIKitSession.Instance.activeSlotId = _pendingOverwriteSlot.slotId;
                        UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.registrationSceneName);
                    }
                });
            }
            if (overwriteCloseButton != null) overwriteCloseButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); if (overwriteModal != null) overwriteModal.Close(); });

            for (int i = 0; i < settingsNavButtons.Length; i++)
            {
                int sec = i;
                if (settingsNavButtons[i] != null)
                    settingsNavButtons[i].onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.TabSwitch); SetSettingsSection(sec); });
            }

            if (mutedToggle != null) mutedToggle.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.muted = v; UIKitSession.Instance.SaveSettings(); });
            if (masterSlider != null) masterSlider.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.masterVolume = Mathf.RoundToInt(v); UIKitSession.Instance.SaveSettings(); RefreshSettingsUI(); });
            if (musicSlider != null) musicSlider.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.musicVolume = Mathf.RoundToInt(v); UIKitSession.Instance.SaveSettings(); RefreshSettingsUI(); });
            if (sfxSlider != null) sfxSlider.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.sfxVolume = Mathf.RoundToInt(v); UIKitSession.Instance.SaveSettings(); RefreshSettingsUI(); });
            if (uiSlider != null) uiSlider.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.uiVolume = Mathf.RoundToInt(v); UIKitSession.Instance.SaveSettings(); RefreshSettingsUI(); });
            if (vsyncToggle != null) vsyncToggle.onValueChanged.AddListener(v => { if (UIKitSession.Instance == null) return; UIKitSession.Instance.settings.vSync = v; QualitySettings.vSyncCount = v ? 1 : 0; UIKitSession.Instance.SaveSettings(); });
            if (settingsResetButton != null) settingsResetButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Select); UIKitSession.Instance?.ResetSettings(); RefreshSettingsUI(); });
            if (settingsBackButton != null) settingsBackButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); ShowSub(SubState.Main); });

            if (creditsEditButton != null)
            {
                creditsEditButton.onClick.AddListener(() =>
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
                    _editingCredits = !_editingCredits;
                    ApplyCreditsInteractable();
                });
            }
            if (creditsBackButton != null) creditsBackButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); ShowSub(SubState.Main); });

            if (quitNoButton != null) quitNoButton.onClick.AddListener(() => { UIKitAudioManager.PlaySafe(UIKitSoundId.Exit); if (quitModal != null) quitModal.Close(); });
            if (quitYesButton != null)
            {
                quitYesButton.onClick.AddListener(() =>
                {
                    UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                    if (quitModal != null) quitModal.Close();
#if UNITY_EDITOR
                    UnityEditor.EditorApplication.isPlaying = false;
#else
                    Application.Quit();
#endif
                });
            }

            ApplyCreditsInteractable();
        }

        private void ShowSub(SubState next, bool instant = false)
        {
            _sub = next;
            TogglePanel(mainPanel, next == SubState.Main, instant);
            TogglePanel(saveSlotsPanel, next == SubState.SaveSlots, instant);
            TogglePanel(settingsPanel, next == SubState.Settings, instant);
            TogglePanel(creditsPanel, next == SubState.Credits, instant);
            if (instant)
            {
                if (quitModal != null) quitModal.Close(true);
                if (overwriteModal != null) overwriteModal.Close(true);
            }
        }

        private void TogglePanel(UIKitWindowTransition panel, bool open, bool instant)
        {
            if (panel == null) return;
            if (open) panel.Open(instant);
            else panel.Close(instant);
        }

        private void SetSettingsSection(int index)
        {
            _settingsSection = Mathf.Clamp(index, 0, settingsSectionPanels.Length - 1);
            for (int i = 0; i < settingsSectionPanels.Length; i++)
            {
                if (settingsSectionPanels[i] != null)
                    settingsSectionPanels[i].SetActive(i == _settingsSection);
                if (i < settingsNavButtons.Length && settingsNavButtons[i] != null)
                {
                    var fx = settingsNavButtons[i].GetComponent<UIKitButtonFX>();
                    if (fx != null)
                    {
                        bool active = i == _settingsSection;
                        fx.SetColors(
                            active ? UIKitPalette.Umbra : UIKitPalette.Basalt,
                            UIKitPalette.Stone,
                            active ? UIKitPalette.Champagne : UIKitPalette.HairlineBronze,
                            UIKitPalette.ChampagneWarm,
                            active ? UIKitPalette.ChampagneBright : UIKitPalette.Sand,
                            UIKitPalette.Ivory
                        );
                    }
                }
            }
        }

        private void ApplyCreditsInteractable()
        {
            for (int i = 0; i < creditInputs.Length; i++)
            {
                if (creditInputs[i] != null)
                    creditInputs[i].interactable = _editingCredits;
            }
            if (creditsEditButtonLabel != null)
                creditsEditButtonLabel.text = _editingCredits ? "Concluir" : "Editar";
        }

        private void OnContinueLatest()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            if (UIKitSession.Instance == null) return;
            var occupied = UIKitSession.Instance.saveSlots.Find(s => s.slotId == UIKitSession.Instance.activeSlotId && s.isOccupied)
                           ?? UIKitSession.Instance.saveSlots.Find(s => s.isOccupied);
            if (occupied != null)
            {
                UIKitSession.Instance.activeSlotId = occupied.slotId;
                UIKitSession.Instance.activePlayerName = occupied.playerName;
                UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.hudSceneName);
            }
        }

        private void OnSlotClicked(int slotId)
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            if (UIKitSession.Instance == null) return;
            var slot = UIKitSession.Instance.saveSlots.Find(s => s.slotId == slotId);
            if (slot == null || !slot.isOccupied)
            {
                UIKitSession.Instance.activeSlotId = slotId;
                UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.registrationSceneName);
            }
            else
            {
                _pendingOverwriteSlot = slot;
                if (overwriteTitleText != null)
                    overwriteTitleText.text = $"{slot.playerName} · {slot.progressPercent}%";
                if (overwriteMetaText != null)
                    overwriteMetaText.text = $"{slot.currentLevelDisplayName} · {slot.FormatPlaytime()} · {slot.aurumBalance} Aurum";
                if (overwriteModal != null) overwriteModal.Open();
            }
        }

        public void RefreshAll()
        {
            var session = UIKitSession.Instance;
            bool hasOccupied = false;
            if (session != null)
            {
                for (int i = 0; i < session.saveSlots.Count; i++)
                {
                    var slot = session.saveSlots[i];
                    if (slot.isOccupied) hasOccupied = true;
                    if (i < slotTitleTexts.Count && slotTitleTexts[i] != null)
                        slotTitleTexts[i].text = slot.isOccupied
                            ? $"SLOT 0{slot.slotId} · {slot.playerName}"
                            : $"SLOT 0{slot.slotId} · VAZIO";
                    if (i < slotMetaTexts.Count && slotMetaTexts[i] != null)
                        slotMetaTexts[i].text = slot.isOccupied
                            ? $"{slot.currentLevelDisplayName} · {slot.FormatPlaytime()}"
                            : "";
                    if (i < slotPctTexts.Count && slotPctTexts[i] != null)
                        slotPctTexts[i].text = slot.isOccupied ? $"{slot.progressPercent}%" : "";
                }
            }

            if (continueButton != null) continueButton.gameObject.SetActive(hasOccupied);
            if (clearSavesButton != null) clearSavesButton.gameObject.SetActive(hasOccupied);
            RefreshSettingsUI();
        }

        private void RefreshSettingsUI()
        {
            var s = UIKitSession.Instance != null ? UIKitSession.Instance.settings : new UIKitSettingsData();
            string modeLabel = s.displayMode == "Fullscreen" ? "Ecrã Inteiro" : s.displayMode == "Windowed" ? "Janela" : "Sem Bordas";
            string meta = $"{s.resolution} · {modeLabel}";
            if (resolutionMetaText != null) resolutionMetaText.text = meta;
            if (settingsMetaText != null) settingsMetaText.text = meta;

            if (mutedToggle != null) mutedToggle.SetIsOnWithoutNotify(s.muted);
            if (masterSlider != null) masterSlider.SetValueWithoutNotify(s.masterVolume);
            if (masterValueText != null) masterValueText.text = $"{s.masterVolume}%";
            if (musicSlider != null) musicSlider.SetValueWithoutNotify(s.musicVolume);
            if (musicValueText != null) musicValueText.text = $"{s.musicVolume}%";
            if (sfxSlider != null) sfxSlider.SetValueWithoutNotify(s.sfxVolume);
            if (sfxValueText != null) sfxValueText.text = $"{s.sfxVolume}%";
            if (uiSlider != null) uiSlider.SetValueWithoutNotify(s.uiVolume);
            if (uiValueText != null) uiValueText.text = $"{s.uiVolume}%";
            if (vsyncToggle != null) vsyncToggle.SetIsOnWithoutNotify(s.vSync);
        }
    }
}
