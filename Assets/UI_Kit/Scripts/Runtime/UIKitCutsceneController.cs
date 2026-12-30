using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// 03. Cutscene System (Slot 01, temporizador inicial 1.8s / 12.0s).
    /// Sem barras de loading, legendas sincronizadas (seq_01..seq_03) e botão Saltar ›.
    /// </summary>
    public class UIKitCutsceneController : MonoBehaviour
    {
        [Header("Dados")]
        public UIKitAssetCatalog catalog;

        [Header("UI")]
        public TextMeshProUGUI tabTitleText;
        public TextMeshProUGUI timerText;
        public TextMeshProUGUI cueLabelText;
        public TextMeshProUGUI subtitleText;
        public GameObject subtitleContainer;
        public GameObject safeMarginsFrame;
        public Button playPauseButton;
        public TextMeshProUGUI playPauseLabel;
        public Button skipButton;
        public Toggle subtitlesToggle;

        [Header("Estado")]
        public bool isPlaying = false;
        public bool showSubtitles = true;
        public float elapsed = 1.8f;
        public float totalDuration = 12.0f;

        private List<UIKitCutsceneCue> _cues = new List<UIKitCutsceneCue>();
        private int _slotId = 1;

        private void Start()
        {
            if (UIKitSession.Instance != null)
            {
                _slotId = UIKitSession.Instance.activeSlotId;
                if (catalog == null) catalog = UIKitSession.Instance.catalog;
            }

            if (catalog != null)
            {
                var db = catalog.LoadCutscene();
                elapsed = db.initialElapsedSeconds;
                totalDuration = db.totalDurationSeconds > 0f ? db.totalDurationSeconds : 12.0f;
                if (db.cues != null && db.cues.Count > 0)
                    _cues = db.cues;
            }

            if (_cues.Count == 0)
            {
                _cues.Add(new UIKitCutsceneCue { id = "seq_01", start = 0f, end = 4f, label = "Frame Demo 01 / Sequência Substituível", text = "Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento." });
                _cues.Add(new UIKitCutsceneCue { id = "seq_02", start = 4f, end = 8f, label = "Frame Demo 02 / Sequência Substituível", text = "Kim desperta entre as ruínas silenciosas — carregando a última centelha de Molimo." });
                _cues.Add(new UIKitCutsceneCue { id = "seq_03", start = 8f, end = 12f, label = "Frame Demo 03 / Sequência Substituível", text = "A travessia começa além do santuário esquecido." });
            }

            if (playPauseButton != null) playPauseButton.onClick.AddListener(TogglePlay);
            if (skipButton != null) skipButton.onClick.AddListener(SkipCutscene);
            if (subtitlesToggle != null)
            {
                subtitlesToggle.SetIsOnWithoutNotify(showSubtitles);
                subtitlesToggle.onValueChanged.AddListener(v => { showSubtitles = v; RefreshUI(); });
            }

            RefreshUI();
        }

        private void Update()
        {
            if (Keyboard.current != null && Keyboard.current.spaceKey.wasPressedThisFrame)
                TogglePlay();
            if (Keyboard.current != null && Keyboard.current.escapeKey.wasPressedThisFrame)
                SkipCutscene();
            if (Gamepad.current != null && Gamepad.current.buttonEast.wasPressedThisFrame)
                SkipCutscene();

            if (isPlaying)
            {
                elapsed += Time.unscaledDeltaTime;
                if (elapsed >= totalDuration)
                {
                    elapsed = totalDuration;
                    isPlaying = false;
                    OnCutsceneFinished();
                }
                RefreshUI();
            }
        }

        public void TogglePlay()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Select);
            if (elapsed >= totalDuration) elapsed = 0f;
            isPlaying = !isPlaying;
            RefreshUI();
        }

        public void SkipCutscene()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
            isPlaying = false;
            elapsed = totalDuration;
            OnCutsceneFinished();
        }

        private void OnCutsceneFinished()
        {
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.hudSceneName);
            RefreshUI();
        }

        private void RefreshUI()
        {
            if (tabTitleText != null)
                tabTitleText.text = $"CUTSCENE · SLOT 0{_slotId}";
            if (timerText != null)
                timerText.text = $"{elapsed:0.0}s / {totalDuration:0}s";
            if (playPauseLabel != null)
                playPauseLabel.text = isPlaying ? "Pausar" : "Reproduzir";

            UIKitCutsceneCue activeCue = _cues[_cues.Count - 1];
            for (int i = 0; i < _cues.Count; i++)
            {
                if (elapsed >= _cues[i].start && elapsed < _cues[i].end)
                {
                    activeCue = _cues[i];
                    break;
                }
            }

            if (cueLabelText != null) cueLabelText.text = activeCue.label;
            if (subtitleText != null) subtitleText.text = activeCue.text;
            if (subtitleContainer != null) subtitleContainer.SetActive(showSubtitles);
        }
    }
}
