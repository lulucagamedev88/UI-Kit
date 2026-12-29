import React from 'react';

interface VeinsTransitionProps {
  visible: boolean;
}

export const VeinsTransition: React.FC<VeinsTransitionProps> = ({ visible }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] bg-[#0D0B09] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="absolute inset-0 opacity-25 mix-blend-screen"
        style={{
          backgroundImage: 'url(/Art/Veins/veins_kingdom_tile.png)',
          backgroundRepeat: 'repeat',
          backgroundSize: '360px 360px',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#0D0B09_88%)]" />
    </div>
  );
};
