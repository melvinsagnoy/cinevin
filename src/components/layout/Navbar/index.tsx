'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Menu, Search, X } from 'lucide-react'
import { navigation } from '@/config/navigation'
import { Logo } from '@/components/ui/Logo'
import { NavbarMyListButton } from '@/components/ui/NavbarMyListButton'
import { cn } from '@/lib/utils/cn'

const SearchBar = dynamic(
  () => import('@/components/search/SearchBar').then(mod => mod.SearchBar),
  { ssr: false }
)

export function Navbar() {
  const pathname = usePathname()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsSearchOpen(false)
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false)
        setIsMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Lets iPhone Safari show the press effect
  useEffect(() => {
    const noop = () => {}
    document.addEventListener('touchstart', noop, { passive: true })
    return () => document.removeEventListener('touchstart', noop)
  }, [])

  const solid = isScrolled || isSearchOpen || isMenuOpen

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <>
      <nav
        className={cn(
          'fixed inset-x-0 top-0 z-nav border-b transition-all duration-500',
          solid
            ? 'border-white/10 bg-cinevin-dark/90 shadow-lg shadow-black/40 backdrop-blur-xl'
            : 'gradient-nav border-transparent'
        )}
      >
        <div className="container-cinevin flex h-14 items-center justify-between md:h-16">
          <div className="flex items-center gap-4 md:gap-8">
            <Logo size="md" />

            <div className="hidden items-center gap-1 lg:flex">
              {navigation.main.map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative px-3 py-2 text-sm transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-cinevin-red after:transition-transform after:duration-300',
                    isActive(item.href)
                      ? 'font-semibold text-white after:scale-x-100'
                      : 'font-medium text-white/65 after:scale-x-0 hover:text-white hover:after:scale-x-100'
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-2">
            <button
              onClick={() => {
                setIsMenuOpen(false)
                setIsSearchOpen(v => !v)
              }}
              aria-label={isSearchOpen ? 'Close search' : 'Open search'}
              className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <div className="hidden md:block">
              <NavbarMyListButton />
            </div>

            <button
              onClick={() => {
                setIsSearchOpen(false)
                setIsMenuOpen(v => !v)
              }}
              aria-label="Menu"
              aria-expanded={isMenuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Search dropdown — no overflow-hidden so suggestions escape */}
        {isSearchOpen && (
          <div className="relative border-t border-white/10 p-4">
            <div className="container-cinevin mx-auto max-w-4xl">
              <SearchBar onClose={() => setIsSearchOpen(false)} autoFocus />
            </div>
          </div>
        )}

        {/* Mobile menu */}
        <div
          className={cn(
            'overflow-y-auto transition-all duration-300 lg:hidden',
            isMenuOpen
              ? 'visible max-h-[75vh] border-t border-white/10 opacity-100'
              : 'invisible max-h-0 opacity-0'
          )}
        >
          <div className="container-cinevin flex flex-col gap-1 py-3">
            {navigation.main.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-lg border-l-4 px-4 py-3 text-base font-medium transition-colors',
                  isActive(item.href)
                    ? 'border-cinevin-red bg-white/10 text-white'
                    : 'border-transparent text-white/65 hover:bg-white/5 hover:text-white'
                )}
              >
                {item.name}
              </Link>
            ))}
            <div className="border-t border-white/10 pt-2 md:hidden">
              <NavbarMyListButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Backdrop */}
      {(isSearchOpen || isMenuOpen) && (
        <div
          className="fixed inset-x-0 bottom-0 top-14 z-[35] bg-black/60 backdrop-blur-sm md:top-16"
          onClick={() => {
            setIsSearchOpen(false)
            setIsMenuOpen(false)
          }}
          aria-hidden="true"
        />
      )}
    </>
  )
}