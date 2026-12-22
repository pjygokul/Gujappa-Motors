import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/gallery';

export function Gallery({
  limit,
  showFilters = true,
  initialCategory = 'all',
  columnsClass = 'sm:grid-cols-2 lg:grid-cols-3',
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const filteredItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const displayItems = limit ? filteredItems.slice(0, limit) : filteredItems;

  const closeLightbox = () => setSelectedIndex(null);
  const showPrev = () =>
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + displayItems.length) % displayItems.length));
  const showNext = () =>
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % displayItems.length));

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [selectedIndex, displayItems.length]);

  const activeItem = selectedIndex !== null ? displayItems[selectedIndex] : null;

  return (
    <div>
      {showFilters && (
        <div className="mb-9 flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Filter gallery">
          {GALLERY_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category.id);
                  setSelectedIndex(null);
                }}
                className={`rounded-md px-4 py-2 font-heading text-[11px] font-semibold uppercase tracking-[0.11em] transition-all duration-200 ${
                  isActive
                    ? 'bg-gujappa-navy text-white shadow-sm'
                    : 'border border-gujappa-border bg-white text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      )}

      <motion.div layout className={`grid grid-cols-1 gap-5 ${columnsClass}`}>
        <AnimatePresence mode="popLayout">
          {displayItems.map((item, idx) => (
            <motion.button
              key={item.id}
              layout
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setSelectedIndex(idx)}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-gujappa-border bg-gujappa-silver text-left shadow-sm focus-visible:outline-gujappa-orange"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gujappa-navy-deep/85 via-gujappa-navy-deep/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 opacity-0 transition-all duration-300 group-hover:opacity-100">
                <div>
                  <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.16em] text-gujappa-orange">
                    {item.categoryLabel}
                  </span>
                  <h3 className="mt-1 font-heading text-sm font-semibold text-white">
                    {item.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/15 text-white backdrop-blur-sm">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-gujappa-charcoal/95 p-4 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close image preview"
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {displayItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-gujappa-orange sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl"
            >
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-h-[75vh] w-auto rounded-lg object-contain shadow-2xl"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-white">
                <div>
                  <span className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-gujappa-orange">
                    {activeItem.categoryLabel}
                  </span>
                  <p className="font-heading text-base font-semibold">{activeItem.title}</p>
                </div>
                <span className="font-heading text-xs text-slate-400">
                  {selectedIndex + 1} / {displayItems.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
