// Project covers, drawn in code. Each project gets its own palette and one motif
// taken from what the project does. Everything is seeded, so a build is repeatable.

type Rng = () => number;
interface CoverSpec {
  colors: [string, string, string];
  draw: (r: Rng) => string;
}

const SIZE = 600;

function seeded(text: string): Rng {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const n = (v: number) => v.toFixed(1);
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const line = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("");

const COVERS: Record<string, CoverSpec> = {
  // A neighbor graph, with the query sitting outside every cluster.
  "vector-search": {
    colors: ["#1b2a8f", "#4f7df0", "#c9d8ff"],
    draw: (r) => {
      const pts = [
        [190, 210],
        [420, 170],
        [240, 440],
      ].flatMap(([cx, cy]) =>
        range(24).map((): [number, number] => {
          const a = r() * Math.PI * 2;
          const d = 95 * Math.sqrt(r());
          return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
        }),
      );
      const links = pts.flatMap(([x, y], i) =>
        pts
          .map(([a, b], j) => ({ a, b, j, d: Math.hypot(a - x, b - y) }))
          .filter((p) => p.j > i && p.d < 52)
          .map((p) => `<path d="M${n(x)} ${n(y)}L${n(p.a)} ${n(p.b)}"/>`),
      );
      const dots = pts.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="5"/>`);
      return `<g stroke="#fff" stroke-opacity=".5" stroke-width="1.5">${links.join("")}</g><g fill="#fff">${dots.join("")}</g><circle cx="430" cy="420" r="11" fill="#d7ff5f"/><g fill="none" stroke="#d7ff5f" stroke-width="2.500"><circle cx="430" cy="420" r="52"/><circle cx="430" cy="420" r="120" stroke-dasharray="3 9"/></g>`;
    },
  },
  // Half a pitch with shots sized by how good the chance was.
  "football-without-xg": {
    colors: ["#0b5d4c", "#39a884", "#d6efc8"],
    draw: (r) => {
      const shots = range(34).map(() => {
        const y = 90 + 330 * r() ** 1.4;
        const x = 300 + (r() - 0.5) * (180 + y * 0.6);
        const size = 5 + 20 * Math.max(0, 1 - y / 330) + r() * 5;
        const known = r() > 0.45;
        return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(size)}" ${known ? 'fill="#fff" fill-opacity=".9"' : 'fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 5"'}/>`;
      });
      return `<g fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"><path d="M50 60H550V640M50 60V640M130 60V270H470V60M220 60V140H380V60"/><path d="M225 270A95 95 0 0 0 375 270"/><path d="M200 600A100 100 0 0 1 400 600"/></g>${shots.join("")}`;
    },
  },
  // Contours of a search space with the path the agent took through it.
  "wrf-rl": {
    colors: ["#e8772e", "#f6b26b", "#8fc4e8"],
    draw: () => {
      const rings = range(11).map((i) => {
        const pts = range(73).map((k): [number, number] => {
          const a = (k / 72) * Math.PI * 2;
          const rad = 26 + i * 36 + Math.sin(a * 3 + i * 0.35) * (4 + i * 3);
          return [250 + Math.cos(a) * rad * 1.15, 350 + Math.sin(a) * rad * 0.9];
        });
        return `<path d="${line(pts)}Z" stroke-opacity="${n(0.95 - i * 0.06)}"/>`;
      });
      return `<g fill="none" stroke="#fff" stroke-width="2">${rings.join("")}</g><path d="M520 90L430 160L455 235L350 215L360 300L285 290L250 350" fill="none" stroke="#5a1f06" stroke-width="4" stroke-linejoin="round"/><circle cx="250" cy="350" r="12" fill="#5a1f06"/>`;
    },
  },
  // Handwriting with one uncertain word, and the voice that settles it.
  heirloom: {
    colors: ["#7a3b2e", "#d79a6f", "#f6e3c5"],
    draw: (r) => {
      const words = range(5).map((row) => {
        const y = 130 + row * 62;
        const pts = range(110).map((k): [number, number] => [
          80 + k * 4,
          y + Math.sin(k * 0.9) * (7 + 9 * r()) + Math.sin(k * 0.21 + row) * 5,
        ]);
        return `<path d="${line(pts)}"/>`;
      });
      const wave = range(44).map((i) => {
        const h = 8 + 52 * Math.abs(Math.sin(i * 0.37)) * (0.4 + r() * 0.6);
        return `<path d="M${n(85 + i * 10)} ${n(500 - h)}V${n(500 + h)}"/>`;
      });
      return `<rect x="288" y="226" width="140" height="56" rx="10" fill="#fff" fill-opacity=".55"/><g fill="none" stroke="#3b1710" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${words.join("")}</g><g stroke="#fff" stroke-width="5" stroke-linecap="round">${wave.join("")}</g>`;
    },
  },
  // One model on the left, tools on the right, a translator in between.
  "fanar-mcp": {
    colors: ["#2a1258", "#8b5cd6", "#e6c6f4"],
    draw: () => {
      const ys = [100, 200, 300, 400, 500];
      const wires = ys.map((y) => `<path d="M130 300C250 300 210 ${y} 300 ${y}H460"/>`);
      const tools = ys.map((y) => `<rect x="450" y="${y - 26}" width="80" height="52" rx="14"/>`);
      return `<g fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".85">${wires.join("")}</g><circle cx="120" cy="300" r="46" fill="#fff"/><g fill="#fff" fill-opacity=".9">${tools.join("")}</g><g fill="none" stroke="#ffd76a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M318 60C285 60 300 130 300 180C300 270 292 300 270 300C292 300 300 330 300 420C300 470 285 540 318 540"/></g>`;
    },
  },
  // Usage meters, one per account.
  "rana-cli": {
    colors: ["#10241b", "#2f7d57", "#a8e6a1"],
    draw: (r) => {
      const bars = range(9).map((i) => {
        const y = 78 + i * 52;
        const w = 80 + r() * 330;
        return `<rect x="80" y="${y}" width="440" height="26" rx="13" fill="#fff" fill-opacity=".18"/><rect x="80" y="${y}" width="${n(w)}" height="26" rx="13" fill="${i === 3 ? "#d7ff5f" : "#fff"}"/>`;
      });
      return bars.join("");
    },
  },
  // Rows of a table turning into a chart.
  foresee: {
    colors: ["#5b2bd9", "#e06bb0", "#ffd0a8"],
    draw: (r) => {
      const cells = range(10).flatMap((row) =>
        range(5).map(
          (col) =>
            `<rect x="${70 + col * 42}" y="${90 + row * 42}" width="34" height="34" rx="6" fill="#fff" fill-opacity="${n(0.25 + r() * 0.65)}"/>`,
        ),
      );
      const bars = [120, 190, 150, 260, 370].map(
        (h, i) =>
          `<rect x="${330 + i * 42}" y="${502 - h}" width="30" height="${h}" rx="6" fill="#fff"/>`,
      );
      return cells.join("") + bars.join("");
    },
  },
  // Two blades meeting.
  "njfa-website": {
    colors: ["#0c1e4a", "#3f6fc7", "#f0c4c4"],
    draw: () =>
      `<g fill="none" stroke-linecap="round"><path d="M70 520Q290 370 545 90" stroke="#fff" stroke-width="7"/><path d="M530 520Q310 370 55 90" stroke="#ffd76a" stroke-width="7"/><path d="M92 448Q160 470 158 540" stroke="#fff" stroke-width="16"/><path d="M508 448Q440 470 442 540" stroke="#ffd76a" stroke-width="16"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M300 262V212M262 282L226 250M338 282L374 250"/></g>`,
  },
  // A pile of team photos.
  njitfencingmemories: {
    colors: ["#8c1525", "#d9574f", "#f7cfa6"],
    draw: () =>
      [
        [180, 210, -12, "#ffe6d0"],
        [400, 190, 9, "#f5a88c"],
        [250, 400, 6, "#c9dcf2"],
        [420, 410, -7, "#ffd76a"],
      ]
        .map(
          ([x, y, a, c]) =>
            `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-95" y="-110" width="190" height="220" rx="6" fill="#fff"/><rect x="-80" y="-95" width="160" height="150" rx="3" fill="${c}"/><circle cx="-26" cy="-22" r="20" fill="#5d1019" fill-opacity=".75"/><circle cx="28" cy="-14" r="20" fill="#5d1019" fill-opacity=".55"/><path d="M-66 55Q-26 0 6 55M-10 55Q28 6 68 55" fill="#5d1019" fill-opacity=".65"/></g>`,
        )
        .join(""),
  },
  // A fan of cards with coins, the Spanish suit.
  "lets-play-brisca": {
    colors: ["#143d2b", "#c2452d", "#f3c65f"],
    draw: () =>
      range(5)
        .map((i) => {
          const a = -36 + i * 18;
          return `<g transform="translate(300 590) rotate(${a})"><rect x="-75" y="-450" width="150" height="236" rx="14" fill="#fffaf0" stroke="#143d2b" stroke-width="3"/><circle cx="0" cy="-332" r="40" fill="#f3b632" stroke="#c2452d" stroke-width="6"/><circle cx="0" cy="-332" r="17" fill="none" stroke="#c2452d" stroke-width="4"/></g>`;
        })
        .join(""),
  },
  // A decision tree.
  "credit-card-default": {
    colors: ["#22313f", "#5b8aa6", "#e4d9b8"],
    draw: () => {
      const levels = [1, 2, 4, 8];
      const at = (l: number, i: number): [number, number] => [
        (600 / levels[l]) * (i + 0.5),
        110 + l * 125,
      ];
      const edges = [1, 2, 3].flatMap((l) =>
        range(levels[l]).map((i) => {
          const [x, y] = at(l, i);
          const [px, py] = at(l - 1, Math.floor(i / 2));
          return `<path d="M${n(px)} ${py}C${n(px)} ${py + 70} ${n(x)} ${y - 70} ${n(x)} ${y}"/>`;
        }),
      );
      const nodes = levels.flatMap((c, l) =>
        range(c).map((i) => {
          const [x, y] = at(l, i);
          const hit = l === 3 && (i === 2 || i === 5);
          return `<circle cx="${n(x)}" cy="${y}" r="${24 - l * 3}" fill="${hit ? "#ff8a5c" : "#fff"}"/>`;
        }),
      );
      return `<g fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".8">${edges.join("")}</g>${nodes.join("")}`;
    },
  },
  // A heartbeat.
  "heart-disease": {
    colors: ["#6d0f2c", "#e2526b", "#ffc9c2"],
    draw: () => {
      const beat = (y: number, o: number) =>
        `<path d="M0 ${y}H150L175 ${y - 26}L200 ${y}H235L255 ${y + 34}L290 ${y - 150}L325 ${y + 86}L345 ${y}H400L430 ${y - 44}L462 ${y}H600" stroke-opacity="${o}"/>`;
      return `<g fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${beat(310, 1)}${beat(400, 0.35)}${beat(490, 0.15)}</g>`;
    },
  },
  // An old television, tuned to a sunset.
  "digital-postcards": {
    colors: ["#1f2a63", "#f08a5d", "#ffe0a3"],
    draw: () =>
      `<rect x="85" y="130" width="430" height="330" rx="44" fill="#1a1530"/><rect x="118" y="163" width="364" height="264" rx="28" fill="#ffd9a0"/><circle cx="300" cy="335" r="72" fill="#f2603f"/><path d="M118 345H482V399a28 28 0 0 1 -28 28H146a28 28 0 0 1 -28 -28Z" fill="#4a5fc4"/><g stroke="#1a1530" stroke-opacity=".16" stroke-width="3">${range(
        16,
      )
        .map((i) => `<path d="M118 ${175 + i * 16}H482"/>`)
        .join(
          "",
        )}</g><path d="M230 130L170 50M370 130L430 50M190 460L170 505M410 460L430 505" stroke="#1a1530" stroke-width="10" stroke-linecap="round"/>`,
  },
};

const FALLBACK: CoverSpec = {
  colors: ["#333333", "#777777", "#cccccc"],
  draw: () => "",
};

let instances = 0;

/** Returns a complete, decorative SVG string for a project. */
export function coverSvg(id: string, fit: "slice" | "meet" = "slice"): string {
  const spec = COVERS[id] ?? FALLBACK;
  const [a, b, c] = spec.colors;
  const uid = `c${instances++}`;
  const r = seeded(id);
  // Overlapping soft vertical bands, so flat colour has some depth.
  const bands = range(3)
    .map((i) => {
      const x = r() * 480;
      return `<rect x="${n(x)}" width="${n(90 + r() * 200)}" height="${SIZE}" fill="url(#${uid}b)" opacity="${n(0.25 + i * 0.1)}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" preserveAspectRatio="xMidYMid ${fit}" aria-hidden="true" focusable="false"><defs><linearGradient id="${uid}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><linearGradient id="${uid}b"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".5" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><rect width="${SIZE}" height="${SIZE}" fill="url(#${uid}a)"/>${bands}${spec.draw(r)}</svg>`;
}
