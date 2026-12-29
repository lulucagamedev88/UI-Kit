import React from 'react';

export const Watermark: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed right-5 bottom-3.5 z-20 select-none font-mono-tab text-[10px] tracking-[0.14em] text-[#A69578]/45"
      aria-hidden="true"
    >
      Luluca GameDev 2027
    </div>
  );
};
