import { useMemo } from 'react';
import { baumform, baumlagen, strauchform, strauchlagen } from '../../lib/pflanzen';
import Instanzen from './Instanzen';

/** Bepflanzung nach Planseite 5 [A9]. */
export default function Trees() {
  const t = useMemo(() => ({ ...baumform(), strauch: strauchform(), baeume: baumlagen(), straeucher: strauchlagen() }), []);
  return (
    <>
      <Instanzen lagen={t.baeume} form={t.stamm} stoff="stamm" teil="baum" wirftSchatten />
      <Instanzen lagen={t.baeume} form={t.krone} stoff="laub" teil="baum" wirftSchatten />
      <Instanzen lagen={t.straeucher} form={t.strauch} stoff="strauch" teil="strauch" wirftSchatten />
    </>
  );
}
