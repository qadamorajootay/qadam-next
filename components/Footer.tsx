import { site } from '@/lib/site';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer>
      <Logo />
      <p>Thrifted shoes. Every step has a story.<br />Instagram: <a href={site.instagram}>{site.handle}</a></p>
      {/* The shoe model's licence requires this credit */}
      <p className="credit">
        <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe">3D shoe</a> © 2021 Shopify,{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, recoloured.
      </p>
    </footer>
  );
}
