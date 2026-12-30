// components/MapView.js — eğik (2.5B) kat planı: yükseltili, renkli odalar
import React from 'react';
import Svg, { G, Line, Rect, Circle, Path, Polyline, Text as SvgText } from 'react-native-svg';
import { N, E, ICONS, SELECTABLE_IDS } from '../data/mapData';
import { door } from '../services/doors';

export const TILT = 0.72; // eğim (useMapCamera ile aynı olmalı)
const WALLS = E.filter(([a, b]) => N[a].t !== 'r' && N[b].t !== 'r');
const PIN = 'M0 0C-8-10-13-16-13-23a13 13 0 1 1 26 0C13-16 8-10 0 0Z';
const colors = (k) => {
  if (/^(CZ|DZ)/.test(k)) return ['#a9cfa6', '#6f9c72'];
  if (/^TS/.test(k)) return ['#f1b6c6', '#c47c91'];
  if (/^MER/.test(k)) return ['#e5c99a', '#ab8a5a'];
  return ['#c9bfdc', '#8d82a8']; // asansör
};

export default function MapView({ theme, cam, size, rot = 0, startId, endId, route, previewPos, myPos }) {
  if (!size.w || !size.h) return null;
  const vbH = (cam.w * size.h) / size.w;
  const cx = cam.x + cam.w / 2;
  const cy = cam.y + vbH / 2;
  const a = (rot * Math.PI) / 180;
  const lift = (h) => ({ x: (-Math.sin(a) * h) / TILT, y: (-Math.cos(a) * h) / TILT }); // ekranda yukarı
  const up = (x, y) => `translate(${x} ${y}) rotate(${-rot}) scale(1 ${1 / TILT})`; // dik duran öğeler
  const depth = (k) => N[k].x * Math.sin(a) + N[k].y * Math.cos(a); // arkadan öne çizim
  const roads = (key, color, width, dx = 0, dy = 0) =>
    WALLS.map(([p, q], i) => (
      <Line key={key + i} x1={N[p].x + dx} y1={N[p].y + dy} x2={N[q].x + dx} y2={N[q].y + dy}
        stroke={color} strokeWidth={width} strokeLinecap="round" />
    ));
  const shadow = lift(-7);
  const top = lift(16);

  return (
    <Svg width={size.w} height={size.h} viewBox={`${cam.x} ${cam.y} ${cam.w} ${vbH}`}>
      <G transform={`translate(${cx} ${cy}) scale(1 ${TILT}) rotate(${rot}) translate(${-cx} ${-cy})`}>
        {roads('s', '#00000022', 34, shadow.x, shadow.y)}
        {roads('e', theme.edge, 32)}
        {roads('f', theme.road, 26)}
        {WALLS.map(([p, q], i) => (
          <Line key={'t' + i} x1={N[p].x} y1={N[p].y} x2={N[q].x} y2={N[q].y}
            stroke={theme.edge} strokeWidth={1} strokeDasharray="2 10" />
        ))}
        {route && (
          <G>
            <Polyline points={route.points} fill="none" stroke="#2f6b45" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
            <Polyline points={route.points} fill="none" stroke="#7fd093" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </G>
        )}
        {[...SELECTABLE_IDS].sort((x, y) => depth(x) - depth(y)).map((k) => {
          const n = N[k];
          if (n.t !== 'r')
            return (
              <G key={k}>
                <Circle cx={n.x} cy={n.y} r={10} fill={theme.pink} stroke="#fff" strokeWidth={3} />
                <G transform={up(n.x, n.y)}>
                  <SvgText y={26} fontSize={11} fontWeight="700" textAnchor="middle" fill={theme.tx}>{n.l}</SvgText>
                </G>
              </G>
            );
          const w = /^(CZ|DZ)/.test(k) ? 60 : 88;
          const [face, side] = colors(k);
          const chosen = k === endId ? theme.pink : k === startId ? theme.blue : null;
          const box = (dx, dy, fill, stroke = 'none', sw = 0, key) => (
            <Rect key={key} x={n.x - w / 2 + dx} y={n.y - 16 + dy} width={w} height={32} rx={4}
              fill={fill} stroke={stroke} strokeWidth={sw} />
          );
          return (
            <G key={k}>
              {box(shadow.x, shadow.y, '#00000030')}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box((top.x * i) / 8, (top.y * i) / 8, side, 'none', 0, i))}
              {box(top.x, top.y, face, chosen || '#ffffffaa', chosen ? 4 : 1.5)}
              <G transform={up(n.x + top.x, n.y + top.y)}>
                <SvgText y={4} fontSize={10.5} fontWeight="700" textAnchor="middle" fill="#2f2b26">
                  {(ICONS[k] ? ICONS[k] + ' ' : '') + n.l.replace(' (sanal)', '')}
                </SvgText>
              </G>
            </G>
          );
        })}
        {startId && <Circle cx={N[door(startId)].x} cy={N[door(startId)].y} r={8} fill="#fff" stroke={theme.blue} strokeWidth={4} />}
        {endId && (
          <G transform={up(N[door(endId)].x, N[door(endId)].y)}>
            <Path d={PIN} fill={theme.pink} stroke="#fff" strokeWidth={2} />
            <Circle cy={-23} r={5} fill="#fff" />
          </G>
        )}
        {previewPos && <Circle cx={previewPos.x} cy={previewPos.y} r={7} fill={theme.blue} stroke="#fff" strokeWidth={2.5} />}
        {myPos && (
          <G>
            <Circle cx={myPos.x} cy={myPos.y} r={19} fill="#2f8cff" opacity={0.22} />
            <Circle cx={myPos.x} cy={myPos.y} r={8} fill="#2f8cff" stroke="#fff" strokeWidth={3} />
          </G>
        )}
      </G>
    </Svg>
  );
}
