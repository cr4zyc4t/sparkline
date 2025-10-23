import React from "react";

export default function MiniSparkline({
  data,
  widthRatio = 4,
  stroke = "currentColor",
  strokeWidth = 1.5,
  minY,
  maxY,
  padding = 0,
  background = "transparent",
}) {
  const VIEWPORT_HEIGHT = 200;
  const VIEWPORT_WIDTH = VIEWPORT_HEIGHT * widthRatio;

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <svg
        width={VIEWPORT_WIDTH}
        height={VIEWPORT_HEIGHT}
        viewBox={`0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}`}
        style={{ background }}
      />
    );
  }

  const values = data.map((v) =>
    typeof v === "number" && Number.isFinite(v) ? v : NaN
  );
  const validValues = values.filter((v) => !Number.isNaN(v));
  const yMin = minY ?? Math.min(...validValues);
  const yMax = maxY ?? Math.max(...validValues);

  const effectivePadding = padding + strokeWidth * 1.5;
  const innerWidth = VIEWPORT_WIDTH - effectivePadding * 2;
  const innerHeight = VIEWPORT_HEIGHT - effectivePadding * 2;
  const yRange = yMax - yMin || 1;
  const stepX = data.length > 1 ? innerWidth / (data.length - 1) : innerWidth;

  const points = values.map((v, i) => {
    const x =
      effectivePadding + (data.length === 1 ? innerWidth / 2 : i * stepX);
    if (Number.isNaN(v)) return { x, y: null, inRange: false };

    const inRange = v >= yMin && v <= yMax;
    const y = effectivePadding + innerHeight * (1 - (v - yMin) / yRange);
    return { x, y, inRange };
  });

  let pathD = "";
  let started = false;

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = points[i + 1];
    if (!next) break;

    // Skip if both p and next are invalid or out-of-range
    const bothInvisible =
      (!p.inRange && !next.inRange) || p.y == null || next.y == null;
    if (bothInvisible) {
      started = false;
      continue;
    }

    // Start new subpath if not started
    if (!started) {
      pathD += `M ${p.x.toFixed(2)} ${p.y.toFixed(2)} `;
      started = true;
    }

    // Always connect to next (even if one is out of range)
    pathD += `L ${next.x.toFixed(2)} ${next.y.toFixed(2)} `;
  }

  return (
    <svg
      width={VIEWPORT_WIDTH}
      height={VIEWPORT_HEIGHT}
      viewBox={`0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}`}
      style={{ background }}
    >
      <path
        d={pathD.trim()}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
