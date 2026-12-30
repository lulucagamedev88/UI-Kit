using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// 04. HUD In-Game (Kim).
    /// 4 segmentos de Vida Rubi com rastro retardado + lerp suave,
    /// 3 micro-blocos de Stamina Champanhe com lerp e auto-recuperação,
    /// 3 micro-blocos de XP Ouro com lerp e auto-recuperação,
    /// indicador dinâmico ESTÁVEL / CRÍTICO (≤ 25 PV).
    /// </summary>
    public class UIKitHudController : MonoBehaviour
    {
        [Header("Identificação")]
        public TextMeshProUGUI playerNameText;
        public TextMeshProUGUI statusText;
        public Image portraitImage;

        [Header("Barras Segmentadas (Outline-Free)")]
        public Image[] hpSegments = new Image[4];
        public Image[] hpTrailSegments = new Image[4];
        public Image[] staminaSegments = new Image[3];
        public Image[] xpSegments = new Image[3];

        [Header("Valores Alvo (0..100)")]
        [Range(0f, 100f)] public float targetHp = 78f;
        [Range(0f, 100f)] public float targetStamina = 62f;
        [Range(0f, 100f)] public float targetXp = 65f;
        public bool autoRecover = true;
        public float recoverInterval = 0.65f;
        public float recoverStep = 2f;

        [Header("Velocidade de Interpolação (Lerp)")]
        public float hpLerpSpeed = 10f;
        public float trailDelaySeconds = 0.36f;
        public float trailLerpSpeed = 4.2f;
        public float staminaLerpSpeed = 8.5f;
        public float xpLerpSpeed = 8.5f;

        [Header("Botões Demo (Opcional)")]
        public Button damageButton;
        public Button healButton;
        public Button staminaCostButton;
        public Button xpGainButton;
        public Toggle autoRecoverToggle;

        private float _displayHp;
        private float _trailHp;
        private float _trailTargetHp;
        private float _trailDelayTimer;
        private float _displayStamina;
        private float _displayXp;
        private float _recoverTimer;
        private float _lastTargetHp;

        private void Start()
        {
            if (UIKitSession.Instance != null)
            {
                targetHp = UIKitSession.Instance.playerHp;
                targetStamina = UIKitSession.Instance.playerStamina;
                targetXp = UIKitSession.Instance.playerXp;
                if (playerNameText != null)
                    playerNameText.text = string.IsNullOrEmpty(UIKitSession.Instance.activePlayerName)
                        ? "KIM"
                        : UIKitSession.Instance.activePlayerName.ToUpperInvariant();
                UIKitSession.Instance.OnSessionChanged += SyncFromSession;
            }

            _displayHp = _trailHp = _trailTargetHp = _lastTargetHp = targetHp;
            _displayStamina = targetStamina;
            _displayXp = targetXp;

            if (damageButton != null) damageButton.onClick.AddListener(() => ApplyDamage(15f));
            if (healButton != null) healButton.onClick.AddListener(() => ApplyHeal(20f));
            if (staminaCostButton != null) staminaCostButton.onClick.AddListener(() => SpendStamina(25f));
            if (xpGainButton != null) xpGainButton.onClick.AddListener(() => AddXp(25f));
            if (autoRecoverToggle != null)
            {
                autoRecoverToggle.SetIsOnWithoutNotify(autoRecover);
                autoRecoverToggle.onValueChanged.AddListener(v => autoRecover = v);
            }

            ApplyVisuals();
        }

        private void OnDestroy()
        {
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.OnSessionChanged -= SyncFromSession;
        }

        private void SyncFromSession()
        {
            if (UIKitSession.Instance == null) return;
            targetHp = UIKitSession.Instance.playerHp;
            targetStamina = UIKitSession.Instance.playerStamina;
            targetXp = UIKitSession.Instance.playerXp;
            if (playerNameText != null && !string.IsNullOrEmpty(UIKitSession.Instance.activePlayerName))
                playerNameText.text = UIKitSession.Instance.activePlayerName.ToUpperInvariant();
        }

        private void Update()
        {
            float dt = Time.unscaledDeltaTime;

            // Detecta dano para atrasar o rastro rubi escuro
            if (targetHp < _lastTargetHp)
            {
                _trailDelayTimer = trailDelaySeconds;
            }
            else if (targetHp > _trailTargetHp)
            {
                _trailTargetHp = targetHp;
                _trailHp = Mathf.Max(_trailHp, targetHp);
            }
            _lastTargetHp = targetHp;

            if (_trailDelayTimer > 0f)
            {
                _trailDelayTimer -= dt;
                if (_trailDelayTimer <= 0f)
                    _trailTargetHp = targetHp;
            }

            // Auto-recuperação contínua de Stamina e XP (como no Preview)
            if (autoRecover && (targetStamina < 100f || targetXp < 100f))
            {
                _recoverTimer += dt;
                if (_recoverTimer >= recoverInterval)
                {
                    _recoverTimer = 0f;
                    if (targetStamina < 100f) targetStamina = Mathf.Min(100f, targetStamina + recoverStep);
                    if (targetXp < 100f) targetXp = Mathf.Min(100f, targetXp + recoverStep);
                    if (UIKitSession.Instance != null)
                    {
                        UIKitSession.Instance.playerStamina = targetStamina;
                        UIKitSession.Instance.playerXp = targetXp;
                    }
                }
            }

            // Lerp exponencial suave e independente de FPS
            _displayHp = Mathf.Lerp(_displayHp, targetHp, 1f - Mathf.Exp(-hpLerpSpeed * dt));
            _trailHp = Mathf.Lerp(_trailHp, _trailTargetHp, 1f - Mathf.Exp(-trailLerpSpeed * dt));
            _displayStamina = Mathf.Lerp(_displayStamina, targetStamina, 1f - Mathf.Exp(-staminaLerpSpeed * dt));
            _displayXp = Mathf.Lerp(_displayXp, targetXp, 1f - Mathf.Exp(-xpLerpSpeed * dt));

            ApplyVisuals();
        }

        private void ApplyVisuals()
        {
            bool critical = targetHp <= 25f;

            if (statusText != null)
            {
                statusText.text = critical ? "CRÍTICO" : "ESTÁVEL";
                statusText.color = critical ? UIKitPalette.RubyHighlight : UIKitPalette.Champagne;
            }
            if (playerNameText != null)
                playerNameText.color = critical ? UIKitPalette.RubyHighlight : UIKitPalette.Ivory;

            // 4 segmentos de Vida (cada um = 25)
            Color hpColor = critical ? UIKitPalette.RubyHighlight : UIKitPalette.Ruby;
            for (int i = 0; i < hpSegments.Length; i++)
            {
                float segMin = i * 25f;
                float hpFill = Mathf.Clamp01((_displayHp - segMin) / 25f);
                float trailFill = Mathf.Clamp01((_trailHp - segMin) / 25f);
                if (hpSegments[i] != null)
                {
                    hpSegments[i].fillAmount = hpFill;
                    hpSegments[i].color = hpColor;
                }
                if (i < hpTrailSegments.Length && hpTrailSegments[i] != null)
                {
                    hpTrailSegments[i].fillAmount = trailFill;
                    hpTrailSegments[i].color = UIKitPalette.RubyTrail;
                }
            }

            // 3 micro-blocos de Stamina e 3 micro-blocos de XP
            float segSpan = 100f / 3f;
            for (int i = 0; i < staminaSegments.Length; i++)
            {
                float segMin = i * segSpan;
                if (staminaSegments[i] != null)
                {
                    staminaSegments[i].fillAmount = Mathf.Clamp01((_displayStamina - segMin) / segSpan);
                    staminaSegments[i].color = UIKitPalette.ChampagneStam;
                }
            }
            for (int i = 0; i < xpSegments.Length; i++)
            {
                float segMin = i * segSpan;
                if (xpSegments[i] != null)
                {
                    xpSegments[i].fillAmount = Mathf.Clamp01((_displayXp - segMin) / segSpan);
                    xpSegments[i].color = UIKitPalette.Gold;
                }
            }
        }

        public void ApplyDamage(float amount)
        {
            targetHp = Mathf.Clamp(targetHp - amount, 0f, 100f);
            UIKitAudioManager.PlaySafe(targetHp <= 25f ? UIKitSoundId.HealthLow : UIKitSoundId.Select);
            if (UIKitSession.Instance != null) UIKitSession.Instance.playerHp = targetHp;
        }

        public void ApplyHeal(float amount)
        {
            targetHp = Mathf.Clamp(targetHp + amount, 0f, 100f);
            UIKitAudioManager.PlaySafe(UIKitSoundId.HealthRestored);
            if (UIKitSession.Instance != null) UIKitSession.Instance.playerHp = targetHp;
        }

        public void SpendStamina(float amount)
        {
            targetStamina = Mathf.Clamp(targetStamina - amount, 0f, 100f);
            UIKitAudioManager.PlaySafe(UIKitSoundId.Select);
            if (UIKitSession.Instance != null) UIKitSession.Instance.playerStamina = targetStamina;
        }

        public void AddXp(float amount)
        {
            targetXp = Mathf.Clamp(targetXp + amount, 0f, 100f);
            UIKitAudioManager.PlaySafe(UIKitSoundId.Enter);
            if (UIKitSession.Instance != null) UIKitSession.Instance.playerXp = targetXp;
        }
    }
}
