using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// Micro-animações de botão (hover, press, focus, scale lerp) + integração automática com o Sound Kit.
    /// Usa Time.unscaledDeltaTime para funcionar mesmo com jogo pausado (Time.timeScale == 0).
    /// </summary>
    [DisallowMultipleComponent]
    public class UIKitButtonFX : MonoBehaviour,
        IPointerEnterHandler, IPointerExitHandler,
        IPointerDownHandler, IPointerUpHandler,
        ISelectHandler, IDeselectHandler, ISubmitHandler
    {
        [Header("Referências Visuais (Opcional)")]
        public Graphic targetBackground;
        public Graphic targetBorder;
        public Graphic targetLabel;

        [Header("Cores")]
        public Color normalBg = new Color(0.078f, 0.067f, 0.055f, 0.94f);
        public Color hoverBg = new Color(0.145f, 0.118f, 0.090f, 0.98f);
        public Color pressedBg = new Color(0.200f, 0.160f, 0.110f, 1.0f);
        public Color normalBorder = new Color(0.784f, 0.635f, 0.353f, 0.55f);
        public Color hoverBorder = new Color(0.949f, 0.894f, 0.741f, 1.0f);
        public Color normalLabel = new Color(0.937f, 0.890f, 0.784f, 1.0f);
        public Color hoverLabel = new Color(0.969f, 0.929f, 0.816f, 1.0f);
        public bool animateScale = true;
        public float hoverScale = 1.025f;
        public float pressedScale = 0.965f;
        public float animSpeed = 14f;

        [Header("Sound Kit")]
        public bool playSounds = true;
        public UIKitSoundId hoverSound = UIKitSoundId.Hover;
        public UIKitSoundId clickSound = UIKitSoundId.Click;

        private Button _button;
        private bool _hovered;
        private bool _selected;
        private bool _pressed;
        private Vector3 _baseScale = Vector3.one;
        private bool _baseScaleCaptured;

        private void Awake()
        {
            _button = GetComponent<Button>();
            CaptureBaseScale();
            if (_button != null)
                _button.onClick.AddListener(HandleClickSound);
        }

        private void OnEnable()
        {
            CaptureBaseScale();
            _hovered = false;
            _pressed = false;
            ApplyInstant();
        }

        private void OnDestroy()
        {
            if (_button != null)
                _button.onClick.RemoveListener(HandleClickSound);
        }

        private void CaptureBaseScale()
        {
            if (!_baseScaleCaptured)
            {
                _baseScale = transform.localScale;
                _baseScaleCaptured = true;
            }
        }

        private void Update()
        {
            float t = 1f - Mathf.Exp(-animSpeed * Time.unscaledDeltaTime);
            bool interactable = _button == null || _button.IsInteractable();

            Color bg = normalBg;
            Color bd = normalBorder;
            Color lb = normalLabel;
            float sc = 1f;

            if (!interactable)
            {
                bg.a *= 0.45f;
                bd.a *= 0.35f;
                lb.a *= 0.45f;
            }
            else if (_pressed)
            {
                bg = pressedBg;
                bd = hoverBorder;
                lb = hoverLabel;
                sc = pressedScale;
            }
            else if (_hovered || _selected)
            {
                bg = hoverBg;
                bd = hoverBorder;
                lb = hoverLabel;
                sc = hoverScale;
            }

            if (targetBackground != null)
                targetBackground.color = Color.Lerp(targetBackground.color, bg, t);
            if (targetBorder != null)
                targetBorder.color = Color.Lerp(targetBorder.color, bd, t);
            if (targetLabel != null)
                targetLabel.color = Color.Lerp(targetLabel.color, lb, t);
            if (animateScale)
                transform.localScale = Vector3.Lerp(transform.localScale, _baseScale * sc, t);
        }

        private void ApplyInstant()
        {
            bool interactable = _button == null || _button.IsInteractable();
            Color bg = normalBg;
            Color bd = normalBorder;
            Color lb = normalLabel;
            if (!interactable)
            {
                bg.a *= 0.45f;
                bd.a *= 0.35f;
                lb.a *= 0.45f;
            }
            if (targetBackground != null) targetBackground.color = bg;
            if (targetBorder != null) targetBorder.color = bd;
            if (targetLabel != null) targetLabel.color = lb;
            if (animateScale) transform.localScale = _baseScale;
        }

        private void HandleClickSound()
        {
            if (!playSounds) return;
            UIKitAudioManager.PlaySafe(clickSound);
        }

        public void OnPointerEnter(PointerEventData eventData)
        {
            _hovered = true;
            if (playSounds && (_button == null || _button.IsInteractable()))
                UIKitAudioManager.PlaySafe(hoverSound);
        }

        public void OnPointerExit(PointerEventData eventData)
        {
            _hovered = false;
            _pressed = false;
        }

        public void OnPointerDown(PointerEventData eventData)
        {
            if (_button != null && !_button.IsInteractable())
            {
                if (playSounds) UIKitAudioManager.PlaySafe(UIKitSoundId.Disabled);
                return;
            }
            _pressed = true;
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            _pressed = false;
        }

        public void OnSelect(BaseEventData eventData)
        {
            _selected = true;
            if (playSounds && (_button == null || _button.IsInteractable()))
                UIKitAudioManager.PlaySafe(UIKitSoundId.Select);
        }

        public void OnDeselect(BaseEventData eventData)
        {
            _selected = false;
            _pressed = false;
        }

        public void OnSubmit(BaseEventData eventData)
        {
            if (playSounds && (_button == null || _button.IsInteractable()))
                UIKitAudioManager.PlaySafe(clickSound);
        }

        public void SetColors(Color bgNormal, Color bgHover, Color borderNormal, Color borderHover, Color textNormal, Color textHover)
        {
            normalBg = bgNormal;
            hoverBg = bgHover;
            pressedBg = Color.Lerp(bgHover, UIKitPalette.Gold, 0.2f);
            normalBorder = borderNormal;
            hoverBorder = borderHover;
            normalLabel = textNormal;
            hoverLabel = textHover;
            ApplyInstant();
        }
    }
}
