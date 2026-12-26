// Misst die gebaute Szene für die Abnahme. Liest bewusst weder geometry.json noch referenz.json,
// sondern nur Weltkoordinaten der Dreiecke. Einzige Angabe von aussen ist die Nullhöhe der Szene.
import { Box3, InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three';
import { kleinstesRechteck, type Rechteck } from './rechteck';

type Werte = Record<string, number | string>;
const rund = (n: number) => Math.round(n * 1000) / 1000;

function teile(wurzel: Object3D, art: string): Object3D[] {
  const treffer: Object3D[] = [];
  wurzel.traverse((o) => { if (o.userData.teil === art) treffer.push(o); });
  return treffer;
}

/** Ein gezähltes Bauteil: Ecken und Kiste in Weltkoordinaten, Blickrichtung ist die eigene z-Achse. */
export interface Exemplar { punkte: Vector3[]; kiste: Box3; blick: Vector3 }

/** Einzelne Bauteile einer Art. Bei Instanzen zählt jede Instanz, die auch gezeichnet wird. */
export function exemplare(wurzel: Object3D, art: string): Exemplar[] {
  return teile(wurzel, art).flatMap((o) => {
    if (!(o instanceof InstancedMesh)) {
      const punkte = ecken([o]);
      return [{ punkte, kiste: new Box3().setFromPoints(punkte), blick: new Vector3().setFromMatrixColumn(o.matrixWorld, 2).normalize() }];
    }
    return Array.from({ length: o.count }, (_, i) => {
      const m = new Matrix4();
      o.getMatrixAt(i, m);
      m.premultiply(o.matrixWorld);
      const { position } = o.geometry.attributes;
      const punkte = Array.from({ length: position.count }, (__, k) => new Vector3().fromBufferAttribute(position, k).applyMatrix4(m));
      return { punkte, kiste: new Box3().setFromPoints(punkte), blick: new Vector3().setFromMatrixColumn(m, 2).normalize() };
    }).filter((e) => e.kiste.getSize(new Vector3()).length() > 0);
  });
}

const SEITEN = ['nord', 'ost', 'sued', 'west'] as const;
/** Himmelsrichtung, in die eine Öffnung zeigt. z zeigt nach Süden. */
export const himmelsrichtung = ({ blick }: Exemplar) => SEITEN[Math.round(Math.atan2(blick.x, -blick.z) / (Math.PI / 2) + 4) % 4]!;

/** Alle Ecken der Dreiecke in Weltkoordinaten. */
function ecken(objekte: Object3D[]): Vector3[] {
  const punkte: Vector3[] = [];
  for (const objekt of objekte) {
    objekt.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const { position } = o.geometry.attributes;
      const index = o.geometry.index;
      const anzahl = index ? index.count : position.count;
      for (let i = 0; i < anzahl; i++) {
        punkte.push(new Vector3().fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(o.matrixWorld));
      }
    });
  }
  return punkte;
}

/** Neigung der grössten nach oben gerichteten Dachfläche in Grad. */
function dachneigung(punkte: Vector3[]) {
  const flaechen = new Map<number, number>();
  for (let i = 0; i + 2 < punkte.length; i += 3) {
    const [a, b, c] = [punkte[i]!, punkte[i + 1]!, punkte[i + 2]!];
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const flaeche = n.length() / 2;
    if (flaeche === 0 || n.y <= 0) continue;
    const grad = rund((Math.acos(n.y / n.length()) * 180) / Math.PI);
    flaechen.set(grad, (flaechen.get(grad) ?? 0) + flaeche);
  }
  return [...flaechen].sort((x, z) => z[1] - x[1])[0]?.[0] ?? NaN;
}

const mitteVon = (o: Object3D) => new Box3().setFromObject(o, true).getCenter(new Vector3());

function messeHaus(haus: Object3D, nullhoehe: number): { werte: Werte; umriss: Rechteck } {
  const wand = ecken(teile(haus, 'wand'));
  const platten = teile(haus, 'balkonplatte');
  const dach = ecken(teile(haus, 'dach'));
  const umriss = kleinstesRechteck([...wand, ...ecken(platten)].map((p) => [p.x, p.z]));
  const boden = Math.min(...wand.map((p) => p.y));
  // z zeigt nach Süden: kleinere Werte als die Hausmitte liegen auf der Nordseite.
  const seite = (o: Object3D) => (mitteVon(o).z < umriss.mitte[1] ? 'nord' : 'sued');
  const seiten = new Set(platten.map(seite));
  const ebenen = new Set(platten.map((p) => rund(new Box3().setFromObject(p, true).max.y)));
  const lukarnen = exemplare(haus, 'lukarne').map(({ kiste }) => (kiste.getCenter(new Vector3()).z < umriss.mitte[1] ? 'nord' : 'sued'));
  const wohnungen = new Set<string>();
  haus.traverse((o) => { if (typeof o.userData.wohnung === 'string') wohnungen.add(o.userData.wohnung); });
  const zaehlung: Werte = {};
  for (const [art, name] of [['fenster', 'fenster'], ['balkontuer', 'balkontueren'], ['hauseingang', 'hauseingaenge'], ['dachfenster', 'dachfenster']] as const) {
    const richtungen = exemplare(haus, art).map(himmelsrichtung);
    for (const s of SEITEN) zaehlung[`fassade_${s}.${name}`] = richtungen.filter((r) => r === s).length;
  }
  return {
    umriss,
    werte: {
      laenge: rund(umriss.laenge),
      tiefe: rund(umriss.breite),
      drehung: rund(umriss.winkel),
      eg: rund(boden + nullhoehe),
      first: rund(dach.reduce((m, p) => Math.max(m, p.y), -Infinity) + nullhoehe),
      dach: dachneigung(dach),
      geschosshoehe: rund((Math.max(...ebenen) - boden) / ebenen.size),
      balkone: platten.length,
      loggien: exemplare(haus, 'loggiatuer').length,
      wohnungen: wohnungen.size,
      ...zaehlung,
      balkonseite: seiten.size === 1 ? [...seiten][0]! : 'beide',
      'fassade_sued.lukarnen': lukarnen.filter((s) => s === 'sued').length,
      'fassade_nord.lukarnen': lukarnen.filter((s) => s === 'nord').length,
    },
  };
}

export function messe(szene: Object3D): Werte {
  szene.updateMatrixWorld(true);
  const gefunden = new Map<string, Object3D>();
  let nullhoehe = NaN;
  szene.traverse((o) => {
    if (typeof o.userData.haus === 'string') gefunden.set(o.userData.haus, o);
    if (typeof o.userData.nullhoehe === 'number') nullhoehe = o.userData.nullhoehe;
  });
  const werte: Werte = {};
  const mitten = new Map<string, Rechteck['mitte']>();
  for (const [name, haus] of gefunden) {
    const m = messeHaus(haus, nullhoehe);
    mitten.set(name, m.umriss.mitte);
    for (const [k, v] of Object.entries(m.werte)) werte[`${name}.${k}`] = v;
  }
  const pflanzen = teile(szene, 'baum').map((_, i, alle) => exemplare(alle[i]!, 'baum'));
  if (pflanzen.length) {
    const hoehen = pflanzen[0]!.map((_, i) => Math.max(...pflanzen.map((p) => p[i]!.kiste.max.y)) - Math.min(...pflanzen.map((p) => p[i]!.kiste.min.y)));
    werte['baeume.maxhoehe'] = rund(Math.max(...hoehen));
  }
  const [sued, nord] = [mitten.get('sued'), mitten.get('nord')];
  if (sued && nord) {
    werte['nord.ost'] = rund(nord[0] - sued[0]);
    werte['nord.nord'] = rund(sued[1] - nord[1]);
  }
  return werte;
}
