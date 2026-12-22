'use client'
import { useState } from 'react'

export function TrailerButton({ videoKey }: { videoKey: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-white/20 px-6 py-3 font-semibold text-white hover:bg-white/30"
      >
        Trailer
      </button>
      {open && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 p-4">
          <button onClick={() => setOpen(false)} className="mb-3 self-end px-4 py-2 text-white">
            ✕ Close
          </button>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&playsinline=1`}
            title="Trailer"
            className="aspect-video w-full max-w-4xl"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
    </>
  )
}