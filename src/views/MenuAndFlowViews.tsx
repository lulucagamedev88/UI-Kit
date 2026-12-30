import React, { useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  formatPlaytime,
  type MolimoSettings,
  type SaveSlotData,
} from '../data/molimoData';
import {
  playUiSound,
  startCutsceneDrone,
  stopCutsceneDrone,
  updateCutsceneDroneVolume,
} from '../audio/uiAudio';
import {
  ArchTab,
  LabeledSlider,
  LabeledToggle,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';

/* ── MAIN MENU ─────────────────────────────────────────────────────────────── */
export const MainMenuView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  saveSlots: SaveSlotData[];
  activeSlotId: number;
  settings: MolimoSettings;
  onUpdateSettings: (s: MolimoSettings) => void;
  onSelectEmptySlot: (slotId: number) => void;
  onContinueFromSlot: (slotId: number) => void;
  onSeedDemoSave: () => void;
  onClearAllSaves: () => void;
}> = ({
  showGrid,
  showVeins,
  saveSlots,
  activeSlotId,
  settings,
  onUpdateSettings,
  onSelectEmptySlot,
  onContinueFromSlot,
  onSeedDemoSave,
  onClearAllSaves,
}) => {
  const [sub, setSub] = useState<'MAIN' | 'SAVE_SLOTS' | 'SETTINGS' | 'CREDITS'>('MAIN');
  const [selectedKey, setSelectedKey] = useState('new_game');
  const [settingsTab, setSettingsTab] = useState<'CONTROL' | 'AUDIO' | 'LANGUAGE' | 'DISPLAY'>('CONTROL');
  const [draft, setDraft] = useState<MolimoSettings>(settings);
  const [notice, setNotice] = useState<string | null>(null);
  const [quitOpen, setQuitOpen] = useState(false);
  const [overwriteSlot, setOverwriteSlot] = useState<SaveSlotData | null>(null);
  const [editingCredits, setEditingCredits] = useState(false);
  const [credits, setCredits] = useState({
    prog: 'Luluca GameDev',
    art: 'Desolate Royal Fantasy',
    audio: 'Molimo Audio Team (3-Sound System)',
    thanks: 'Comunidade Molimo',
  });

  useEffect(() => setDraft(settings), [settings]);

  const occupied = saveSlots.filter((s) => s.isOccupied);
  const latestSlot = occupied.find((s) => s.slotId === activeSlotId) ?? occupied[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title="00. Main Menu & Fluxo Inicial"
        subtitle="Viewport 16:9 widescreen com Save Slots 2×2, Settings em 4 abas e créditos editáveis."
        trailing={
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)' }}>
            {draft.display.resolution} · {draft.display.mode}
          </span>
        }
      />

      <MolimoPanel tabTitle="MAIN MENU · 16:9 VIEWPORT" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand)' }}>{sub}</span>} tier="ancestral" flush>
        <div className="backdrop-ruins" style={{ minHeight: 340, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showGrid && <div className="pixel-grid-layer" />}

          {sub === 'MAIN' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
              <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 700, letterSpacing: '8px', color: 'var(--ivory)' }}>
                    MOLIMO
                  </h1>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span style={{ width: 22, height: 1, background: 'rgba(200,162,90,0.65)' }} />
                    <span style={{ fontSize: 7, color: 'var(--champagne)' }}>◆</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '3px', color: 'var(--parchment)' }}>A LUZ ETERNA</span>
                    <span style={{ fontSize: 7, color: 'var(--champagne)' }}>◆</span>
                    <span style={{ width: 22, height: 1, background: 'rgba(200,162,90,0.65)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button
                    className={`menu-list-btn ${selectedKey === 'new_game' ? 'selected' : ''}`}
                    onClick={() => { setSelectedKey('new_game'); playUiSound('enter'); setSub('SAVE_SLOTS'); }}
                  >
                    ▸ New Game
                  </button>
                  {latestSlot && (
                    <button
                      className={`menu-list-btn ${selectedKey === 'continue' ? 'selected' : ''}`}
                      onClick={() => { setSelectedKey('continue'); playUiSound('enter'); onContinueFromSlot(latestSlot.slotId); }}
                    >
                      <span>▸ Continue</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand)', letterSpacing: 0 }}>
                        Slot 0{latestSlot.slotId} · {latestSlot.playerName} · {latestSlot.progressPercent}%
                      </span>
                    </button>
                  )}
                  <button
                    className={`menu-list-btn ${selectedKey === 'settings' ? 'selected' : ''}`}
                    onClick={() => { setSelectedKey('settings'); setNotice(null); playUiSound('enter'); setSub('SETTINGS'); }}
                  >
                    ▸ Settings
                  </button>
                  <button
                    className={`menu-list-btn ${selectedKey === 'credits' ? 'selected' : ''}`}
                    onClick={() => { setSelectedKey('credits'); playUiSound('enter'); setSub('CREDITS'); }}
                  >
                    ▸ Credits
                  </button>
                  <button
                    className={`menu-list-btn ${selectedKey === 'quit' ? 'selected' : ''}`}
                    onClick={() => { setSelectedKey('quit'); playUiSound('exit'); setQuitOpen(true); }}
                  >
                    ▸ Quit
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <MolimoButton compact variant="ghost" onClick={() => { playUiSound('enter'); onSeedDemoSave(); }}>
                    Simular Save (Kim)
                  </MolimoButton>
                  {occupied.length > 0 && (
                    <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); onClearAllSaves(); }}>
                      Limpar Saves
                    </MolimoButton>
                  )}
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.8px', color: 'rgba(166,149,120,0.75)' }}>
                  Luluca GameDev · 2027 · Unity 6.5
                </span>
              </div>
            </div>
          )}

          {sub === 'SAVE_SLOTS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2px', color: 'var(--champagne)' }}>SELECIONAR SAVE SLOT</span>
                <MolimoButton compact onClick={() => { playUiSound('exit'); setSub('MAIN'); }}>Voltar</MolimoButton>
              </div>
              <MolimoDivider />
              <div className="split-2-even">
                {saveSlots.map((slot) => (
                  <button
                    key={slot.slotId}
                    type="button"
                    onClick={() => {
                      playUiSound('enter');
                      if (!slot.isOccupied) onSelectEmptySlot(slot.slotId);
                      else setOverwriteSlot(slot);
                    }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 14px',
                      background: slot.slotId === activeSlotId ? 'rgba(200,162,90,0.12)' : 'rgba(13,11,9,0.85)',
                      border: `1px solid ${slot.slotId === activeSlotId ? 'rgba(230,211,163,0.75)' : 'rgba(122,94,59,0.45)'}`,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: slot.isOccupied ? 'var(--ivory)' : 'var(--sand)', fontWeight: 600 }}>
                        {slot.isOccupied ? `SLOT 0${slot.slotId} · ${slot.playerName}` : `SLOT 0${slot.slotId} · VAZIO`}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--sand)', marginTop: 2 }}>
                        {slot.isOccupied ? `${slot.currentLevelDisplayName} · ${formatPlaytime(slot.playtimeSeconds)}` : 'Clique para registar nova guardiã'}
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--champagne)' }}>
                      {slot.isOccupied ? `${slot.progressPercent}%` : '+'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {sub === 'SETTINGS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2px', color: 'var(--champagne)' }}>SETTINGS · UNITY 6.5</span>
                <div style={{ display: 'flex', gap: 2 }}>
                  {(['CONTROL', 'AUDIO', 'LANGUAGE', 'DISPLAY'] as const).map((t) => (
                    <ArchTab key={t} active={settingsTab === t} onClick={() => { playUiSound('select'); setSettingsTab(t); }}>
                      {t === 'CONTROL' ? 'Controlo' : t === 'AUDIO' ? 'Áudio' : t === 'LANGUAGE' ? 'Idioma' : 'Ecrã'}
                    </ArchTab>
                  ))}
                </div>
              </div>
              <MolimoDivider />

              {settingsTab === 'CONTROL' && (
                <div className="split-2-even">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <LabeledSlider label="Deadzone" value={draft.control.deadzone} min={0.05} max={0.4} step={0.01} displayValue={draft.control.deadzone.toFixed(2)} onChange={(v) => setDraft({ ...draft, control: { ...draft.control, deadzone: v } })} />
                    <LabeledSlider label="Sensibilidade" value={draft.control.sensitivity} min={0.5} max={2.0} step={0.05} displayValue={`${draft.control.sensitivity.toFixed(2)}x`} onChange={(v) => setDraft({ ...draft, control: { ...draft.control, sensitivity: v } })} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <LabeledToggle label="Vibração Háptica" checked={draft.control.vibration} onChange={(v) => { playUiSound('select'); setDraft({ ...draft, control: { ...draft.control, vibration: v } }); }} />
                    <p style={{ fontSize: 10, color: 'var(--sand)' }}>Input System Package (New) · Mouse e teclado prioritários em build Desktop HD.</p>
                  </div>
                </div>
              )}

              {settingsTab === 'AUDIO' && (
                <div className="split-2-even">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <LabeledSlider label="Master Volume" value={draft.audio.masterVolume} min={0} max={100} displayValue={`${draft.audio.masterVolume}%`} onChange={(v) => setDraft({ ...draft, audio: { ...draft.audio, masterVolume: v } })} />
                    <LabeledSlider label="Música" value={draft.audio.musicVolume} min={0} max={100} displayValue={`${draft.audio.musicVolume}%`} onChange={(v) => setDraft({ ...draft, audio: { ...draft.audio, musicVolume: v } })} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <LabeledSlider label="SFX" value={draft.audio.sfxVolume} min={0} max={100} displayValue={`${draft.audio.sfxVolume}%`} onChange={(v) => setDraft({ ...draft, audio: { ...draft.audio, sfxVolume: v } })} />
                    <LabeledSlider label="UI Volume" value={draft.audio.uiVolume} min={0} max={100} displayValue={`${draft.audio.uiVolume}%`} onChange={(v) => setDraft({ ...draft, audio: { ...draft.audio, uiVolume: v } })} />
                  </div>
                </div>
              )}

              {settingsTab === 'LANGUAGE' && (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2px', color: 'var(--gold)' }}>IDIOMA · INDISPONÍVEL</div>
                  <div style={{ fontSize: 11, color: 'var(--sand)', marginTop: 4 }}>Português (Base) — Localização adicional planeada para versão futura.</div>
                </div>
              )}

              {settingsTab === 'DISPLAY' && (
                <div className="split-2-even">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--sand)' }}>RESOLUÇÃO</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {(['1920x1080', '2560x1080', '3440x1440'] as const).map((res) => (
                        <MolimoButton key={res} compact variant={draft.display.resolution === res ? 'primary' : 'secondary'} onClick={() => { playUiSound('select'); setDraft({ ...draft, display: { ...draft.display, resolution: res } }); }}>
                          {res}
                        </MolimoButton>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--sand)' }}>MODO DE ECRÃ</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {(['Fullscreen', 'Windowed', 'Borderless'] as const).map((mode) => (
                        <MolimoButton key={mode} compact variant={draft.display.mode === mode ? 'primary' : 'secondary'} onClick={() => { playUiSound('select'); setDraft({ ...draft, display: { ...draft.display, mode } }); }}>
                          {mode}
                        </MolimoButton>
                      ))}
                    </div>
                    <LabeledToggle label="VSync" checked={draft.display.vSync} onChange={(v) => { playUiSound('select'); setDraft({ ...draft, display: { ...draft.display, vSync: v } }); }} />
                  </div>
                </div>
              )}

              {notice && <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--champagne)' }}>{notice}</span>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <MolimoButton compact variant="ghost" onClick={() => { playUiSound('select'); setDraft(DEFAULT_SETTINGS); setNotice('Valores predefinidos restaurados.'); }}>Restaurar</MolimoButton>
                <MolimoButton compact onClick={() => { playUiSound('exit'); setDraft(settings); setSub('MAIN'); }}>Cancelar</MolimoButton>
                <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); onUpdateSettings(draft); setNotice('Definições guardadas com sucesso.'); }}>Aplicar</MolimoButton>
              </div>
            </div>
          )}

          {sub === 'CREDITS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2px', color: 'var(--champagne)' }}>CREDITS</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <MolimoButton compact onClick={() => { playUiSound('enter'); setEditingCredits(!editingCredits); }}>
                    {editingCredits ? 'Concluir' : 'Editar'}
                  </MolimoButton>
                  <MolimoButton compact onClick={() => { playUiSound('exit'); setSub('MAIN'); }}>Voltar</MolimoButton>
                </div>
              </div>
              <MolimoDivider />
              <div className="split-2-even">
                {([
                  ['prog', 'Programação'],
                  ['art', 'Direção Artística'],
                  ['audio', 'Música & Som'],
                  ['thanks', 'Agradecimentos'],
                ] as const).map(([key, label]) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--gold)' }}>{label.toUpperCase()}</span>
                    {editingCredits ? (
                      <input
                        value={credits[key]}
                        onChange={(e) => setCredits({ ...credits, [key]: e.target.value })}
                        style={{ background: 'var(--void)', border: '1px solid var(--bronze)', color: 'var(--ivory)', padding: '6px 8px', fontSize: 11 }}
                      />
                    ) : (
                      <div style={{ fontSize: 12, color: 'var(--ivory)', paddingBottom: 6, borderBottom: '1px solid rgba(122,94,59,0.22)' }}>{credits[key]}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </MolimoPanel>

      {overwriteSlot && (
        <div className="modal-backdrop" onClick={() => setOverwriteSlot(null)}>
          <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle={`SLOT 0${overwriteSlot.slotId}`} tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--champagne)' }}>{overwriteSlot.playerName} · {overwriteSlot.progressPercent}%</div>
                <div style={{ fontSize: 11, color: 'var(--parchment)' }}>{overwriteSlot.currentLevelDisplayName} · {formatPlaytime(overwriteSlot.playtimeSeconds)} · {overwriteSlot.aurumBalance} Aurum</div>
                <MolimoDivider />
                <div style={{ display: 'flex', gap: 8 }}>
                  <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setOverwriteSlot(null); onContinueFromSlot(overwriteSlot.slotId); }}>Continuar</MolimoButton>
                  <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setOverwriteSlot(null); onSelectEmptySlot(overwriteSlot.slotId); }}>Sobrescrever</MolimoButton>
                  <MolimoButton compact variant="ghost" onClick={() => { playUiSound('exit'); setOverwriteSlot(null); }}>Fechar</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}

      {quitOpen && (
        <div className="modal-backdrop" onClick={() => setQuitOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle="CONFIRMAÇÃO" tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '1.6px', color: 'var(--champagne)' }}>DESEJA SAIR?</div>
                <div style={{ fontSize: 11, color: 'var(--parchment)' }}>Este é o preview interativo Desktop HD do UI Kit MOLIMO para Unity 6.5. Nenhum progresso salvo será perdido.</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <MolimoButton compact onClick={() => { playUiSound('exit'); setQuitOpen(false); }}>Não</MolimoButton>
                  <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setQuitOpen(false); }}>Confirmar</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── PLAYER REGISTRATION ───────────────────────────────────────────────────── */
const VKB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', 'ENT'],
];

export const RegistrationView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  activeSlotId: number;
  sessionPlayerName: string;
  hasActiveSave: boolean;
  onBack: () => void;
  onConfirm: (name: string, slotId: number) => void;
  onContinueExisting: () => void;
}> = ({ showGrid, showVeins, activeSlotId, sessionPlayerName, hasActiveSave, onBack, onConfirm, onContinueExisting }) => {
  const [name, setName] = useState('KIM');
  const [tab, setTab] = useState<'FLOW' | 'INTEGRITY' | 'AUDIO'>('FLOW');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'error' | 'valid' }>({
    text: 'Clique nas teclas virtuais ou digite para registar a guardiã.',
    tone: 'neutral',
  });

  const validate = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return { ok: false, msg: 'Introduza pelo menos 2 caracteres.' };
    if (trimmed.length < 2) return { ok: false, msg: 'Mínimo de 2 caracteres.' };
    if (!/^[A-Z0-9\- ]+$/.test(trimmed)) return { ok: false, msg: 'Apenas A–Z, dígitos, hífen (-) ou espaço.' };
    return { ok: true, msg: `Nome válido para Slot 0${activeSlotId}: ${trimmed}` };
  };

  const append = (ch: string) => {
    const upper = ch.toUpperCase();
    if (name.length >= 16) {
      playUiSound('exit');
      setFeedback({ text: 'Limite máximo de 16 caracteres atingido.', tone: 'error' });
      return;
    }
    playUiSound('enter');
    const next = name + upper;
    setName(next);
    const v = validate(next);
    setFeedback({ text: v.msg, tone: v.ok ? 'valid' : 'neutral' });
  };

  const confirm = () => {
    const v = validate(name);
    if (!v.ok) {
      playUiSound('exit');
      setFeedback({ text: v.msg, tone: 'error' });
      return;
    }
    playUiSound('enter');
    onConfirm(name.trim(), activeSlotId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title="01. Registo da Guardiã"
        subtitle="Split desktop — modal ENTER NAME com teclado compacto à esquerda e especificação à direita."
      />
      <div className="split-2-wide">
        <MolimoPanel tabTitle={`ENTER NAME · SLOT 0${activeSlotId}`} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>{name.length} / 16</span>} tier="ancestral" flush>
          <div className="backdrop-ruins" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            {showGrid && <div className="pixel-grid-layer" />}
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, letterSpacing: '5px', color: 'var(--ivory)' }}>ENTER NAME</div>
            <input
              value={name}
              maxLength={16}
              onChange={(e) => {
                const clean = e.target.value.toUpperCase();
                setName(clean);
                const v = validate(clean);
                setFeedback({ text: v.msg, tone: v.ok ? 'valid' : clean ? 'error' : 'neutral' });
              }}
              style={{
                width: '92%',
                height: 44,
                textAlign: 'center',
                background: 'rgba(11,9,7,0.9)',
                border: '1px solid rgba(230,211,163,0.75)',
                color: 'var(--ivory)',
                fontFamily: 'var(--font-display)',
                fontSize: 20,
                letterSpacing: '4px',
                outline: 'none',
              }}
            />
            <div style={{ fontSize: 10, color: feedback.tone === 'error' ? 'var(--danger)' : feedback.tone === 'valid' ? 'var(--approved-text)' : 'var(--sand)' }}>{feedback.text}</div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {VKB_ROWS.map((row, ri) => (
                <div key={ri} style={{ display: 'flex', gap: 4 }}>
                  {row.map((key) => {
                    const isEnt = key === 'ENT';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => (isEnt ? confirm() : append(key))}
                        style={{
                          flex: isEnt ? 1.6 : 1,
                          height: 32,
                          background: isEnt ? '#dfcfa6' : 'rgba(13,11,9,0.9)',
                          border: `1px solid ${isEnt ? 'var(--ivory)' : 'rgba(122,94,59,0.65)'}`,
                          color: isEnt ? 'var(--void)' : 'var(--ivory)',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 600,
                          fontSize: isEnt ? 10 : 11,
                          cursor: 'pointer',
                        }}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <MolimoButton compact onClick={() => append(' ')}>Espaço</MolimoButton>
                <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setName(name.slice(0, -1)); }}>Apagar</MolimoButton>
                <MolimoButton compact variant="ghost" onClick={() => { playUiSound('exit'); setName(''); }}>Limpar</MolimoButton>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <MolimoButton compact onClick={() => { playUiSound('exit'); onBack(); }}>Cancelar</MolimoButton>
                {hasActiveSave && sessionPlayerName && (
                  <MolimoButton compact onClick={() => { playUiSound('enter'); onContinueExisting(); }}>Continuar</MolimoButton>
                )}
                <MolimoButton compact variant="primary" diamond onClick={confirm}>Confirmar</MolimoButton>
              </div>
            </div>
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle="ESPECIFICAÇÃO" tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 2 }}>
              <ArchTab active={tab === 'FLOW'} onClick={() => { playUiSound('select'); setTab('FLOW'); }}>Fluxo</ArchTab>
              <ArchTab active={tab === 'INTEGRITY'} onClick={() => { playUiSound('select'); setTab('INTEGRITY'); }}>Validação</ArchTab>
              <ArchTab active={tab === 'AUDIO'} onClick={() => { playUiSound('select'); setTab('AUDIO'); }}>Áudio</ArchTab>
            </div>
            <MolimoDivider />
            <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.6 }}>
              {tab === 'FLOW' && `00 MainMenu.unity → 01 PlayerRegistration.unity → 02 Cutscene.unity → 03 GameplayUI.unity. O nome gravado persiste no Slot 0${activeSlotId}.`}
              {tab === 'INTEGRITY' && 'Regras: 2 a 16 caracteres · apenas letras A–Z, dígitos, hífen (-) e espaço · validação em tempo real compatível com PlayerNameValidator.cs.'}
              {tab === 'AUDIO' && 'Inserir / Confirmar → UI_Enter.wav · Apagar / Cancelar / Erro → UI_Exit.wav · Navegação → UI_Select.wav · Transições em silêncio absoluto.'}
            </p>
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};

/* ── CUTSCENE SYSTEM ───────────────────────────────────────────────────────── */
export const CutsceneView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  activePlayerName: string;
  activeSlotId: number;
  onComplete: () => void;
}> = ({ showGrid, showVeins, activePlayerName, activeSlotId, onComplete }) => {
  const displayName = activePlayerName || 'Kim';
  const cues = [
    { id: 'seq_01', start: 0, end: 4, label: 'Frame Demo 01 / Sequência Substituível', text: 'Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.' },
    { id: 'seq_02', start: 4, end: 8, label: 'Frame Demo 02 / Sequência Substituível', text: `${displayName} desperta entre as ruínas silenciosas — carregando a última centelha de Molimo.` },
    { id: 'seq_03', start: 8, end: 12, label: 'Frame Demo 03 / Sequência Substituível', text: 'A travessia começa além do santuário esquecido.' },
  ];
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(1.8);
  const [subtitles, setSubtitles] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [volume, setVolume] = useState(65);
  const [mediaVideo, setMediaVideo] = useState(false);
  const [safeMargins, setSafeMargins] = useState(false);

  useEffect(() => {
    if (!playing) {
      stopCutsceneDrone();
      return;
    }
    if (audioOn) startCutsceneDrone(volume);
    const id = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= 12) {
          setPlaying(false);
          stopCutsceneDrone();
          onComplete();
          return 0;
        }
        return prev + 0.1;
      });
    }, 100);
    return () => {
      clearInterval(id);
      stopCutsceneDrone();
    };
  }, [playing, audioOn]);

  useEffect(() => {
    if (playing) updateCutsceneDroneVolume(audioOn ? volume : 0);
  }, [volume, audioOn, playing]);

  const activeCue = cues.find((c) => elapsed >= c.start && elapsed < c.end) ?? cues[2];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title="02. Cutscene System"
        subtitle="Split desktop — viewport 16:9 sem barras de loading à esquerda e controlo de reprodução à direita."
      />
      <div className="split-2-wide">
        <MolimoPanel tabTitle={`CUTSCENE · SLOT 0${activeSlotId}`} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>{elapsed.toFixed(1)}s / 12s</span>} tier="ancestral" flush>
          <div className="backdrop-ruins" style={{ height: 280, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 14 }}>
            {showGrid && <div className="pixel-grid-layer" />}
            {safeMargins && <div style={{ position: 'absolute', inset: 14, border: '1px solid rgba(230,211,163,0.3)', pointerEvents: 'none' }} />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)', background: 'rgba(11,9,7,0.7)', padding: '3px 7px' }}>
                {mediaVideo ? 'VIDEO SLOT (MP4/WebM Substituível)' : activeCue.label}
              </span>
              {playing && (
                <MolimoButton compact onClick={() => { setPlaying(false); stopCutsceneDrone(); onComplete(); }}>Skip ›</MolimoButton>
              )}
            </div>
            {subtitles && (
              <div style={{ alignSelf: 'center', maxWidth: '88%', background: 'rgba(11,9,7,0.78)', padding: '8px 14px', textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ivory)' }}>
                {activeCue.text}
              </div>
            )}
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle="CONTROLO" tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setElapsed(0); setPlaying(!playing); }}>
                {playing ? 'Pausar' : 'Iniciar Cutscene'}
              </MolimoButton>
              <MolimoButton compact onClick={() => { playUiSound('exit'); setPlaying(false); onComplete(); }}>Saltar HUD</MolimoButton>
              <MolimoButton compact onClick={() => { playUiSound('select'); setMediaVideo(!mediaVideo); }}>{mediaVideo ? 'Video' : 'Imagens'}</MolimoButton>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <MetricCard label="Fase" value={playing ? 'PLAYING' : 'IDLE'} color="var(--champagne)" />
              <MetricCard label="Cue" value={activeCue.id.toUpperCase()} />
              <MetricCard label="Trans." value="Silêncio" color="var(--champagne-stamina)" />
            </div>
            <MolimoDivider />
            <LabeledToggle label="Legendas Ativas" checked={subtitles} onChange={setSubtitles} />
            <LabeledToggle label="Áudio Dedicado (D2/A2/F3)" checked={audioOn} onChange={setAudioOn} />
            <LabeledSlider label="Volume Cutscene" value={volume} min={0} max={100} displayValue={`${volume}%`} onChange={setVolume} />
            <LabeledToggle label="Margens Seguras" checked={safeMargins} onChange={setSafeMargins} />
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};
