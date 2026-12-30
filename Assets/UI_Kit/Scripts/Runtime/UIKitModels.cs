using System;
using System.Collections.Generic;
using UnityEngine;

namespace MolimoByLulucaGameDev
{
    [Serializable]
    public class UIKitItemStat
    {
        public string label;
        public string value;
    }

    [Serializable]
    public class UIKitItemData
    {
        public string id;
        public string name;
        public string category;
        public string rarity;
        public string spritePath;
        public int quantity = 1;
        public int price;
        public int stock;
        public string equipSlot;
        public string description;
        public List<UIKitItemStat> stats = new List<UIKitItemStat>();

        // Preenchido em tempo de construção pelo Editor ou Resources
        [NonSerialized] public Sprite cachedSprite;

        public UIKitItemData Clone()
        {
            var copy = new UIKitItemData
            {
                id = id,
                name = name,
                category = category,
                rarity = rarity,
                spritePath = spritePath,
                quantity = quantity,
                price = price,
                stock = stock,
                equipSlot = equipSlot,
                description = description,
                cachedSprite = cachedSprite
            };
            if (stats != null)
            {
                for (int i = 0; i < stats.Count; i++)
                {
                    copy.stats.Add(new UIKitItemStat { label = stats[i].label, value = stats[i].value });
                }
            }
            return copy;
        }
    }

    [Serializable]
    public class UIKitBagItemData
    {
        public string id;
        public string name;
        public string kind; // "letter" | "health_kit" | "loot"
        public string spritePath;
        public int quantity = 1;
        public string category;
        public string rarity;
        public string description;
        public List<UIKitItemStat> stats = new List<UIKitItemStat>();

        [NonSerialized] public Sprite cachedSprite;
    }

    [Serializable]
    public class UIKitInitialEquipment
    {
        public string shieldId = "egide-guardia";
        public string weaponId = "lamina-aurora";
    }

    [Serializable]
    public class UIKitItemsDatabase
    {
        public List<UIKitItemData> items = new List<UIKitItemData>();
        public List<UIKitBagItemData> initialBag = new List<UIKitBagItemData>();
        public UIKitInitialEquipment initialEquipment = new UIKitInitialEquipment();
    }

    [Serializable]
    public class UIKitShopStockEntry
    {
        public string itemId;
        public int stock = 1;
    }

    [Serializable]
    public class UIKitShopDatabase
    {
        public string merchantName = "Comerciante das Ruínas de Solis";
        public string shopTitle = "LOJA · RELICÁRIO DO NÔMADE";
        public int initialAurumBalance = 1450;
        public float sellPriceMultiplier = 0.6f;
        public List<UIKitShopStockEntry> stock = new List<UIKitShopStockEntry>();
        public List<string> initialSellableIds = new List<string>();
    }

    [Serializable]
    public class UIKitMapRegionData
    {
        public string id;
        public string name;
        public string code;
        public string state; // "Descoberto" | "Em Progresso" | "Bloqueado"
        public string objective;
        public string desc;
        public float x; // 0..100
        public float y; // 0..100
        public bool isKimHere;
        public bool hasObjective;
    }

    [Serializable]
    public class UIKitMapRouteData
    {
        public string from;
        public string to;
    }

    [Serializable]
    public class UIKitMapDatabase
    {
        public List<UIKitMapRegionData> regions = new List<UIKitMapRegionData>();
        public List<UIKitMapRouteData> routes = new List<UIKitMapRouteData>();
    }

    [Serializable]
    public class UIKitCutsceneCue
    {
        public string id;
        public float start;
        public float end;
        public string label;
        public string text;
    }

    [Serializable]
    public class UIKitCutsceneDatabase
    {
        public float initialElapsedSeconds = 1.8f;
        public float totalDurationSeconds = 12.0f;
        public List<UIKitCutsceneCue> cues = new List<UIKitCutsceneCue>();
    }

    [Serializable]
    public class UIKitSaveSlotData
    {
        public int slotId;
        public bool isOccupied;
        public string playerName;
        public string currentLevelDisplayName = "Santuário Exterior de Solis";
        public int playtimeSeconds;
        public string lastSavedIso;
        public int progressPercent;
        public int aurumBalance;

        public string FormatPlaytime()
        {
            int hrs = playtimeSeconds / 3600;
            int mins = (playtimeSeconds % 3600) / 60;
            return $"{hrs:00}h {mins:00}m";
        }
    }

    [Serializable]
    public class UIKitSaveSlotList
    {
        public List<UIKitSaveSlotData> slots = new List<UIKitSaveSlotData>();
    }

    [Serializable]
    public class UIKitSettingsData
    {
        public bool isGamepad = false;
        public float deadzone = 0.15f;
        public float sensitivity = 1.0f;
        public bool vibration = true;
        public bool muted = false;
        public int masterVolume = 85;
        public int musicVolume = 75;
        public int sfxVolume = 85;
        public int uiVolume = 85;
        public string languageCode = "pt-PT";
        public string resolution = "1920x1080";
        public string displayMode = "Fullscreen";
        public bool vSync = true;
    }

    [Serializable]
    public class UIKitSpriteEntry
    {
        public string path;
        public Sprite sprite;
    }

    /// <summary>
    /// Identificadores de SFX do Sound Kit.
    /// Os 3 núcleos (Select/Enter/Exit) têm prioridade; clipes estendidos usam fallback automático.
    /// </summary>
    public enum UIKitSoundId
    {
        Select,
        Enter,
        Exit,
        Hover,
        Click,
        Disabled,
        WindowOpen,
        WindowClose,
        TabSwitch,
        Equip,
        Purchase,
        PurchaseFailed,
        Sell,
        MapOpen,
        MapClose,
        MapRegionSelect,
        HealthRestored,
        HealthLow
    }

    /// <summary>
    /// Catálogo centralizado de referências de dados JSON e Sprites (atribuído pelo UIKitBuilder).
    /// </summary>
    public class UIKitAssetCatalog : MonoBehaviour
    {
        public TextAsset itemsJson;
        public TextAsset shopJson;
        public TextAsset mapRegionsJson;
        public TextAsset cutsceneCuesJson;
        public List<UIKitSpriteEntry> sprites = new List<UIKitSpriteEntry>();

        private Dictionary<string, Sprite> _spriteLookup;

        public Sprite FindSprite(string assetPath)
        {
            if (string.IsNullOrEmpty(assetPath)) return null;
            if (_spriteLookup == null)
            {
                _spriteLookup = new Dictionary<string, Sprite>(StringComparer.OrdinalIgnoreCase);
                for (int i = 0; i < sprites.Count; i++)
                {
                    if (sprites[i] != null && !string.IsNullOrEmpty(sprites[i].path) && sprites[i].sprite != null)
                        _spriteLookup[sprites[i].path] = sprites[i].sprite;
                }
            }
            _spriteLookup.TryGetValue(assetPath, out Sprite result);
            return result;
        }

        public UIKitItemsDatabase LoadItems()
        {
            var db = itemsJson != null && !string.IsNullOrEmpty(itemsJson.text)
                ? JsonUtility.FromJson<UIKitItemsDatabase>(itemsJson.text)
                : new UIKitItemsDatabase();
            if (db == null) db = new UIKitItemsDatabase();
            if (db.items != null)
            {
                for (int i = 0; i < db.items.Count; i++)
                    db.items[i].cachedSprite = FindSprite(db.items[i].spritePath);
            }
            if (db.initialBag != null)
            {
                for (int i = 0; i < db.initialBag.Count; i++)
                    db.initialBag[i].cachedSprite = FindSprite(db.initialBag[i].spritePath);
            }
            return db;
        }

        public UIKitShopDatabase LoadShop()
        {
            var db = shopJson != null && !string.IsNullOrEmpty(shopJson.text)
                ? JsonUtility.FromJson<UIKitShopDatabase>(shopJson.text)
                : new UIKitShopDatabase();
            return db ?? new UIKitShopDatabase();
        }

        public UIKitMapDatabase LoadMap()
        {
            var db = mapRegionsJson != null && !string.IsNullOrEmpty(mapRegionsJson.text)
                ? JsonUtility.FromJson<UIKitMapDatabase>(mapRegionsJson.text)
                : new UIKitMapDatabase();
            return db ?? new UIKitMapDatabase();
        }

        public UIKitCutsceneDatabase LoadCutscene()
        {
            var db = cutsceneCuesJson != null && !string.IsNullOrEmpty(cutsceneCuesJson.text)
                ? JsonUtility.FromJson<UIKitCutsceneDatabase>(cutsceneCuesJson.text)
                : new UIKitCutsceneDatabase();
            return db ?? new UIKitCutsceneDatabase();
        }
    }
}
