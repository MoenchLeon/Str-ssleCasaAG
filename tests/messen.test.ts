import { BoxGeometry, Group, Mesh } from 'three';
import { describe, expect, test } from 'vitest';
import { messe } from '../src/lib/messen';
import { kleinstesRechteck } from '../src/lib/rechteck';

// Eigene, einfache Szene mit bekannten Massen: prüft das Messgerät, nicht das Modell.
function haus(name: string, x: number, y: number, z: number, grad: number, balkonZ: number) {
  const g = new Group();
  g.userData.haus = name;
  g.position.set(x, y, z);
  g.rotation.y = (-grad * Math.PI) / 180;
  const teil = (art: string, b: number, h: number, t: number, ox: number, oy: number, oz: number, neigung = 0) => {
    const m = new Mesh(new BoxGeometry(b, h, t));
    m.position.set(ox, oy, oz);
    m.rotation.x = (neigung * Math.PI) / 180;
    m.userData.teil = art;
    g.add(m);
  };
  teil('wand', 20, 9, 8, 0, 4.5, 0);
  teil('dach', 22, 0.2, 6, 0, 11, 2, 30);
  for (const o of [3, 6]) teil('balkonplatte', 4, 0.2, 2, 8, o - 0.1, balkonZ);
  teil('lukarne', 3, 2, 2, 0, 10, balkonZ);
  return g;
}

function szene(versatz = 0) {
  const s = new Group();
  s.userData.nullhoehe = 500;
  s.add(haus('sued', 0, 0, 0, 10, 3), haus('nord', 5 + versatz, -2, -30, 190, 3));
  return s;
}

describe('messe', () => {
  const w = messe(szene());
  test('findet Masse und Drehung aus den Dreiecken', () => {
    expect(w['sued.laenge']).toBeCloseTo(20, 2);
    expect(w['sued.tiefe']).toBeCloseTo(8, 2);
    expect(w['sued.drehung']).toBeCloseTo(10, 2);
    expect(w['nord.drehung']).toBeCloseTo(10, 2);
  });
  test('findet Höhen und Dachneigung', () => {
    expect(w['sued.eg']).toBe(500);
    expect(w['nord.eg']).toBe(498);
    expect(w['sued.dach']).toBeCloseTo(30, 2);
    expect(w['sued.geschosshoehe']).toBe(3);
  });
  test('erkennt Balkonseite und Lukarnen je Fassade nach der Drehung', () => {
    expect([w['sued.balkonseite'], w['nord.balkonseite']]).toEqual(['sued', 'nord']);
    expect([w['nord.fassade_nord.lukarnen'], w['nord.fassade_sued.lukarnen']]).toEqual([1, 0]);
  });
  test('meldet ein um 1 m verschobenes Haus', () => {
    expect(w['nord.ost']).toBeCloseTo(5, 2);
    expect(w['nord.nord']).toBeCloseTo(30, 2);
    expect(messe(szene(1))['nord.ost']).toBeCloseTo(6, 2);
  });
});

test('kleinstes Rechteck eines gedrehten Quaders', () => {
  const w = Math.PI / 6;
  const ecken = [[0, 0], [6, 0], [6, 2], [0, 2], [3, 1]].map(([x = 0, y = 0]) => [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)] as const);
  const r = kleinstesRechteck(ecken);
  expect([r.laenge, r.breite, r.winkel].map((n) => Number(n.toFixed(6)))).toEqual([6, 2, 30]);
});
