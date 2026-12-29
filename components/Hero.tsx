import { site } from '@/lib/site';
import Mark from './Mark';
import Stage from './Stage';

export default function Hero() {
  return (
    <section className="hero" id="hero">
      <div className="copy">
        <h1>Every step has a <span>story.</span></h1>
        <p>Hand-picked thrifted shoes, ready for their next journey.</p>
        <div className="row">
          <a className="btn" href={site.instagram}>Follow us</a>
          <a className="link" href="#checked">See how we pick</a>
        </div>
      </div>
      <div className="art">
        <Mark className="bigq" />
        <Stage label="An orange sneaker in 3D. Drag to turn it." />
      </div>
    </section>
  );
}
