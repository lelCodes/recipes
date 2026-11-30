// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

// A Fahrenheit temperature. Hovering shows it in Celsius.
export function Temp({ f }: { f: number }) {
  const c = Math.round(((f - 32) * 5) / 9);
  return (
    <data value={`${f}F`} title={`${c}°C`}>
      {f}°F
    </data>
  );
}
