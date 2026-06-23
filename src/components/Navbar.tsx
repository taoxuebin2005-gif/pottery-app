import { useRef, useEffect } from 'react';
import gsap from 'gsap';

const navLinks = [
  { label: '首页', href: '#' },
  { label: '关于', href: '#' },
  { label: '作品', href: '#' },
  { label: '评价', href: '#' },
];

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (navRef.current) {
      gsap.fromTo(
        navRef.current,
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 py-5"
    >
      <a
        href="#"
        className="text-xl font-bold tracking-widest text-[#5D4E37] no-underline"
        style={{ fontFamily: 'Georgia, "Noto Serif SC", "SimSun", serif' }}
      >
        指尖陶艺
      </a>

      <ul className="flex items-center gap-8 list-none m-0 p-0">
        {navLinks.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className="text-sm text-[#8B7D6B] no-underline tracking-wide
                         hover:text-[#5D4E37] transition-colors duration-300"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}