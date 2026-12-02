"use client";

import { useState, type ReactNode } from "react";
import styles from "./food-mark.module.css";

const PLATES = new Set([
  "basil",
  "chicken",
  "omelette",
  "crispy",
  "padthai",
  "kale",
  "egg",
  "tomyum",
  "curry",
  "tea",
  "water",
  "mango",
]);

function photoSrc(foodKey: string): string | null {
  const key = foodKey.trim();
  if (/^https?:\/\//i.test(key) || key.startsWith("/")) return key;
  if (/\.(avif|webp|png|jpe?g)$/i.test(key)) return key.includes("/") ? key : `/foods/${key}`;
  if (PLATES.has(key)) return `/foods/${key}.jpg`;
  return null;
}

function Bowl({ fill, accent }: { fill: string; accent: string }) {
  return (
    <>
      <ellipse cx="36" cy="50" rx="22" ry="8" fill="#efe4d2" />
      <path d="M16 40c2 14 38 14 40 0 1-8-8-14-20-14S15 32 16 40z" fill={fill} />
      <path d="M24 36c3 6 18 7 24 1" fill="none" stroke={accent} strokeWidth="3" />
      <circle cx="30" cy="34" r="2.2" fill={accent} />
    </>
  );
}

function Cup({ fill, lid }: { fill: string; lid: string }) {
  return (
    <>
      <path d="M24 24h20l-2 28H26z" fill={fill} />
      <path d="M44 30h6c4 0 6 4 4 8s-6 6-10 4" fill="none" stroke={lid} strokeWidth="3" />
      <rect x="24" y="20" width="20" height="5" fill={lid} />
    </>
  );
}

const art: Record<string, ReactNode> = {
  basil: <Bowl fill="var(--primary)" accent="#d4552e" />,
  chicken: <Bowl fill="#c9843a" accent="var(--primary)" />,
  omelette: (
    <>
      <ellipse cx="36" cy="50" rx="22" ry="8" fill="#efe4d2" />
      <ellipse cx="36" cy="40" rx="16" ry="10" fill="#f2c14e" />
      <path d="M28 38c4 6 12 6 16 0" fill="#e7a72e" />
    </>
  ),
  crispy: <Bowl fill="#8a4b2a" accent="#e6c07b" />,
  padthai: (
    <>
      <ellipse cx="36" cy="46" rx="22" ry="12" fill="#f3d7a1" />
      <path d="M20 44c8-10 24-10 32 0" fill="none" stroke="#d4552e" strokeWidth="3" />
      <path d="M22 48c8 6 20 6 28-2" fill="none" stroke="#c9843a" strokeWidth="3" />
      <circle cx="48" cy="34" r="4" fill="#d8d29a" />
    </>
  ),
  kale: (
    <>
      <rect x="18" y="28" width="36" height="22" fill="var(--text)" />
      <path d="M20 34h32M20 40h32M20 46h24" stroke="#8a4b2a" strokeWidth="3" />
    </>
  ),
  egg: (
    <>
      <ellipse cx="36" cy="40" rx="16" ry="12" fill="#f7f3ea" />
      <ellipse cx="36" cy="40" rx="6" ry="5" fill="#e7a72e" />
    </>
  ),
  tomyum: <Bowl fill="#c4553a" accent="#f2d27a" />,
  curry: <Bowl fill="var(--primary)" accent="#f2d27a" />,
  tea: <Cup fill="#d4552e" lid="#f2d7b0" />,
  water: <Cup fill="#d5e4ea" lid="#8aa4ae" />,
  mango: (
    <>
      <path d="M18 44c8-16 28-18 36-4-10 10-26 12-36 4z" fill="#f0b429" />
      <path d="M22 42c10 4 22 2 28-6" fill="none" stroke="var(--text)" strokeWidth="3" />
      <ellipse cx="30" cy="52" rx="14" ry="5" fill="#f7f3ea" />
    </>
  ),
};

export function FoodMark({ foodKey }: { foodKey: string }) {
  const src = photoSrc(foodKey);
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img className={styles.photo} src={src} alt="" onError={() => setFailed(true)} />;
  }
  return (
    <svg className={styles.root} viewBox="0 0 72 72" aria-hidden="true">
      <rect width="72" height="72" fill="var(--bg)" />
      {art[foodKey] ?? art.basil}
    </svg>
  );
}
