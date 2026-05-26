import React, { useState, useContext } from 'react';
import { Rocket as RocketIcon } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';

export default function Rocket() {
  const { primaryColor } = useContext(ThemeContext);
  const [isLaunching, setIsLaunching] = useState(false);

  const handleScrollToTop = () => {
    setIsLaunching(true);
    
    // Smooth scroll to top of window
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

    // Reset launching state after animation completes
    setTimeout(() => {
      setIsLaunching(false);
    }, 1000);
  };

  return (
    <button
      onClick={handleScrollToTop}
      className={`fixed right-6 top-6 z-50 p-3 rounded-xl transition-all duration-300 hover:scale-110 shadow-lg cursor-pointer ${
        isLaunching ? 'pointer-events-none' : ''
      }`}
      style={{
        backgroundColor: 'var(--primary-color)',
        color: '#1a1a2e',
        boxShadow: `0 4px 20px -2px var(--primary-color)`,
        transform: isLaunching ? 'translateY(-120vh)' : 'translateY(0)',
        transition: isLaunching ? 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.3s ease, background-color 0.5s ease'
      }}
      title="Back to Top"
    >
      <div className={isLaunching ? 'animate-pulse' : 'animate-bounce'}>
        <RocketIcon size={24} className="transform -rotate-45" />
      </div>
    </button>
  );
}
