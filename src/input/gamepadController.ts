import { useEffect, useRef, useState } from 'react';

export type XboxButton = 'A' | 'B' | 'X' | 'Y' | 'LB' | 'RB' | 'START' | 'VIEW' | 'DPAD_UP';
export type NavDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface UnityInputBindingSpec {
  action: string;
  actionType: 'Value/Vector2' | 'Button';
  xboxControl: string;
  bindingPath: string;
  keyboardFallback: string;
  uiAction: string;
  csharpEvent: string;
}

export const UNITY_INPUT_SYSTEM_BINDINGS: UnityInputBindingSpec[] = [
  {
    action: 'UI/Navigate',
    actionType: 'Value/Vector2',
    xboxControl: 'D-Pad / Left Stick',
    bindingPath: '<Gamepad>/dpad, <Gamepad>/leftStick',
    keyboardFallback: 'Setas / WASD',
    uiAction: 'Navegação direcional com anel HLD',
    csharpEvent: 'OnNavigate(Vector2)',
  },
  {
    action: 'UI/Submit',
    actionType: 'Button',
    xboxControl: 'A (buttonSouth)',
    bindingPath: '<Gamepad>/buttonSouth',
    keyboardFallback: 'Enter',
    uiAction: 'Confirmar / Selecionar / Interagir',
    csharpEvent: 'OnSubmit()',
  },
  {
    action: 'UI/Cancel',
    actionType: 'Button',
    xboxControl: 'B (buttonEast)',
    bindingPath: '<Gamepad>/buttonEast',
    keyboardFallback: 'Esc',
    uiAction: 'Fechar camada superior / Voltar',
    csharpEvent: 'OnCancel()',
  },
  {
    action: 'UI/SecondaryAction',
    actionType: 'Button',
    xboxControl: 'X (buttonWest)',
    bindingPath: '<Gamepad>/buttonWest',
    keyboardFallback: 'Click / X (UI)',
    uiAction: 'Ação secundária / Quick-Swap Equipamentos',
    csharpEvent: 'OnSecondaryAction()',
  },
  {
    action: 'UI/DetailsOrFilter',
    actionType: 'Button',
    xboxControl: 'Y (buttonNorth)',
    bindingPath: '<Gamepad>/buttonNorth',
    keyboardFallback: 'Click / Filtro',
    uiAction: 'Detalhes / Filtro / Alternar camada Mapa',
    csharpEvent: 'OnDetailsOrFilter()',
  },
  {
    action: 'UI/MapToggle',
    actionType: 'Button',
    xboxControl: 'D-Pad ↑ (dpad/up)',
    bindingPath: '<Gamepad>/dpad/up',
    keyboardFallback: 'M',
    uiAction: 'Abrir / Fechar World Map (pausa gameplay)',
    csharpEvent: 'UIKitWorldMapToggle.ToggleWorldMap()',
  },
  {
    action: 'UI/InventoryToggle',
    actionType: 'Button',
    xboxControl: 'View / Center Esq. (select)',
    bindingPath: '<Gamepad>/select',
    keyboardFallback: 'I (Unity) / F8',
    uiAction: 'Abrir / Fechar Inventário (pausa gameplay)',
    csharpEvent: 'UIKitInventoryToggle.ToggleInventory()',
  },
  {
    action: 'UI/Pause',
    actionType: 'Button',
    xboxControl: 'Start (start)',
    bindingPath: '<Gamepad>/start',
    keyboardFallback: 'F9',
    uiAction: 'Pausar / Retomar jogo (Focus Trap)',
    csharpEvent: 'OnPauseToggle()',
  },
  {
    action: 'UI/PrevTab',
    actionType: 'Button',
    xboxControl: 'LB (leftShoulder)',
    bindingPath: '<Gamepad>/leftShoulder',
    keyboardFallback: '[',
    uiAction: 'Aba / Categoria anterior',
    csharpEvent: 'OnPrevTab()',
  },
  {
    action: 'UI/NextTab',
    actionType: 'Button',
    xboxControl: 'RB (rightShoulder)',
    bindingPath: '<Gamepad>/rightShoulder',
    keyboardFallback: ']',
    uiAction: 'Próxima aba / categoria',
    csharpEvent: 'OnNextTab()',
  },
  {
    action: 'UI/MapPanZoom',
    actionType: 'Value/Vector2',
    xboxControl: 'Right Stick',
    bindingPath: '<Gamepad>/rightStick',
    keyboardFallback: 'Arraste + Scroll',
    uiAction: 'Pan / Zoom suave no Mapa Interativo',
    csharpEvent: 'OnMapPanZoom(Vector2)',
  },
];

export const UNITY_UI_INPUT_ACTIONS_JSON = `{
  "name": "MolimoInputActions",
  "maps": [
    {
      "name": "UI",
      "id": "molimo-ui-map",
      "actions": [
        { "name": "Navigate", "type": "Value", "expectedControlType": "Vector2" },
        { "name": "Submit", "type": "Button" },
        { "name": "Cancel", "type": "Button" },
        { "name": "SecondaryAction", "type": "Button" },
        { "name": "DetailsOrFilter", "type": "Button" },
        { "name": "Map", "type": "Button" },
        { "name": "InventoryToggle", "type": "Button" },
        { "name": "Pause", "type": "Button" },
        { "name": "PrevTab", "type": "Button" },
        { "name": "NextTab", "type": "Button" },
        { "name": "MapPanZoom", "type": "Value", "expectedControlType": "Vector2" }
      ],
      "bindings": [
        { "name": "", "path": "<Gamepad>/dpad", "action": "Navigate" },
        { "name": "", "path": "<Gamepad>/leftStick", "action": "Navigate" },
        { "name": "2D Vector", "id": "kb-arrows", "path": "2DVector", "action": "Navigate", "isComposite": true },
        { "name": "up", "path": "<Keyboard>/upArrow", "action": "Navigate", "isPartOfComposite": true },
        { "name": "down", "path": "<Keyboard>/downArrow", "action": "Navigate", "isPartOfComposite": true },
        { "name": "left", "path": "<Keyboard>/leftArrow", "action": "Navigate", "isPartOfComposite": true },
        { "name": "right", "path": "<Keyboard>/rightArrow", "action": "Navigate", "isPartOfComposite": true },
        { "path": "<Gamepad>/buttonSouth", "action": "Submit" },
        { "path": "<Keyboard>/enter", "action": "Submit" },
        { "path": "<Gamepad>/buttonEast", "action": "Cancel" },
        { "path": "<Keyboard>/escape", "action": "Cancel" },
        { "path": "<Gamepad>/buttonWest", "action": "SecondaryAction" },
        { "path": "<Gamepad>/buttonNorth", "action": "DetailsOrFilter" },
        { "path": "<Gamepad>/select", "action": "InventoryToggle" },
        { "path": "<Keyboard>/i", "action": "InventoryToggle" },
        { "path": "<Gamepad>/dpad/up", "action": "Map" },
        { "path": "<Keyboard>/m", "action": "Map" },
        { "path": "<Gamepad>/start", "action": "Pause" },
        { "path": "<Keyboard>/f9", "action": "Pause" },
        { "path": "<Gamepad>/leftShoulder", "action": "PrevTab" },
        { "path": "<Keyboard>/leftBracket", "action": "PrevTab" },
        { "path": "<Gamepad>/rightShoulder", "action": "NextTab" },
        { "path": "<Keyboard>/rightBracket", "action": "NextTab" },
        { "path": "<Gamepad>/rightStick", "action": "MapPanZoom" }
      ]
    }
  ]
}`;

export type FocusScope = 'pause' | 'modal' | 'map' | 'main';

export interface FocusCandidate {
  id: string;
  el: HTMLElement;
  rect: DOMRect;
}

export function getActiveFocusScope(
  hasModal: boolean,
  pauseOpen: boolean,
  mapOpen = false,
): FocusScope {
  if (pauseOpen) return 'pause';
  if (hasModal) return 'modal';
  if (mapOpen) return 'map';
  return 'main';
}

export function collectFocusables(scope: FocusScope): FocusCandidate[] {
  const scopeSelector =
    scope === 'pause'
      ? '[data-gp-scope="pause"]'
      : scope === 'modal'
        ? '[data-gp-scope="modal"]'
        : scope === 'map'
          ? '[data-gp-scope="map"]'
          : '[data-gp-scope="main"]';

  const root = document.querySelector(scopeSelector) ?? document;
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-gp-id]'));
  return nodes
    .filter((el) => {
      if ((el as HTMLButtonElement).disabled) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    })
    .map((el) => ({
      id: el.dataset.gpId ?? '',
      el,
      rect: el.getBoundingClientRect(),
    }))
    .filter((item) => item.id.length > 0);
}

export function findNextSpatialFocusId(
  currentId: string | null,
  direction: NavDirection,
  scope: FocusScope,
): string | null {
  const items = collectFocusables(scope);
  if (items.length === 0) return null;

  const current = currentId ? items.find((i) => i.id === currentId) : null;
  if (!current) {
    return items[0].id;
  }

  const cx = current.rect.left + current.rect.width / 2;
  const cy = current.rect.top + current.rect.height / 2;

  let best: { id: string; score: number } | null = null;

  for (const item of items) {
    if (item.id === current.id) continue;
    const tx = item.rect.left + item.rect.width / 2;
    const ty = item.rect.top + item.rect.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    let isValid = false;
    let primary = 0;
    let secondary = 0;

    if (direction === 'UP' && dy < -4) {
      isValid = true;
      primary = -dy;
      secondary = Math.abs(dx);
    } else if (direction === 'DOWN' && dy > 4) {
      isValid = true;
      primary = dy;
      secondary = Math.abs(dx);
    } else if (direction === 'LEFT' && dx < -4) {
      isValid = true;
      primary = -dx;
      secondary = Math.abs(dy);
    } else if (direction === 'RIGHT' && dx > 4) {
      isValid = true;
      primary = dx;
      secondary = Math.abs(dy);
    }

    if (!isValid) continue;
    const score = primary + secondary * 2.2;
    if (!best || score < best.score) {
      best = { id: item.id, score };
    }
  }

  if (best) return best.id;

  // Linear fallback within scope when reaching edge
  const idx = items.findIndex((i) => i.id === current.id);
  if (direction === 'DOWN' || direction === 'RIGHT') {
    return items[(idx + 1) % items.length].id;
  }
  return items[(idx - 1 + items.length) % items.length].id;
}

export function useXboxGamepadPolling(options: {
  deadzone: number;
  onNavigate: (dir: NavDirection) => void;
  onButton: (btn: XboxButton) => boolean | void;
  onRightStick?: (rx: number, ry: number, zoomDelta: number) => void;
}) {
  const [connectedName, setConnectedName] = useState<string | null>(null);
  const [lastInputDevice, setLastInputDevice] = useState<'mouse' | 'gamepad'>('mouse');

  const optsRef = useRef(options);
  optsRef.current = options;

  const prevButtonsRef = useRef<boolean[]>([]);
  const dpadUpConsumedRef = useRef<boolean>(false);
  const lastDirTimeRef = useRef<number>(0);
  const lastDirRef = useRef<NavDirection | null>(null);
  const connectedNameRef = useRef<string | null>(null);

  useEffect(() => {
    let lastX: number | null = null;
    let lastY: number | null = null;
    const onPointerDown = () => setLastInputDevice('mouse');
    const onPointerMove = (e: PointerEvent) => {
      if (lastX !== null && lastY !== null) {
        if (Math.abs(e.clientX - lastX) > 2 || Math.abs(e.clientY - lastY) > 2) {
          setLastInputDevice('mouse');
        }
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  useEffect(() => {
    const onConnect = (e: GamepadEvent) => {
      connectedNameRef.current = e.gamepad.id;
      setConnectedName(e.gamepad.id);
    };
    const onDisconnect = () => {
      connectedNameRef.current = null;
      setConnectedName(null);
    };
    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);

    let rafId = 0;

    const buttonIndexMap: Array<[number, XboxButton]> = [
      [0, 'A'],
      [1, 'B'],
      [2, 'X'],
      [3, 'Y'],
      [4, 'LB'],
      [5, 'RB'],
      [8, 'VIEW'],
      [9, 'START'],
    ];

    const poll = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);

      if (pad) {
        if (!connectedNameRef.current) {
          connectedNameRef.current = pad.id;
          setConnectedName(pad.id);
        }
        const now = performance.now();
        const dz = Math.max(0.15, optsRef.current.deadzone);

        // Edge-triggered Xbox face/shoulder/start buttons
        const prev = prevButtonsRef.current;
        for (const [idx, btn] of buttonIndexMap) {
          const pressed = Boolean(pad.buttons[idx]?.pressed);
          if (pressed && !prev[idx]) {
            setLastInputDevice('gamepad');
            optsRef.current.onButton(btn);
          }
          prev[idx] = pressed;
        }

        // Edge-triggered D-Pad Up (button 12): toggles World Map during gameplay
        const dpadUpPressed = Boolean(pad.buttons[12]?.pressed);
        if (dpadUpPressed && !prev[12]) {
          setLastInputDevice('gamepad');
          dpadUpConsumedRef.current = optsRef.current.onButton('DPAD_UP') === true;
        } else if (!dpadUpPressed) {
          dpadUpConsumedRef.current = false;
        }
        prev[12] = dpadUpPressed;

        // D-Pad (12..15) or Left Stick (axes 0, 1)
        const lx = Math.abs(pad.axes[0] ?? 0) > dz ? (pad.axes[0] ?? 0) : 0;
        const ly = Math.abs(pad.axes[1] ?? 0) > dz ? (pad.axes[1] ?? 0) : 0;

        let dir: NavDirection | null = null;
        if ((dpadUpPressed && !dpadUpConsumedRef.current) || ly < -0.45) dir = 'UP';
        else if (pad.buttons[13]?.pressed || ly > 0.45) dir = 'DOWN';
        else if (pad.buttons[14]?.pressed || lx < -0.45) dir = 'LEFT';
        else if (pad.buttons[15]?.pressed || lx > 0.45) dir = 'RIGHT';

        if (dir) {
          const elapsed = now - lastDirTimeRef.current;
          const threshold = dir === lastDirRef.current ? 190 : 80;
          if (elapsed > threshold) {
            lastDirTimeRef.current = now;
            lastDirRef.current = dir;
            setLastInputDevice('gamepad');
            optsRef.current.onNavigate(dir);
          }
        } else {
          lastDirRef.current = null;
        }

        // Right Stick (axes 2, 3) + LT/RT (buttons 6, 7) for World Map Pan/Zoom
        const rx = Math.abs(pad.axes[2] ?? 0) > dz ? (pad.axes[2] ?? 0) : 0;
        const ry = Math.abs(pad.axes[3] ?? 0) > dz ? (pad.axes[3] ?? 0) : 0;
        const lt = pad.buttons[6]?.value ?? 0;
        const rt = pad.buttons[7]?.value ?? 0;
        const zoomDelta = (rt > 0.25 ? 0.025 : 0) - (lt > 0.25 ? 0.025 : 0);

        if (rx !== 0 || ry !== 0 || zoomDelta !== 0) {
          setLastInputDevice('gamepad');
          optsRef.current.onRightStick?.(rx, ry, zoomDelta);
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
    };
  }, []);

  return {
    connectedName,
    lastInputDevice,
    setLastInputDevice,
  };
}
