export default function QrCodeSvg({ seed = 'pulsechat', size = 160 }) {
  // Deterministic decorative QR matrix for crisp UI mockup
  const cells = 21;
  const hash = (x, y) => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
      h = (h * 31 + seed.charCodeAt(i)) % 997;
    }
    return ((x * 17 + y * 31 + h + x * y) % 7) < 3;
  };

  const isFinder = (x, y) => {
    const inTopLeft = x < 7 && y < 7;
    const inTopRight = x >= cells - 7 && y < 7;
    const inBottomLeft = x < 7 && y >= cells - 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (x, y) => {
    const lx = x >= cells - 7 ? x - (cells - 7) : x;
    const ly = y >= cells - 7 ? y - (cells - 7) : y;
    if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
    if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
    return false;
  };

  const rects = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const filled = isFinder(x, y) ? finderFilled(x, y) : hash(x, y);
      if (filled) {
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} rx={0.18} />);
      }
    }
  }

  return (
    <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${cells} ${cells}`}
        className="text-slate-900 fill-current"
        aria-label="QR Code"
      >
        {rects}
      </svg>
    </div>
  );
}
