import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, useReducedMotion } from 'motion/react';
import './CursorRevealHero.css';

export interface CursorRevealHeroProps {
  /** Default visible image (bottom layer) */
  baseImage: string;
  /** Hidden image revealed inside the cursor spotlight (top layer) */
  revealImage: string;
  /** Accessible alt text for the base image */
  baseAlt?: string;
  /** Accessible alt text for the reveal image */
  revealAlt?: string;
  /** Maximum radius of the spotlight reveal in pixels */
  revealRadius?: number;
  /** Optional CSS aspect-ratio (e.g. "16 / 10" or "4 / 5"). Defaults to natural image aspect ratio. */
  aspectRatio?: string;
  /** Optional className for the outer container */
  className?: string;
  /** Optional children rendered as an overlay inside the hero container */
  children?: React.ReactNode;
}

export const CursorRevealHero: React.FC<CursorRevealHeroProps> = ({
  baseImage,
  revealImage,
  baseAlt = 'Hero portrait',
  revealAlt = 'Revealed hero portrait',
  revealRadius = 190,
  aspectRatio,
  className = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);

  // Detect touch / non-hover devices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setIsTouchDevice(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Preload both images so the first hover never flashes or stalls
  useEffect(() => {
    let cancelled = false;
    const loadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.complete) {
          resolve();
          return;
        }
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });

    Promise.all([loadImage(baseImage), loadImage(revealImage)]).then(() => {
      if (!cancelled) setImagesReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [baseImage, revealImage]);

  // GSAP cursor-following spotlight & mask lifecycle
  useEffect(() => {
    const container = containerRef.current;
    const revealLayer = revealLayerRef.current;
    if (!container || !revealLayer) return;

    // Reset mask state when disabled (touch devices or reduced motion)
    if (isTouchDevice || prefersReducedMotion) {
      revealLayer.style.setProperty('--reveal-radius', '0px');
      revealLayer.style.opacity = '0';
      return;
    }

    const pos = { x: 0, y: 0 };
    const maskState = { radius: 0, opacity: 0 };
    let rect = container.getBoundingClientRect();
    let isHovered = false;
    let hasEnteredOnce = false;

    const syncMaskStyles = () => {
      revealLayer.style.setProperty('--reveal-x', `${pos.x.toFixed(2)}px`);
      revealLayer.style.setProperty('--reveal-y', `${pos.y.toFixed(2)}px`);
    };

    const syncRadiusAndOpacity = () => {
      revealLayer.style.setProperty(
        '--reveal-radius',
        `${maskState.radius.toFixed(2)}px`
      );
      revealLayer.style.opacity = maskState.opacity.toFixed(3);
    };

    // Smooth cursor interpolation with GSAP quickTo
    const xTo = gsap.quickTo(pos, 'x', {
      duration: 0.24,
      ease: 'power3.out',
      onUpdate: syncMaskStyles,
    });
    const yTo = gsap.quickTo(pos, 'y', {
      duration: 0.24,
      ease: 'power3.out',
      onUpdate: syncMaskStyles,
    });

    const updateRect = () => {
      rect = container.getBoundingClientRect();
    };

    const resizeObserver = new ResizeObserver(updateRect);
    resizeObserver.observe(container);
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect, { passive: true });

    let activeTween: gsap.core.Tween | null = null;

    const getLocalCoords = (e: PointerEvent) => ({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      updateRect();
      const { x, y } = getLocalCoords(e);

      // Snap position immediately on entry so the spotlight blooms at the cursor
      pos.x = x;
      pos.y = y;
      xTo(x, x);
      yTo(y, y);
      syncMaskStyles();

      isHovered = true;
      hasEnteredOnce = true;

      activeTween?.kill();
      activeTween = gsap.to(maskState, {
        radius: revealRadius,
        opacity: 1,
        duration: 0.42,
        ease: 'power3.out',
        onUpdate: syncRadiusAndOpacity,
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!isHovered) {
        handlePointerEnter(e);
        return;
      }
      const { x, y } = getLocalCoords(e);
      xTo(x);
      yTo(y);
    };

    const handlePointerLeave = () => {
      if (!hasEnteredOnce) return;
      isHovered = false;

      activeTween?.kill();
      activeTween = gsap.to(maskState, {
        radius: 0,
        opacity: 0,
        duration: 0.38,
        ease: 'power3.inOut',
        onUpdate: syncRadiusAndOpacity,
      });
    };

    container.addEventListener('pointerenter', handlePointerEnter);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('pointercancel', handlePointerLeave);

    return () => {
      activeTween?.kill();
      gsap.killTweensOf(pos);
      gsap.killTweensOf(maskState);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointercancel', handlePointerLeave);
    };
  }, [isTouchDevice, prefersReducedMotion, revealRadius]);

  return (
    <motion.div
      ref={containerRef}
      className={`cursor-reveal-hero ${className}`.trim()}
      style={aspectRatio ? { aspectRatio } : undefined}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: imagesReady ? 1 : 0.92, scale: 1 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Bottom Layer: Default Visible Image */}
      <img
        src={baseImage}
        alt={baseAlt}
        className="cursor-reveal-hero__img cursor-reveal-hero__img--base"
        draggable={false}
        loading="eager"
        decoding="async"
      />

      {/* Top Layer: Spotlight-Masked Reveal Image */}
      {!isTouchDevice && !prefersReducedMotion && (
        <div
          ref={revealLayerRef}
          className="cursor-reveal-hero__reveal-layer"
          aria-hidden="true"
        >
          <img
            src={revealImage}
            alt={revealAlt}
            className="cursor-reveal-hero__img cursor-reveal-hero__img--reveal"
            draggable={false}
            loading="eager"
            decoding="async"
          />
        </div>
      )}

      {children}
    </motion.div>
  );
};

export default CursorRevealHero;
