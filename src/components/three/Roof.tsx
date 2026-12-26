import type { BufferGeometry, Matrix4 } from 'three';
import Instanzen from './Instanzen';
import { Koerper } from './Koerper';

interface Props { form: BufferGeometry; spengler: BufferGeometry; pv: Matrix4[] }

/** Satteldach mit Rinnen, Fallrohren und Photovoltaik. */
export default function Roof({ form, spengler, pv }: Props) {
  return (
    <>
      <Koerper form={form} stoff="dach" teil="dach" />
      <Koerper form={spengler} stoff="blech" teil="spengler" />
      <Instanzen lagen={pv} stoff="pv" teil="pv" />
    </>
  );
}
