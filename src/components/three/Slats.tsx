import type { Matrix4 } from 'three';
import Instanzen from './Instanzen';

/** Alle Latten eines Hauses: Verkleidung, Brüstungen und Loggien. */
export default function Slats({ lagen }: { lagen: Matrix4[] }) {
  return <Instanzen lagen={lagen} stoff="holz" teil="latten" wirftSchatten />;
}
