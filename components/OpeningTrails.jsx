// These paths follow the three ribbons in the desktop and portrait opening frames.
const frames = [
  {
    view: '0 0 1560 890',
    paths: [
      'M901 920 C956 675 1011 512 964 473 Q927 421 788 451',
      'M1040 920 C1035 683 1037 532 996 486 Q945 428 788 451',
      'M1190 920 C1114 666 1064 544 996 489 Q941 429 788 451',
    ],
  },
  {
    view: '0 0 760 1540',
    paths: [
      'M529 1580 C582 1192 671 893 614 805 Q572 742 398 772',
      'M676 1580 C669 1195 683 908 649 844 Q606 742 398 772',
      'M829 1580 C759 1189 732 949 650 842 Q601 742 398 772',
    ],
  },
]

export default function OpeningTrails() {
  return frames.map(({ view, paths }, i) => (
    <svg
      key={view}
      className={'sfa-glints ' + (i ? 'sfa-glints-portrait' : 'sfa-glints-wide')}
      viewBox={view}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={'sfa-glow-' + i}>
          <stop stopColor="#fff" />
          <stop offset=".15" stopColor="#fff9c4" stopOpacity=".95" />
          <stop offset=".44" stopColor="#ffbe48" stopOpacity=".5" />
          <stop offset="1" stopColor="#ff991d" stopOpacity="0" />
        </radialGradient>
      </defs>
      {paths.map((path, j) => (
        <ellipse
          key={path}
          rx={i ? 116 : 80}
          ry={i ? 32 : 24}
          fill={'url(#sfa-glow-' + i + ')'}
          style={{ offsetPath: 'path("' + path + '")', animationDelay: [-0.24, -0.46, -0.09][j] + 's' }}
        />
      ))}
    </svg>
  ))
}
