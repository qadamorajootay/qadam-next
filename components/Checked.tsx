import Stage from './Stage';

const promises = [
  ['Checked', 'Every pair is inspected, right down to the sole.'],
  ['Cleaned', 'Every pair is freshened before it goes on sale.'],
  ['Affordable', 'Picked to be good for your style and your budget.'],
];

/** The shoe turns while the list steps through (lib/shoeScene.ts sets the "on" class). */
export default function Checked() {
  return (
    <section className="checked" id="checked">
      <div className="pin">
        <div className="copy">
          <h2>Pre-loved, and properly looked after.</h2>
          <ol>
            {promises.map(([title, text], i) => (
              <li key={title} className={i === 0 ? 'on' : undefined}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <Stage />
      </div>
    </section>
  );
}
