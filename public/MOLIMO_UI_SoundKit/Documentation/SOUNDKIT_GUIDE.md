# MOLIMO UI SOUND KIT — UNITY 6.5 (`MolimoByLulucaGameDev`)

## Estrutura Consolidada (3 Sons Essenciais)

```text
Assets/MOLIMO/UI/Audio/
├── UI_Select.wav   (Navegação / Hover / Foco entre botões, teclas e slots)
├── UI_Enter.wav    (Confirmar / Selecionar / Abrir menu / Inserir letra / Apply)
└── UI_Exit.wav     (Cancelar / Voltar / Delete / Erro / Fechar)
```

## Regra Obrigatória de Silêncio em Transições
- **UITransitionController (Fade UI):** Zero som.
- **LevelTransitionController (*The Veins*):** Zero som.
- **LoadingScreenController (`0 -> 0.9 -> 1.0`):** Zero som.
