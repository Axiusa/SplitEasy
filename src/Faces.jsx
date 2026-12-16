// Лицо, поворот и цвет определяются по постоянному номеру участника.
const backgrounds = ['#a1c6ff', '#ffaca8', '#ffb776', '#c0e8a4', '#dbbef7', '#80dbd3']
const black = '#191913',
  paper = '#fffdf2'
export function Avatar({ p }) {
  const style = p.id % 6,
    cap = style % 3 === 2,
    bun = style % 3 === 1
  const flip = style === 0 || style === 4 || style === 5
  return (
    <span aria-hidden="true" className="avatar" style={{ background: backgrounds[style] }}>
      <svg
        viewBox="0 0 80 80"
        fill={paper}
        stroke={black}
        strokeWidth="2.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform={flip ? 'translate(80 0) scale(-1 1)' : ''}>
          {bun && (
            <path
              fill={black}
              d="M22 64C6 52 11 24 28 20 20 5 38 1 43 12q14-6 15 11c13 10-1 35 13 40-3 8-17 9-27 4Z"
            />
          )}
          {!bun && (
            <path fill={black} d="M26 50C6 40 14 12 41 16c23 4 22 17 20 27-1 11-7 11-15 17Z" />
          )}
          <path d="M35 44l-5 18 2 7 19-2-3-19z" />
          <path d="M33 53l-1 9 10-6" fill={black} />
          <path fill={bun ? paper : black} d="M7 84C9 68 23 66 29 60q5 9 22-1c9 4 18 5 23 25Z" />
          <path d="M34 68q10 3 19-4" fill="none" stroke={bun ? black : paper} strokeWidth="1.5" />
          <path d="M22 33c3-17 33-15 33 0l-2 6c9-7 12 9 0 10-7 10-22 13-27 6-4-7-5-14-4-22Z" />
          <path d="M55 44l3-2M34 37l-4 7 4 1m1 5q6 1 9-4" fill="none" strokeWidth="1.7" />
          <g fill={black} stroke="none">
            <ellipse cx="27" cy="38" rx="1.7" ry="3" />
            <ellipse cx="41" cy="37" rx="1.8" ry="3.3" />
          </g>
          <path d="M24 33l4-1m11-1 5 1" strokeWidth="1.7" />
          {cap ? (
            <>
              <path fill={black} d="M20 27q2-17 20-17c11 0 21 9 20 24l-10 4-5-12Z" />
              <path d="M39 13q10 4 10 14" stroke={paper} fill="none" strokeWidth="1.4" />
              <path d="M47 29c-8-6-30-10-37-4-8 8 21 3 37 4Z" />
              <path d="M30 19q-1-3 4-4" stroke={paper} fill="none" />
            </>
          ) : bun ? (
            <>
              <path fill={black} d="M20 34q11-3 19-14 3 16 13 21l6-14-16-9-17 5Z" />
              <circle cx="55" cy="50" r="2.8" fill="#ffdb40" />
              <path
                d="M12 73l11 8m-4-12 15 13M53 63l17 15M47 68l13 13M26 63l19 18"
                strokeWidth="2.5"
              />
            </>
          ) : (
            <>
              <path
                fill={black}
                d="M16 33c-11-3-6-14 1-13-1-8 8-10 13-6 1-7 14-9 17-2 8-4 14 2 14 8 12 5 3 19-6 17l-5 5-3-16c-7 6-12 3-14 0-5 6-12 4-17 7Z"
              />
              <path d="M26 18q-6-2-7 4m28-5q6-3 8 4" strokeWidth="1.5" stroke={paper} fill="none" />
              {style === 3 && (
                <path d="M19 36q0 11 8 10t6-11h-14m16 0q1 12 9 10t6-10h-17" fill="none" />
              )}
            </>
          )}
        </g>
      </svg>
    </span>
  )
}

export function Mark() {
  return (
    <div className="brand">
      <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <g transform="rotate(-13 22 22)">
          <circle cx="22" cy="22" r="20" fill="#ffda38" stroke="currentColor" strokeWidth="2.6" />
          <path
            d="M16 14v7m11-7v7M11 25q9 15 22 0"
            stroke="#181813"
            strokeLinecap="round"
            strokeWidth="3.4"
          />
        </g>
      </svg>
      SplitEasy
    </div>
  )
}
