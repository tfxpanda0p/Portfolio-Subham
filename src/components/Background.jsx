import React, { useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../context/ThemeContext';

// Helper function for Perlin Noise (Simplex3 implementation)
function createNoise() {
  const permutation = [
    151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140,
    36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120,
    234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33,
    88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71,
    134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133,
    230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161,
    1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130,
    116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250,
    124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227,
    47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44,
    154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98,
    108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34,
    242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14,
    239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121,
    50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243,
    141, 128, 195, 78, 66, 215, 61, 156, 180,
  ];

  const p = new Array(512);
  for (let i = 0; i < 256; i++) p[256 + i] = p[i] = permutation[i];

  function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function lerp(t, a, b) {
    return a + t * (b - a);
  }

  function grad(hash, x, y, z) {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  return {
    simplex3: (x, y, z) => {
      const X = Math.floor(x) & 255;
      const Y = Math.floor(y) & 255;
      const Z = Math.floor(z) & 255;

      x -= Math.floor(x);
      y -= Math.floor(y);
      z -= Math.floor(z);

      const u = fade(x);
      const v = fade(y);
      const w = fade(z);

      const A = p[X] + Y;
      const AA = p[A] + Z;
      const AB = p[A + 1] + Z;
      const B = p[X + 1] + Y;
      const BA = p[B] + Z;
      const BB = p[B + 1] + Z;

      return lerp(
        w,
        lerp(
          v,
          lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)),
          lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z)),
        ),
        lerp(
          v,
          lerp(
            u,
            grad(p[AA + 1], x, y, z - 1),
            grad(p[BA + 1], x - 1, y, z - 1),
          ),
          lerp(
            u,
            grad(p[AB + 1], x, y - 1, z - 1),
            grad(p[BB + 1], x - 1, y - 1, z - 1),
          ),
        ),
      );
    },
  };
}

const getRgbFromHex = (hex) => {
  if (!hex) return { r: 255, g: 255, b: 255 };
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(char => char + char).join('');
  }
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
};

export default function Background() {
  const { primaryColor, darkMode } = useContext(ThemeContext);
  const canvasRef = useRef(null);
  const primaryColorRef = useRef(primaryColor);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    primaryColorRef.current = primaryColor;
  }, [primaryColor]);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const noise = createNoise();
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 55 : 150;
    const noiseIntensity = isMobile ? 0.003 : 0.002;
    const particleSize = isMobile ? { min: 1.2, max: 2.6 } : { min: 1.4, max: 3.0 };
    const trailLength = isMobile ? 12 : 28;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * (particleSize.max - particleSize.min) + particleSize.min,
      velocity: { x: 0, y: 0 },
      life: Math.random() * 100,
      maxLife: 130 + Math.random() * 60,
      history: []
    }));

    let animationFrameId;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const colorRgb = getRgbFromHex(primaryColorRef.current);

      for (const particle of particles) {
        particle.life += 1;
        if (particle.life > particle.maxLife) {
          particle.life = 0;
          particle.x = Math.random() * canvas.width;
          particle.y = Math.random() * canvas.height;
          particle.history = [];
        }

        const opacity = Math.sin((particle.life / particle.maxLife) * Math.PI) * 0.25;

        // Use noise for particle movement direction
        const n = noise.simplex3(
          particle.x * noiseIntensity,
          particle.y * noiseIntensity,
          Date.now() * 0.00005
        );

        const angle = n * Math.PI * 4;
        particle.velocity.x = Math.cos(angle) * 1.2;
        particle.velocity.y = Math.sin(angle) * 1.2;

        particle.history.push({ x: particle.x, y: particle.y });
        if (particle.history.length > trailLength) {
          particle.history.shift();
        }

        particle.x += particle.velocity.x;
        particle.y += particle.velocity.y;

        // Wrap particles around the canvas edges
        if (particle.x < 0) {
          particle.x = canvas.width;
          particle.history = [];
        }
        if (particle.x > canvas.width) {
          particle.x = 0;
          particle.history = [];
        }
        if (particle.y < 0) {
          particle.y = canvas.height;
          particle.history = [];
        }
        if (particle.y > canvas.height) {
          particle.y = 0;
          particle.history = [];
        }

        // Draw particle history trail
        if (particle.history.length > 1) {
          ctx.beginPath();
          ctx.moveTo(particle.history[0].x, particle.history[0].y);
          for (let i = 1; i < particle.history.length; i++) {
            ctx.lineTo(particle.history[i].x, particle.history[i].y);
          }
          ctx.strokeStyle = `rgba(${colorRgb.r}, ${colorRgb.g}, ${colorRgb.b}, ${opacity})`;
          ctx.lineWidth = particle.size;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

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

      {/* Fluid Particles Canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen opacity-[0.6]" 
      />
    </div>
  );
}
