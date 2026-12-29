import { site } from '@/lib/site';

/** A real staircase the shoe hops down. */
export default function Reserve() {
  return (
    <section className="reserve" id="reserve">
      <div className="pin">
        <h2>Three steps to your next pair.</h2>
        <ol className="stairs">
          <li><h3>Follow</h3><p>Find us on Instagram at <a href={site.instagram}>{site.handle}</a>.</p></li>
          <li><h3>Spot yours</h3><p>Watch for the pair in your size that feels like you.</p></li>
          <li><h3>DM to reserve</h3><p>Send us a message and we will hold it for you. <a href={site.dm}>Open a DM</a></p></li>
        </ol>
      </div>
    </section>
  );
}
