import React, { memo, useMemo } from "react";

function MiniSparklineBase({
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

  const pathD = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return "";

    // Precompute numeric data once
    let hasValid = false;
    let yMin = minY;
    let yMax = maxY;
    const vals = new Float64Array(data.length);
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      vals[i] = typeof v === "number" && Number.isFinite(v) ? v : NaN;
      if (!Number.isNaN(vals[i])) {
        if (!hasValid) {
          hasValid = true;
          if (yMin === undefined) yMin = vals[i];
          if (yMax === undefined) yMax = vals[i];
        } else {
          if (yMin === undefined || vals[i] < yMin) yMin = vals[i];
          if (yMax === undefined || vals[i] > yMax) yMax = vals[i];
        }
      }
    }
    if (!hasValid) return "";

    const effPad = padding + strokeWidth * 1.5;
    const innerW = VIEWPORT_WIDTH - effPad * 2;
    const innerH = VIEWPORT_HEIGHT - effPad * 2;
    const range = yMax - yMin || 1;
    const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

    let d = "";
    let started = false;
    let prevIn = false;
    let prevX = 0;
    let prevY = 0;

    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      if (Number.isNaN(v)) {
        started = false;
        continue;
      }

      const inRange = v >= yMin && v <= yMax;
      const x = effPad + (data.length === 1 ? innerW / 2 : i * stepX);
      const y = effPad + innerH * (1 - (v - yMin) / range);

      if (i > 0) {
        // both out-of-range → skip segment
        if (!(inRange === false && prevIn === false)) {
          if (!started) {
            d += `M${prevX.toFixed(2)},${prevY.toFixed(2)} `;
            started = true;
          }
          d += `L${x.toFixed(2)},${y.toFixed(2)} `;
        } else {
          started = false;
        }
      }

      prevX = x;
      prevY = y;
      prevIn = inRange;
    }

    return d;
  }, [data, widthRatio, strokeWidth, minY, maxY, padding]);

  return (
    <svg
      width={VIEWPORT_WIDTH}
      height={VIEWPORT_HEIGHT}
      viewBox={`0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}`}
      style={{ background }}
    >
      {pathD && (
        <path
          d={pathD}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default memo(MiniSparklineBase);
