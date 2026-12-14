"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { PropertyImageWithUrl } from "@/types/database";

interface PropertyGalleryProps {
  images: PropertyImageWithUrl[];
  propertyTitle: string;
}

export function PropertyGallery({
  images,
  propertyTitle,
}: PropertyGalleryProps) {
  const prefersReduced = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPausedUntil, setInteractionPausedUntil] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const total = images.length;

  const isPlaying =
    total > 1 &&
    !prefersReduced &&
    !userPaused &&
    !isHovered &&
    !lightboxOpen &&
    Date.now() >= interactionPausedUntil;

  const pauseTemporarily = useCallback(() => {
    setInteractionPausedUntil(Date.now() + 8000);
  }, []);

  const goTo = useCallback(
    (index: number, manual = true) => {
      if (total === 0) return;
      if (manual) pauseTemporarily();
      setCurrentIndex(((index % total) + total) % total);
    },
    [pauseTemporarily, total]
  );

  const goNext = useCallback(
    (manual = true) => goTo(currentIndex + 1, manual),
    [currentIndex, goTo]
  );

  const goPrev = useCallback(
    (manual = true) => goTo(currentIndex - 1, manual),
    [currentIndex, goTo]
  );

  // Troca automática a cada 5 segundos
  useEffect(() => {
    if (total <= 1 || prefersReduced || userPaused || isHovered || lightboxOpen) {
      return;
    }

    const timer = window.setInterval(() => {
      if (Date.now() >= interactionPausedUntil) {
        setCurrentIndex((prev) => (prev + 1) % total);
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [total, prefersReduced, userPaused, isHovered, lightboxOpen, interactionPausedUntil]);

  // Navegação por teclado no Lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") goNext(true);
      if (e.key === "ArrowLeft") goPrev(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goNext, goPrev]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext(true);
      else goPrev(true);
    }
    touchStartX.current = null;
  }

  if (total === 0) {
    return (
      <div className="aspect-[16/9] max-h-[580px] w-full rounded-sm bg-[#EAE3D5] border border-[#E2DBD0] flex items-center justify-center text-sm text-[#64635E]">
        Fotografias deste imóvel em atualização.
      </div>
    );
  }

  const current = images[currentIndex] || images[0];

  return (
    <div className="space-y-4">
      {/* Stage Principal */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[640px] w-full rounded-sm overflow-hidden bg-[#152842] border border-[#E2DBD0] group select-none"
      >
        {images.map((img, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Ampliar fotografia ${idx + 1} de ${total}`}
              className={`absolute inset-0 w-full h-full cursor-zoom-in transition-opacity duration-700 ease-out ${
                active
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt_text || `${propertyTitle} — foto ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}

        {/* Gradiente sutil apenas na base para legibilidade dos controles */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 to-transparent z-20" />

        {/* Botões discretos avançar / voltar */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goPrev(true)}
              aria-label="Fotografia anterior"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-[#1E3A5F] flex items-center justify-center shadow-md transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goNext(true)}
              aria-label="Próxima fotografia"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-[#1E3A5F] flex items-center justify-center shadow-md transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Controles inferiores: indicadores + pausa explícita + ampliar */}
        <div className="absolute inset-x-0 bottom-3.5 px-4 sm:px-6 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-sm bg-black/55 backdrop-blur-xs text-white text-xs font-mono">
              {currentIndex + 1} / {total}
            </span>

            {total > 1 && !prefersReduced && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={
                  userPaused
                    ? "Retomar apresentação automática"
                    : "Pausar apresentação automática"
                }
                aria-pressed={userPaused}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white text-xs transition-colors"
              >
                {isPlaying && !userPaused ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reproduzir</span>
                  </>
                )}
              </button>
            )}
          </div>

          {total > 1 && (
            <div className="hidden md:flex items-center gap-1.5">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => goTo(idx, true)}
                  aria-label={`Selecionar foto ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? "w-6 bg-[#D5C3A1]"
                      : "w-1.5 bg-white/55 hover:bg-white/90"
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Abrir galeria em tela cheia"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white text-xs transition-colors"
          >
            <Expand className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ampliar</span>
          </button>
        </div>
      </div>

      {/* Miniaturas para seleção manual */}
      {total > 1 && (
        <div
          className="flex items-center gap-2.5 overflow-x-auto pb-1"
          aria-label="Miniaturas das fotografias"
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => goTo(idx, true)}
              aria-label={`Ver fotografia ${idx + 1}`}
              className={`relative w-24 sm:w-28 aspect-[16/10] rounded-sm overflow-hidden shrink-0 border-2 transition-all ${
                idx === currentIndex
                  ? "border-[#1E3A5F] opacity-100"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt_text || `${propertyTitle} — miniatura ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria ampliada de ${propertyTitle}`}
          className="fixed inset-0 z-50 bg-[#0F1D30]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
        >
          <div className="flex items-center justify-between text-white">
            <div className="min-w-0">
              <p className="font-serif text-lg sm:text-xl truncate">
                {propertyTitle}
              </p>
              <p className="text-xs text-white/70 font-mono">
                Fotografia {currentIndex + 1} de {total}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Fechar visualização ampliada"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {total > 1 && (
              <button
                type="button"
                onClick={() => goPrev(true)}
                aria-label="Fotografia anterior no lightbox"
                className="absolute left-1 sm:left-4 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={current.url}
              alt={current.alt_text || propertyTitle}
              className="max-h-full max-w-full object-contain rounded-sm shadow-2xl"
            />

            {total > 1 && (
              <button
                type="button"
                onClick={() => goNext(true)}
                aria-label="Próxima fotografia no lightbox"
                className="absolute right-1 sm:right-4 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => goTo(idx, true)}
                  aria-label={`Selecionar foto ${idx + 1} no lightbox`}
                  className={`w-16 h-11 rounded-sm overflow-hidden shrink-0 border-2 transition-all ${
                    idx === currentIndex
                      ? "border-[#D5C3A1] opacity-100"
                      : "border-transparent opacity-50 hover:opacity-90"
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
