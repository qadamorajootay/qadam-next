import Checked from '@/components/Checked';
import Finds from '@/components/Finds';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Last from '@/components/Last';
import Meaning from '@/components/Meaning';
import Reserve from '@/components/Reserve';
import ShoeScene from '@/components/ShoeScene';

export default function Home() {
  return (
    <>
      <Header />
      <ShoeScene />
      <main id="top">
        <Hero />
        <Meaning />
        <Checked />
        <Finds />
        <Reserve />
        <Last />
      </main>
      <Footer />
    </>
  );
}
