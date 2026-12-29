import { site } from '@/lib/site';
import Logo from './Logo';

export default function Header() {
  return (
    <header>
      <Logo />
      <nav aria-label="Main">
        <a href="#checked">Our promise</a>
        <a href="#finds">The finds</a>
        <a href="#reserve">How to reserve</a>
      </nav>
      <a className="btn small" href={site.instagram}>Follow us</a>
    </header>
  );
}
