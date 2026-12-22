import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/**
 * Smooth animated counter that NEVER displays a misleading "0" before animation starts.
 * Initializes with the real target value so static renders, fast scrolling, and
 * screenshots always read accurate business metrics.
 */
export function AnimatedCounter({ target, suffix = '', duration = 950, className = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.05 });
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isInView || prefersReducedMotion || hasAnimatedRef.current) return undefined;
    hasAnimatedRef.current = true;

    const startValue = Math.max(1, Math.round(target * 0.35));
    if (target <= 5) {
      setDisplayValue(target);
      return undefined;
    }

    let startTime = null;
    let rafId = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isInView, target, duration, prefersReducedMotion]);

  return (
    <span ref={ref} className={className}>
      {displayValue.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}
