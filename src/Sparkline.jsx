import React from 'react';
import PropTypes from 'prop-types';

// MiniSparkline.jsx
// A tiny, dependency-free React component (no TypeScript) that draws
// a single-line sparkline using SVG. No points, no axes.
// Props:
//  - data: array of numbers (required)
//  - width, height: svg size in px
//  - stroke, strokeWidth: line styling
//  - minY, maxY: optional bounds for y-axis (if omitted they are derived from data)
//  - padding: optional padding inside the svg (default 0)
//  - background: optional background color for the SVG

export default function MiniSparkline({
  data,
  width = 100,
  height = 24,
  stroke = 'currentColor',
  strokeWidth = 1.5,
  minY = undefined,
  maxY = undefined,
  padding = 0,
  preserveAspect = false,
  background = 'transparent',
}) {
  if (!Array.isArray(data) || data.length === 0) {
    // render an empty SVG placeholder
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        focusable="false"
        style={{ background }}
      />
    );
  }

  const values = data.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN));
  // filter out NaN only for min/max computation, but keep original indices for plotting
  const validValues = values.filter((v) => !Number.isNaN(v));

  const computedMin = validValues.length ? Math.min(...validValues) : 0;
  const computedMax = validValues.length ? Math.max(...validValues) : 0;

  const yMin = typeof minY === 'number' ? minY : computedMin;
  const yMax = typeof maxY === 'number' ? maxY : computedMax;

  const innerWidth = Math.max(0, width - padding * 2);
  const innerHeight = Math.max(0, height - padding * 2);

  // Handle flat line or degenerate y range
  const yRange = yMax - yMin;
  const isFlat = Math.abs(yRange) < Number.EPSILON;

  const n = values.length;
  const stepX = n > 1 ? innerWidth / (n - 1) : innerWidth; // if single point, place at left

  const points = values.map((v, i) => {
    const x = padding + (n === 1 ? innerWidth / 2 : i * stepX);
    let y;
    if (Number.isNaN(v)) {
      // treat invalid as middle-line
      y = padding + innerHeight / 2;
    } else if (isFlat) {
      // center the flat line vertically
      y = padding + innerHeight / 2;
    } else {
      const t = (v - yMin) / yRange; // 0..1
      // invert for SVG coordinate system (0 at top)
      y = padding + innerHeight * (1 - t);
    }
    return { x, y };
  });

  // Build path string: simple polyline path with move + line commands
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${Number(p.x.toFixed(2))} ${Number(p.y.toFixed(2))}`)
    .join(' ');

  // Optional: preserveAspect to make svg responsive while keeping ratio
  const preserveAttr = preserveAspect ? { preserveAspectRatio: 'xMidYMid meet' } : {};

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      style={{ background }}
      {...preserveAttr}
    >
      <path
        d={pathD}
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
// <MiniSparkline data={[5, 6, 4, 8, 7, 9, 6]} width={120} height={28} stroke="#0ea5e9" strokeWidth={1.8} background="#f9fafb" />
// <MiniSparkline data={[12, 40, 30, 90]} minY={0} maxY={100} width={80} height={20} background="rgba(0,0,0,0.05)" />
