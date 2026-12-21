'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, ChevronRight } from 'lucide-react';
import SearchDialog from './SearchDialog';
import { useCart } from '@/context/CartContext';

interface HeaderProps {
  cartCount?: number;
}

const MAISON_COLLECTION_LINKS = [
  { name: 'All Styles', href: '/shop' },
  { name: 'Flat Slippers', href: '/shop?category=flats' },
  { name: 'Platform Slides', href: '/shop?category=platforms' },
  { name: "Men's Slides", href: '/shop?category=men' },
  { name: 'Couples Sets', href: '/shop?category=couples' },
];

const MAISON_PILLAR_LINKS = [
  { name: 'Our Story', href: '/story' },
  { name: 'Journal', href: '/journal' },
  { name: 'Leather Care Guide', href: '/care' },
];

const MAISON_UTILITY_LINKS = [
  { name: 'Contact Studio', href: '/contact' },
  { name: 'Policies & Shipping', href: '/policies' },
];

export default function Header({ cartCount: initialCartCount }: HeaderProps) {
  const pathname = usePathname() || '/';
  const isHomePage = pathname === '/';
  const { totalItems, openDrawer } = useCart();
  const cartCount = initialCartCount ?? totalItems;
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 56);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setDrawerOpen(false);
          menuButtonRef.current?.focus();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [drawerOpen]);

  // Seamless transparent header across both the bone hero canvas on `/` and interior routes,
  // shifting gently to crisp bone with a 1px hairline border once scrolled past the hero top.
  const isTransparentHero = isHomePage && !isScrolled;

  const bagAriaLabel =
    cartCount > 0 ? `View bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'View bag, empty';

  const linkColor = 'text-ink-black/80 hover:text-ink-black';

  return (
    <>
      <header
        className={`w-full pt-[env(safe-area-inset-top)] h-[calc(4rem+env(safe-area-inset-top))] z-[var(--z-nav)] transition-[background-color,border-color,color] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
          isHomePage ? 'fixed top-0 inset-x-0' : 'sticky top-0'
        } ${
          isTransparentHero
            ? 'bg-transparent border-b border-transparent text-ink-black'
            : 'bg-bone border-b border-ink-black/12 text-ink-black'
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 lg:px-12 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left group (2 controls max): Maison Drawer toggle + Search */}
          <div className="flex items-center justify-start gap-1 sm:gap-4">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="maison-navigation-drawer"
              className={`-ml-2 p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-2 transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${linkColor}`}
            >
              <Menu className="w-[18px] h-[18px] stroke-[1.5]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className={`p-2 min-w-[40px] min-h-[40px] inline-flex items-center gap-2 transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${linkColor}`}
            >
              <Search className="w-[16px] h-[16px] stroke-[1.5]" aria-hidden="true" />
              <span className="hidden md:inline text-xs font-medium">
                Search
              </span>
            </button>
          </div>

          {/* Center: Single-voice serif Maison wordmark */}
          <div className="flex items-center justify-center">
            <Link
              href="/"
              aria-label="NOVEQ homepage"
              className="group inline-flex flex-col items-center py-1 transition-opacity duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:opacity-80 text-ink-black"
            >
              <span className="font-editorial text-[1.6rem] sm:text-[1.75rem] tracking-[0.26em] pl-[0.26em] uppercase font-normal leading-none select-none">
                NOVEQ
              </span>
            </Link>
          </div>

          {/* Right group (3 controls max): Shop, Story, Bag */}
          <div className="flex items-center justify-end gap-1 sm:gap-5 lg:gap-7">
            <Link
              href="/shop"
              className={`hidden md:inline-block text-xs font-medium py-2 whitespace-nowrap transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${linkColor}`}
            >
              Shop
            </Link>
            <Link
              href="/story"
              className={`hidden md:inline-block text-xs font-medium py-2 whitespace-nowrap transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${linkColor}`}
            >
              Story
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={bagAriaLabel}
              className={`relative -mr-2 p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${linkColor}`}
            >
              <ShoppingBag className="w-[17px] h-[17px] stroke-[1.5]" aria-hidden="true" />
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-0.5 min-w-[15px] h-[15px] px-1 text-[9px] font-semibold rounded-full flex items-center justify-center leading-none tabular-nums bg-ink-black text-[var(--noveq-ivory)]"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Left Maison Slide-Out Navigation Drawer (all devices, VCA 3-tier rhythm) */}
      {drawerOpen && (
        <div
          id="maison-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Maison navigation"
          className="fixed inset-0 z-50 flex"
        >
          <div
            className="absolute inset-0 bg-ink-black/45 transition-opacity duration-200"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside className="relative z-10 w-full max-w-[360px] h-full bg-warm-white text-ink-black border-r border-cocoa/14 flex flex-col">
            {/* Drawer Header */}
            <div className="h-16 px-7 flex items-center justify-between border-b border-cocoa/14 shrink-0">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-ink-black/80 hover:text-ink-black py-2 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                <span>Close</span>
              </button>

              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                aria-label="NOVEQ homepage"
                className="font-editorial text-xl tracking-[0.24em] pl-[0.24em] uppercase text-ink-black leading-none"
              >
                NOVEQ
              </Link>
            </div>

            {/* 3-Tier Editorial Navigation */}
            <div className="sheet-scroll flex-1 px-7 py-10 flex flex-col justify-between gap-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
              <div className="space-y-9">
                {/* Tier 1: Collection */}
                <nav aria-label="Collections" className="space-y-1">
                  <p className="text-xs text-muted-taupe font-medium pb-2">
                    Collection
                  </p>
                  {MAISON_COLLECTION_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="group flex items-center justify-between py-3 text-sm text-ink-black hover:text-oxblood transition-colors border-b border-ink-black/10 last:border-b-0 min-h-[44px]"
                    >
                      <span>{link.name}</span>
                      <ChevronRight
                        className="w-3.5 h-3.5 text-muted-taupe/70 transition-transform duration-[180ms] [@media(hover:hover)]:group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>

                {/* Tier 2: About */}
                <nav aria-label="About" className="space-y-1 pt-4 border-t border-ink-black/12">
                  <p className="text-xs text-muted-taupe font-medium pb-2">
                    About
                  </p>
                  {MAISON_PILLAR_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="group flex items-center justify-between py-2.5 text-sm text-ink-black/85 hover:text-ink-black transition-colors min-h-[44px]"
                    >
                      <span>{link.name}</span>
                      <ChevronRight
                        className="w-3.5 h-3.5 text-muted-taupe/60 transition-transform duration-[180ms] [@media(hover:hover)]:group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>

                {/* Tier 3: Utility */}
                <nav aria-label="Client care" className="space-y-1 pt-4 border-t border-ink-black/12">
                  {MAISON_UTILITY_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between py-2.5 text-xs text-muted-taupe hover:text-ink-black transition-colors min-h-[40px]"
                    >
                      <span>{link.name}</span>
                      <ChevronRight className="w-3 h-3 text-muted-taupe/50" aria-hidden="true" />
                    </Link>
                  ))}
                  <a
                    href="https://instagram.com/noveqthebrand"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between py-2.5 text-xs text-muted-taupe hover:text-ink-black transition-colors min-h-[40px]"
                  >
                    <span>Instagram</span>
                    <ChevronRight className="w-3 h-3 text-muted-taupe/50" aria-hidden="true" />
                  </a>
                </nav>
              </div>

              <p className="text-xs text-muted-taupe pt-6 border-t border-ink-black/12">
                Handcrafted in Lagos, Nigeria
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Accessible Search Dialog */}
      <SearchDialog isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
