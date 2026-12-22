'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Play, Plus, Check } from 'lucide-react'
import { MediaItem } from '@/types/media'
import { getBackdropUrl, getPosterUrl } from '@/lib/utils/helpers'
import { useMyList } from '@/hooks/useMyList'
import { cn } from '@/lib/utils/cn'

interface LandscapeCardProps {
  item: MediaItem
  isRecentlyAdded?: boolean
  isTopTen?: boolean
  hasNewEpisode?: boolean
  className?: string
}

export function LandscapeCard({
  item,
  isRecentlyAdded = false,
  isTopTen = false,
  hasNewEpisode = false,
  className,
}: LandscapeCardProps) {
  const { isInList, toggle } = useMyList()
  const inList = isInList(item.id, item.mediaType)

  const imageUrl = item.backdropPath
    ? getBackdropUrl(item.backdropPath, 'medium')
    : getPosterUrl(item.posterPath, 'large')

  const detailsHref =
    item.mediaType === 'movie' ? `/movies/${item.id}` : `/tv/${item.id}`

  const watchHref =
    item.mediaType === 'movie'
      ? `/watch/movie/${item.id}`
      : `/watch/tv/${item.id}?season=1&episode=1`

  const badge = hasNewEpisode ? 'New Episode' : isRecentlyAdded ? 'Recently Added' : null

  return (
    <div className={cn('group relative overflow-hidden rounded-md bg-cinevin-surface', className)}>
      <Link href={detailsHref} className="relative block aspect-video w-full">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.title}
            fill
            sizes="320px"
            className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-110"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-white">
            {item.title}
          </span>
        )}

        {isTopTen && (
          <span className="absolute left-2 top-2 rounded-sm bg-cinevin-red px-1.5 py-1 text-[9px] font-black text-white">
            TOP 10
          </span>
        )}

        {badge && (
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-t-sm bg-cinevin-red px-3 py-1 text-[10px] font-bold uppercase text-white [@media(hover:hover)]:group-hover:opacity-0">
            {badge}
          </span>
        )}
      </Link>

      {/* Shows on mouse hover only, so phones just tap the card */}
      <div className="pointer-events-none invisible absolute inset-0 flex items-end gap-2 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 opacity-0 transition-all duration-300 [@media(hover:hover)]:group-hover:visible [@media(hover:hover)]:group-hover:opacity-100">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{item.title}</p>
        <Link
          href={watchHref}
          aria-label="Play"
          className="pointer-events-auto flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white text-black"
        >
          <Play className="h-4 w-4 fill-black" />
        </Link>
        <button
          onClick={() =>
            toggle({
              tmdbId: item.id,
              mediaType: item.mediaType,
              title: item.title,
              posterPath: item.posterPath,
            })
          }
          aria-label={inList ? 'Remove from My List' : 'Add to My List'}
          className="pointer-events-auto flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 border-white/70 bg-black/60 text-white"
        >
          {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}