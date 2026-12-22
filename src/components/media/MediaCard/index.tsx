'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Play, Plus, Check } from 'lucide-react'
import { MediaItem } from '@/types/media'
import { useMyList } from '@/hooks/useMyList'
import { cn } from '@/lib/utils/cn'

interface MediaCardProps {
  item: MediaItem
  size?: 'small' | 'medium' | 'large'
  className?: string
  index?: number
}

export function MediaCard({
  item,
  size = 'medium',
  className,
  index = 0,
}: MediaCardProps) {
  const { isInList, toggle } = useMyList()
  const inList = isInList(item.id, item.mediaType)
  const title = item.title || 'Unknown Title'
  const date = item.releaseDate || item.firstAirDate

  const posterUrl = item.posterPath
    ? `https://image.tmdb.org/t/p/${size === 'large' ? 'w500' : 'w342'}${item.posterPath}`
    : null

  const detailsHref =
    item.mediaType === 'movie' ? `/movies/${item.id}` : `/tv/${item.id}`

  const watchHref =
    item.mediaType === 'movie'
      ? `/watch/movie/${item.id}`
      : `/watch/tv/${item.id}?season=1&episode=1`

  return (
    <div
      className={cn('group fade-in relative overflow-hidden rounded-md bg-cinevin-surface', className)}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <Link href={detailsHref} className="relative block aspect-[2/3] w-full">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={title}
            fill
            sizes="200px"
            className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-110"
          />
        ) : (
          <span className="flex h-full items-center justify-center p-2 text-center text-xs text-white">
            {title}
          </span>
        )}
      </Link>

      {/* Shows on mouse hover only, so phones just tap the card */}
      <div className="pointer-events-none invisible absolute inset-0 flex flex-col justify-end gap-2 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-3 opacity-0 transition-all duration-300 [@media(hover:hover)]:group-hover:visible [@media(hover:hover)]:group-hover:opacity-100">
        <p className="truncate text-sm font-semibold text-white">{title}</p>
        <div className="flex gap-2">
          <Link
            href={watchHref}
            aria-label="Play"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white text-black"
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
                releaseYear: date ? new Date(date).getFullYear() : undefined,
              })
            }
            aria-label={inList ? 'Remove from My List' : 'Add to My List'}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/70 bg-black/60 text-white"
          >
            {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}