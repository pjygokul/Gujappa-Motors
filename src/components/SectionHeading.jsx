import React from 'react';
import { motion } from 'framer-motion';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  theme = 'light',
  className = '',
}) {
  const isCentered = align === 'center';
  const isDark = theme === 'dark';

  return (
    <motion.div
      initial={{ opacity: 1, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`${isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}
    >
      {eyebrow && (
        <div className={`section-eyebrow mb-3.5 ${isCentered ? 'justify-center' : ''}`}>
          <span className="inline-block h-[2px] w-7 bg-gujappa-orange" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
      )}
      <h2
        className={`font-heading text-3xl font-bold leading-[1.16] sm:text-4xl lg:text-[2.6rem] ${
          isDark ? 'text-white' : 'text-gujappa-navy'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-[1.0625rem] ${
            isDark ? 'text-slate-300' : 'text-gujappa-muted'
          }`}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}
