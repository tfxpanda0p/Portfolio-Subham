import React, { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

export default function Background() {
  const { linearGradient, primaryColor } = useContext(ThemeContext);

  return (
    <div 
      className="fixed inset-0 overflow-hidden -z-20 select-none"
      style={{
        background: 'linear-gradient(to bottom right, var(--primary-color) 0%, #111111 100%)',
        transition: 'background 2000ms cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      {/* Tech Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(var(--primary-color) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--primary-color) 1px, transparent 1px),
            linear-gradient(to bottom, var(--primary-color) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px'
        }}
      />

      {/* Floating Glowing Blur Circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top-Left Bubble */}
        <div 
          className="absolute -top-20 -left-20 w-[450px] h-[450px] rounded-full blur-[100px] opacity-[0.25] animate-float"
          style={{ 
            backgroundColor: 'var(--primary-color)',
            animationDuration: '14s',
            transition: 'background-color 2000ms cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />

        {/* Center-Right Bubble */}
        <div 
          className="absolute top-[30%] -right-20 w-[380px] h-[380px] rounded-full blur-[90px] opacity-[0.18] animate-float-slow"
          style={{ 
            backgroundColor: 'var(--primary-color)',
            animationDuration: '18s',
            transition: 'background-color 2000ms cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />

        {/* Bottom-Left Bubble */}
        <div 
          className="absolute bottom-[-100px] left-[15%] w-[420px] h-[420px] rounded-full blur-[120px] opacity-[0.22] animate-float"
          style={{ 
            backgroundColor: 'var(--primary-color)',
            animationDuration: '16s',
            transition: 'background-color 2000ms cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />

        {/* Ambient Subtle Center Bubble */}
        <div 
          className="absolute top-[60%] left-[60%] w-[300px] h-[300px] rounded-full blur-[110px] opacity-[0.12] animate-pulse-glow"
          style={{ 
            backgroundColor: 'var(--primary-color)',
            transition: 'background-color 2000ms cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
      </div>
    </div>
  );
}
