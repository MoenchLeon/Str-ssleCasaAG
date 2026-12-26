import type { Matrix4 } from 'three';
import Instanzen from './Instanzen';

interface Props { rahmen: Matrix4[]; blech: Matrix4[]; glas: [string, Matrix4[]][] }

/** Rahmen, Bänke und Glas aller Öffnungen. Pro Öffnung eine Glasfläche, damit die Abnahme zählen kann [A5]. */
export default function Openings({ rahmen, blech, glas }: Props) {
  return (
    <>
      <Instanzen lagen={rahmen} stoff="rahmen" teil="rahmen" />
      <Instanzen lagen={blech} stoff="blech" teil="blech" wirftSchatten />
      {glas.map(([art, lagen]) => <Instanzen key={art} lagen={lagen} stoff="glas" teil={art} />)}
    </>
  );
}
