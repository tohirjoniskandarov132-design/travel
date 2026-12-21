import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { AGENCY_CONTACT } from '../data/samarkandData';

const NAV_LINKS = [
  { href: '#bosh-sahifa', label: 'Bosh sahifa' },
  { href: '#haqimizda', label: 'Biz haqimizda' },
  { href: '#turlar', label: 'Sayohat turlari' },
  { href: '#joylar', label: 'Mashhur joylar' },
  { href: '#galereya', label: 'Galereya' },
  { href: '#aloqa', label: 'Aloqa' },
];

interface NavbarProps {
  onBookClick: () => void;
}

export function Navbar({ onBookClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen
          ? 'bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#C8A24A]/20'
          : 'bg-gradient-to-b from-black/75 via-black/35 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 lg:h-20 flex items-center justify-between gap-6">
        <a
          href="#bosh-sahifa"
          className="font-display text-xl sm:text-2xl font-semibold tracking-[0.12em] text-[#F5F3EE] hover:text-[#E0BE6E] transition-colors whitespace-nowrap shrink-0"
        >
          SAMARKAND TRAVEL
        </a>

        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden xl:flex items-center gap-7 text-sm font-medium text-[#E8E3D8]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#E0BE6E] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#C8A24A] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <a
            href={AGENCY_CONTACT.phoneHref}
            className="flex items-center gap-2 text-sm font-medium text-[#F5F3EE] hover:text-[#E0BE6E] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
            <span>{AGENCY_CONTACT.phoneDisplay}</span>
          </a>
          <button
            type="button"
            onClick={onBookClick}
            className="gold-shimmer-btn px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BE6E]"
          >
            Buyurtma berish
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
          className="xl:hidden p-2.5 text-[#F5F3EE] hover:text-[#E0BE6E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8A24A]"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="xl:hidden bg-[#0A0A0A] border-b border-[#C8A24A]/20 px-5 sm:px-8 pb-6 pt-2">
          <nav
            aria-label="Mobil navigatsiya"
            className="flex flex-col divide-y divide-white/10"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="py-3.5 text-base font-medium text-[#F5F3EE] hover:text-[#E0BE6E] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <a
              href={AGENCY_CONTACT.phoneHref}
              className="flex items-center gap-2 text-sm font-medium text-[#E8E3D8] tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
              <span>{AGENCY_CONTACT.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onBookClick();
              }}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] transition-colors rounded-sm cursor-pointer"
            >
              Buyurtma berish
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
