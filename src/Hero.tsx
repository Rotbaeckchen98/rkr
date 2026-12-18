const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export default function Hero() {
  return (
    <svg viewBox="0 0 480 185" aria-hidden className="w-full">
      <ellipse cx="240" cy="104" rx="191" ry="92" fill="#eaf4ff" />
      <path
        fill="white"
        d="M75 66q4-11 17-11q14-24 34-1q11-1 16 12M324 43q3-9 13-9q13-19 27 1q8-1 12 8"
      />
      <g fill="#bfdafa">
        {range(30).map((i) => (
          <path
            key={i}
            transform={
              "translate(" +
              (45 + i * 13) +
              " " +
              (85 + 9 * Math.sin(i * 4)) +
              ")"
            }
            d="M0 25V0l7-7 7 7v25"
          />
        ))}
        <path d="M83 94V67h9V54l6-15 6 15v13h9V57l20-8 20 9v20h8V58l7-24 7 24v35M322 92V67l10-17 10 17v25m8 0V60l5-25 5 25v10h9V60l5-25 5 25v32" />
      </g>
      <path
        stroke="#7199c9"
        strokeWidth="1.6"
        fill="none"
        d="M192 35q4-2 7 2q2-5 7-5m65-9q4-1 6 2q2-4 6-4m-1 22q4-1 6 2q2-4 6-4"
      />
      <ellipse cx="240" cy="154" rx="222" ry="17" fill="#daebfe" />
      <ellipse cx="240" cy="160" rx="147" ry="13" fill="#bfdbfa" />
      {[false, true].map((f) => (
        <g key={String(f)} transform={f ? "translate(480) scale(-1 1)" : ""}>
          {[32, 53, 78, 100].map((x, i) => (
            <g
              key={x}
              transform={"translate(" + x + " " + (136 - (i % 2) * 13) + ")"}
            >
              <rect
                x="-15"
                y="-25"
                width="30"
                height="38"
                rx="15"
                fill={i % 2 ? "#64bc94" : "#91d5ac"}
              />
              <path d="M0 18v-29M0 4l8-8" stroke="#318683" strokeWidth="3" />
            </g>
          ))}
          {[107, 157].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" + x + " " + (68 - i * 29) + ") rotate(-10)"
              }
            >
              <path stroke="#6386b9" strokeWidth="4" d="M0 0v55" />
              <rect
                x="-16"
                y="-9"
                width="32"
                height="18"
                rx="3"
                fill="#426798"
              />
              {range(10).map((j) => (
                <circle
                  key={j}
                  cx={(j % 5) * 6 - 12}
                  cy={Math.floor(j / 5) * 7 - 4}
                  r="2.3"
                  fill="white"
                />
              ))}
            </g>
          ))}
        </g>
      ))}
      <path d="M240 67V15" stroke="#345682" strokeWidth="3" />
      <path d="M241 15q13-7 32 4q-12-1-32 12" fill="#2563eb" />
      <path
        fill="#fff"
        stroke="#d0e2fc"
        strokeWidth="3"
        d="M71 105L112 78 175 60H305L368 78 409 105 370 136 110 136Z"
      />
      {range(7).map((i) => (
        <path
          key={i}
          transform={"translate(0 " + i * 5 + ")"}
          d="M91 102L128 82 179 66H301L352 82 389 102V120H91"
          fill={i % 2 ? "#5899fb" : "#3477ea"}
        />
      ))}
      <path
        stroke="white"
        strokeWidth="5"
        d="M178 66l12 42m112-42-12 42M128 81l25 28m199-28-25 28M240 66v41"
      />
      <ellipse
        cx="240"
        cy="119"
        rx="132"
        ry="26"
        fill="#c6d9f9"
        stroke="white"
        strokeWidth="3"
      />
      <path
        fill="#50be85"
        stroke="white"
        strokeWidth="2"
        d="M166 99H314L357 132H123Z"
      />
      <g stroke="white" strokeWidth="1.5" fill="none">
        <ellipse cx="240" cy="114" rx="18" ry="6" />
        <path d="M240 99v30m-85-21h32l-9 12h-39m186-12h-32l9 12h39" />
      </g>
      <path
        fill="#aac9f6"
        d="M71 102l61 20 60 7h96l60-7 61-20-19 41-56 17-50 6h-88l-50-6-56-17Z"
      />
      {[0, 14].map((y) => (
        <path
          key={y}
          transform={"translate(0 " + y + ")"}
          d="M79 111l55 17 58 7h96l58-7 55-17-5 10-53 16-57 7h-92l-57-7-53-16Z"
          fill="#2259b8"
        />
      ))}
      {range(19).map((i) => {
        let a = i - 9,
          x = a * 18,
          y = 129 - Math.max(0, Math.abs(a) - 3) ** 2 * 0.72;
        return (
          <path
            key={i}
            d={`M${240 + x} ${y}l${-x * 0.11} 36`}
            stroke="#eff6ff"
            strokeWidth="7"
          />
        );
      })}
      <path
        d="M72 102l60 19 60 7h96l60-7 60-19"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M206 166v-29h68v29" fill="#f8fbff" />
      <path d="M215 166v-21h50v21" fill="#204788" />
      <path d="M232 166v-21m16 0v21" stroke="#abcdfb" strokeWidth="4" />
      {[64, 416].map((x) => (
        <g key={x} transform={"translate(" + x + " 157)"} fill="#48ad82">
          <circle cy="-12" r="15" />
          <circle cx="-13" cy="-6" r="9" />
          <circle cx="14" cy="-6" r="10" />
        </g>
      ))}
    </svg>
  );
}
