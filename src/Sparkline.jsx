import React from "react";

// MiniSparkline.jsx
// A tiny, dependency-free React component that draws
// a single-line sparkline using SVG. No points, no axes.
// Props:
//  - data: array of numbers (required)
//  - widthRatio: width/height ratio (default 4)
//  - stroke, strokeWidth: line styling
//  - minY, maxY: optional bounds for y-axis (if omitted they are derived from data)
//  - padding: optional padding inside the svg (default 0)
//  - background: optional background color for the SVG

export default function MiniSparkline({
  data,
  widthRatio = 4,
  stroke = "currentColor",
  strokeWidth = 1.5,
  minY = undefined,
  maxY = undefined,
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
        aria-hidden="true"
        focusable="false"
        style={{ background }}
      />
    );
  }

  const values = data.map((v) =>
    typeof v === "number" && Number.isFinite(v) ? v : NaN
  );
  const validValues = values.filter((v) => !Number.isNaN(v));

  const computedMin = validValues.length ? Math.min(...validValues) : 0;
  const computedMax = validValues.length ? Math.max(...validValues) : 0;

  const yMin = typeof minY === "number" ? minY : computedMin;
  const yMax = typeof maxY === "number" ? maxY : computedMax;

  // Add small internal padding based on stroke width so lines at min/max are fully visible
  const effectivePadding = padding + strokeWidth;

  const innerWidth = Math.max(0, VIEWPORT_WIDTH - effectivePadding * 2);
  const innerHeight = Math.max(0, VIEWPORT_HEIGHT - effectivePadding * 2);

  const yRange = yMax - yMin;
  const isFlat = Math.abs(yRange) < Number.EPSILON;

  const n = values.length;
  const stepX = n > 1 ? innerWidth / (n - 1) : innerWidth;

  const points = values.map((v, i) => {
    const x = effectivePadding + (n === 1 ? innerWidth / 2 : i * stepX);
    let y;
    if (Number.isNaN(v)) {
      y = null; // invisible / missing point
    } else if (isFlat) {
      y = effectivePadding + innerHeight / 2;
    } else {
      const t = (v - yMin) / yRange;
      y = effectivePadding + innerHeight * (1 - t);
    }
    return { x, y };
  });

  // Build path string, skipping NaN (invisible) points, breaking the line when missing
  let pathD = "";
  let started = false;
  points.forEach((p) => {
    if (p.y == null) {
      started = false; // break the line
      return;
    }
    pathD += `${started ? "L" : "M"} ${p.x.toFixed(2)} ${p.y.toFixed(2)} `;
    started = true;
  });

  return (
    <svg
      width={VIEWPORT_WIDTH}
      height={VIEWPORT_HEIGHT}
      viewBox={`0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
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

// Usage examples:
// <MiniSparkline data={[5, 6, null, 8, 7, 9, 6]} widthRatio={5} stroke="#0ea5e9" strokeWidth={1.8} background="#f9fafb" />
// <MiniSparkline data={[12, 40, undefined, 90]} minY={0} maxY={100} widthRatio={3} background="rgba(0,0,0,0.05)" />
