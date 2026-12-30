using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// 07. Equipamento (KIM · GUARDIÃ).
    /// Escudo Ancestral à esquerda, silhueta + Sacola ao centro inferior, Arma Principal à direita,
    /// stats (Ataque/Bloqueio/Saúde/Agil.), troca rápida [X], alternativas e modal da Carta.
    /// </summary>
    public class UIKitEquipmentController : MonoBehaviour
    {
        private static readonly string[] SlotOrder = { "Escudo Ancestral", "Sacola", "Arma Principal" };

        [Header("Cabeçalho & Slots")]
        public TextMeshProUGUI hpHeaderText;
        public Button shieldSlotButton;
        public Image shieldBorder;
        public Image shieldIcon;
        public Button weaponSlotButton;
        public Image weaponBorder;
        public Image weaponIcon;
        public Button bagSlotButton;
        public Image bagBorder;
        public TextMeshProUGUI bagCountText;

        [Header("Stats (4 Cards)")]
        public TextMeshProUGUI attackValueText;
        public TextMeshProUGUI blockValueText;
        public TextMeshProUGUI healthValueText;
        public TextMeshProUGUI agilityValueText;

        [Header("Inspetor de Encaixe / Sacola")]
        public TextMeshProUGUI inspectorTitleText;
        public Image inspectorIcon;
        public TextMeshProUGUI inspectorNameText;
        public TextMeshProUGUI inspectorMetaText;
        public TextMeshProUGUI inspectorDescText;
        public Button primaryActionButton;
        public TextMeshProUGUI primaryActionLabel;
        public Button quickSwapButton;
        public TextMeshProUGUI noticeText;
        public List<Button> altButtons = new List<Button>();
        public List<Image> altIcons = new List<Image>();
        public List<TextMeshProUGUI> altNames = new List<TextMeshProUGUI>();
        public List<TextMeshProUGUI> altMetas = new List<TextMeshProUGUI>();

        [Header("Modal da Carta")]
        public UIKitWindowTransition letterModal;
        public Image letterFullImage;
        public Button letterZoomButton;
        public Button letterCloseButton;

        private string _selectedSlot = "Arma Principal";
        private bool _hasSelected;
        private int _selectedBagIndex;
        private bool _letterZoomed;
        private List<UIKitItemData> _currentAlternatives = new List<UIKitItemData>();

        private void Start()
        {
            if (UIKitSession.Instance != null)
            {
                UIKitSession.Instance.EnsureDatabaseLoaded();
                UIKitSession.Instance.OnSessionChanged += RefreshAll;
            }

            if (shieldSlotButton != null) shieldSlotButton.onClick.AddListener(() => SelectSlot("Escudo Ancestral"));
            if (weaponSlotButton != null) weaponSlotButton.onClick.AddListener(() => SelectSlot("Arma Principal"));
            if (bagSlotButton != null) bagSlotButton.onClick.AddListener(() => SelectSlot("Sacola"));
            if (quickSwapButton != null) quickSwapButton.onClick.AddListener(QuickSwap);
            if (primaryActionButton != null) primaryActionButton.onClick.AddListener(OnBagPrimaryAction);

            for (int i = 0; i < altButtons.Count; i++)
            {
                int idx = i;
                if (altButtons[i] != null)
                    altButtons[i].onClick.AddListener(() => EquipAlternative(idx));
            }

            if (letterZoomButton != null) letterZoomButton.onClick.AddListener(ToggleLetterZoom);
            if (letterCloseButton != null) letterCloseButton.onClick.AddListener(CloseLetter);
            if (letterModal != null) letterModal.Close(true);

            RefreshAll();
        }

        private void OnDestroy()
        {
            if (UIKitSession.Instance != null)
                UIKitSession.Instance.OnSessionChanged -= RefreshAll;
        }

        private void Update()
        {
            bool modalOpen = letterModal != null && letterModal.IsOpen;
            if (modalOpen)
            {
                if ((Keyboard.current != null && Keyboard.current.escapeKey.wasPressedThisFrame) ||
                    (Gamepad.current != null && Gamepad.current.buttonEast.wasPressedThisFrame))
                    CloseLetter();
                else if ((Keyboard.current != null && Keyboard.current.yKey.wasPressedThisFrame) ||
                         (Gamepad.current != null && Gamepad.current.buttonNorth.wasPressedThisFrame))
                    ToggleLetterZoom();
                return;
            }

            if (Gamepad.current != null)
            {
                if (Gamepad.current.leftShoulder.wasPressedThisFrame) StepSlot(-1);
                if (Gamepad.current.rightShoulder.wasPressedThisFrame) StepSlot(1);
                if (Gamepad.current.buttonWest.wasPressedThisFrame) QuickSwap();
                if (Gamepad.current.buttonNorth.wasPressedThisFrame) SelectSlot(_selectedSlot == "Sacola" ? "Arma Principal" : "Sacola");
            }
            if (Keyboard.current != null)
            {
                if (Keyboard.current.xKey.wasPressedThisFrame) QuickSwap();
                if (Keyboard.current.yKey.wasPressedThisFrame) SelectSlot(_selectedSlot == "Sacola" ? "Arma Principal" : "Sacola");
            }
        }

        private void StepSlot(int step)
        {
            int idx = System.Array.IndexOf(SlotOrder, _selectedSlot);
            if (idx < 0) idx = 0;
            SelectSlot(SlotOrder[(idx + step + SlotOrder.Length) % SlotOrder.Length]);
        }

        public void SelectSlot(string slotId)
        {
            UIKitAudioManager.PlaySafe(slotId == "Sacola" ? UIKitSoundId.Enter : UIKitSoundId.Select);
            _hasSelected = true;
            _selectedSlot = slotId;
            if (noticeText != null) noticeText.text = "";
            RefreshAll();
        }

        public void QuickSwap()
        {
            var session = UIKitSession.Instance;
            if (session == null) return;

            if (_selectedSlot == "Sacola")
            {
                OnBagPrimaryAction();
                return;
            }

            if (_currentAlternatives.Count > 0)
            {
                var next = _currentAlternatives[0];
                if (_selectedSlot == "Escudo Ancestral") session.equippedShieldId = next.id;
                else session.equippedWeaponId = next.id;
                UIKitAudioManager.PlaySafe(UIKitSoundId.Equip);
                _hasSelected = true;
                if (noticeText != null)
                    noticeText.text = $"Quick-Swap [X]: {next.name} equipado em {_selectedSlot}.";
                RefreshAll();
            }
        }

        private void EquipAlternative(int index)
        {
            var session = UIKitSession.Instance;
            if (session == null || index < 0 || index >= _currentAlternatives.Count) return;

            var alt = _currentAlternatives[index];
            if (_selectedSlot == "Escudo Ancestral") session.equippedShieldId = alt.id;
            else session.equippedWeaponId = alt.id;
            UIKitAudioManager.PlaySafe(UIKitSoundId.Equip);
            if (noticeText != null)
                noticeText.text = $"{alt.name} equipado em {_selectedSlot}.";
            RefreshAll();
        }

        private void OnBagPrimaryAction()
        {
            var session = UIKitSession.Instance;
            if (session == null || session.bagItems.Count == 0) return;
            if (_selectedBagIndex < 0 || _selectedBagIndex >= session.bagItems.Count)
                _selectedBagIndex = 0;

            var bagItem = session.bagItems[_selectedBagIndex];
            if (bagItem.kind == "letter")
            {
                UIKitAudioManager.PlaySafe(UIKitSoundId.WindowOpen);
                _letterZoomed = false;
                if (letterFullImage != null)
                    letterFullImage.rectTransform.localScale = Vector3.one;
                if (letterModal != null) letterModal.Open();
            }
            else if (bagItem.kind == "health_kit")
            {
                if (session.TryUseHealthKit(out string msg) && noticeText != null)
                    noticeText.text = msg;
                else if (noticeText != null)
                    noticeText.text = msg;
                RefreshAll();
            }
            else
            {
                UIKitAudioManager.PlaySafe(UIKitSoundId.Select);
                if (noticeText != null)
                    noticeText.text = $"{bagItem.name} inspecionado na Sacola.";
            }
        }

        private void ToggleLetterZoom()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.Select);
            _letterZoomed = !_letterZoomed;
            if (letterFullImage != null)
            {
                float s = _letterZoomed ? 1.32f : 1f;
                letterFullImage.rectTransform.localScale = new Vector3(s, s, 1f);
            }
        }

        private void CloseLetter()
        {
            UIKitAudioManager.PlaySafe(UIKitSoundId.WindowClose);
            if (letterModal != null) letterModal.Close();
        }

        private void RefreshAll()
        {
            var session = UIKitSession.Instance;
            if (session == null) return;

            var shield = session.FindItemById(session.equippedShieldId);
            var weapon = session.FindItemById(session.equippedWeaponId);
            bool critical = session.playerHp <= 25f;

            if (hpHeaderText != null)
            {
                hpHeaderText.text = $"KIM · {Mathf.RoundToInt(session.playerHp)}/100 PV" + (critical ? " (CRÍTICO)" : "");
                hpHeaderText.color = critical ? UIKitPalette.RubyHighlight : UIKitPalette.Champagne;
            }

            if (shieldIcon != null) { shieldIcon.sprite = shield?.cachedSprite; shieldIcon.enabled = shield?.cachedSprite != null; shieldIcon.preserveAspect = true; }
            if (weaponIcon != null) { weaponIcon.sprite = weapon?.cachedSprite; weaponIcon.enabled = weapon?.cachedSprite != null; weaponIcon.preserveAspect = true; }

            if (shieldBorder != null) shieldBorder.color = (_hasSelected && _selectedSlot == "Escudo Ancestral") ? UIKitPalette.ChampagneBright : UIKitPalette.ForRarity(shield?.rarity);
            if (weaponBorder != null) weaponBorder.color = (_hasSelected && _selectedSlot == "Arma Principal") ? UIKitPalette.ChampagneBright : UIKitPalette.ForRarity(weapon?.rarity);
            if (bagBorder != null) bagBorder.color = (_hasSelected && _selectedSlot == "Sacola") ? UIKitPalette.ChampagneBright : UIKitPalette.ChampagneStam;

            int bagTotal = 0;
            for (int i = 0; i < session.bagItems.Count; i++) bagTotal += session.bagItems[i].quantity;
            if (bagCountText != null) bagCountText.text = bagTotal.ToString();

            // Stats derivados exatamente como no Preview
            string atk = weapon?.id == "espada-solsticio" ? "56" : weapon?.id == "adaga-obsidiana" ? "29" : "48";
            string def = shield?.id == "escudo-bronze" ? "38" : "62";
            string agl = weapon?.id == "espada-solsticio" ? "95%" : weapon?.id == "adaga-obsidiana" ? "135%" : "118%";

            if (attackValueText != null) attackValueText.text = atk;
            if (blockValueText != null) blockValueText.text = def;
            if (healthValueText != null)
            {
                healthValueText.text = $"{Mathf.RoundToInt(session.playerHp)} PV";
                healthValueText.color = critical ? UIKitPalette.RubyHighlight : UIKitPalette.Ivory;
            }
            if (agilityValueText != null) agilityValueText.text = agl;

            _currentAlternatives.Clear();

            if (_selectedSlot == "Sacola")
            {
                if (inspectorTitleText != null) inspectorTitleText.text = "SACOLA DA GUARDIÃ";
                if (quickSwapButton != null) quickSwapButton.gameObject.SetActive(false);

                if (session.bagItems.Count > 0)
                {
                    if (_selectedBagIndex >= session.bagItems.Count) _selectedBagIndex = 0;
                    var bagItem = session.bagItems[_selectedBagIndex];
                    if (inspectorIcon != null) { inspectorIcon.sprite = bagItem.cachedSprite; inspectorIcon.enabled = bagItem.cachedSprite != null; inspectorIcon.preserveAspect = true; }
                    if (inspectorNameText != null) inspectorNameText.text = bagItem.name;
                    if (inspectorMetaText != null) inspectorMetaText.text = $"{bagItem.category} · Qtd: {bagItem.quantity}";
                    if (inspectorDescText != null) inspectorDescText.text = bagItem.description;
                    if (primaryActionButton != null) primaryActionButton.gameObject.SetActive(true);
                    if (primaryActionLabel != null)
                        primaryActionLabel.text = bagItem.kind == "letter" ? "Abrir Carta" : bagItem.kind == "health_kit" ? "Usar Kit Base (+35 PV)" : "Inspecionar";
                }
                else
                {
                    if (primaryActionButton != null) primaryActionButton.gameObject.SetActive(false);
                }

                // Lista itens da sacola nas linhas alternativas para seleção rápida
                for (int i = 0; i < altButtons.Count; i++)
                {
                    bool has = i < session.bagItems.Count;
                    if (altButtons[i] != null) altButtons[i].gameObject.SetActive(has);
                    if (!has) continue;
                    var b = session.bagItems[i];
                    if (i < altIcons.Count && altIcons[i] != null) { altIcons[i].sprite = b.cachedSprite; altIcons[i].enabled = b.cachedSprite != null; altIcons[i].preserveAspect = true; }
                    if (i < altNames.Count && altNames[i] != null) altNames[i].text = b.name;
                    if (i < altMetas.Count && altMetas[i] != null) altMetas[i].text = $"{b.category} · Qtd {b.quantity}";

                    int bagIdx = i;
                    altButtons[i].onClick.RemoveAllListeners();
                    altButtons[i].onClick.AddListener(() => { _selectedBagIndex = bagIdx; UIKitAudioManager.PlaySafe(UIKitSoundId.Select); RefreshAll(); });
                }
            }
            else
            {
                if (inspectorTitleText != null) inspectorTitleText.text = $"ENCAIXE: {_selectedSlot.ToUpperInvariant()}";
                if (primaryActionButton != null) primaryActionButton.gameObject.SetActive(false);
                if (quickSwapButton != null) quickSwapButton.gameObject.SetActive(true);

                var current = _selectedSlot == "Escudo Ancestral" ? shield : weapon;
                if (current != null)
                {
                    if (inspectorIcon != null) { inspectorIcon.sprite = current.cachedSprite; inspectorIcon.enabled = current.cachedSprite != null; inspectorIcon.preserveAspect = true; }
                    if (inspectorNameText != null) inspectorNameText.text = current.name;
                    if (inspectorMetaText != null) inspectorMetaText.text = current.rarity;
                    if (inspectorDescText != null) inspectorDescText.text = current.description;
                }

                for (int i = 0; i < session.inventoryItems.Count; i++)
                {
                    var item = session.inventoryItems[i];
                    if (item.equipSlot == _selectedSlot && (current == null || item.id != current.id))
                        _currentAlternatives.Add(item);
                }

                for (int i = 0; i < altButtons.Count; i++)
                {
                    bool has = i < _currentAlternatives.Count;
                    if (altButtons[i] != null) altButtons[i].gameObject.SetActive(has);
                    if (!has) continue;
                    var alt = _currentAlternatives[i];
                    if (i < altIcons.Count && altIcons[i] != null) { altIcons[i].sprite = alt.cachedSprite; altIcons[i].enabled = alt.cachedSprite != null; altIcons[i].preserveAspect = true; }
                    if (i < altNames.Count && altNames[i] != null) altNames[i].text = alt.name;
                    if (i < altMetas.Count && altMetas[i] != null)
                        altMetas[i].text = (alt.stats != null && alt.stats.Count > 0) ? $"{alt.stats[0].label}: {alt.stats[0].value}" : alt.rarity;

                    int altIdx = i;
                    altButtons[i].onClick.RemoveAllListeners();
                    altButtons[i].onClick.AddListener(() => EquipAlternative(altIdx));
                }
            }
        }
    }
}
