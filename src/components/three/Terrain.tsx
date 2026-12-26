import { useMemo } from 'react';
import { gelaendenetz } from '../../lib/gelaende';
import { Koerper } from './Koerper';

export default function Terrain() {
  const netz = useMemo(gelaendenetz, []);
  return (
    <>
      <Koerper form={netz.wiese} token="modell-gelaende" teil="gelaende" wirftSchatten={false} />
      <Koerper form={netz.rasen} token="modell-rasen" teil="rasen" wirftSchatten={false} />
      <Koerper form={netz.spiel} token="modell-spielflaeche" teil="spielflaeche" wirftSchatten={false} />
      <Koerper form={netz.platz} token="modell-platz" teil="platz" wirftSchatten={false} />
      <Koerper form={netz.strasse} token="modell-strasse" teil="strasse" wirftSchatten={false} />
      <Koerper form={netz.rampe} token="modell-strasse" teil="einfahrt" wirftSchatten={false} />
      <Koerper form={netz.mauer} token="modell-nachbar" teil="mauer" beidseitig />
      <Koerper form={netz.tor} token="modell-tor" teil="tor" beidseitig wirftSchatten={false} />
    </>
  );
}
