import type { BufferGeometry, Matrix4 } from 'three';
import Instanzen from './Instanzen';

interface Props { form: { kern: BufferGeometry; deckel: BufferGeometry }; lagen: Matrix4[] }

/** Alle Lukarnen eines Hauses. Glas und Rahmen kommen aus Openings.tsx. */
export default function Dormer({ form, lagen }: Props) {
  return (
    <>
      <Instanzen lagen={lagen} form={form.kern} stoff="blech" teil="lukarne" wirftSchatten />
      <Instanzen lagen={lagen} form={form.deckel} stoff="dach" teil="lukarnendach" wirftSchatten />
    </>
  );
}
