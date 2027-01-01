import React, { createContext, useContext, useEffect, useMemo } from 'react';
import type { ItemCategory, MolimoLanguageCode, MolimoSettings, SectionView } from '../data/molimoData';

export type MapExploreState = 'Descoberto' | 'Em Progresso' | 'Bloqueado';

export interface Translations {
  sections: Record<SectionView, string>;
  hierarchyGroups: {
    scenes: string;
    systems: string;
    unity: string;
  };
  topbar: {
    file: string;
    view: string;
    checklist: string;
    validate: string;
    mapTitle: string;
    equipTitle: string;
    pauseTitle: string;
    hierarchyTitle: string;
    gridTitle: string;
    veinsTitle: string;
    inspectorTitle: string;
  };
  sidebar: {
    hierarchy: string;
    activeSave: string;
    emptySlot: string;
    clickToRegister: string;
    slotPrefix: string;
  };
  gameview: {
    fit: string;
    actual: string;
    lowRes: string;
    vsyncOnly: string;
  };
  inspector: {
    cutsceneControl: string;
    pauseCutscene: string;
    startCutscene: string;
    skipToHud: string;
    video: string;
    images: string;
    phase: string;
    cue: string;
    transition: string;
    silence: string;
    subtitlesActive: string;
    dedicatedAudio: string;
    cutsceneVolume: string;
    safeMargins: string;
    hudSim: string;
    damage15: string;
    heal20: string;
    stamina25: string;
    xpMinus25: string;
    xpPlus25: string;
    autoRecover: string;
    identityScene: string;
    module: string;
    namespace: string;
    scene: string;
    prefab: string;
    scriptsCs: string;
    rectTransform: string;
    layout: string;
    sprites: string;
    audio: string;
    sessionState: string;
    activeSlot: string;
    character: string;
    save: string;
    empty: string;
    resolution: string;
    grid4px: string;
    unityCode: string;
    snippetCopied: (section: string) => string;
  };
  xboxBar: {
    confirm: string;
    back: string;
    quickSwap: string;
    cycleState: string;
    action2: string;
    routesLayer: string;
    bag: string;
    details: string;
    prevTab: string;
    nextTab: string;
    map: string;
    inventory: string;
    pause: string;
    padActive: string;
    keyboardPad: string;
  };
  statusBar: {
    ready: string;
    shortcuts: string;
    sceneActive: (label: string, preset: string) => string;
    mapClosed: (label: string) => string;
    mapOpened: string;
    inventoryClosed: (label: string) => string;
    inventoryOpened: string;
    saveWritten: (slotId: number, name: string) => string;
    savesCleared: string;
    gameViewChanged: (label: string, aspect: string) => string;
    healthKitUsed: string;
    itemBought: (name: string) => string;
    itemSold: (name: string, price: number) => string;
    checklistDone: string;
  };
  pause: {
    title: string;
    subtitle: string;
    resume: string;
    equipment: string;
    backToPause: string;
    restart: string;
    settings: string;
    mainMenu: string;
    restartTitle: string;
    restartBody: string;
    restartConfirm: string;
    quitTitle: string;
    quitBody: string;
    quitUnsavedBody: string;
    quitConfirm: string;
    cancel: string;
    restartedStatus: string;
  };
  checklist: {
    tabTitle: string;
    title: string;
    closeEsc: string;
    close: string;
    done: string;
    approved: string;
    review: string;
    pillars: Record<'hud' | 'inventory' | 'equipment' | 'shop' | 'palette' | 'borders', string>;
  };
  mainMenu: {
    headerTitle: string;
    headerSubtitle: (aspect: string) => string;
    tagline: string;
    newGame: string;
    continue: string;
    settings: string;
    credits: string;
    quit: string;
    clearSaves: string;
    selectSaveSlot: string;
    empty: string;
    backB: string;
    creditsTitle: string;
    edit: string;
    done: string;
    back: string;
    creditLabels: {
      prog: string;
      art: string;
      audio: string;
      thanks: string;
    };
    defaultThanks: string;
    slotModalContinue: string;
    slotModalOverwrite: string;
    slotModalClose: string;
    quitTab: string;
    quitQuestion: string;
    quitBody: string;
    no: string;
    confirm: string;
  };
  settings: {
    title: string;
    navAria: string;
    nav: {
      CONTROL: string;
      AUDIO: string;
      LANGUAGE: string;
      DISPLAY: string;
    };
    device: string;
    devicePrevAria: string;
    deviceNextAria: string;
    gamepadLabel: string;
    kmLabel: string;
    sensitivity: string;
    deadzone: string;
    vibration: string;
    on: string;
    off: string;
    gamepadMapTitle: string;
    gamepadMapNote: string;
    kmMapTitle: string;
    kmMapNote: string;
    gamepadLeft: Array<{ keyLabel: string; badgeClass?: string; action: string }>;
    gamepadRight: Array<{ keyLabel: string; badgeClass?: string; action: string }>;
    keyboardLeft: Array<{ keyLabel: string; badgeClass?: string; action: string }>;
    mouseRight: Array<{ keyLabel: string; badgeClass?: string; action: string }>;
    muteAudio: string;
    master: string;
    music: string;
    sfx: string;
    ui: string;
    language: string;
    langPrevAria: string;
    langNextAria: string;
    regionCode: string;
    resolution: string;
    resPrevAria: string;
    resNextAria: string;
    mode: string;
    modePrevAria: string;
    modeNextAria: string;
    vsync: string;
    displayModes: Record<MolimoSettings['display']['mode'], string>;
    footerConfirm: string;
    footerAdjust: string;
    footerSection: string;
    footerBack: string;
    reset: string;
    back: string;
  };
  registration: {
    headerTitle: string;
    headerSubtitle: string;
    title: string;
    inputAria: string;
    confirm: string;
    delete: string;
    cancel: string;
  };
  cutscene: {
    headerTitle: string;
    headerSubtitle: (aspect: string) => string;
    videoSlot: string;
    skip: string;
    cues: Record<'seq_01' | 'seq_02' | 'seq_03', { label: string; text: string }>;
  };
  hud: {
    headerTitle: string;
    headerSubtitle: (aspect: string) => string;
    critical: string;
    stable: string;
    presets: Record<'exploracao' | 'combate' | 'critico' | 'stamina_baixa', string>;
  };
  worldMap: {
    headerTitle: string;
    headerSubtitle: string;
    tabTitle: string;
    zoom: string;
    all: string;
    routes: string;
    zoomIn: string;
    zoomOut: string;
    centerKim: string;
    hint: string;
    currentPos: string;
    objective: string;
    focusRegion: string;
    cycleState: string;
    states: Record<MapExploreState, string>;
    regions: Record<string, { name: string; objective: string; desc: string }>;
  };
  soundKit: {
    headerTitle: string;
    headerSubtitle: string;
    mixerTab: string;
    listen: string;
    rate: string;
    transition: string;
    zeroSound: string;
    masterVol: string;
    uiVol: string;
    mutedBtn: string;
    activeBtn: string;
    descs: {
      UI_Select: string;
      UI_Enter: string;
      UI_Exit: string;
    };
  };
  inventory: {
    headerTitle: string;
    headerSubtitle: string;
    slotsCount: (n: number) => string;
    tabTitle: string;
    value: string;
    useItem: string;
    equip: string;
    details: string;
    discard: string;
    consumed: (name: string) => string;
    equipped: (name: string) => string;
    inspected: (name: string) => string;
    discarded: (name: string) => string;
    categories: Record<ItemCategory, string>;
  };
  equipment: {
    headerTitle: string;
    headerSubtitle: string;
    criticalSuffix: string;
    tabTitle: string;
    guardian: string;
    bag: string;
    bagTitle: string;
    bagDesc: string;
    qty: string;
    openLetter: string;
    useHealthKit: string;
    slotPrefix: string;
    alternatives: string;
    swap: string;
    closeLetter: string;
    attack: string;
    block: string;
    health: string;
    agility: string;
    quickSwapNotice: (item: string, slot: string) => string;
    equipNotice: (item: string, slot: string) => string;
    bagInspectNotice: (item: string) => string;
    kitApplied: string;
    kitNotCritical: (hp: number) => string;
    slotLabels: Record<'Escudo Ancestral' | 'Sacola' | 'Arma Principal', string>;
  };
  shop: {
    headerTitle: string;
    headerSubtitle: string;
    tabTitle: string;
    merchant: string;
    buy: string;
    sell: string;
    stock: string;
    balanceAfter: string;
    buyBtn: (price: number) => string;
    sellBtn: (price: number) => string;
    boughtNotice: (name: string, price: number) => string;
    soldNotice: (name: string, price: number) => string;
    insufficientNotice: string;
    unavailableNotice: string;
    inspectNotice: (name: string, category: string, price: number) => string;
  };
  palette: {
    headerTitle: string;
    headerSubtitle: string;
    copied: (hex: string) => string;
    groups: Record<string, string>;
  };
  unityHub: {
    headerTitle: string;
    headerSubtitle: string;
    sprites: string;
    code: string;
    scenes: string;
    target: string;
    tabs: {
      INPUT: string;
      ASMDEF: string;
      ASSETS: string;
      SETUP: string;
    };
    setupLines: [string, string, string, string];
  };
}

const PT_PT: Translations = {
  sections: {
    ALL: 'Visão Completa',
    MAIN_MENU: 'Main Menu',
    REGISTRATION: 'Registo',
    CUTSCENE: 'Cutscene System',
    HUD: 'HUD',
    WORLD_MAP: 'Mapa',
    INVENTORY: 'Inventário',
    EQUIPMENT: 'Equipamento',
    SHOP: 'Loja',
    SYSTEM: 'Paleta & Silhuetas',
    UNITY: 'Unity 6.5',
  },
  hierarchyGroups: {
    scenes: 'CENAS & FLUXO',
    systems: 'SISTEMAS UI',
    unity: 'SISTEMA & UNITY',
  },
  topbar: {
    file: 'Ficheiro',
    view: 'Vista',
    checklist: 'Checklist',
    validate: 'Validar',
    mapTitle: 'World Map [D-Pad ↑ / M]',
    equipTitle: 'Equipamentos [9]',
    pauseTitle: 'Pausa Rápida [Start / F9]',
    hierarchyTitle: 'Alternar Hierarquia [H]',
    gridTitle: 'Alternar Grade 4px [G]',
    veinsTitle: 'Alternar The Veins [V]',
    inspectorTitle: 'Alternar Inspector [I]',
  },
  sidebar: {
    hierarchy: 'HIERARQUIA',
    activeSave: 'SAVE ATIVO',
    emptySlot: 'Slot vazio',
    clickToRegister: 'Clique para registrar',
    slotPrefix: 'SLOT',
  },
  gameview: {
    fit: 'Ajustar (Fit)',
    actual: 'Real (1:1)',
    lowRes: 'Low Resolution Aspect Ratios',
    vsyncOnly: 'VSync (Game view only)',
  },
  inspector: {
    cutsceneControl: 'CONTROLO (CUTSCENE)',
    pauseCutscene: 'Pausar',
    startCutscene: 'Iniciar Cutscene',
    skipToHud: 'Saltar HUD',
    video: 'Video',
    images: 'Imagens',
    phase: 'Fase',
    cue: 'Cue',
    transition: 'Trans.',
    silence: 'Silêncio',
    subtitlesActive: 'Legendas Ativas',
    dedicatedAudio: 'Áudio Dedicado (D2/A2/F3)',
    cutsceneVolume: 'Volume Cutscene',
    safeMargins: 'Margens Seguras',
    hudSim: 'SIMULAÇÃO & OPÇÕES (HUD)',
    damage15: 'Dano -15',
    heal20: 'Curar +20',
    stamina25: 'Stamina -25',
    xpMinus25: 'XP -25',
    xpPlus25: 'XP +25',
    autoRecover: 'Auto-Recup. Stamina & XP',
    identityScene: 'IDENTIDADE & CENA',
    module: 'Módulo',
    namespace: 'Namespace',
    scene: 'Cena',
    prefab: 'Prefab',
    scriptsCs: 'SCRIPTS C#',
    rectTransform: 'RECTTRANSFORM & 9-SLICE',
    layout: 'Layout',
    sprites: 'Sprites',
    audio: 'Áudio',
    sessionState: 'ESTADO DA SESSÃO',
    activeSlot: 'Slot Ativo',
    character: 'Personagem',
    save: 'Save',
    empty: '(Vazio)',
    resolution: 'Resolução',
    grid4px: 'Grade 4px',
    unityCode: 'CÓDIGO UNITY 6.5',
    snippetCopied: (s) => `Snippet C# (${s}) copiado`,
  },
  xboxBar: {
    confirm: 'Confirmar',
    back: 'Voltar',
    quickSwap: 'Quick-Swap',
    cycleState: 'Ciclar Estado',
    action2: 'Ação 2',
    routesLayer: 'Camada Rotas',
    bag: 'Sacola',
    details: 'Detalhes',
    prevTab: 'PrevTab',
    nextTab: 'NextTab',
    map: 'Mapa [M]',
    inventory: 'Inventário [F8]',
    pause: 'Pause [F9]',
    padActive: '● XBOX PAD ATIVO',
    keyboardPad: '○ TECLADO [SETAS] / XBOX PAD',
  },
  statusBar: {
    ready: 'Unity 6.5 Workbench pronto · 1920×1080 (16:9) · Input System: New',
    shortcuts: '[G] Grade · [V] Veins · [H] Hierarquia · [I] Inspector',
    sceneActive: (l, p) => `Cena / Módulo ativo: ${l} · ${p}`,
    mapClosed: (l) => `World Map fechado · Gameplay retomada (${l})`,
    mapOpened: 'UI/MapToggle (<Gamepad>/dpad/up): World Map aberto · Gameplay pausada',
    inventoryClosed: (l) => `Inventário fechado · Gameplay retomada (${l})`,
    inventoryOpened: 'UI/InventoryToggle (<Gamepad>/select): Inventário aberto · Gameplay pausada',
    saveWritten: (id, name) => `Save gravado em Slot 0${id} (${name})`,
    savesCleared: 'Todos os Save Slots foram limpos',
    gameViewChanged: (l, a) => `Game View: ${l} (${a})`,
    healthKitUsed: 'Kit Base de Saúde usado: Kim recuperou +35 PV',
    itemBought: (name) => `${name} comprado e guardado na Sacola`,
    itemSold: (name, price) => `${name} vendido (+${price} Aurum)`,
    checklistDone: 'Checklist Unity 6.5 concluída',
  },
  pause: {
    title: 'PAUSA',
    subtitle: 'JOGO SUSPENSO · [START / ESC]',
    resume: 'RETOMAR',
    equipment: 'EQUIPMENT',
    backToPause: '‹ PAUSE [B / ESC]',
    restart: 'REINICIAR',
    settings: 'DEFINIÇÕES',
    mainMenu: 'MENU PRINCIPAL',
    restartTitle: 'REINICIAR SESSÃO?',
    restartBody: 'Reiniciar a sessão atual sem alterar nem apagar os registos guardados?',
    restartConfirm: 'Reiniciar',
    quitTitle: 'SAIR PARA O MENU PRINCIPAL?',
    quitBody: 'Sair da sessão atual e regressar ao Menu Principal?',
    quitUnsavedBody: 'Existem alterações não guardadas na sessão atual. Sair para o Menu Principal e descartar alterações?',
    quitConfirm: 'Sair para Menu',
    cancel: 'Cancelar',
    restartedStatus: 'Sessão reiniciada · saves preservados.',
  },
  checklist: {
    tabTitle: 'VALIDAÇÃO · UNITY 6.5',
    title: 'CHECKLIST ARTÍSTICA & TÉCNICA',
    closeEsc: 'Fechar [Esc]',
    close: 'Fechar',
    done: 'Concluir',
    approved: 'APROVADO',
    review: 'REVER',
    pillars: {
      hud: '01. HUD & Diálogo sobre o cenário atmosférico desolado',
      inventory: '02. Inventário leve com contornos finos de 1px',
      equipment: '03. Silhueta da Guardiã e encaixes de Equipamento',
      shop: '04. Loja minimalista e Janela de Confirmação',
      palette: '05. Cutscene System (sem barras de loading visíveis)',
      borders: '06. Artfact The Veins restaurado & botões de silhueta',
    },
  },
  mainMenu: {
    headerTitle: '00. Main Menu & Fluxo Inicial',
    headerSubtitle: (a) => `Viewport ${a} com Save Slots empilhados, Definições minimalistas e créditos editáveis.`,
    tagline: 'THE ETERNAL LIGHT',
    newGame: 'Novo Jogo',
    continue: 'Continuar',
    settings: 'Definições',
    credits: 'Créditos',
    quit: 'Sair',
    clearSaves: 'Limpar Saves',
    selectSaveSlot: 'SELECIONAR SAVE SLOT',
    empty: 'VAZIO',
    backB: 'Voltar [B]',
    creditsTitle: 'CRÉDITOS',
    edit: 'Editar',
    done: 'Concluir',
    back: 'Voltar',
    creditLabels: {
      prog: 'Programação',
      art: 'Direção Artística',
      audio: 'Música & Som',
      thanks: 'Agradecimentos',
    },
    defaultThanks: 'Comunidade Molimo',
    slotModalContinue: 'Continuar',
    slotModalOverwrite: 'Sobrescrever',
    slotModalClose: 'Fechar',
    quitTab: 'CONFIRMAÇÃO',
    quitQuestion: 'DESEJA SAIR?',
    quitBody: 'Este é o preview interativo Desktop HD do UI Kit MOLIMO para Unity 6.5. Nenhum progresso salvo será perdido.',
    no: 'Não',
    confirm: 'Confirmar',
  },
  settings: {
    title: 'Definições',
    navAria: 'Secções de definições',
    nav: {
      CONTROL: 'Controlo',
      AUDIO: 'Áudio',
      LANGUAGE: 'Idioma',
      DISPLAY: 'Ecrã',
    },
    device: 'Dispositivo',
    devicePrevAria: 'Dispositivo anterior',
    deviceNextAria: 'Dispositivo seguinte',
    gamepadLabel: 'GAMEPAD',
    kmLabel: 'TECLADO + RATO',
    sensitivity: 'Sensibilidade',
    deadzone: 'Zona Morta (Deadzone)',
    vibration: 'Vibração do Gamepad',
    on: 'LIGADO',
    off: 'DESLIGADO',
    gamepadMapTitle: 'MAPA DO GAMEPAD · JOGADOR',
    gamepadMapNote: 'REFERÊNCIA DE BOTÕES (SOMENTE LEITURA)',
    kmMapTitle: 'MAPA DE TECLADO + RATO · JOGADOR',
    kmMapNote: 'REFERÊNCIA DE TECLAS (SOMENTE LEITURA)',
    gamepadLeft: [
      { keyLabel: 'LT', badgeClass: 'shoulder', action: 'Correr · Sprint' },
      { keyLabel: 'LB', badgeClass: 'shoulder', action: 'Bloquear · Block' },
      { keyLabel: 'STICK ESQ.', action: 'Mover · Move' },
      { keyLabel: 'L3 (CLICK)', action: 'Pressionar · LeftStickPress' },
      { keyLabel: 'D-PAD ← / →', action: 'Anterior / Seguinte' },
      { keyLabel: 'D-PAD ↓', action: 'Curar · Heal' },
    ],
    gamepadRight: [
      { keyLabel: 'Y + RT', badgeClass: 'combo', action: 'Arremessar · Throw' },
      { keyLabel: 'X', badgeClass: 'x', action: 'Atacar · Attack' },
      { keyLabel: 'Y', badgeClass: 'y', action: 'Interagir · Interact' },
      { keyLabel: 'A', badgeClass: 'a', action: 'Saltar · Jump' },
      { keyLabel: 'B', badgeClass: 'b', action: 'Rolar · Roll' },
      { keyLabel: 'STICK DIR.', action: 'Olhar / Câmara · Look' },
    ],
    keyboardLeft: [
      { keyLabel: 'W A S D / ↑↓←→', action: 'Mover · Move' },
      { keyLabel: 'SPACE / SHIFT', action: 'Esquiva · Dodge' },
      { keyLabel: 'Q', badgeClass: 'y', action: 'Habilidade Especial' },
      { keyLabel: 'CTRL', action: 'Escudo / Defesa' },
      { keyLabel: 'E', badgeClass: 'a', action: 'Ação / Companheiro' },
      { keyLabel: 'R', badgeClass: 'b', action: 'Ataque Pesado' },
    ],
    mouseRight: [
      { keyLabel: 'RATO', action: 'Olhar / Câmara · Look' },
      { keyLabel: 'LMB / J', badgeClass: 'x', action: 'Ataque Primário' },
      { keyLabel: 'RMB / K', badgeClass: 'shoulder', action: 'Ataque Secundário' },
      { keyLabel: 'M', action: 'Mapa Interativo' },
      { keyLabel: 'ESC', action: 'Pausa / Voltar' },
      { keyLabel: 'TAB / [ ]', action: 'Alternar Aba' },
    ],
    muteAudio: 'Silenciar Áudio',
    master: 'Master',
    music: 'Música',
    sfx: 'SFX',
    ui: 'UI',
    language: 'Idioma',
    langPrevAria: 'Idioma anterior',
    langNextAria: 'Idioma seguinte',
    regionCode: 'Código Regional',
    resolution: 'Resolução',
    resPrevAria: 'Resolução anterior',
    resNextAria: 'Resolução seguinte',
    mode: 'Modo',
    modePrevAria: 'Modo anterior',
    modeNextAria: 'Modo seguinte',
    vsync: 'VSync',
    displayModes: {
      Fullscreen: 'Ecrã Inteiro',
      Windowed: 'Janela',
      Borderless: 'Sem Bordas',
    },
    footerConfirm: 'Confirmar',
    footerAdjust: 'Ajustar',
    footerSection: 'Secção',
    footerBack: 'Voltar',
    reset: 'RESTAURAR',
    back: 'VOLTAR',
  },
  registration: {
    headerTitle: '01. Registo da Guardiã',
    headerSubtitle: 'Modal ENTER NAME.',
    title: 'ENTER NAME',
    inputAria: 'Nome da guardiã',
    confirm: 'CONFIRM',
    delete: 'DELETE',
    cancel: 'CANCEL',
  },
  cutscene: {
    headerTitle: '02. Cutscene System',
    headerSubtitle: (a) => `Viewport ${a} sem barras de loading em tempo real.`,
    videoSlot: 'VIDEO SLOT (MP4/WebM Substituível)',
    skip: 'Skip ›',
    cues: {
      seq_01: { label: 'Frame Demo 01 / Sequência Substituível', text: 'Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.' },
      seq_02: { label: 'Frame Demo 02 / Sequência Substituível', text: 'Kim desperta entre as ruínas silenciosas — carregando a última centelha de Molimo.' },
      seq_03: { label: 'Frame Demo 03 / Sequência Substituível', text: 'A travessia começa além do santuário esquecido.' },
    },
  },
  hud: {
    headerTitle: '01. HUD',
    headerSubtitle: (a) => `Viewport ${a} limpo com barras compactas inspiradas em Hyper Light Drifter.`,
    critical: 'CRÍTICO',
    stable: 'ESTÁVEL',
    presets: {
      exploracao: 'Exploração',
      combate: 'Em Combate',
      critico: 'Vida Crítica',
      stamina_baixa: 'Stamina Baixa',
    },
  },
  worldMap: {
    headerTitle: '03. Mapa Interativo',
    headerSubtitle: 'Cartografia HLD outline-free com pan por arraste, zoom suave e foco automático.',
    tabTitle: 'MAPA DO MUNDO · CARTOGRAFIA',
    zoom: 'Zoom',
    all: 'Todos',
    routes: 'Rotas [Y]',
    zoomIn: 'Zoom +',
    zoomOut: 'Zoom −',
    centerKim: 'Centrar em Kim',
    hint: 'Arraste ou R-Stick: Pan · Roda: Zoom',
    currentPos: '· POSIÇÃO ATUAL: KIM',
    objective: 'OBJETIVO',
    focusRegion: 'Focar Região [A]',
    cycleState: 'Alternar Estado [X]',
    states: {
      Descoberto: 'Descoberto',
      'Em Progresso': 'Em Progresso',
      Bloqueado: 'Bloqueado',
    },
    regions: {
      central: { name: 'Santuário Exterior', objective: 'Ativar o monólito central de Molimo', desc: 'Setor central estabilizado com rota direta para o norte e arquivo de bronze.' },
      north: { name: 'Cidadela do Norte', objective: 'Restaurar 2 veias solares da torre', desc: 'Setor elevado com sinal ativo do objetivo principal.' },
      east: { name: 'Arquivo de Bronze', objective: 'Recuperar o selo antigo de passagem', desc: 'Câmara de registos e relíquias ligada ao corredor oriental.' },
      west: { name: 'Abismo Ocidental', objective: 'Acesso selado · requer Selo Real', desc: 'Passagem bloqueada por comporta ancestral.' },
      south: { name: 'Jardim Submerso', objective: 'Drenar a câmara inferior de Solis', desc: 'Ruínas alagadas em reconhecimento tático.' },
      observatory: { name: 'Observatório Solar', objective: 'Sinal fraco · região não visitada', desc: 'Setor exterior ainda fora do alcance cartográfico.' },
    },
  },
  soundKit: {
    headerTitle: '06. Áudio UI & Cutscene',
    headerSubtitle: 'Audição direta dos 3 WAVs oficiais (48kHz/24-bit) via Web Audio.',
    mixerTab: 'MIXER UI',
    listen: 'Ouvir',
    rate: 'Taxa',
    transition: 'Trans.',
    zeroSound: '0 Som',
    masterVol: 'Master Volume',
    uiVol: 'UI Volume',
    mutedBtn: 'Silenciado (Ativar)',
    activeBtn: 'Áudio Ativo (Silenciar)',
    descs: {
      UI_Select: 'Navegação / foco / hover / troca de tecla VKB',
      UI_Enter: 'Confirmar botão / inserir letra / aplicar Definições',
      UI_Exit: 'Cancelar / Back / Delete / Quit Modal / erro',
    },
  },
  inventory: {
    headerTitle: '02. Inventário',
    headerSubtitle: 'Split 7:5 — grelha aérea 5×4 à esquerda e inspetor tático à direita.',
    slotsCount: (n) => `${n} / 20 espaços`,
    tabTitle: 'INVENTÁRIO · 1920×1080',
    value: 'Valor',
    useItem: 'Usar Item',
    equip: 'Equipar',
    details: 'Detalhes [Y]',
    discard: 'Descartar [X]',
    consumed: (n) => `Consumido: ${n}`,
    equipped: (n) => `Equipado: ${n}`,
    inspected: (n) => `Inspecionado: ${n}`,
    discarded: (n) => `Marcado para descarte: ${n}`,
    categories: {
      Todos: 'Todos',
      Armas: 'Armas',
      Escudos: 'Escudos',
      Armaduras: 'Armaduras',
      Relíquias: 'Relíquias',
      Consumíveis: 'Consumíveis',
    },
  },
  equipment: {
    headerTitle: '03. Equipamento',
    headerSubtitle: 'Escudo à esquerda, Arma Principal à direita e Sacola ao centro inferior.',
    criticalSuffix: '(CRÍTICO)',
    tabTitle: 'EQUIPAMENTO · KIM',
    guardian: 'KIM · GUARDIÃ',
    bag: 'SACOLA',
    bagTitle: 'SACOLA DA GUARDIÃ',
    bagDesc: 'Contém a Carta inicial, o Kit Base de Saúde e os itens adquiridos na Loja ou colhidos.',
    qty: 'Qtd',
    openLetter: 'Abrir Carta',
    useHealthKit: 'Usar Kit Base (+35 PV)',
    slotPrefix: 'ENCAIXE',
    alternatives: 'ALTERNATIVAS',
    swap: 'Trocar',
    closeLetter: 'Fechar Carta [B]',
    attack: 'Ataque',
    block: 'Bloqueio',
    health: 'Saúde',
    agility: 'Agil.',
    quickSwapNotice: (item, slot) => `Quick-Swap [X]: ${item} equipado em ${slot}.`,
    equipNotice: (item, slot) => `${item} equipado em ${slot}.`,
    bagInspectNotice: (item) => `${item} inspecionado na Sacola.`,
    kitApplied: 'Kit Base de Saúde aplicado: +35 PV restaurados em estado crítico.',
    kitNotCritical: (hp) => `Saúde atual (${hp} PV) não está crítica. O Kit Base só cura em estado crítico (≤ 25 PV).`,
    slotLabels: {
      'Escudo Ancestral': 'Escudo Ancestral',
      Sacola: 'Sacola',
      'Arma Principal': 'Arma Principal',
    },
  },
  shop: {
    headerTitle: '04. Loja & Confirmação',
    headerSubtitle: 'Split 7:5 — catálogo hairline à esquerda e inspetor de transação à direita.',
    tabTitle: 'LOJA · RELICÁRIO DO NÔMADE',
    merchant: 'Comerciante das Ruínas de Solis',
    buy: 'Comprar',
    sell: 'Vender',
    stock: 'Estoque',
    balanceAfter: 'Saldo após operação',
    buyBtn: (p) => `Comprar (${p} Aurum)`,
    sellBtn: (p) => `Vender (${p} Aurum)`,
    boughtNotice: (n, p) => `Adquirido: ${n} (-${p} Aurum) · Guardado na Sacola`,
    soldNotice: (n, p) => `Vendido: ${n} (+${p} Aurum)`,
    insufficientNotice: 'Aurum insuficiente ou sem estoque.',
    unavailableNotice: 'Item indisponível para venda.',
    inspectNotice: (n, c, p) => `${n} · ${c} · ${p} Aurum`,
  },
  palette: {
    headerTitle: '05. Paleta Cromática — 60/30/10',
    headerSubtitle: 'Clique em qualquer amostra para copiar o código HEX.',
    copied: (hex) => `Copiado: ${hex}`,
    groups: {
      '60% Fundos & Pedra': '60% Fundos & Pedra',
      '30% Marfim, Bronze & Terra': '30% Marfim, Bronze & Terra',
      '10% Ouro Real & Acentos Naturais': '10% Ouro Real & Acentos Naturais',
    },
  },
  unityHub: {
    headerTitle: 'Pacote Único · Unity 6.5 (6000.5)',
    headerSubtitle: 'UI_Kit_Molimo_LulucaGamedev — compatível com Unity 6.5 URP, Input System (New) e uGUI/TMP.',
    sprites: 'Sprites & Fontes',
    code: 'Scripts C#',
    scenes: 'Cenas & Prefabs',
    target: 'Alvo',
    tabs: {
      INPUT: 'Input System (Xbox)',
      ASMDEF: 'asmdef / Manifest',
      ASSETS: 'Assets & UI',
      SETUP: 'Instalação',
    },
    setupLines: [
      '1. Importe MOLIMO_UI_Kit_Unity65_URP.unitypackage (extrai Assets/UI_Kit/).',
      '2. Ative Input System Package (New) e TextMeshPro (uGUI 2.0+).',
      '3. Execute Molimo > Validate UI_Kit Integrity (Unity 6.5 URP).',
      '4. Abra Assets/UI_Kit/Scenes/UIKit_MainMenu.unity em Game View 1920×1080 (16:9).',
    ],
  },
};

const EN_US: Translations = {
  sections: {
    ALL: 'Full Overview',
    MAIN_MENU: 'Main Menu',
    REGISTRATION: 'Registration',
    CUTSCENE: 'Cutscene System',
    HUD: 'HUD',
    WORLD_MAP: 'Map',
    INVENTORY: 'Inventory',
    EQUIPMENT: 'Equipment',
    SHOP: 'Shop',
    SYSTEM: 'Palette & Silhouettes',
    UNITY: 'Unity 6.5',
  },
  hierarchyGroups: {
    scenes: 'SCENES & FLOW',
    systems: 'UI SYSTEMS',
    unity: 'SYSTEM & UNITY',
  },
  topbar: {
    file: 'File',
    view: 'View',
    checklist: 'Checklist',
    validate: 'Validate',
    mapTitle: 'Interactive Map [View / M]',
    equipTitle: 'Equipment [9]',
    pauseTitle: 'Quick Pause [Start / F9]',
    hierarchyTitle: 'Toggle Hierarchy [H]',
    gridTitle: 'Toggle 4px Grid [G]',
    veinsTitle: 'Toggle The Veins [V]',
    inspectorTitle: 'Toggle Inspector [I]',
  },
  sidebar: {
    hierarchy: 'HIERARCHY',
    activeSave: 'ACTIVE SAVE',
    emptySlot: 'Empty slot',
    clickToRegister: 'Click to register',
    slotPrefix: 'SLOT',
  },
  gameview: {
    fit: 'Fit',
    actual: 'Actual (1:1)',
    lowRes: 'Low Resolution Aspect Ratios',
    vsyncOnly: 'VSync (Game view only)',
  },
  inspector: {
    cutsceneControl: 'CONTROL (CUTSCENE)',
    pauseCutscene: 'Pause',
    startCutscene: 'Play Cutscene',
    skipToHud: 'Skip to HUD',
    video: 'Video',
    images: 'Images',
    phase: 'Phase',
    cue: 'Cue',
    transition: 'Trans.',
    silence: 'Silence',
    subtitlesActive: 'Subtitles Active',
    dedicatedAudio: 'Dedicated Audio (D2/A2/F3)',
    cutsceneVolume: 'Cutscene Volume',
    safeMargins: 'Safe Margins',
    hudSim: 'SIMULATION & OPTIONS (HUD)',
    damage15: 'Damage -15',
    heal20: 'Heal +20',
    stamina25: 'Stamina -25',
    xpMinus25: 'XP -25',
    xpPlus25: 'XP +25',
    autoRecover: 'Auto-Recover Stamina & XP',
    identityScene: 'IDENTITY & SCENE',
    module: 'Module',
    namespace: 'Namespace',
    scene: 'Scene',
    prefab: 'Prefab',
    scriptsCs: 'C# SCRIPTS',
    rectTransform: 'RECTTRANSFORM & 9-SLICE',
    layout: 'Layout',
    sprites: 'Sprites',
    audio: 'Audio',
    sessionState: 'SESSION STATE',
    activeSlot: 'Active Slot',
    character: 'Character',
    save: 'Save',
    empty: '(Empty)',
    resolution: 'Resolution',
    grid4px: '4px Grid',
    unityCode: 'UNITY 6.5 CODE',
    snippetCopied: (s) => `C# snippet (${s}) copied`,
  },
  xboxBar: {
    confirm: 'Confirm',
    back: 'Back',
    quickSwap: 'Quick-Swap',
    cycleState: 'Cycle State',
    action2: 'Action 2',
    routesLayer: 'Routes Layer',
    bag: 'Bag',
    details: 'Details',
    prevTab: 'PrevTab',
    nextTab: 'NextTab',
    map: 'Map [M]',
    inventory: 'Inventory [F8]',
    pause: 'Pause [F9]',
    padActive: '● XBOX PAD ACTIVE',
    keyboardPad: '○ KEYBOARD [ARROWS] / XBOX PAD',
  },
  statusBar: {
    ready: 'Unity 6.5 Workbench ready · 1920×1080 (16:9) · Input System: New',
    shortcuts: '[G] Grid · [V] Veins · [H] Hierarchy · [I] Inspector',
    sceneActive: (l, p) => `Active Scene / Module: ${l} · ${p}`,
    mapClosed: (l) => `World Map closed · Gameplay resumed (${l})`,
    mapOpened: 'UI/MapToggle (<Gamepad>/dpad/up): World Map opened · Gameplay paused',
    inventoryClosed: (l) => `Inventory closed · Gameplay resumed (${l})`,
    inventoryOpened: 'UI/InventoryToggle (<Gamepad>/select): Inventory opened · Gameplay paused',
    saveWritten: (id, name) => `Save written to Slot 0${id} (${name})`,
    savesCleared: 'All Save Slots cleared',
    gameViewChanged: (l, a) => `Game View: ${l} (${a})`,
    healthKitUsed: 'Basic Health Kit used: Kim recovered +35 HP',
    itemBought: (name) => `${name} purchased and stored in Bag`,
    itemSold: (name, price) => `${name} sold (+${price} Aurum)`,
    checklistDone: 'Unity 6.5 checklist completed',
  },
  pause: {
    title: 'PAUSED',
    subtitle: 'GAME PAUSED · [START / ESC]',
    resume: 'RESUME',
    equipment: 'EQUIPMENT',
    backToPause: '‹ PAUSE [B / ESC]',
    restart: 'RESTART',
    settings: 'SETTINGS',
    mainMenu: 'MAIN MENU',
    restartTitle: 'RESTART SESSION?',
    restartBody: 'Restart the current gameplay session without modifying or erasing saved slots?',
    restartConfirm: 'Restart',
    quitTitle: 'RETURN TO MAIN MENU?',
    quitBody: 'Exit the current session and return to the Main Menu?',
    quitUnsavedBody: 'You have unsaved progress in this session. Exit to the Main Menu and discard unsaved changes?',
    quitConfirm: 'Exit to Menu',
    cancel: 'Cancel',
    restartedStatus: 'Session restarted · save slots preserved.',
  },
  checklist: {
    tabTitle: 'VALIDATION · UNITY 6.5',
    title: 'ART & TECHNICAL CHECKLIST',
    closeEsc: 'Close [Esc]',
    close: 'Close',
    done: 'Done',
    approved: 'APPROVED',
    review: 'REVIEW',
    pillars: {
      hud: '01. HUD & Dialogue over desolate atmospheric backdrop',
      inventory: '02. Lightweight inventory with 1px hairline borders',
      equipment: '03. Guardian silhouette & Equipment sockets',
      shop: '04. Minimalist Shop & Confirmation modal',
      palette: '05. Cutscene System (no visible loading bars)',
      borders: '06. The Veins artifact restored & silhouette buttons',
    },
  },
  mainMenu: {
    headerTitle: '00. Main Menu & Boot Flow',
    headerSubtitle: (a) => `${a} viewport with stacked Save Slots, minimalist Settings, and editable credits.`,
    tagline: 'THE ETERNAL LIGHT',
    newGame: 'New Game',
    continue: 'Continue',
    settings: 'Settings',
    credits: 'Credits',
    quit: 'Quit',
    clearSaves: 'Clear Saves',
    selectSaveSlot: 'SELECT SAVE SLOT',
    empty: 'EMPTY',
    backB: 'Back [B]',
    creditsTitle: 'CREDITS',
    edit: 'Edit',
    done: 'Done',
    back: 'Back',
    creditLabels: {
      prog: 'Programming',
      art: 'Art Direction',
      audio: 'Music & Sound',
      thanks: 'Special Thanks',
    },
    defaultThanks: 'Molimo Community',
    slotModalContinue: 'Continue',
    slotModalOverwrite: 'Overwrite',
    slotModalClose: 'Close',
    quitTab: 'CONFIRMATION',
    quitQuestion: 'QUIT GAME?',
    quitBody: 'This is the interactive Desktop HD preview of the MOLIMO UI Kit for Unity 6.5. No saved progress will be lost.',
    no: 'No',
    confirm: 'Confirm',
  },
  settings: {
    title: 'Settings',
    navAria: 'Settings sections',
    nav: {
      CONTROL: 'Control',
      AUDIO: 'Audio',
      LANGUAGE: 'Language',
      DISPLAY: 'Display',
    },
    device: 'Device',
    devicePrevAria: 'Previous device',
    deviceNextAria: 'Next device',
    gamepadLabel: 'GAMEPAD',
    kmLabel: 'KEYBOARD + MOUSE',
    sensitivity: 'Sensitivity',
    deadzone: 'Deadzone',
    vibration: 'Gamepad Vibration',
    on: 'ON',
    off: 'OFF',
    gamepadMapTitle: 'GAMEPAD MAP · PLAYER',
    gamepadMapNote: 'BUTTON REFERENCE (READ-ONLY)',
    kmMapTitle: 'KEYBOARD + MOUSE MAP · PLAYER',
    kmMapNote: 'KEY REFERENCE (READ-ONLY)',
    gamepadLeft: [
      { keyLabel: 'LT', badgeClass: 'shoulder', action: 'Sprint' },
      { keyLabel: 'LB', badgeClass: 'shoulder', action: 'Block' },
      { keyLabel: 'LEFT STICK', action: 'Move' },
      { keyLabel: 'L3 (CLICK)', action: 'LeftStickPress' },
      { keyLabel: 'D-PAD ← / →', action: 'Previous / Next' },
      { keyLabel: 'D-PAD ↓', action: 'Heal' },
    ],
    gamepadRight: [
      { keyLabel: 'Y + RT', badgeClass: 'combo', action: 'Throw' },
      { keyLabel: 'X', badgeClass: 'x', action: 'Attack' },
      { keyLabel: 'Y', badgeClass: 'y', action: 'Interact' },
      { keyLabel: 'A', badgeClass: 'a', action: 'Jump' },
      { keyLabel: 'B', badgeClass: 'b', action: 'Roll' },
      { keyLabel: 'RIGHT STICK', action: 'Look / Camera' },
    ],
    keyboardLeft: [
      { keyLabel: 'W A S D / ↑↓←→', action: 'Move' },
      { keyLabel: 'SPACE / SHIFT', action: 'Dodge' },
      { keyLabel: 'Q', badgeClass: 'y', action: 'Special Ability' },
      { keyLabel: 'CTRL', action: 'Shield / Guard' },
      { keyLabel: 'E', badgeClass: 'a', action: 'Action / Companion' },
      { keyLabel: 'R', badgeClass: 'b', action: 'Heavy Attack' },
    ],
    mouseRight: [
      { keyLabel: 'MOUSE', action: 'Look / Camera' },
      { keyLabel: 'LMB / J', badgeClass: 'x', action: 'Primary Attack' },
      { keyLabel: 'RMB / K', badgeClass: 'shoulder', action: 'Secondary Attack' },
      { keyLabel: 'M', action: 'Interactive Map' },
      { keyLabel: 'ESC', action: 'Pause / Back' },
      { keyLabel: 'TAB / [ ]', action: 'Switch Tab' },
    ],
    muteAudio: 'Mute Audio',
    master: 'Master',
    music: 'Music',
    sfx: 'SFX',
    ui: 'UI',
    language: 'Language',
    langPrevAria: 'Previous language',
    langNextAria: 'Next language',
    regionCode: 'Region Code',
    resolution: 'Resolution',
    resPrevAria: 'Previous resolution',
    resNextAria: 'Next resolution',
    mode: 'Mode',
    modePrevAria: 'Previous mode',
    modeNextAria: 'Next mode',
    vsync: 'VSync',
    displayModes: {
      Fullscreen: 'Fullscreen',
      Windowed: 'Windowed',
      Borderless: 'Borderless',
    },
    footerConfirm: 'Confirm',
    footerAdjust: 'Adjust',
    footerSection: 'Section',
    footerBack: 'Back',
    reset: 'RESET',
    back: 'BACK',
  },
  registration: {
    headerTitle: '01. Guardian Registration',
    headerSubtitle: 'ENTER NAME modal.',
    title: 'ENTER NAME',
    inputAria: 'Guardian name',
    confirm: 'CONFIRM',
    delete: 'DELETE',
    cancel: 'CANCEL',
  },
  cutscene: {
    headerTitle: '02. Cutscene System',
    headerSubtitle: (a) => `${a} viewport with no real-time loading bars.`,
    videoSlot: 'VIDEO SLOT (Replaceable MP4/WebM)',
    skip: 'Skip ›',
    cues: {
      seq_01: { label: 'Demo Frame 01 / Replaceable Sequence', text: 'Where the ancient sun fell, only the veins of gold still remember the oath.' },
      seq_02: { label: 'Demo Frame 02 / Replaceable Sequence', text: 'Kim awakens among silent ruins — carrying the last spark of Molimo.' },
      seq_03: { label: 'Demo Frame 03 / Replaceable Sequence', text: 'The crossing begins beyond the forgotten sanctuary.' },
    },
  },
  hud: {
    headerTitle: '01. HUD',
    headerSubtitle: (a) => `Clean ${a} viewport with compact Hyper Light Drifter-inspired bars.`,
    critical: 'CRITICAL',
    stable: 'STABLE',
    presets: {
      exploracao: 'Exploration',
      combate: 'In Combat',
      critico: 'Critical HP',
      stamina_baixa: 'Low Stamina',
    },
  },
  worldMap: {
    headerTitle: '03. Interactive Map',
    headerSubtitle: 'Outline-free HLD cartography with drag pan, smooth zoom, and auto-focus.',
    tabTitle: 'WORLD MAP · CARTOGRAPHY',
    zoom: 'Zoom',
    all: 'All',
    routes: 'Routes [Y]',
    zoomIn: 'Zoom +',
    zoomOut: 'Zoom −',
    centerKim: 'Center on Kim',
    hint: 'Drag or R-Stick: Pan · Wheel: Zoom',
    currentPos: '· CURRENT LOCATION: KIM',
    objective: 'OBJECTIVE',
    focusRegion: 'Focus Region [A]',
    cycleState: 'Cycle State [X]',
    states: {
      Descoberto: 'Discovered',
      'Em Progresso': 'In Progress',
      Bloqueado: 'Locked',
    },
    regions: {
      central: { name: 'Outer Sanctuary', objective: 'Activate the central monolith of Molimo', desc: 'Stabilized central sector with direct routes north and to the bronze archive.' },
      north: { name: 'Northern Citadel', objective: 'Restore 2 solar veins of the tower', desc: 'Elevated sector broadcasting the main objective signal.' },
      east: { name: 'Bronze Archive', objective: 'Recover the ancient passage seal', desc: 'Chamber of records and relics linked to the eastern corridor.' },
      west: { name: 'Western Abyss', objective: 'Sealed access · requires Royal Seal', desc: 'Passage blocked by an ancestral sluice gate.' },
      south: { name: 'Sunken Garden', objective: 'Drain the lower chamber of Solis', desc: 'Flooded ruins under tactical reconnaissance.' },
      observatory: { name: 'Solar Observatory', objective: 'Weak signal · unvisited region', desc: 'Outer sector still beyond cartographic range.' },
    },
  },
  soundKit: {
    headerTitle: '06. UI & Cutscene Audio',
    headerSubtitle: 'Direct audition of the 3 official WAVs (48kHz/24-bit) via Web Audio.',
    mixerTab: 'UI MIXER',
    listen: 'Play',
    rate: 'Rate',
    transition: 'Trans.',
    zeroSound: '0 Sound',
    masterVol: 'Master Volume',
    uiVol: 'UI Volume',
    mutedBtn: 'Muted (Unmute)',
    activeBtn: 'Audio Active (Mute)',
    descs: {
      UI_Select: 'Navigate / focus / hover / VKB key switch',
      UI_Enter: 'Confirm button / insert letter / apply Settings',
      UI_Exit: 'Cancel / Back / Delete / Quit Modal / error',
    },
  },
  inventory: {
    headerTitle: '02. Inventory',
    headerSubtitle: '7:5 split — airy 5×4 grid on the left and tactical inspector on the right.',
    slotsCount: (n) => `${n} / 20 slots`,
    tabTitle: 'INVENTORY · 1920×1080',
    value: 'Value',
    useItem: 'Use Item',
    equip: 'Equip',
    details: 'Details [Y]',
    discard: 'Discard [X]',
    consumed: (n) => `Consumed: ${n}`,
    equipped: (n) => `Equipped: ${n}`,
    inspected: (n) => `Inspected: ${n}`,
    discarded: (n) => `Marked for discard: ${n}`,
    categories: {
      Todos: 'All',
      Armas: 'Weapons',
      Escudos: 'Shields',
      Armaduras: 'Armor',
      Relíquias: 'Relics',
      Consumíveis: 'Consumables',
    },
  },
  equipment: {
    headerTitle: '03. Equipment',
    headerSubtitle: 'Shield on the left, Primary Weapon on the right, and Bag below center.',
    criticalSuffix: '(CRITICAL)',
    tabTitle: 'EQUIPMENT · KIM',
    guardian: 'KIM · GUARDIAN',
    bag: 'BAG',
    bagTitle: "GUARDIAN'S BAG",
    bagDesc: 'Contains the initial Letter, Basic Health Kit, and items bought or gathered.',
    qty: 'Qty',
    openLetter: 'Open Letter',
    useHealthKit: 'Use Health Kit (+35 HP)',
    slotPrefix: 'SOCKET',
    alternatives: 'ALTERNATIVES',
    swap: 'Swap',
    closeLetter: 'Close Letter [B]',
    attack: 'Attack',
    block: 'Block',
    health: 'Health',
    agility: 'Agility',
    quickSwapNotice: (item, slot) => `Quick-Swap [X]: ${item} equipped in ${slot}.`,
    equipNotice: (item, slot) => `${item} equipped in ${slot}.`,
    bagInspectNotice: (item) => `${item} inspected in Bag.`,
    kitApplied: 'Basic Health Kit applied: +35 HP restored in critical state.',
    kitNotCritical: (hp) => `Current health (${hp} HP) is not critical. Health Kit only heals at ≤ 25 HP.`,
    slotLabels: {
      'Escudo Ancestral': 'Ancestral Shield',
      Sacola: 'Bag',
      'Arma Principal': 'Primary Weapon',
    },
  },
  shop: {
    headerTitle: '04. Shop & Confirmation',
    headerSubtitle: '7:5 split — hairline catalog on the left and transaction inspector on the right.',
    tabTitle: "SHOP · NOMAD'S RELIQUARY",
    merchant: 'Merchant of the Solis Ruins',
    buy: 'Buy',
    sell: 'Sell',
    stock: 'Stock',
    balanceAfter: 'Balance after trade',
    buyBtn: (p) => `Buy (${p} Aurum)`,
    sellBtn: (p) => `Sell (${p} Aurum)`,
    boughtNotice: (n, p) => `Purchased: ${n} (-${p} Aurum) · Stored in Bag`,
    soldNotice: (n, p) => `Sold: ${n} (+${p} Aurum)`,
    insufficientNotice: 'Insufficient Aurum or out of stock.',
    unavailableNotice: 'Item unavailable to sell.',
    inspectNotice: (n, c, p) => `${n} · ${c} · ${p} Aurum`,
  },
  palette: {
    headerTitle: '05. Color Palette — 60/30/10',
    headerSubtitle: 'Click any swatch to copy its HEX code.',
    copied: (hex) => `Copied: ${hex}`,
    groups: {
      '60% Fundos & Pedra': '60% Backgrounds & Stone',
      '30% Marfim, Bronze & Terra': '30% Ivory, Bronze & Earth',
      '10% Ouro Real & Acentos Naturais': '10% Royal Gold & Natural Accents',
    },
  },
  unityHub: {
    headerTitle: 'Single Package · Unity 6.5 (6000.5)',
    headerSubtitle: 'UI_Kit_Molimo_LulucaGamedev — compatible with Unity 6.5 URP, Input System (New), and uGUI/TMP.',
    sprites: 'Sprites & Fonts',
    code: 'C# Scripts',
    scenes: 'Scenes & Prefabs',
    target: 'Target',
    tabs: {
      INPUT: 'Input System (Xbox)',
      ASMDEF: 'asmdef / Manifest',
      ASSETS: 'Assets & UI',
      SETUP: 'Setup',
    },
    setupLines: [
      '1. Import MOLIMO_UI_Kit_Unity65_URP.unitypackage (extracts to Assets/UI_Kit/).',
      '2. Enable Input System Package (New) and TextMeshPro (uGUI 2.0+).',
      '3. Run Molimo > Validate UI_Kit Integrity (Unity 6.5 URP).',
      '4. Open Assets/UI_Kit/Scenes/UIKit_MainMenu.unity in 1920×1080 (16:9) Game View.',
    ],
  },
};

const ES_ES: Translations = {
  sections: {
    ALL: 'Vista Completa',
    MAIN_MENU: 'Menú Principal',
    REGISTRATION: 'Registro',
    CUTSCENE: 'Sistema de Cinemáticas',
    HUD: 'HUD',
    WORLD_MAP: 'Mapa',
    INVENTORY: 'Inventario',
    EQUIPMENT: 'Equipo',
    SHOP: 'Tienda',
    SYSTEM: 'Paleta & Siluetas',
    UNITY: 'Unity 6.5',
  },
  hierarchyGroups: {
    scenes: 'ESCENAS & FLUJO',
    systems: 'SISTEMAS UI',
    unity: 'SISTEMA & UNITY',
  },
  topbar: {
    file: 'Archivo',
    view: 'Vista',
    checklist: 'Checklist',
    validate: 'Validar',
    mapTitle: 'World Map [D-Pad ↑ / M]',
    equipTitle: 'Equipo [9]',
    pauseTitle: 'Pausa Rápida [Start / F9]',
    hierarchyTitle: 'Alternar Jerarquía [H]',
    gridTitle: 'Alternar Cuadrícula 4px [G]',
    veinsTitle: 'Alternar The Veins [V]',
    inspectorTitle: 'Alternar Inspector [I]',
  },
  sidebar: {
    hierarchy: 'JERARQUÍA',
    activeSave: 'GUARDADO ACTIVO',
    emptySlot: 'Ranura vacía',
    clickToRegister: 'Haz clic para registrar',
    slotPrefix: 'RANURA',
  },
  gameview: {
    fit: 'Ajustar (Fit)',
    actual: 'Real (1:1)',
    lowRes: 'Low Resolution Aspect Ratios',
    vsyncOnly: 'VSync (Game view only)',
  },
  inspector: {
    cutsceneControl: 'CONTROL (CINEMÁTICA)',
    pauseCutscene: 'Pausar',
    startCutscene: 'Iniciar Cinemática',
    skipToHud: 'Saltar al HUD',
    video: 'Video',
    images: 'Imágenes',
    phase: 'Fase',
    cue: 'Cue',
    transition: 'Trans.',
    silence: 'Silencio',
    subtitlesActive: 'Subtítulos Activos',
    dedicatedAudio: 'Audio Dedicado (D2/A2/F3)',
    cutsceneVolume: 'Volumen Cinemática',
    safeMargins: 'Márgenes Seguros',
    hudSim: 'SIMULACIÓN & OPCIONES (HUD)',
    damage15: 'Daño -15',
    heal20: 'Curar +20',
    stamina25: 'Estamina -25',
    xpMinus25: 'XP -25',
    xpPlus25: 'XP +25',
    autoRecover: 'Auto-Recup. Estamina & XP',
    identityScene: 'IDENTIDAD & ESCENA',
    module: 'Módulo',
    namespace: 'Namespace',
    scene: 'Escena',
    prefab: 'Prefab',
    scriptsCs: 'SCRIPTS C#',
    rectTransform: 'RECTTRANSFORM & 9-SLICE',
    layout: 'Diseño',
    sprites: 'Sprites',
    audio: 'Audio',
    sessionState: 'ESTADO DE SESIÓN',
    activeSlot: 'Ranura Activa',
    character: 'Personaje',
    save: 'Guardado',
    empty: '(Vacío)',
    resolution: 'Resolución',
    grid4px: 'Cuadrícula 4px',
    unityCode: 'CÓDIGO UNITY 6.5',
    snippetCopied: (s) => `Fragmento C# (${s}) copiado`,
  },
  xboxBar: {
    confirm: 'Confirmar',
    back: 'Volver',
    quickSwap: 'Cambio Rápido',
    cycleState: 'Cambiar Estado',
    action2: 'Acción 2',
    routesLayer: 'Capa Rutas',
    bag: 'Bolsa',
    details: 'Detalles',
    prevTab: 'PrevTab',
    nextTab: 'NextTab',
    map: 'Mapa [M]',
    inventory: 'Inventario [F8]',
    pause: 'Pausa [F9]',
    padActive: '● MANDO XBOX ACTIVO',
    keyboardPad: '○ TECLADO [FLECHAS] / XBOX PAD',
  },
  statusBar: {
    ready: 'Unity 6.5 Workbench listo · 1920×1080 (16:9) · Input System: New',
    shortcuts: '[G] Cuadrícula · [V] Veins · [H] Jerarquía · [I] Inspector',
    sceneActive: (l, p) => `Escena / Módulo activo: ${l} · ${p}`,
    mapClosed: (l) => `World Map cerrado · Gameplay reanudada (${l})`,
    mapOpened: 'UI/MapToggle (<Gamepad>/dpad/up): World Map abierto · Gameplay pausada',
    inventoryClosed: (l) => `Inventario cerrado · Gameplay reanudada (${l})`,
    inventoryOpened: 'UI/InventoryToggle (<Gamepad>/select): Inventario abierto · Gameplay pausada',
    saveWritten: (id, name) => `Guardado escrito en Ranura 0${id} (${name})`,
    savesCleared: 'Todas las ranuras han sido borradas',
    gameViewChanged: (l, a) => `Game View: ${l} (${a})`,
    healthKitUsed: 'Botiquín Básico usado: Kim recuperó +35 PV',
    itemBought: (name) => `${name} comprado y guardado en la Bolsa`,
    itemSold: (name, price) => `${name} vendido (+${price} Aurum)`,
    checklistDone: 'Checklist Unity 6.5 completada',
  },
  pause: {
    title: 'PAUSA',
    subtitle: 'JUEGO EN PAUSA · [START / ESC]',
    resume: 'REANUDAR',
    equipment: 'EQUIPMENT',
    backToPause: '‹ PAUSA [B / ESC]',
    restart: 'REINICIAR',
    settings: 'AJUSTES',
    mainMenu: 'MENÚ PRINCIPAL',
    restartTitle: '¿REINICIAR SESIÓN?',
    restartBody: '¿Reiniciar la sesión actual sin modificar ni borrar las partidas guardadas?',
    restartConfirm: 'Reiniciar',
    quitTitle: '¿VOLVER AL MENÚ PRINCIPAL?',
    quitBody: '¿Salir de la sesión actual y volver al Menú Principal?',
    quitUnsavedBody: 'Hay cambios sin guardar en la sesión actual. ¿Salir al Menú Principal y descartar cambios?',
    quitConfirm: 'Salir al Menú',
    cancel: 'Cancelar',
    restartedStatus: 'Sesión reiniciada · partidas conservadas.',
  },
  checklist: {
    tabTitle: 'VALIDACIÓN · UNITY 6.5',
    title: 'CHECKLIST ARTÍSTICA & TÉCNICA',
    closeEsc: 'Cerrar [Esc]',
    close: 'Cerrar',
    done: 'Finalizar',
    approved: 'APROBADO',
    review: 'REVISAR',
    pillars: {
      hud: '01. HUD y Diálogo sobre el escenario atmosférico desolado',
      inventory: '02. Inventario ligero con contornos finos de 1px',
      equipment: '03. Silueta de la Guardiana y ranuras de Equipo',
      shop: '04. Tienda minimalista y ventana de confirmación',
      palette: '05. Sistema de cinemáticas (sin barras de carga visibles)',
      borders: '06. Artefacto The Veins restaurado y botones de silueta',
    },
  },
  mainMenu: {
    headerTitle: '00. Menú Principal & Flujo Inicial',
    headerSubtitle: (a) => `Viewport ${a} con ranuras apiladas, Ajustes minimalistas y créditos editables.`,
    tagline: 'THE ETERNAL LIGHT',
    newGame: 'Nuevo Juego',
    continue: 'Continuar',
    settings: 'Ajustes',
    credits: 'Créditos',
    quit: 'Salir',
    clearSaves: 'Borrar Guardados',
    selectSaveSlot: 'SELECCIONAR RANURA',
    empty: 'VACÍO',
    backB: 'Volver [B]',
    creditsTitle: 'CRÉDITOS',
    edit: 'Editar',
    done: 'Listo',
    back: 'Volver',
    creditLabels: {
      prog: 'Programación',
      art: 'Dirección Artística',
      audio: 'Música y Sonido',
      thanks: 'Agradecimientos',
    },
    defaultThanks: 'Comunidad Molimo',
    slotModalContinue: 'Continuar',
    slotModalOverwrite: 'Sobrescribir',
    slotModalClose: 'Cerrar',
    quitTab: 'CONFIRMACIÓN',
    quitQuestion: '¿DESEAS SALIR?',
    quitBody: 'Esta es la vista previa interactiva Desktop HD del UI Kit MOLIMO para Unity 6.5. No se perderá ningún progreso guardado.',
    no: 'No',
    confirm: 'Confirmar',
  },
  settings: {
    title: 'Ajustes',
    navAria: 'Secciones de ajustes',
    nav: {
      CONTROL: 'Control',
      AUDIO: 'Audio',
      LANGUAGE: 'Idioma',
      DISPLAY: 'Pantalla',
    },
    device: 'Dispositivo',
    devicePrevAria: 'Dispositivo anterior',
    deviceNextAria: 'Dispositivo siguiente',
    gamepadLabel: 'GAMEPAD',
    kmLabel: 'TECLADO + RATÓN',
    sensitivity: 'Sensibilidad',
    deadzone: 'Zona Muerta (Deadzone)',
    vibration: 'Vibración del Gamepad',
    on: 'ACTIVADO',
    off: 'DESACTIVADO',
    gamepadMapTitle: 'MAPA DEL GAMEPAD · JUGADOR',
    gamepadMapNote: 'REFERENCIA DE BOTONES (SOLO LECTURA)',
    kmMapTitle: 'MAPA DE TECLADO + RATÓN · JUGADOR',
    kmMapNote: 'REFERENCIA DE TECLAS (SOLO LECTURA)',
    gamepadLeft: [
      { keyLabel: 'LT', badgeClass: 'shoulder', action: 'Correr · Sprint' },
      { keyLabel: 'LB', badgeClass: 'shoulder', action: 'Bloquear · Block' },
      { keyLabel: 'STICK IZQ.', action: 'Mover · Move' },
      { keyLabel: 'L3 (CLICK)', action: 'Presionar · LeftStickPress' },
      { keyLabel: 'D-PAD ← / →', action: 'Anterior / Siguiente' },
      { keyLabel: 'D-PAD ↓', action: 'Curar · Heal' },
    ],
    gamepadRight: [
      { keyLabel: 'Y + RT', badgeClass: 'combo', action: 'Lanzar · Throw' },
      { keyLabel: 'X', badgeClass: 'x', action: 'Atacar · Attack' },
      { keyLabel: 'Y', badgeClass: 'y', action: 'Interactuar · Interact' },
      { keyLabel: 'A', badgeClass: 'a', action: 'Saltar · Jump' },
      { keyLabel: 'B', badgeClass: 'b', action: 'Rodar · Roll' },
      { keyLabel: 'STICK DER.', action: 'Mirar / Cámara · Look' },
    ],
    keyboardLeft: [
      { keyLabel: 'W A S D / ↑↓←→', action: 'Mover · Move' },
      { keyLabel: 'SPACE / SHIFT', action: 'Esquivar · Dodge' },
      { keyLabel: 'Q', badgeClass: 'y', action: 'Habilidad Especial' },
      { keyLabel: 'CTRL', action: 'Escudo / Defensa' },
      { keyLabel: 'E', badgeClass: 'a', action: 'Acción / Compañero' },
      { keyLabel: 'R', badgeClass: 'b', action: 'Ataque Pesado' },
    ],
    mouseRight: [
      { keyLabel: 'RATÓN', action: 'Mirar / Cámara · Look' },
      { keyLabel: 'LMB / J', badgeClass: 'x', action: 'Ataque Primario' },
      { keyLabel: 'RMB / K', badgeClass: 'shoulder', action: 'Ataque Secundario' },
      { keyLabel: 'M', action: 'Mapa Interactivo' },
      { keyLabel: 'ESC', action: 'Pausa / Volver' },
      { keyLabel: 'TAB / [ ]', action: 'Cambiar Pestaña' },
    ],
    muteAudio: 'Silenciar Audio',
    master: 'Master',
    music: 'Música',
    sfx: 'SFX',
    ui: 'UI',
    language: 'Idioma',
    langPrevAria: 'Idioma anterior',
    langNextAria: 'Idioma siguiente',
    regionCode: 'Código Regional',
    resolution: 'Resolución',
    resPrevAria: 'Resolución anterior',
    resNextAria: 'Resolución siguiente',
    mode: 'Modo',
    modePrevAria: 'Modo anterior',
    modeNextAria: 'Modo siguiente',
    vsync: 'VSync',
    displayModes: {
      Fullscreen: 'Pantalla Completa',
      Windowed: 'Ventana',
      Borderless: 'Sin Bordes',
    },
    footerConfirm: 'Confirmar',
    footerAdjust: 'Ajustar',
    footerSection: 'Sección',
    footerBack: 'Volver',
    reset: 'RESTAURAR',
    back: 'VOLVER',
  },
  registration: {
    headerTitle: '01. Registro de la Guardiana',
    headerSubtitle: 'Modal ENTER NAME.',
    title: 'ENTER NAME',
    inputAria: 'Nombre de la guardiana',
    confirm: 'CONFIRM',
    delete: 'DELETE',
    cancel: 'CANCEL',
  },
  cutscene: {
    headerTitle: '02. Sistema de Cinemáticas',
    headerSubtitle: (a) => `Viewport ${a} sin barras de carga en tiempo real.`,
    videoSlot: 'VIDEO SLOT (MP4/WebM Reemplazable)',
    skip: 'Saltar ›',
    cues: {
      seq_01: { label: 'Frame Demo 01 / Secuencia Reemplazable', text: 'Donde cayó el sol antiguo, solo las vetas de oro aún recuerdan el juramento.' },
      seq_02: { label: 'Frame Demo 02 / Secuencia Reemplazable', text: 'Kim despierta entre las ruinas silenciosas, llevando la última chispa de Molimo.' },
      seq_03: { label: 'Frame Demo 03 / Secuencia Reemplazable', text: 'La travesía comienza más allá del santuario olvidado.' },
    },
  },
  hud: {
    headerTitle: '01. HUD',
    headerSubtitle: (a) => `Viewport ${a} limpio con barras compactas inspiradas en Hyper Light Drifter.`,
    critical: 'CRÍTICO',
    stable: 'ESTABLE',
    presets: {
      exploracao: 'Exploración',
      combate: 'En Combate',
      critico: 'Vida Crítica',
      stamina_baixa: 'Estamina Baja',
    },
  },
  worldMap: {
    headerTitle: '03. Mapa Interactivo',
    headerSubtitle: 'Cartografía HLD outline-free con arrastre, zoom suave y enfoque automático.',
    tabTitle: 'MAPA DEL MUNDO · CARTOGRAFÍA',
    zoom: 'Zoom',
    all: 'Todos',
    routes: 'Rutas [Y]',
    zoomIn: 'Zoom +',
    zoomOut: 'Zoom −',
    centerKim: 'Centrar en Kim',
    hint: 'Arrastra o R-Stick: Pan · Rueda: Zoom',
    currentPos: '· POSICIÓN ACTUAL: KIM',
    objective: 'OBJETIVO',
    focusRegion: 'Enfocar Región [A]',
    cycleState: 'Cambiar Estado [X]',
    states: {
      Descoberto: 'Descubierto',
      'Em Progresso': 'En Progreso',
      Bloqueado: 'Bloqueado',
    },
    regions: {
      central: { name: 'Santuario Exterior', objective: 'Activar el monolito central de Molimo', desc: 'Sector central estabilizado con ruta directa al norte y archivo de bronce.' },
      north: { name: 'Ciudadela del Norte', objective: 'Restaurar 2 vetas solares de la torre', desc: 'Sector elevado con señal activa del objetivo principal.' },
      east: { name: 'Archivo de Bronce', objective: 'Recuperar el sello antiguo de paso', desc: 'Cámara de registros y reliquias unida al corredor oriental.' },
      west: { name: 'Abismo Occidental', objective: 'Acceso sellado · requiere Sello Real', desc: 'Paso bloqueado por una compuerta ancestral.' },
      south: { name: 'Jardín Sumergido', objective: 'Drenar la cámara inferior de Solis', desc: 'Ruinas inundadas en reconocimiento táctico.' },
      observatory: { name: 'Observatorio Solar', objective: 'Señal débil · región no visitada', desc: 'Sector exterior aún fuera del alcance cartográfico.' },
    },
  },
  soundKit: {
    headerTitle: '06. Audio UI & Cinemáticas',
    headerSubtitle: 'Escucha directa de los 3 WAV oficiales (48kHz/24-bit) vía Web Audio.',
    mixerTab: 'MEZCLADOR UI',
    listen: 'Escuchar',
    rate: 'Tasa',
    transition: 'Trans.',
    zeroSound: '0 Sonido',
    masterVol: 'Volumen Master',
    uiVol: 'Volumen UI',
    mutedBtn: 'Silenciado (Activar)',
    activeBtn: 'Audio Activo (Silenciar)',
    descs: {
      UI_Select: 'Navegación / enfoque / hover / cambio de tecla VKB',
      UI_Enter: 'Confirmar botón / insertar letra / aplicar Ajustes',
      UI_Exit: 'Cancelar / Volver / Borrar / Salir Modal / error',
    },
  },
  inventory: {
    headerTitle: '02. Inventario',
    headerSubtitle: 'División 7:5 — cuadrícula 5×4 a la izquierda e inspector táctico a la derecha.',
    slotsCount: (n) => `${n} / 20 espacios`,
    tabTitle: 'INVENTARIO · 1920×1080',
    value: 'Valor',
    useItem: 'Usar Objeto',
    equip: 'Equipar',
    details: 'Detalles [Y]',
    discard: 'Descartar [X]',
    consumed: (n) => `Consumido: ${n}`,
    equipped: (n) => `Equipado: ${n}`,
    inspected: (n) => `Inspeccionado: ${n}`,
    discarded: (n) => `Marcado para descartar: ${n}`,
    categories: {
      Todos: 'Todos',
      Armas: 'Armas',
      Escudos: 'Escudos',
      Armaduras: 'Armaduras',
      Relíquias: 'Reliquias',
      Consumíveis: 'Consumibles',
    },
  },
  equipment: {
    headerTitle: '03. Equipo',
    headerSubtitle: 'Escudo a la izquierda, Arma Principal a la derecha y Bolsa abajo al centro.',
    criticalSuffix: '(CRÍTICO)',
    tabTitle: 'EQUIPO · KIM',
    guardian: 'KIM · GUARDIANA',
    bag: 'BOLSA',
    bagTitle: 'BOLSA DE LA GUARDIANA',
    bagDesc: 'Contiene la Carta inicial, el Botiquín Básico y los objetos comprados o recogidos.',
    qty: 'Cant',
    openLetter: 'Abrir Carta',
    useHealthKit: 'Usar Botiquín (+35 PV)',
    slotPrefix: 'RANURA',
    alternatives: 'ALTERNATIVAS',
    swap: 'Cambiar',
    closeLetter: 'Cerrar Carta [B]',
    attack: 'Ataque',
    block: 'Bloqueo',
    health: 'Salud',
    agility: 'Agil.',
    quickSwapNotice: (item, slot) => `Cambio Rápido [X]: ${item} equipado en ${slot}.`,
    equipNotice: (item, slot) => `${item} equipado en ${slot}.`,
    bagInspectNotice: (item) => `${item} inspeccionado en la Bolsa.`,
    kitApplied: 'Botiquín Básico aplicado: +35 PV restaurados en estado crítico.',
    kitNotCritical: (hp) => `La salud actual (${hp} PV) no es crítica. El Botiquín solo cura en estado crítico (≤ 25 PV).`,
    slotLabels: {
      'Escudo Ancestral': 'Escudo Ancestral',
      Sacola: 'Bolsa',
      'Arma Principal': 'Arma Principal',
    },
  },
  shop: {
    headerTitle: '04. Tienda & Confirmación',
    headerSubtitle: 'División 7:5 — catálogo hairline a la izquierda e inspector de transacción a la derecha.',
    tabTitle: 'TIENDA · RELICARIO DEL NÓMADA',
    merchant: 'Comerciante de las Ruinas de Solis',
    buy: 'Comprar',
    sell: 'Vender',
    stock: 'Existencias',
    balanceAfter: 'Saldo tras operación',
    buyBtn: (p) => `Comprar (${p} Aurum)`,
    sellBtn: (p) => `Vender (${p} Aurum)`,
    boughtNotice: (n, p) => `Adquirido: ${n} (-${p} Aurum) · Guardado en la Bolsa`,
    soldNotice: (n, p) => `Vendido: ${n} (+${p} Aurum)`,
    insufficientNotice: 'Aurum insuficiente o sin existencias.',
    unavailableNotice: 'Objeto no disponible para la venta.',
    inspectNotice: (n, c, p) => `${n} · ${c} · ${p} Aurum`,
  },
  palette: {
    headerTitle: '05. Paleta Cromática — 60/30/10',
    headerSubtitle: 'Haz clic en cualquier muestra para copiar el código HEX.',
    copied: (hex) => `Copiado: ${hex}`,
    groups: {
      '60% Fundos & Pedra': '60% Fondos y Piedra',
      '30% Marfim, Bronze & Terra': '30% Marfil, Bronce y Tierra',
      '10% Ouro Real & Acentos Naturais': '10% Oro Real y Acentos Naturales',
    },
  },
  unityHub: {
    headerTitle: 'Paquete Único · Unity 6.5 (6000.5)',
    headerSubtitle: 'UI_Kit_Molimo_LulucaGamedev — compatible con Unity 6.5 URP, Input System (New) y uGUI/TMP.',
    sprites: 'Sprites y Fuentes',
    code: 'Scripts C#',
    scenes: 'Escenas y Prefabs',
    target: 'Destino',
    tabs: {
      INPUT: 'Input System (Xbox)',
      ASMDEF: 'asmdef / Manifest',
      ASSETS: 'Assets y UI',
      SETUP: 'Instalación',
    },
    setupLines: [
      '1. Importa MOLIMO_UI_Kit_Unity65_URP.unitypackage (extrae Assets/UI_Kit/).',
      '2. Activa Input System Package (New) y TextMeshPro (uGUI 2.0+).',
      '3. Ejecuta Molimo > Validate UI_Kit Integrity (Unity 6.5 URP).',
      '4. Abre Assets/UI_Kit/Scenes/UIKit_MainMenu.unity en Game View 1920×1080 (16:9).',
    ],
  },
};

export const DICTIONARIES: Record<MolimoLanguageCode, Translations> = {
  'pt-PT': PT_PT,
  'en-US': EN_US,
  'es-ES': ES_ES,
};

interface LanguageContextValue {
  lang: MolimoLanguageCode;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'pt-PT',
  t: PT_PT,
});

export const LanguageProvider: React.FC<{
  code: MolimoLanguageCode;
  children: React.ReactNode;
}> = ({ code, children }) => {
  useEffect(() => {
    document.documentElement.lang = code;
  }, [code]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang: code,
      t: DICTIONARIES[code] ?? PT_PT,
    }),
    [code],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useI18n = () => useContext(LanguageContext);
