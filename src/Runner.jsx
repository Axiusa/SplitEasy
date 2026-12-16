// Персонаж чека. Все детали векторные, включая монету и ботинки.
export default function Runner() {
  return (
    <svg
      className="runner"
      aria-hidden="true"
      viewBox="0 0 360 236"
      fill="none"
      stroke="#181813"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="187" cy="215" rx="90" ry="5" fill="#181813" stroke="none" />
      <g className="body">
        <g strokeWidth="2.4">
          <path d="M56 77h48M27 89h54m-13-25h20m-54 76h22m-43 12h33m-6 12h10M113 185h-8" />
          <path
            d="M48 34c10 2 12 6 13 16 2-11 5-14 13-16-9-1-12-5-13-14-2 9-4 13-13 14ZM308 141c9 2 11 5 13 17 2-12 5-15 13-17-9-2-12-5-13-17-2 12-4 15-13 17Z"
            fill="#181813"
            stroke="none"
          />
          <path d="M278 195h11m-5-6v12M235 28h10m-5-5v10M36 112h10m-5-5v10" />
        </g>
        {/* Ноги */}
        <path d="M144 137Q116 192 82 158M183 137Q208 136 235 181" strokeWidth="12" />
        <g transform="translate(78 161) rotate(34)">
          <path d="M-9-8h22L11 8H-9z" fill="#fffdf5" />
          <path d="M4-8v16M0-8v16" strokeWidth="1.7" />
          <path
            d="M-8 9c-10-2-15 27-32 19-9-5-2-24 0-48q19-7 32 4l-3 11q6 0 3 14Z"
            fill="#fffdf5"
          />
          <path d="M-11 9q-8 1-13 12c-10-2-11-18-6-39l19 2" fill="#191914" />
          <path d="M-36-16Q-46 33-33 28M-14 3h-7m8 5-7 1" stroke="#fffdf5" strokeWidth="2" />
          <path d="M-37-19q-9 49 1 48" strokeWidth="2" />
        </g>
        <g transform="translate(234 178) rotate(-30)">
          <path fill="#fffdf5" d="M-9-16H8V4H-9z" />
          <path d="M-9-12H8M-9-8H8" strokeWidth="1.7" />
          <path d="M-13 0q1-5 8-3Q9 2 11-7c3-10 21-16 32-7q13 13 8 32h-66Z" fill="#fffdf5" />
          <path d="M-13 0q2-6 10-2 11 3 14-6 6-7 15-9c-6 12-1 25 6 28h-46Z" fill="#181813" />
          <path d="M-14 11H51" />
          <path d="m8 0 8 3m-4-9 7 3" stroke="#fffdf5" strokeWidth="2.5" />
        </g>
        {/* Рука с монетой */}
        <path d="M204 91q38 58 73 8" strokeWidth="10" />
        <g fill="#fffdf7">
          <path d="M265 96q3-5 13 1t7 10q-3 5-14-1t-6-10Z" />
          <path d="M269 95c-6-8-4-14-10-22-6-12 7-14 13 0q4 5 14 2l23-9q12-4 10 5 0 3-9 8c14-4 14 5 4 11 7 5-5 11-19 13q-12 2-16-3Z" />
          <path
            d="M311 79l-14 5m17 6-13 4m-31-18q11 1 14 10m-4-5c-1-8 13-10 20-9"
            strokeWidth="2.1"
          />
        </g>
        {/* Чек со свёрнутым верхом */}
        <path fill="#191915" d="M126 32H99q-16 0-19 23h44z" />
        <path
          fill="#fffdf8"
          d="M99 32c37 1 83-6 106-2 19 3 29 22 17 26l-18 1c2 35-6 79-19 99l-10-9-12 11-10-10-12 11-10-9-11 10-10-10-12 10-11-10-12 8c29-42 17-124 24-126Z"
        />
        <path d="M80 55q4-23 19-23t14 23H80Z" fill="#fffdf8" />
        <path d="M113 55Q209 46 218 56M125 39l61-3" strokeWidth="2.1" />
        <path d="M100 129l57-2m-59 8 41-1m31-7h9m-17 6h13" strokeWidth="2.3" />
        {/* Лицо */}
        <g fill="#161612" stroke="none">
          <ellipse cx="151" cy="78" rx="5.6" ry="11" transform="rotate(10 151 78)" />
          <ellipse cx="184" cy="77" rx="5.6" ry="11" transform="rotate(10 184 77)" />
        </g>
        <path d="M170 79q11 5-2 10m-24-26q4-6 12-4m25 0q5-2 9 2" strokeWidth="2.3" />
        <path d="M135 91q16 15 43 2c-4 27-36 32-43-2Z" fill="#191915" />
        <path d="M142 107q15-9 26 1-14 13-26-1Z" fill="#ff7957" strokeWidth="2" />
        <path d="M131 95q0-5 6-7" strokeWidth="2.2" />
        {/* Дальняя рука и перчатка */}
        <path d="M112 79Q72 81 74 111" strokeWidth="10" />
        <path fill="#fffdf7" d="M64 106c0-6 21-9 22-2q2 5-9 6t-13-4Z" />
        <path fill="#fffdf7" d="M66 109q-13 1-11 16-6 12 7 15 7 9 14 2 13 5 15-9c11-3 3-21-9-24Z" />
        <path d="M91 133q-5 1-9-8-1 11-13 6m-7 8-1-8m15 11-2-7" strokeWidth="2.2" />
      </g>
      <g className="coin">
        <g transform="translate(288 36) rotate(21)">
          <circle cx="5" cy="0" r="20" fill="#181813" />
          <circle r="20" fill="#fffdf7" />
          <circle r="15.3" strokeWidth="1.3" fill="#ffdb40" />
          <path strokeWidth="3" d="M-4 9v-18h7a5 5 0 0 1 0 10H-7m0 4H3" />
        </g>
        <path d="m254 51 9-5m-6-21 6 4m50-12 7-6m-3 18 12-1m-15 12 6 3" strokeWidth="2.4" />
      </g>
    </svg>
  )
}
