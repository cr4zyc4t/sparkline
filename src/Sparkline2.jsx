import React, { memo, useMemo } from "react";

const VIEWPORT_HEIGHT = 200;

function MiniSparkline({
  data,
  width = 400,
  height = 100,
  stroke = "currentColor",
  strokeWidth = 1.5,
  minY,
  maxY,
  padding = 0,
  background = "transparent",
}) {
  const VIEWPORT_WIDTH = VIEWPORT_HEIGHT * (width / height);

  const pathD = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return "";

    const effPad = padding + strokeWidth;
    const innerW = VIEWPORT_WIDTH - effPad * 2;
    const innerH = VIEWPORT_HEIGHT - effPad * 2;
    const range = maxY - minY || 1;
    const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

    let d = "";
    let started = false;

    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        started = false; // break line
        continue;
      }

      const x = effPad + (data.length === 1 ? innerW / 2 : i * stepX);
      const y = effPad + innerH * (1 - (v - minY) / range);

      if (!started) {
        d += `M${x.toFixed(2)},${y.toFixed(2)} `;
        started = true;
      } else {
        d += `L${x.toFixed(2)},${y.toFixed(2)} `;
      }
    }

    return d;
  }, [data, padding, strokeWidth, VIEWPORT_WIDTH, maxY, minY]);

  return (
    <svg
      width={width}
      height={height}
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

export default memo(MiniSparkline);
