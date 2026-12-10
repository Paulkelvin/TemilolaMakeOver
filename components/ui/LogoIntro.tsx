"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Brand intro: the logo draws itself, fills in, the brush gives a little flick,
 * then the whole screen fades away. Light on purpose: a few inline SVG paths and
 * CSS animations, no video, no libraries, no extra requests. It sits on top of a
 * page that is already loading underneath, so it never delays content.
 *
 *  - Home page only, and only on the first page a visitor opens in a session
 *    (so people arriving from Instagram or WhatsApp see it; nobody sees it twice).
 *  - Skipped for anyone who prefers reduced motion.
 *  - Tap to skip. It also removes itself with CSS alone if JavaScript fails.
 */

const LETTERS = [
  "M242.33 277.33L231 289.33C218.33 278.67 201.67 273.33 182.67 273.33C149 273.33 123.33 298.67 123.33 331.33C123.33 364 148.33 388 180 388C203.33 388 221.67 373.33 227 351.67L196 351.67C192 351.67 189.67 349.33 189.67 345.67L189.67 340C189.67 336.67 192 335 196 335L252 334.67C255.33 334.67 257 336.67 256.67 340C253.33 378.33 220 405 179 405C134.33 405 99.33 373.33 99.33 331C99.33 289.33 136 256.67 183.33 256.67C206 256.67 226.67 264 242.33 277.33Z",
  "M320.67 265.33C320.67 263.33 322.67 262 326 262L337.67 262C341 262 342.67 263.33 342.67 266L343 386L406 386.33C409.33 386.67 410.67 389.33 410.67 394.33C410.67 399.33 409.33 402 406 402.33L323.33 402.33C321.33 402.33 320.33 401 320.33 399.33Z",
  "M475 265C475 262.67 476.67 262 480 262L560.67 262C563.33 262.33 564.33 264.33 564 268.67C564 273.33 562.67 275.33 560 275.67L497 276.33L497 322.33L549.33 322.67C552 323 553 325 552.67 329.33C552.67 333.67 551.33 336 548.67 336.33L497 336.67L497 386.33L561.33 386.67C564.67 387 566 389.33 566 394.33C566 399.33 564.33 402 561.33 402.33L478.67 402.33C476.33 402.33 475 401 475 398.33Z",
  "M691.67 263.67Q693.67 261 695.67 263.67L772.67 400Q773 402 770 402.33L753.33 402.33Q750.33 402 749 400L724 358.33L658.33 358.33L634 400Q632.67 402 629.67 402.33L617.33 402.33Q614.33 402 615 400ZM691.33 300.67L668 343.67L715.33 343.67Z",
  "M833 264Q833.67 261 836.67 263.33L910 360L985.67 263.33Q989 260.67 989.67 264L990 400Q988.67 402.67 986 402.67L972.67 402.67Q969.67 402.67 969 400L968.33 320.33L912 393Q909.67 395.33 907.67 393L852.67 320.33L851.67 400Q850.33 402.67 847.33 402.67L837 402.67Q834 402.67 833.33 400Z",
  "M1054.67 267.33Q1054.67 262.33 1060.67 261.67L1093.33 261.33C1130 261.33 1151.67 275 1151.67 296.67C1151.67 311.67 1143.33 321.67 1131.67 327.67C1148.33 332.67 1160 344 1160 361.67C1160 388.33 1135 402.67 1096.67 402.67L1061.33 403Q1055.33 402.67 1055 398.67ZM1077 277.33L1077 323L1101.67 323C1118.33 323 1128.67 313.33 1128.67 299.33C1128.67 285 1117.33 277.33 1098.33 277ZM1077 337.33L1077 388L1101.67 388.33C1123.33 388.33 1136.67 378.33 1136.67 362.33C1136.67 346.67 1123.33 336.67 1100 337.33Z",
  "M1202.67 264.67Q1202 262.67 1205.33 262.67L1222.67 262.67Q1225 263 1226 264.67L1266.33 321.33L1306 264.67Q1307.33 262.67 1310 262.67L1325.33 262.67Q1327.67 263 1326.67 265L1276.33 334.67L1276.33 398.67Q1275.67 402 1272 402.33L1257.33 402.33Q1254 402 1253.33 398.67L1253.33 334.67Z",
  "M1368.67 267.33Q1368.67 263.33 1374 263L1464.33 263Q1469.33 263.33 1469.33 267.67L1469.33 274.33Q1469 278 1464.67 278L1429 278.67L1428.67 398Q1427.67 402.67 1422.67 402.67L1412.33 402.67Q1407.33 402 1406.67 398L1406.33 278.67L1373.33 278.33Q1369 278 1368.67 274Z",
  "M1524 267Q1524.33 261.33 1530.67 261L1607.33 261.67Q1612.33 262 1612.67 264.67L1612.33 272.33Q1611.67 275.67 1608 276L1546 277L1546 322.33L1596.33 322.67Q1600.67 323 1601 325.67L1600.67 333.67Q1600.33 336.33 1596.67 336.67L1546 337.33L1546 386.67L1610.67 387Q1615 387.67 1615.33 390.67L1615 399Q1614.33 402 1610.67 402L1530 402.67Q1524.33 402.33 1524 398Z",
  "M1674 264.67Q1675 261 1677.33 263.67L1739.67 355.67L1803 263.33Q1805.33 261 1805.67 264.67L1805.33 399.33Q1804.33 402.67 1800.67 402.67L1789 402.67Q1785.33 402.67 1784.67 399.33L1784.33 325L1741 390Q1739.33 392 1737.67 390L1693.33 325L1693 399.33Q1692 402.67 1688.67 402.67L1678 402.67Q1674.33 402.67 1674 399.33Z",
];

const BRUSH = [
  { fill: "#B76E79", d: "M1848 293.33C1844.67 280.67 1836 272 1826.67 258.33C1820.67 249.33 1817.67 243.33 1818.33 236.67C1824 222.67 1838.33 215.33 1855.33 215.33C1873.33 215.33 1888 224 1892.33 237C1892 244.33 1887.33 251.33 1880.67 261.33C1872 274.67 1870 284.67 1867.33 293.33Z" },
  { fill: "#DDAAB1", d: "M1855.33 290C1850.67 271.67 1843.33 253.33 1832.67 237.67C1845.33 251.67 1854 270 1858.33 290Z" },
  { fill: "#DDAAB1", d: "M1856.67 290C1855.67 266.67 1855.67 246.67 1857.33 227.33C1859.67 248.33 1859.67 268.33 1859.33 290Z" },
  { fill: "#DDAAB1", d: "M1858 290C1862.67 270 1870.33 251.67 1881.33 237.67C1873.67 254 1866.33 272.67 1861 290Z" },
  { fill: "#C8A45D", d: "M1848 296.33L1867.67 296.33L1867.67 322.67L1848.33 322.67ZM1848.33 326L1867.67 326L1868 332.33L1848.33 332.33Z" },
  { fill: "#231A17", d: "M1848 335.33L1868 335.33L1870 402.67C1870 411.33 1866 417 1860.33 417C1854.33 417 1851 411.33 1850.33 402.67Z" },
];

// Runs before first paint (it is in the server HTML), so a repeat visit never flashes the intro.
const GUARD =
  "try{if(sessionStorage.getItem('gbt-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('no-intro')}catch(e){}";

export function LogoIntro() {
  const pathname = usePathname();
  // Decided once, from the page the visit starts on, so later navigation to "/" never replays it.
  const [active, setActive] = useState(pathname === "/");

  useEffect(() => {
    try {
      sessionStorage.setItem("gbt-seen", "1");
    } catch {
      /* private mode: the intro just shows again next time */
    }
    const t = setTimeout(() => setActive(false), 2300);
    return () => clearTimeout(t);
  }, []);

  if (!active) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GUARD }} />
      <div className="logo-intro" aria-hidden="true" onClick={() => setActive(false)}>
        <svg viewBox="93 196 1829 214" focusable="false">
          {LETTERS.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              fill="#231A17"
              stroke="#231A17"
              fillRule="evenodd"
              className="li-part"
              style={{ "--d": `${(i * 0.045).toFixed(3)}s` } as React.CSSProperties}
            />
          ))}
          <g transform="translate(22 -14.3)">
            <g className="li-brush">
              {BRUSH.map((b, i) => (
                <path
                  key={i}
                  d={b.d}
                  pathLength={1}
                  fill={b.fill}
                  stroke={b.fill}
                  fillRule="evenodd"
                  className="li-part"
                  style={{ "--d": `${(0.5 + i * 0.04).toFixed(3)}s` } as React.CSSProperties}
                />
              ))}
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
