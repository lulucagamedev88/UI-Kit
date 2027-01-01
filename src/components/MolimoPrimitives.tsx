import React, { useState } from 'react';

export const MolimoPanel: React.FC<{
  tabTitle?: string;
  tabRight?: React.ReactNode;
  tier?: 'simple' | 'royal' | 'ancestral';
  flush?: boolean;
  showVeins?: boolean;
  fill?: boolean;
  children: React.ReactNode;
}> = ({ tabTitle, tabRight, tier = 'royal', flush = false, showVeins = false, fill = false, children }) => (
  <div className={`molimo-panel ${fill ? 'fill' : ''}`}>
    {(tabTitle || tabRight) && (
      <div className="molimo-panel-tabs">
        {tabTitle ? <div className="molimo-panel-tab">{tabTitle}</div> : <span />}
        {tabRight && <div style={{ padding: '0 6px 4px 0' }}>{tabRight}</div>}
      </div>
    )}
    <div className={`molimo-panel-body ${tier} ${flush ? 'flush' : ''}`}>
      {showVeins && <div className="veins-layer" style={{ opacity: 0.045 }} />}
      <div style={{ position: 'relative', zIndex: 1, ...(fill ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } : {}) }}>{children}</div>
    </div>
  </div>
);

export const MolimoButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  shape?: 'chamfer' | 'rect';
  compact?: boolean;
  diamond?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  gpId?: string;
}> = ({
  children,
  onClick,
  variant = 'secondary',
  shape = 'chamfer',
  compact = false,
  diamond = false,
  disabled = false,
  fullWidth = false,
  gpId,
}) => (
  <button
    type="button"
    disabled={disabled}
    data-gp-id={gpId}
    onClick={onClick}
    className={`molimo-btn ${variant} ${shape} ${compact ? 'compact' : ''}`}
    style={fullWidth ? { width: '100%' } : undefined}
  >
    {diamond && <span style={{ fontSize: 7 }}>◆</span>}
    {children}
  </button>
);

export const ArchTab: React.FC<{ active: boolean; onClick: () => void; gpId?: string; children: React.ReactNode }> = ({
  active,
  onClick,
  gpId,
  children,
}) => (
  <button type="button" data-gp-id={gpId} className={`arch-tab ${active ? 'active' : ''}`} onClick={onClick}>
    {children}
  </button>
);

export const MolimoDivider: React.FC = () => (
  <div className="molimo-divider">
    <span>◆</span>
  </div>
);

export const SectionHeader: React.FC<{ title: string; subtitle: string; trailing?: React.ReactNode }> = ({
  title,
  subtitle,
  trailing,
}) => (
  <div className="section-header">
    <div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
    {trailing}
  </div>
);

export const MetricCard: React.FC<{ label: string; value: string; color?: string }> = ({
  label,
  value,
  color = 'var(--ivory)',
}) => (
  <div className="metric-card">
    <label>{label}</label>
    <strong style={{ color }}>{value}</strong>
  </div>
);

export const CodeBlock: React.FC<{ code: string; label?: string; onCopied?: () => void }> = ({
  code,
  label = 'C# · UNITY 6.5',
  onCopied,
}) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="code-block">
      <div className="code-block-head">
        <span>{label}</span>
        <button type="button" className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
          {copied ? 'COPIADO' : 'COPIAR'}
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
};

export const LabeledSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, displayValue, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9 }}>
      <span style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', color: 'var(--champagne)' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ivory)' }}>{displayValue}</span>
    </div>
    <input
      type="range"
      className="molimo-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

export const LabeledToggle: React.FC<{ label: string; checked: boolean; gpId?: string; onChange: (v: boolean) => void }> = ({
  label,
  checked,
  gpId,
  onChange,
}) => (
  <label className="toggle-row" data-gp-id={gpId} onClick={() => undefined}>
    <span>{label}</span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ accentColor: 'var(--gold)', width: 14, height: 14, cursor: 'pointer' }}
    />
  </label>
);
