// Stellt alle Teile eines Hauses zusammen, als gemeinsame Geometrien und Instanzlisten [B5].
import type { Matrix4 } from 'three';
import { dachfenster, lukarnenform, lukarnenlagen, lukarnenoeffnungen, photovoltaik, spenglerarbeiten } from './dachaufbau';
import { satteldach } from './gebaeude';
import type { Haus } from './geometrie';
import { huelle, wandoeffnungen } from './huelle';
import { lattung } from './latten';
import { bauteile } from './oeffnungen';

export function hausteile(haus: Haus) {
  const plan = wandoeffnungen(haus);
  const fenster = bauteile([...[...plan.values()].flat(), ...lukarnenoeffnungen(haus)]);
  const latten = lattung(haus, plan);
  const oben = dachfenster(haus);
  const glas: [string, Matrix4[]][] = [...fenster.glas, ['dachfenster', oben.glas]];
  return {
    ...huelle(haus),
    dach: satteldach(),
    lukarne: lukarnenform(),
    lukarnen: lukarnenlagen(haus),
    spengler: spenglerarbeiten(),
    holz: latten.holz,
    rahmen: fenster.rahmen,
    blech: [...fenster.blech, ...latten.blech, ...oben.blech],
    glas,
    pv: photovoltaik(haus),
  };
}
