using TMPro;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// Janela obrigatória PAUSE MENU (.hld-pause-overlay / .hld-pause-menu).
    /// Abre com Start no Gamepad ou Esc no teclado durante a gameplay, gere Time.timeScale = 0f,
    /// bloqueia input da gameplay subjacente e disponibiliza exatamente 4 opções:
    /// 1. RETOMAR   — Fecha o Pause e retoma a gameplay.
    /// 2. REINICIAR — Confirmação; reinicia a sessão atual preservando todos os saves.
    /// 3. DEFINIÇÕES — Abre o painel partilhado de Definições mantendo o contexto de pausa.
    /// 4. MENU PRINCIPAL — Confirmação (com aviso de progresso não guardado) e regressa ao Main Menu.
    /// </summary>
    public class UIKitPauseController : MonoBehaviour
    {
        private enum PauseView { Closed, Menu, Settings, RestartConfirm, QuitConfirm }

        [Header("Painel & Sub-Janelas")]
        public UIKitWindowTransition overlayTransition;
        public UIKitWindowTransition pauseMenuCard;
        public UIKitWindowTransition settingsWindow;
        public UIKitSettingsPanelController settingsController;
        public UIKitWindowTransition restartConfirmModal;
        public UIKitWindowTransition quitConfirmModal;

        [Header("Botões do Pause Menu (4 Opções Obrigatórias)")]
        public Button resumeButton;
        public Button restartButton;
        public Button settingsButton;
        public Button mainMenuButton;

        [Header("Modais de Confirmação")]
        public TextMeshProUGUI restartBodyText;
        public Button restartCancelButton;
        public Button restartConfirmButton;
        public TextMeshProUGUI quitBodyText;
        public Button quitCancelButton;
        public Button quitConfirmButton;

        private PauseView _view = PauseView.Closed;
        private float _previousTimeScale = 1f;
        private GameObject _prePauseSelected;

        public bool IsPaused => _view != PauseView.Closed;

        private void Awake()
        {
            WireEvents();
            SetView(PauseView.Closed, instant: true);
        }

        private void Start()
        {
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.IsGameplayPaused = false;
        }

        private void OnDestroy()
        {
            if (_view != PauseView.Closed)
            {
                Time.timeScale = 1f;
                if (UIKitSession.Instance != null)
                    UIKitSession.Instance.IsGameplayPaused = false;
            }
        }

        private void WireEvents()
        {
            if (resumeButton != null) resumeButton.onClick.AddListener(Resume);
            if (restartButton != null) restartButton.onClick.AddListener(OpenRestartConfirm);
            if (settingsButton != null) settingsButton.onClick.AddListener(OpenSettings);
            if (mainMenuButton != null) mainMenuButton.onClick.AddListener(OpenQuitConfirm);

            if (restartCancelButton != null) restartCancelButton.onClick.AddListener(ReturnToPauseMenuFromModal);
            if (restartConfirmButton != null) restartConfirmButton.onClick.AddListener(ConfirmRestartSession);

            if (quitCancelButton != null) quitCancelButton.onClick.AddListener(ReturnToPauseMenuFromModal);
            if (quitConfirmButton != null) quitConfirmButton.onClick.AddListener(ConfirmQuitToMainMenu);

            if (settingsController != null)
                settingsController.OnBackRequested += CloseSettingsToPauseMenu;
        }

        private void Update()
        {
            var gp = Gamepad.current;
            var kb = Keyboard.current;

            bool startPressed = gp != null && gp.startButton.wasPressedThisFrame;
            bool escPressed = kb != null && kb.escapeKey.wasPressedThisFrame;
            bool cancelPadPressed = gp != null && gp.buttonEast.wasPressedThisFrame;

            if (_view == PauseView.Closed)
            {
                bool externalModalOpen = UIKitSession.Instance != null && UIKitSession.Instance.IsExternalModalOpen;
                if (startPressed || (escPressed && !externalModalOpen))
                    OpenPause();
                return;
            }

            // Mantém o foco seguro para navegação por Gamepad enquanto pausado
            if (gp != null)
                EnsureValidPauseSelection();

            if (startPressed)
            {
                Resume();
                return;
            }

            if (escPressed || cancelPadPressed)
            {
                UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
                if (_view == PauseView.Settings)
                    CloseSettingsToPauseMenu();
                else if (_view == PauseView.RestartConfirm || _view == PauseView.QuitConfirm)
                    ReturnToPauseMenuFromModal();
                else
                    Resume();
            }
        }

        public void OpenPause()
        {
            if (_view != PauseView.Closed) return;

            _prePauseSelected = EventSystem.current != null ? EventSystem.current.currentSelectedGameObject : null;
            _previousTimeScale = Time.timeScale > 0.01f ? Time.timeScale : 1f;
            Time.timeScale = 0f;

            if (UIKitSession.Instance != null)
                UIKitSession.Instance.IsGameplayPaused = true;

            UIKitAudioManager.PlaySafe(UIKitSoundId.WindowOpen);
            SetView(PauseView.Menu, instant: false);
            UIKitWindowManager.FocusSelectable(resumeButton);
        }

        public void Resume()
        {
            if (_view == PauseView.Closed) return;

            UIKitAudioManager.PlaySafe(UIKitSoundId.WindowClose);
            Time.timeScale = _previousTimeScale > 0.01f ? _previousTimeScale : 1f;

            if (UIKitSession.Instance != null)
                UIKitSession.Instance.IsGameplayPaused = false;

            SetView(PauseView.Closed, instant: false);

            if (EventSystem.current != null && _prePauseSelected != null && _prePauseSelected.activeInHierarchy)
                EventSystem.current.SetSelectedGameObject(_prePauseSelected);
            _prePauseSelected = null;
        }

        private void OpenSettings()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            SetView(PauseView.Settings, instant: false);
            if (settingsController != null)
            {
                settingsController.SetSection(settingsController.ActiveSection, playSound: false);
                settingsController.RefreshUI();
                UIKitWindowManager.FocusSelectable(settingsController.GetDefaultFocusTarget());
            }
        }

        private void CloseSettingsToPauseMenu()
        {
            SetView(PauseView.Menu, instant: false);
            UIKitWindowManager.FocusSelectable(settingsButton);
        }

        private void OpenRestartConfirm()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            if (restartBodyText != null)
            {
                string player = UIKitSession.Instance != null ? UIKitSession.Instance.activePlayerName : "KIM";
                restartBodyText.text = $"Reiniciar a sessão atual de {player} sem alterar nem apagar os registos guardados?";
            }
            SetView(PauseView.RestartConfirm, instant: false);
            UIKitWindowManager.FocusSelectable(restartCancelButton);
        }

        private void OpenQuitConfirm()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
            if (quitBodyText != null)
            {
                bool dirty = UIKitSession.Instance != null && UIKitSession.Instance.hasUnsavedChanges;
                quitBodyText.text = dirty
                    ? "Existem alterações de progresso não guardadas na sessão atual. Tem a certeza que deseja regressar ao Menu Principal?"
                    : "Sair da sessão atual e regressar ao Menu Principal?";
            }
            SetView(PauseView.QuitConfirm, instant: false);
            UIKitWindowManager.FocusSelectable(quitCancelButton);
        }

        private void ReturnToPauseMenuFromModal()
        {
            bool fromQuit = _view == PauseView.QuitConfirm;
            SetView(PauseView.Menu, instant: false);
            UIKitWindowManager.FocusSelectable(fromQuit ? mainMenuButton : restartButton);
        }

        private void ConfirmRestartSession()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            Time.timeScale = 1f;
            SetView(PauseView.Closed, instant: true);

            if (UIKitSession.Instance != null)
            {
                UIKitSession.Instance.IsGameplayPaused = false;
                UIKitSession.Instance.RestartCurrentGameplaySession();
            }
        }

        private void ConfirmQuitToMainMenu()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Exit);
            Time.timeScale = 1f;
            SetView(PauseView.Closed, instant: true);

            if (UIKitSession.Instance != null)
            {
                UIKitSession.Instance.IsGameplayPaused = false;
                UIKitSession.Instance.IsExternalModalOpen = false;
                UIKitSession.Instance.LoadSceneIfAvailable(UIKitSession.Instance.mainMenuSceneName);
            }
        }

        private void SetView(PauseView next, bool instant)
        {
            _view = next;
            bool isOpen = next != PauseView.Closed;

            ToggleWindow(overlayTransition, isOpen, instant);
            ToggleWindow(pauseMenuCard, next == PauseView.Menu, instant);
            ToggleWindow(settingsWindow, next == PauseView.Settings, instant);
            ToggleWindow(restartConfirmModal, next == PauseView.RestartConfirm, instant);
            ToggleWindow(quitConfirmModal, next == PauseView.QuitConfirm, instant);
        }

        private static void ToggleWindow(UIKitWindowTransition win, bool open, bool instant)
        {
            if (win == null) return;
            if (open) win.Open(instant);
            else win.Close(instant);
        }

        private void EnsureValidPauseSelection()
        {
            switch (_view)
            {
                case PauseView.Menu:
                    UIKitWindowManager.EnsureSelectionIfGamepad(resumeButton);
                    break;
                case PauseView.Settings:
                    if (settingsController != null)
                        UIKitWindowManager.EnsureSelectionIfGamepad(settingsController.GetDefaultFocusTarget());
                    break;
                case PauseView.RestartConfirm:
                    UIKitWindowManager.EnsureSelectionIfGamepad(restartCancelButton);
                    break;
                case PauseView.QuitConfirm:
                    UIKitWindowManager.EnsureSelectionIfGamepad(quitCancelButton);
                    break;
            }
        }
    }
}
