export function SkeletonBlock({ height = 20, width = '100%', radius = 8, style = {} }) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{ height, width, borderRadius: radius, ...style }}
    />
  );
}

export function SkeletonCardGrid({ count = 3, columns = 3 }) {
  return (
    <div className={`grid-${columns}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card stack-md" aria-hidden="true">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SkeletonBlock width={44} height={44} radius={999} />
            <SkeletonBlock width={72} height={24} radius={999} />
          </div>
          <SkeletonBlock width="65%" height={20} />
          <SkeletonBlock width="45%" height={14} />
          <SkeletonBlock width="100%" height={42} />
          <SkeletonBlock width="100%" height={36} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTableRows({ rows = 4, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} aria-hidden="true">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={cIdx}>
              <SkeletonBlock width={cIdx === 0 ? '75%' : '85%'} height={16} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
