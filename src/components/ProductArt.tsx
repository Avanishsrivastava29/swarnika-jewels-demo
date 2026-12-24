import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '@/config/theme';
import type { ProductCategory } from '@/lib/types';

/**
 * Original, simple line-and-fill drawings of jewellery, 4 per category.
 * No photos are used. Metal uses the brand gold; stones use fixed gem colours.
 */

type Metal = { metal: string; dark: string; light: string };
const GOLD: Metal = { metal: colors.accent, dark: '#7E5C22', light: '#E6CC96' };
const SILVER: Metal = { metal: '#B3B7BD', dark: '#6F747B', light: '#E4E7EA' };
const RUBY = '#9E2A3A';
const EMERALD = '#2F6B4F';
const PEARL = '#F8F3EA';
const PEARL_EDGE = '#C9BBA2';
const DIAMOND = '#EEF4F7';
const DIAMOND_EDGE = '#86A0AE';

type Pt = { x: number; y: number; angle: number };

/** Point and tangent angle (degrees) on a quadratic curve */
function quad(p0: [number, number], p1: [number, number], p2: [number, number], t: number): Pt {
  const mt = 1 - t;
  const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
  const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
  const dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function steps(count: number, from: number, to: number): number[] {
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
}

function ellipsePoint(cx: number, cy: number, rx: number, ry: number, deg: number) {
  const r = (deg * Math.PI) / 180;
  return { x: cx + rx * Math.cos(r), y: cy + ry * Math.sin(r) };
}

const TEARDROP = 'M0 -6 C4 -6 5 0 0 7 C-5 0 -4 -6 0 -6 Z';

function Ring({ v, m }: { v: number; m: Metal }) {
  const band = (w: number) => (
    <>
      <Ellipse cx={60} cy={74} rx={30} ry={27} stroke={m.dark} strokeWidth={w + 2.5} fill="none" />
      <Ellipse cx={60} cy={74} rx={30} ry={27} stroke={m.metal} strokeWidth={w} fill="none" />
      <Path d="M35 63 A30 27 0 0 1 50 49" stroke={m.light} strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  );
  if (v === 0) {
    return (
      <>
        {band(7)}
        <Path d="M60 34 C64.5 40 64.5 46 60 52 C55.5 46 55.5 40 60 34 Z" fill={m.metal} stroke={m.dark} strokeWidth={1.2} />
        <Path d="M58 52 C52 51 48.5 46 48.5 40.5 C54 41.5 57.5 46 58 52 Z" fill={m.metal} stroke={m.dark} strokeWidth={1.2} />
        <Path d="M62 52 C68 51 71.5 46 71.5 40.5 C66 41.5 62.5 46 62 52 Z" fill={m.metal} stroke={m.dark} strokeWidth={1.2} />
      </>
    );
  }
  if (v === 1) {
    return (
      <>
        {band(7)}
        <Ellipse cx={60} cy={45} rx={13} ry={11} fill={m.metal} stroke={m.dark} strokeWidth={1.5} />
        <Ellipse cx={60} cy={45} rx={8} ry={6.5} fill={RUBY} stroke={m.dark} strokeWidth={0.8} />
        <Ellipse cx={57} cy={43} rx={2.6} ry={1.6} fill="#FFFFFF" opacity={0.5} />
      </>
    );
  }
  if (v === 2) {
    return (
      <>
        {band(5)}
        <Line x1={53} y1={50} x2={55} y2={38} stroke={m.dark} strokeWidth={2} />
        <Line x1={67} y1={50} x2={65} y2={38} stroke={m.dark} strokeWidth={2} />
        <Polygon points="60,20 73,34 60,50 47,34" fill={DIAMOND} stroke={DIAMOND_EDGE} strokeWidth={1.5} />
        <Line x1={47} y1={34} x2={73} y2={34} stroke={DIAMOND_EDGE} strokeWidth={0.8} />
        <Polygon points="60,20 54,34 60,50 66,34" fill="none" stroke={DIAMOND_EDGE} strokeWidth={0.8} />
      </>
    );
  }
  return (
    <>
      <Ellipse cx={60} cy={73} rx={30} ry={26} stroke={m.dark} strokeWidth={6} fill="none" />
      <Ellipse cx={60} cy={73} rx={30} ry={26} stroke={m.metal} strokeWidth={4} fill="none" />
      <Ellipse cx={60} cy={76} rx={29} ry={26} stroke={m.light} strokeWidth={2.6} fill="none" strokeDasharray="9 6" />
      <Path d="M58 47 C52 46 48 42 47 37 C53 38 57 41 58 47 Z" fill={m.metal} stroke={m.dark} strokeWidth={1} />
      <Path d="M62 47 C68 46 72 42 73 37 C67 38 63 41 62 47 Z" fill={m.metal} stroke={m.dark} strokeWidth={1} />
    </>
  );
}

function Necklace({ v, m }: { v: number; m: Metal }) {
  if (v === 1) {
    const p0: [number, number] = [20, 24];
    const p1: [number, number] = [60, 98];
    const p2: [number, number] = [100, 24];
    const d = 'M20 24 Q60 98 100 24';
    const gems = [RUBY, EMERALD, DIAMOND];
    return (
      <>
        <Path d={d} stroke={m.dark} strokeWidth={14} fill="none" strokeLinecap="round" />
        <Path d={d} stroke={m.metal} strokeWidth={11.5} fill="none" strokeLinecap="round" />
        {steps(9, 0.14, 0.86).map((t, i) => {
          const p = quad(p0, p1, p2, t);
          return (
            <G key={i}>
              <Line x1={p.x} y1={p.y + 5} x2={p.x} y2={p.y + 10} stroke={m.dark} strokeWidth={1} />
              <Circle cx={p.x} cy={p.y + 12.5} r={2.6} fill={PEARL} stroke={PEARL_EDGE} strokeWidth={0.8} />
              <Circle cx={p.x} cy={p.y} r={3.6} fill={gems[i % 3]} stroke={m.dark} strokeWidth={0.8} />
            </G>
          );
        })}
      </>
    );
  }
  const p0: [number, number] = [18, 16];
  const p1: [number, number] = v === 3 ? [60, 108] : [60, 116];
  const p2: [number, number] = [102, 16];
  const d = `M18 16 Q${p1[0]} ${p1[1]} 102 16`;
  if (v === 0) {
    const bottom = quad(p0, p1, p2, 0.5);
    return (
      <>
        <Path d={d} stroke={m.metal} strokeWidth={2} fill="none" />
        {steps(11, 0.13, 0.87)
          .filter((_, i) => i !== 5)
          .map((t, i) => {
            const p = quad(p0, p1, p2, t);
            return (
              <G key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.angle - 90})`}>
                <Path d={TEARDROP} fill={m.metal} stroke={m.dark} strokeWidth={1} />
              </G>
            );
          })}
        <G transform={`translate(${bottom.x} ${bottom.y + 9}) scale(1.9)`}>
          <Path d={TEARDROP} fill={m.metal} stroke={m.dark} strokeWidth={0.6} />
          <Circle cx={0} cy={0.5} r={2.2} fill={RUBY} />
        </G>
      </>
    );
  }
  if (v === 2) {
    const bottom = quad(p0, p1, p2, 0.5);
    return (
      <>
        <Path d={d} stroke={m.dark} strokeWidth={1} fill="none" />
        {steps(23, 0.06, 0.94).map((t, i) => {
          const p = quad(p0, p1, p2, t);
          return i % 2 === 0 ? (
            <Circle key={i} cx={p.x} cy={p.y} r={2.4} fill={m.metal} stroke={m.dark} strokeWidth={0.6} />
          ) : (
            <Circle key={i} cx={p.x} cy={p.y} r={3.3} fill={PEARL} stroke={PEARL_EDGE} strokeWidth={0.8} />
          );
        })}
        <Line x1={bottom.x} y1={bottom.y + 3} x2={bottom.x} y2={bottom.y + 9} stroke={m.metal} strokeWidth={1.6} />
        <Ellipse cx={bottom.x} cy={bottom.y + 16} rx={5.5} ry={7.5} fill={PEARL} stroke={PEARL_EDGE} strokeWidth={1} />
        <Ellipse cx={bottom.x - 1.8} cy={bottom.y + 13.5} rx={1.6} ry={2.2} fill="#FFFFFF" />
      </>
    );
  }
  const bottom = quad(p0, p1, p2, 0.5);
  const top = bottom.y + 2;
  return (
    <>
      <Path d={d} stroke={m.metal} strokeWidth={1.6} fill="none" />
      <Circle cx={60} cy={top + 2.5} r={2.5} stroke={m.dark} strokeWidth={1.2} fill="none" />
      <Path
        d={`M60 ${top + 5} C71 ${top + 12} 71 ${top + 30} 60 ${top + 40} C49 ${top + 30} 49 ${top + 12} 60 ${top + 5} Z`}
        fill={m.metal}
        stroke={m.dark}
        strokeWidth={1.2}
      />
      <Path d={`M60 ${top + 9} V${top + 36}`} stroke={m.dark} strokeWidth={0.9} />
      <Path
        d={`M60 ${top + 18} L54 ${top + 14} M60 ${top + 24} L66 ${top + 20} M60 ${top + 30} L55 ${top + 26}`}
        stroke={m.dark}
        strokeWidth={0.8}
      />
    </>
  );
}

function Earrings({ v, m }: { v: number; m: Metal }) {
  return (
    <>
      {[36, 84].map((x) => {
        if (v === 0) {
          return (
            <G key={x}>
              <Path d={`M${x} 14 C${x + 8} 14 ${x + 8} 25 ${x} 25`} stroke={m.dark} strokeWidth={1.6} fill="none" />
              <Circle cx={x} cy={30} r={6} fill={m.metal} stroke={m.dark} strokeWidth={1} />
              <Circle cx={x} cy={30} r={3} fill={RUBY} />
              <Line x1={x} y1={36} x2={x} y2={44} stroke={m.metal} strokeWidth={2} />
              <Path
                d={`M${x - 17} 76 Q${x - 16} 46 ${x} 44 Q${x + 16} 46 ${x + 17} 76 Z`}
                fill={m.metal}
                stroke={m.dark}
                strokeWidth={1.2}
              />
              <Path d={`M${x - 18} 77 H${x + 18}`} stroke={m.dark} strokeWidth={3} strokeLinecap="round" />
              {[-6, 0, 6].map((dx) => (
                <Circle key={dx} cx={x + dx} cy={dx === 0 ? 57 : 61} r={1.7} fill={m.light} />
              ))}
              {steps(7, -15, 15).map((dx) => (
                <Circle key={dx} cx={x + dx} cy={84} r={2.4} fill={m.metal} stroke={m.dark} strokeWidth={0.6} />
              ))}
            </G>
          );
        }
        if (v === 1) {
          return (
            <G key={x}>
              {[0, 1, 2, 3, 4].map((k) => {
                const p = ellipsePoint(x, 60, 9, 9, -90 + k * 72);
                return <Circle key={k} cx={p.x} cy={p.y} r={8} fill={m.metal} stroke={m.dark} strokeWidth={1} />;
              })}
              <Circle cx={x} cy={60} r={5.5} fill={m.light} stroke={m.dark} strokeWidth={1} />
            </G>
          );
        }
        if (v === 2) {
          return (
            <G key={x}>
              <Circle cx={x} cy={24} r={5} fill={m.metal} stroke={m.dark} strokeWidth={1} />
              <Line x1={x} y1={29} x2={x} y2={40} stroke={m.metal} strokeWidth={2} />
              <Path
                d={`M${x - 20} 42 A20 20 0 0 0 ${x + 20} 42 L${x + 13} 42 A13 13 0 0 1 ${x - 13} 42 Z`}
                fill={m.metal}
                stroke={m.dark}
                strokeWidth={1.2}
              />
              {[50, 90, 130].map((deg) => {
                const p = ellipsePoint(x, 42, 20, 20, deg);
                return <Circle key={deg} cx={p.x} cy={p.y + 6} r={3.4} fill={PEARL} stroke={PEARL_EDGE} strokeWidth={0.8} />;
              })}
              {[30, 70, 110, 150].map((deg) => {
                const p = ellipsePoint(x, 42, 16.5, 16.5, deg);
                return <Circle key={deg} cx={p.x} cy={p.y} r={1.5} fill={m.light} />;
              })}
            </G>
          );
        }
        return (
          <G key={x}>
            <Line x1={x} y1={30} x2={x} y2={37} stroke={m.dark} strokeWidth={1.6} />
            <Circle cx={x} cy={58} r={21} stroke={m.dark} strokeWidth={6} fill="none" />
            <Circle cx={x} cy={58} r={21} stroke={m.metal} strokeWidth={4.4} fill="none" />
            <Path d={`M${x - 15} 44 A21 21 0 0 1 ${x} 37`} stroke={m.light} strokeWidth={1.5} fill="none" />
          </G>
        );
      })}
    </>
  );
}

function Bangles({ v, m }: { v: number; m: Metal }) {
  const ring = (cy: number, rx: number, ry: number, w: number, key?: number) => (
    <G key={key}>
      <Ellipse cx={60} cy={cy} rx={rx} ry={ry} stroke={m.dark} strokeWidth={w + 2.2} fill="none" />
      <Ellipse cx={60} cy={cy} rx={rx} ry={ry} stroke={m.metal} strokeWidth={w} fill="none" />
      <Path
        d={`M${60 - rx * 0.85} ${cy - ry * 0.5} A${rx} ${ry} 0 0 1 ${60 - rx * 0.3} ${cy - ry * 0.95}`}
        stroke={m.light}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      />
    </G>
  );
  if (v === 0) return <>{[50, 72].map((cy, i) => ring(cy, 38, 15, 7, i))}</>;
  if (v === 1) {
    return (
      <>
        {ring(62, 38, 18, 14)}
        <Ellipse cx={60} cy={62} rx={38} ry={18} stroke={m.dark} strokeWidth={0.8} fill="none" strokeDasharray="2 3" />
        {steps(18, 0, 340).map((deg) => {
          const p = ellipsePoint(60, 62, 38, 18, deg);
          return <Circle key={deg} cx={p.x} cy={p.y} r={1.8} fill={m.light} />;
        })}
      </>
    );
  }
  if (v === 2) {
    return (
      <>
        {ring(62, 38, 17, 8)}
        {steps(11, 18, 162).map((deg) => {
          const p = ellipsePoint(60, 62, 38, 17, deg);
          return <Circle key={deg} cx={p.x} cy={p.y} r={2.6} fill={RUBY} stroke={m.dark} strokeWidth={0.6} />;
        })}
      </>
    );
  }
  return <>{[46, 60, 74].map((cy, i) => ring(cy, 36, 13, 4, i))}</>;
}

function Chain({ v, m }: { v: number; m: Metal }) {
  const p0: [number, number] = [14, 30];
  const p1: [number, number] = [60, 120];
  const p2: [number, number] = [106, 30];
  const d = 'M14 30 Q60 120 106 30';
  const clasp = (
    <>
      <Circle cx={14} cy={30} r={3.6} stroke={m.dark} strokeWidth={1.5} fill="none" />
      <Rect x={102} y={24} width={8} height={6} rx={2} fill={m.metal} stroke={m.dark} strokeWidth={1} />
    </>
  );
  if (v === 0) {
    const pts = steps(34, 0.03, 0.97).map((t) => quad(p0, p1, p2, t));
    const seg = (p: Pt, w: number, color: string, i: number) => {
      const a = ((p.angle + 50) * Math.PI) / 180;
      return (
        <Line
          key={`${color}-${i}`}
          x1={p.x - 3.6 * Math.cos(a)}
          y1={p.y - 3.6 * Math.sin(a)}
          x2={p.x + 3.6 * Math.cos(a)}
          y2={p.y + 3.6 * Math.sin(a)}
          stroke={color}
          strokeWidth={w}
          strokeLinecap="round"
        />
      );
    };
    return (
      <>
        {pts.map((p, i) => seg(p, 3.8, m.dark, i))}
        {pts.map((p, i) => seg(p, 2.4, m.metal, i))}
        {clasp}
      </>
    );
  }
  if (v === 1) {
    return (
      <>
        {steps(22, 0.04, 0.96).map((t, i) => {
          const p = quad(p0, p1, p2, t);
          return (
            <G key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
              <Rect x={-2.9} y={-2.9} width={5.8} height={5.8} fill={m.metal} stroke={m.dark} strokeWidth={1} />
            </G>
          );
        })}
        {clasp}
      </>
    );
  }
  if (v === 2) {
    return (
      <>
        <Path d={d} stroke={m.dark} strokeWidth={5.4} fill="none" />
        <Path d={d} stroke={m.metal} strokeWidth={4} fill="none" />
        <Path d={d} stroke={m.light} strokeWidth={1.4} fill="none" strokeDasharray="3 3" />
        {clasp}
      </>
    );
  }
  return (
    <>
      {steps(26, 0.03, 0.97).map((t, i) => {
        const p = quad(p0, p1, p2, t);
        return (
          <G key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
            {i % 2 === 0 ? (
              <Ellipse cx={0} cy={0} rx={4} ry={2.4} stroke={m.metal} strokeWidth={1.6} fill="none" />
            ) : (
              <Line x1={-3.5} y1={0} x2={3.5} y2={0} stroke={m.dark} strokeWidth={2} />
            )}
          </G>
        );
      })}
      {clasp}
    </>
  );
}

function Coin({ v, m, caption }: { v: number; m: Metal; caption?: string }) {
  const lotus = (
    <>
      <Path d="M60 32 C68.5 42 68.5 54 60 64 C51.5 54 51.5 42 60 32 Z" fill={m.light} stroke={m.dark} strokeWidth={1.2} />
      <Path d="M57 65 C46 63 40 54 39 44 C49 46 55 54 57 65 Z" fill={m.light} stroke={m.dark} strokeWidth={1.2} />
      <Path d="M63 65 C74 63 80 54 81 44 C71 46 65 54 63 65 Z" fill={m.light} stroke={m.dark} strokeWidth={1.2} />
      <Path d="M45 71 H75" stroke={m.dark} strokeWidth={1.5} strokeLinecap="round" />
    </>
  );
  let motif = lotus;
  if (v === 1) {
    motif = (
      <>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <Ellipse
            key={k}
            cx={60}
            cy={44}
            rx={4.2}
            ry={10}
            transform={`rotate(${k * 45} 60 55)`}
            fill={m.light}
            stroke={m.dark}
            strokeWidth={0.9}
          />
        ))}
        <Circle cx={60} cy={55} r={4.5} fill={m.metal} stroke={m.dark} strokeWidth={1} />
      </>
    );
  } else if (v === 2) {
    motif = (
      <>
        <Path d="M60 51 C56 43 50 41 45 43 C49 47 54 50 60 51 Z" fill={m.light} stroke={m.dark} strokeWidth={1} />
        <Path d="M60 51 C64 43 70 41 75 43 C71 47 66 50 60 51 Z" fill={m.light} stroke={m.dark} strokeWidth={1} />
        <Circle cx={60} cy={41} r={6} fill={m.light} stroke={m.dark} strokeWidth={1.1} />
        <Rect x={53} y={51} width={14} height={6} fill={m.light} stroke={m.dark} strokeWidth={1.1} />
        <Path d="M49 58 C44 69 50 78 60 78 C70 78 76 69 71 58 Z" fill={m.light} stroke={m.dark} strokeWidth={1.2} />
      </>
    );
  }
  return (
    <>
      <Circle cx={60} cy={60} r={43} fill={m.metal} stroke={m.dark} strokeWidth={2} />
      <Circle cx={60} cy={60} r={39.5} fill="none" stroke={m.dark} strokeWidth={1} strokeDasharray="1.5 3" />
      <Circle cx={60} cy={60} r={35.5} fill="none" stroke={m.light} strokeWidth={1.5} />
      {motif}
      {caption ? (
        <SvgText x={60} y={92} fontSize={9} fontWeight="bold" fill={m.dark} textAnchor="middle">
          {caption}
        </SvgText>
      ) : null}
    </>
  );
}

export function ProductArt({
  category,
  variant,
  size = 120,
  silver = false,
  caption,
}: {
  category: ProductCategory;
  variant: number;
  size?: number;
  silver?: boolean;
  caption?: string;
}) {
  const m = silver ? SILVER : GOLD;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {category === 'Rings' ? <Ring v={variant} m={m} /> : null}
      {category === 'Necklaces' ? <Necklace v={variant} m={m} /> : null}
      {category === 'Earrings' ? <Earrings v={variant} m={m} /> : null}
      {category === 'Bangles' ? <Bangles v={variant} m={m} /> : null}
      {category === 'Chains' ? <Chain v={variant} m={m} /> : null}
      {category === 'Coins' ? <Coin v={variant} m={m} caption={caption} /> : null}
    </Svg>
  );
}
