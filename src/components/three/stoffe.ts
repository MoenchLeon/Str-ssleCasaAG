// Gemeinsame Materialien beider Häuser. Farben aus tokens.css, Herkunft in MATERIAL.md [A10].
import { MeshLambertMaterial, MeshStandardMaterial } from 'three';
import { farbe } from '../../lib/farben';
import { dachfugen, putzkorn } from '../../lib/muster';

function erstelle() {
  const putz = putzkorn();
  const fugen = dachfugen();
  const matt = (token: string) => new MeshLambertMaterial({ color: farbe(token) });
  const verputz = (token: string) => new MeshLambertMaterial({ color: farbe(token), normalMap: putz });
  return {
    sued: verputz('modell-putz-sued'),
    nord: verputz('modell-putz-nord'),
    hell: verputz('modell-hell'),
    dach: new MeshLambertMaterial({ color: farbe('modell-dach'), normalMap: fugen }),
    holz: matt('modell-holz'),
    blech: matt('modell-blech'),
    rahmen: matt('modell-rahmen'),
    glas: new MeshStandardMaterial({ color: farbe('modell-glas'), roughness: 0.08, metalness: 0.6 }),
    pv: new MeshStandardMaterial({ color: farbe('modell-pv'), roughness: 0.35, metalness: 0.3 }),
    stamm: matt('modell-stamm'),
    laub: matt('modell-laub'),
    strauch: matt('modell-strauch'),
  };
}

let stoffe: ReturnType<typeof erstelle> | undefined;
/** Einmal erstellt und für die Lebensdauer der Seite geteilt. */
export const holeStoffe = () => (stoffe ??= erstelle());
export type Stoff = keyof ReturnType<typeof erstelle>;
