'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Volume2, Play, Info } from 'lucide-react'
import { MediaItem } from '@/types/media'
import {
  getBackdropUrl,
  formatRuntime,
  formatYear,
  truncateText,
} from '@/lib/utils/helpers'
import { Rating } from '@/components/ui/Rating'
import { cn } from '@/lib/utils/cn'

interface HeroCarouselProps {
  items: MediaItem[]
  /** Auto-rotate interval in ms. Set to 0 to disable auto-rotation */
  autoRotateInterval?: number
}

export function HeroCarousel({
  items,
  autoRotateInterval = 8000,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [muted, setMuted] = useState(true)
  const touchStartX = useRef<number | null>(null)

  const slides = items.slice(0, 5) // max 5 featured
  const activeItem = slides[activeIndex]

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  // Auto-rotate
  useEffect(() => {
    if (autoRotateInterval <= 0 || isPaused || slides.length <= 1) return
    const timer = setInterval(goNext, autoRotateInterval)
    return () => clearInterval(timer)
  }, [autoRotateInterval, isPaused, goNext, slides.length, activeIndex])

  // Keyboard nav
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [goNext, goPrev])

  if (!activeItem) return null

  const mediaType = activeItem.mediaType

  const year = activeItem.releaseDate
    ? formatYear(activeItem.releaseDate)
    : activeItem.firstAirDate
    ? formatYear(activeItem.firstAirDate)
    : null

  const watchHref =
    mediaType === 'movie'
      ? `/watch/movie/${activeItem.id}`
      : `/watch/tv/${activeItem.id}?season=1&episode=1`

  const detailsHref =
    mediaType === 'movie' ? `/movies/${activeItem.id}` : `/tv/${activeItem.id}`

  return (
    <div
      className="relative h-[72vh] min-h-[460px] w-full overflow-hidden md:h-[82vh]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const distance = e.changedTouches[0].clientX - touchStartX.current
        touchStartX.current = null
        if (distance < -50) goNext()
        if (distance > 50) goPrev()
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured movies and TV shows"
    >
      {/* Slides — stacked, only active is visible */}
      {slides.map((item, idx) => {
        const isActive = idx === activeIndex
        const bgUrl = item.backdropPath ? getBackdropUrl(item.backdropPath) : null

        return (
          <div
            key={`${item.mediaType}-${item.id}`}
            className={cn(
              'absolute inset-0 transition-opacity duration-1000',
              isActive ? 'opacity-100' : 'opacity-0'
            )}
            aria-hidden={!isActive}
          >
            {bgUrl ? (
              <Image
                src={bgUrl}
                alt={item.title}
                fill
                sizes="100vw"
                className="object-cover object-top"
                priority={idx === 0}
                quality={90}
              />
            ) : (
              <div className="h-full w-full bg-cinevin-surface" />
            )}
          </div>
        )
      })}

      {/* Gradients: darken the left side and blend into the page */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-cinevin-dark via-cinevin-dark/60 to-transparent" />

      {/* Audio toggle */}
      <button
        onClick={() => setMuted(!muted)}
        className="absolute right-4 top-20 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/60 md:right-[4%] md:top-24"
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        <Volume2 className={cn('h-5 w-5', muted ? 'opacity-40' : 'opacity-100')} />
      </button>

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-14 md:px-[4%] md:pb-20">
        <div key={activeItem.id} className="max-w-2xl animate-fade-in space-y-3 md:space-y-4">
          <h1 className="text-shadow-xl line-clamp-2 text-4xl font-black leading-[1.05] tracking-tight text-white md:text-6xl lg:text-7xl">
            {activeItem.title}
          </h1>

          {activeItem.tagline && (
            <p className="text-shadow text-sm italic text-zinc-300 md:text-base">
              {activeItem.tagline}
            </p>
          )}

          {/* Metadata */}
          <div className="text-shadow flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-200">
            <span className="rounded bg-cinevin-red px-2 py-0.5 text-xs font-bold uppercase text-white">
              {mediaType === 'movie' ? 'Movie' : 'TV Show'}
            </span>
            {year && <span className="font-semibold">{year}</span>}
            {mediaType === 'movie' && activeItem.runtime && (
              <span>{formatRuntime(activeItem.runtime)}</span>
            )}
            {activeItem.genres?.slice(0, 2).map((genre) => (
              <span key={genre.id}>{genre.name}</span>
            ))}
            <Rating rating={activeItem.voteAverage} size="sm" showValue={false} />
          </div>

          {/* Description */}
          <p className="text-shadow line-clamp-3 hidden text-base leading-relaxed text-zinc-200 md:block">
            {truncateText(activeItem.overview, 220)}
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Link
              href={watchHref}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-white px-7 py-3 font-bold text-black transition hover:bg-white/80 active:scale-95 sm:flex-none"
            >
              <Play className="h-5 w-5 fill-black" strokeWidth={0} />
              Play
            </Link>
            <Link
              href={detailsHref}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-white/20 px-7 py-3 font-bold text-white backdrop-blur-md transition hover:bg-white/30 active:scale-95 sm:flex-none"
            >
              <Info className="h-5 w-5" />
              More Info
            </Link>
          </div>
        </div>
      </div>

      {/* Slide indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 gap-2 md:bottom-20 md:left-auto md:right-[4%] md:translate-x-0">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                idx === activeIndex ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'
              )}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === activeIndex}
            />
          ))}
        </div>
      )}
    </div>
  )
}