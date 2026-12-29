'use client';

import { useState } from 'react';
import { site } from '@/lib/site';
import Stage from './Stage';

const ways = [['forest', 'Forest'], ['cream', 'Cream'], ['orange', 'Orange']] as const;

export default function Finds() {
  const [way, setWay] = useState<(typeof ways)[number][0]>('forest');
  const instagram = <a href={site.instagram}>Instagram</a>;

  return (
    <section className="finds" id="finds" data-way={way}>
      <div className="copy">
        <h2>One of a kind finds.</h2>
        <p>Thrifted means there is one pair, in one size. When it finds its person, it is gone.</p>
      </div>
      <Stage />
      <div className="pick">
        <div className="ways" role="group" aria-label="Shoe colour">
          {ways.map(([id, name]) => (
            <button
              key={id}
              type="button"
              data-way={id}
              aria-pressed={way === id}
              onClick={() => {
                setWay(id);
                window.dispatchEvent(new Event('qadam:spin'));
              }}
            >
              <i />{name}
            </button>
          ))}
        </div>
        <p className="if3d">This is our 3D display shoe. Drag it, recolour it, then see the real pairs on {instagram}.</p>
        <p className="ifflat">See the real pairs on {instagram}.</p>
      </div>
    </section>
  );
}
