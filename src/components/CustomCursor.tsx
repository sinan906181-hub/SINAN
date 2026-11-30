import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const [cursorType, setCursorType] = useState<'default' | 'text' | 'image' | 'project' | 'button'>('default');
  const [cursorText, setCursorText] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isPointerDevice, setIsPointerDevice] = useState(true);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth springs for outer cursor ring
  const springConfig = { damping: 28, stiffness: 360, mass: 0.48 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  // Soft ambient glow follower
  const glowConfig = { damping: 36, stiffness: 115, mass: 0.85 };
  const glowX = useSpring(mouseX, glowConfig);
  const glowY = useSpring(mouseY, glowConfig);

  // Crisp center dot with responsive spring
  const dotConfig = { damping: 42, stiffness: 880, mass: 0.1 };
  const dotX = useSpring(mouseX, dotConfig);
  const dotY = useSpring(mouseY, dotConfig);

  useEffect(() => {
    const checkTouch = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768) {
        setIsPointerDevice(false);
      } else {
        setIsPointerDevice(true);
      }
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorEl = target.closest('[data-cursor]') as HTMLElement | null;
      if (cursorEl) {
        const type = cursorEl.getAttribute('data-cursor') as 'text' | 'image' | 'project' | 'button';
        const text = cursorEl.getAttribute('data-cursor-text') || '';
        setCursorType(type || 'default');
        setCursorText(text);
        return;
      }

      if (target.closest('button, a, input, textarea, select, [role="button"]')) {
        setCursorType('button');
        setCursorText('');
      } else if (target.closest('h1, h2, h3, p, span.interactive-text')) {
        setCursorType('text');
        setCursorText('');
      } else if (target.closest('img, .image-interactive')) {
        setCursorType('image');
        setCursorText('VIEW');
      } else {
        setCursorType('default');
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY]);

  if (!isPointerDevice || !isVisible) return null;

  const getCursorProps = () => {
    switch (cursorType) {
      case 'image':
        return {
          size: 76,
          bg: 'rgba(163, 230, 53, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.45)',
          text: cursorText || 'VIEW',
          textColor: '#050507',
          scale: isPressed ? 0.9 : 1,
        };
      case 'project':
        return {
          size: 86,
          bg: '#a3e635',
          border: '1.5px solid rgba(255, 255, 255, 0.6)',
          text: cursorText || 'OPEN',
          textColor: '#050507',
          scale: isPressed ? 0.9 : 1,
        };
      case 'button':
        return {
          size: 44,
          bg: 'rgba(163, 230, 53, 0.14)',
          border: '1.5px solid rgba(163, 230, 53, 0.9)',
          text: '',
          textColor: '#a3e635',
          scale: isPressed ? 0.84 : 1.08,
        };
      case 'text':
        return {
          size: 30,
          bg: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(163, 230, 53, 0.35)',
          text: '',
          textColor: '#ffffff',
          scale: isPressed ? 0.88 : 1,
        };
      default:
        return {
          size: 22,
          bg: 'transparent',
          border: '1px solid rgba(163, 230, 53, 0.55)',
          text: '',
          textColor: 'transparent',
          scale: isPressed ? 0.82 : 1,
        };
    }
  };

  const currentProps = getCursorProps();

  return (
    <>
      {/* Soft Ambient Cursor Glow Spotlight (Desktop Only) */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[5] w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.13)_0%,rgba(163,230,53,0.035)_45%,transparent_72%)] blur-xl will-change-transform mix-blend-screen"
        style={{
          x: glowX,
          y: glowY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />

      {/* Outer Interactive Follower Ring */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[999999] flex items-center justify-center rounded-full font-mono-code font-bold uppercase tracking-wider text-[11px] select-none will-change-transform"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%',
          backgroundColor: currentProps.bg,
          border: currentProps.border,
          color: currentProps.textColor,
          boxShadow:
            cursorType === 'project' || cursorType === 'image'
              ? '0 0 26px rgba(163, 230, 53, 0.42)'
              : cursorType === 'button'
              ? '0 0 16px rgba(163, 230, 53, 0.22)'
              : 'none',
        }}
        animate={{
          width: currentProps.size,
          height: currentProps.size,
          scale: currentProps.scale,
        }}
        transition={{ type: 'spring', damping: 26, stiffness: 340 }}
      >
        {currentProps.text && (
          <motion.span
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.65 }}
            className="tracking-widest font-black text-[10px]"
          >
            {currentProps.text}
          </motion.span>
        )}
      </motion.div>

      {/* Crisp Center Dot */}
      {cursorType !== 'project' && cursorType !== 'image' && (
        <motion.div
          aria-hidden="true"
          className="fixed top-0 left-0 pointer-events-none z-[999999] w-1.5 h-1.5 rounded-full bg-[#a3e635] shadow-[0_0_8px_#a3e635] will-change-transform"
          style={{
            x: dotX,
            y: dotY,
            translateX: '-50%',
            translateY: '-50%',
          }}
          animate={{ scale: isPressed ? 0.65 : 1 }}
          transition={{ duration: 0.12 }}
        />
      )}
    </>
  );
};
