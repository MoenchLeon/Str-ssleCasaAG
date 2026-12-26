import { useMemo } from 'react';
import { gelaendenetz } from '../../lib/gelaende';
import { Koerper } from './Koerper';

export default function Terrain() {
  const netz = useMemo(gelaendenetz, []);
  return (
    <>
      <Koerper form={netz.wiese} token="modell-gelaende" teil="gelaende" />
      <Koerper form={netz.strasse} token="modell-strasse" teil="strasse" />
      <Koerper form={netz.rampe} token="modell-strasse" teil="einfahrt" />
      <Koerper form={netz.mauer} token="modell-nachbar" teil="mauer" beidseitig />
    </>
  );
}
