import React, { useEffect, useState } from 'react';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './PixelFrame';
import { PixelCrestEmblem } from './PixelSprites';
import { configureUiAudio, playUiSound, UI_SOUND_PATHS, UiAudioId } from '../utils/uiAudio';

type SoundTab = 'audition' | 'mapping' | 'unity';

interface CoreSoundItem {
  id: string;
  key: UiAudioId;
  enumName: string;
  channels: 'Mono' | 'Estéreo';
  durationMs: number;
  uiEvents: string;
  recVolume: number;
  notes: string;
}

const CORE_SOUNDS: CoreSoundItem[] = [
  {
    id: 'UI_Select',
    key: 'select',
    enumName: 'UISoundId.UI_Select',
    channels: 'Mono',
    durationMs: 75,
    uiEvents: 'Navegação por foco / Gamepad / Teclado / Mouse Hover / Troca de tecla VKB',
    recVolume: 0.72,
    notes: 'Pulso curto metálico em bronze/pedra; protegido por cooldown (~55ms) para evitar repetição excessiva.',
  },
  {
    id: 'UI_Enter',
    key: 'enter',
    enumName: 'UISoundId.UI_Enter',
    channels: 'Estéreo',
    durationMs: 185,
    uiEvents: 'Confirmar botão / Inserir letra VKB / Selecionar Save Slot / Aplicar Settings',
    recVolume: 0.85,
    notes: 'Ressonância ascendente em ouro champanhe + pedra polida. Confirmação clara e elegante.',
  },
  {
    id: 'UI_Exit',
    key: 'exit',
    enumName: 'UISoundId.UI_Exit',
    channels: 'Mono',
    durationMs: 165,
    uiEvents: 'Cancelar / Back / Delete VKB / Quit Modal / Ação inválida / Fechar painel',
    recVolume: 0.8,
    notes: 'Descida contida em basalto e bronze para saída, recuo ou remoção de caractere.',
  },
];

const UI_EVENT_POLICY = [
  { context: 'Botões Arquitetónicos (Hover / Foco)', sound: 'UI_Select.wav', rule: 'UIAudioButtonBinder (selectCooldown ~55ms)' },
  { context: 'Botões Arquitetónicos (Click / Submit)', sound: 'UI_Enter.wav', rule: 'exceto Back / Cancel / Delete que disparam UI_Exit.wav' },
  { context: 'Virtual Keyboard (Mover foco entre teclas)', sound: 'UI_Select.wav', rule: 'MolimoVirtualKeyboardInput -> VirtualKeyboardController' },
  { context: 'Virtual Keyboard (Inserir / Confirmar [A])', sound: 'UI_Enter.wav', rule: 'TriggerCharacter() / HandleConfirm()' },
  { context: 'Virtual Keyboard (Apagar [X] / Cancelar [B])', sound: 'UI_Exit.wav', rule: 'TriggerBackspace() / HandleCancel()' },
  { context: 'Transições UI (Fade Out / Fade In)', sound: 'SILÊNCIO (Nenhum som)', rule: 'UITransitionController — proibido reproduzir áudio' },
  { context: 'Transições The Veins & Pré-carregamento Interno', sound: 'SILÊNCIO (Nenhum som)', rule: 'LevelTransitionController (sem ecrã de loading visível)' },
  { context: 'Cutscene System (Faixa Própria)', sound: 'Cutscene AudioClip (Áudio Dedicado)', rule: 'MolimoCutsceneController.cutsceneAudioSource' },
];

export const SoundKitProposal: React.FC<{ showVeins?: boolean }> = ({ showVeins = true }) => {
  const [tab, setTab] = useState<SoundTab>('audition');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [masterVol, setMasterVol] = useState<number>(0.85);
  const [uiVol, setUiVol] = useState<number>(0.85);
  const [muted, setMuted] = useState<boolean>(false);

  useEffect(() => {
    configureUiAudio({ master: masterVol, ui: uiVol, muted });
  }, [masterVol, uiVol, muted]);

  const auditionCoreSound = (item: CoreSoundItem) => {
    if (muted) return;
    setPlayingId(item.id);
    playUiSound(item.key, item.recVolume);
    window.setTimeout(() => {
      setPlayingId((curr) => (curr === item.id ? null : curr));
    }, Math.max(200, item.durationMs + 40));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl tracking-[0.12em] text-[#EFE3C8]">
            06. ÁUDIO UI &amp; CUTSCENE
          </h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            Arquitetura centralizada em <code className="font-mono text-[#E6D3A3]">UI_Kit_Molimo_LulucaGamedev/Audio/</code> (3 WAVs 48kHz/24-bit), silêncio em transições e áudio dedicado na Cutscene.
          </p>
        </div>

        <a
          href="/UI_Kit_Molimo_LulucaGamedev.zip"
          download="UI_Kit_Molimo_LulucaGamedev.zip"
          onClick={async (e) => {
            e.preventDefault();
            try {
              const res = await fetch('/UI_Kit_Molimo_LulucaGamedev.zip', { cache: 'no-store' });
              if (!res.ok) throw new Error('HTTP');
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'UI_Kit_Molimo_LulucaGamedev.zip';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              window.setTimeout(() => URL.revokeObjectURL(url), 15000);
            } catch {
              const a = document.createElement('a');
              a.href = '/UI_Kit_Molimo_LulucaGamedev.zip';
              a.download = 'UI_Kit_Molimo_LulucaGamedev.zip';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
            }
          }}
          className="group font-royal relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 py-2 text-xs tracking-[0.16em] uppercase min-h-[38px] bg-[#0F0C09]/80 hover:bg-[#241C14]/92 text-[#E5D7BC] hover:text-[#FFF6E0] molimo-silhouette-btn transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 molimo-scifi-scan opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 molimo-scifi-sweep" />
          <span aria-hidden="true" className="pointer-events-none absolute top-0 left-[9px] right-0 h-px bg-[#C8A25A]/75 group-hover:bg-[#FFF5DC] transition-colors duration-200" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 right-[9px] h-px bg-[#C8A25A]/75 group-hover:bg-[#FFF5DC] transition-colors duration-200" />
          <span aria-hidden="true" className="pointer-events-none absolute left-0 top-[9px] bottom-0 w-px bg-[#C8A25A]/75 group-hover:bg-[#FFF5DC] transition-colors duration-200" />
          <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 bottom-[9px] w-px bg-[#C8A25A]/75 group-hover:bg-[#FFF5DC] transition-colors duration-200" />
          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute top-0 left-0">
            <line x1="0" y1="9" x2="9" y2="0" stroke="#E6D3A3" strokeWidth="1" />
          </svg>
          <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute bottom-0 right-0">
            <line x1="0" y1="9" x2="9" y2="0" stroke="#E6D3A3" strokeWidth="1" />
          </svg>
          <span className="relative z-10 w-1.5 h-1.5 rotate-45 bg-[#E6D3A3]" aria-hidden="true" />
          <span className="relative z-10">Incluído no UI Kit v2 (.ZIP)</span>
        </a>
      </div>

      {/* Metrics + Live UI Volume Sliders */}
      <PixelPanel
        variant="royal"
        veins={showVeins}
        veinsOpacity={0.04}
        veinsOffset={[18, 26]}
        className="p-5 bg-[#0B0907]/90"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="border-l border-[#7A5E3B]/35 pl-3 py-1">
              <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">WAVs UI</div>
              <div className="font-mono text-base font-medium text-[#E6D3A3] tabular-nums">3 Oficiais</div>
            </div>
            <div className="border-l border-[#7A5E3B]/35 pl-3 py-1">
              <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">Formato</div>
              <div className="font-mono text-base font-medium text-[#EFE3C8] tabular-nums">48kHz · 24b</div>
            </div>
            <div className="border-l border-[#7A5E3B]/35 pl-3 py-1">
              <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">Cutscene</div>
              <div className="font-mono text-sm font-medium text-[#EFE3C8]">AudioClip Próprio</div>
            </div>
            <div className="border-l border-[#7A5E3B]/35 pl-3 py-1">
              <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">Transições</div>
              <div className="font-mono text-base font-medium text-[#DFCFA6]">Silenciosas</div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center lg:border-l lg:border-[#5B4732]/60 lg:pl-5">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="snd-master" className="font-royal text-[#E6D3A3]">Master</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{Math.round(masterVol * 100)}%</span>
              </div>
              <input
                id="snd-master"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={masterVol}
                onChange={(e) => setMasterVol(Number(e.target.value))}
                className="w-full accent-[#C8A25A] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="snd-ui" className="font-royal text-[#E6D3A3]">UI Volume</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{Math.round(uiVol * 100)}%</span>
              </div>
              <input
                id="snd-ui"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={uiVol}
                onChange={(e) => setUiVol(Number(e.target.value))}
                className="w-full accent-[#C8A25A] cursor-pointer"
              />
            </div>

            <div className="flex justify-end">
              <PixelButton
                size="sm"
                variant={muted ? 'danger' : 'secondary'}
                soundRole="none"
                onClick={() => setMuted((m) => !m)}
              >
                {muted ? 'SILENCIADO' : 'ÁUDIO ATIVO'}
              </PixelButton>
            </div>
          </div>
        </div>
      </PixelPanel>

      {/* Main Audio Hub */}
      <PixelPanel
        variant="ancestral"
        tabTitle="ÁUDIO UI"
        veins={showVeins}
        veinsOpacity={0.04}
        veinsOffset={[36, 12]}
        className="p-5 md:p-7 bg-[#0B0907]/90"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div className="flex items-center gap-3">
            <PixelCrestEmblem size={28} />
            <div>
              <h4 className="font-royal text-base tracking-[0.14em] text-[#EFE3C8]">MOLIMO_UI_SoundKit</h4>
              <p className="text-xs text-[#A69578]">
                Audição direta de <code className="font-mono">UI_Select.wav</code>, <code className="font-mono">UI_Enter.wav</code> e <code className="font-mono">UI_Exit.wav</code>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'audition', label: '3 Sons Centrais' },
                { id: 'mapping', label: 'Regras de Evento & Cutscene' },
                { id: 'unity', label: 'Estrutura Unity 6.5' },
              ] as { id: SoundTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton
                key={t.id}
                active={tab === t.id}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {tab === 'audition' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {CORE_SOUNDS.map((item) => {
                const isPlaying = playingId === item.id;
                const wavUrl = UI_SOUND_PATHS[item.key];
                return (
                  <div
                    key={item.id}
                    className={`p-4 flex flex-col justify-between gap-4 border-l-2 transition-colors ${
                      isPlaying
                        ? 'border-l-[#E6D3A3] bg-[#E6D3A3]/[0.05]'
                        : 'border-l-[#7A5E3B]/45 bg-[#0D0B09]/55'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-sm font-bold text-[#F4EFE4]">{item.id}.wav</div>
                          <div className="font-mono text-[11px] text-[#C8A25A]">{item.enumName}</div>
                        </div>
                        <a
                          href={wavUrl}
                          download={`${item.id}.wav`}
                          className="font-mono text-[11px] text-[#E6D3A3] hover:underline shrink-0"
                        >
                          WAV
                        </a>
                      </div>

                      <div className="text-[11px] text-[#A69578]">
                        {item.channels} · <span className="tabular-nums">{item.durationMs} ms</span> · Ganho {Math.round(item.recVolume * 100)}%
                      </div>

                      <div className="text-xs text-[#E6D3A3] pt-1">{item.uiEvents}</div>
                      <p className="text-[11px] text-[#D8C7A4] leading-relaxed">{item.notes}</p>
                    </div>

                    <PixelButton
                      size="sm"
                      variant={isPlaying ? 'primary' : 'secondary'}
                      sigil="play"
                      soundRole="none"
                      disabled={muted}
                      onClick={() => auditionCoreSound(item)}
                      className="w-full"
                    >
                      {isPlaying ? 'A REPRODUZIR' : `OUVIR ${item.id}`}
                    </PixelButton>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#7A5E3B]/30 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-royal text-xs tracking-[0.14em] text-[#E6D3A3]">POLÍTICA DE ÁUDIO · TRANSIÇÕES SILENCIOSAS &amp; CUTSCENE</div>
                <p className="text-xs text-[#D8C7A4] mt-0.5">
                  Transições UI (<code className="font-mono">UITransitionController</code>) e <em>The Veins</em> (<code className="font-mono">LevelTransitionController</code>) são 100% silenciosos; a Cutscene usa a sua faixa dedicada em <code className="font-mono">MolimoCutsceneController</code>.
                </p>
              </div>
              <span className="font-mono text-[11px] px-3 py-1 border border-[#5B6E43]/70 text-[#9BB772]">
                ZERO TRANSITION SFX
              </span>
            </div>
          </div>
        )}

        {tab === 'mapping' && (
          <div className="overflow-x-auto border-y border-[#7A5E3B]/25">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#7A5E3B]/35 text-[#E6D3A3] font-royal tracking-wider">
                  <th className="py-2.5 pr-4">Contexto / Interação</th>
                  <th className="py-2.5 pr-4">Áudio Executado</th>
                  <th className="py-2.5">Controlador Unity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#7A5E3B]/15 text-[#D8C7A4]">
                {UI_EVENT_POLICY.map((row) => (
                  <tr key={row.context}>
                    <td className="py-2.5 pr-4 text-[#EFE3C8]">{row.context}</td>
                    <td className="py-2.5 pr-4 font-mono text-[#E6D3A3]">{row.sound}</td>
                    <td className="py-2.5 font-mono text-[#A69578]">{row.rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs text-[#D8C7A4]">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="font-royal text-sm text-[#E6D3A3]">Estrutura Única de Áudio (`UI_Kit_Molimo_LulucaGamedev/Audio/`)</div>
              <pre className="font-mono text-[11px] text-[#EFE3C8] bg-[#0B0907]/90 border border-[#7A5E3B]/30 p-3.5 overflow-x-auto leading-relaxed">
{`Assets/UI_Kit_Molimo_LulucaGamedev/
├── Audio/                      (Única pasta de áudio — 3 WAVs reais)
│   ├── UI_Select.wav
│   ├── UI_Enter.wav
│   └── UI_Exit.wav
├── ScriptableObjects/
│   └── UIAudioLibrary.asset    (Referencia diretamente os 3 AudioClips)
├── Prefabs/Common/
│   └── Molimo_UIAudioManager.prefab
└── Scripts/Audio/
    ├── UIAudioEnums.cs · UIAudioLibrary.cs
    ├── UIAudioSettings.cs · UIAudioManager.cs
    └── UIAudioButtonBinder.cs`}
              </pre>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#7A5E3B]/30 lg:pl-6 space-y-2.5 leading-relaxed">
              <div className="font-royal text-sm text-[#E6D3A3]">Integração com Settings &amp; Cutscene</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li><strong>4 Volumes Independentes:</strong> Master, Music, SFX e UI persistidos em <code className="font-mono">PlayerPrefs</code> via <code className="font-mono">UIAudioSettings</code> + <code className="font-mono">SettingsManager</code>.</li>
                <li><strong>Áudio Dedicado da Cutscene:</strong> <code className="font-mono">MolimoCutsceneController</code> reproduz o <code className="font-mono">AudioClip</code> configurado no <code className="font-mono">MolimoCutsceneDataSO</code>.</li>
                <li><strong>Zero Áudio em Transições:</strong> nenhum script de Fade ou <em>The Veins</em> invoca <code className="font-mono">UIAudioManager</code>.</li>
              </ul>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
