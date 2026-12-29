import { site } from '@/lib/site';

export default function Last() {
  return (
    <section className="last" id="last">
      <div className="copy">
        <h2>Your next step is waiting.</h2>
        <a className="btn dark" href={site.dm}>DM us to reserve your pair</a>
      </div>
      <p className="word" aria-hidden="true"><span>qadam</span></p>
    </section>
  );
}
