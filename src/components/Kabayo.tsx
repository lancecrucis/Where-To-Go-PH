/**
 * Kabayo: the chrome hood horse every jeepney carries, as the app's mascot.
 * Drawn in the green-and-white livery: white body, green mane, pale-green bridle, dark-green line.
 */
export type KabayoPose = 'wave' | 'cheer' | 'puzzled' | 'sleep'

const INK = '#0a2416'
const MANE = '#0e7a42'
const BRIDLE = '#8ed8a9'
const MUZZLE = '#d5e8dc'
const BLUSH = '#bde8cc'

interface KabayoProps {
  pose?: KabayoPose
  className?: string
  /** When set, the drawing is announced; otherwise it is decorative. */
  title?: string
}

function Eye({ pose }: { pose: KabayoPose }) {
  if (pose === 'cheer') {
    return <path d="M79 63c4-9 13-9 17 0" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
  }
  if (pose === 'sleep') {
    return <path d="M79 60c4 6 13 6 17 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  }
  return (
    <g>
      <circle cx="88" cy="61" r="9.5" fill={INK} />
      <circle cx="91.5" cy="57" r="3.2" fill="#fff" />
      {pose === 'puzzled' && (
        <path d="M76 43c6-7 16-7 23-2" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      )}
    </g>
  )
}

function Mouth({ pose }: { pose: KabayoPose }) {
  if (pose === 'puzzled') {
    return <path d="M116 101c5-2 10 1 16-2" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  }
  if (pose === 'sleep') {
    return <path d="M118 100c4 2 9 2 13 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  }
  return (
    <path
      d="M112 98c6 8 16 9 23 1"
      fill={pose === 'cheer' ? MANE : 'none'}
      stroke={INK}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

export function Kabayo({ pose = 'wave', className = 'h-24 w-24', title }: KabayoProps) {
  const tilt = pose === 'puzzled' ? 'rotate(-7 90 110)' : pose === 'sleep' ? 'rotate(6 90 120)' : undefined
  return (
    <svg
      viewBox="0 0 200 184"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {/* neck + chest */}
      <path
        d="M42 182c0-40 6-72 20-92l38 6c3 34 8 60 12 86Z"
        fill="#fff"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* raised hoof: wave to the side, cheer straight up */}
      {pose === 'wave' && (
        <g>
          <path d="M104 160c24-6 42-20 54-38" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" />
          <path d="M104 160c24-6 42-20 54-38" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          <rect x="150" y="104" width="20" height="16" rx="5" fill={INK} transform="rotate(-40 160 112)" />
          <path d="M176 92c6 5 9 12 8 20M186 80c8 8 12 19 10 31" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {pose === 'cheer' && (
        <g>
          <path d="M106 160c28-12 46-40 54-78" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" />
          <path d="M106 160c28-12 46-40 54-78" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          <rect x="150" y="64" width="20" height="17" rx="5" fill={INK} transform="rotate(-10 160 72)" />
          <path d="M178 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill={BRIDLE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M186 80l2.6 5.6 5.6 2.6-5.6 2.6-2.6 5.6-2.6-5.6-5.6-2.6 5.6-2.6Z" fill={BRIDLE} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        </g>
      )}

      <g transform={tilt}>
        {/* back ear */}
        <path d="M60 50 50 12c5-3 15 6 23 26Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M58 40 54 22l9 13Z" fill={MUZZLE} />

        {/* mane */}
        <path
          d="M64 42c-16 2-24 18-20 34-8 10-8 26-2 38-8 12-6 30 0 44 4 6 9 4 10-4 0-20 2-40 8-56-4-16-2-36 10-48Z"
          fill={MANE}
          stroke={INK}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* head */}
        <path
          d="M60 46c8-16 32-18 46-6l30 30c12 12 8 36-12 38H86c-20 0-34-14-36-32-1-12 3-22 10-30Z"
          fill="#fff"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* front ear */}
        <path d="M80 38 88 5c5 0 13 17 10 33Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M86 31l3-15 5 15Z" fill={MUZZLE} />

        {/* forelock */}
        <path
          d="M72 41c2-15 18-20 26-9-9 0-13 7-13 17-4-4-9-4-13-8Z"
          fill={MANE}
          stroke={INK}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* muzzle */}
        <path
          d="M110 62l26 8c12 12 8 36-12 38h-18c-6-14-4-34 4-46Z"
          fill={MUZZLE}
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* bridle noseband */}
        <path d="M104 63c-5 16-5 32 2 45" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
        <path d="M104 63c-5 16-5 32 2 45" fill="none" stroke={BRIDLE} strokeWidth="6" strokeLinecap="round" />

        <ellipse cx="131" cy="83" rx="3.6" ry="5.4" fill={INK} transform="rotate(-18 131 83)" />
        <circle cx="94" cy="86" r="6.5" fill={BLUSH} />
        <Eye pose={pose} />
        <Mouth pose={pose} />
      </g>

      {pose === 'puzzled' && (
        <text x="156" y="58" fontFamily="Bungee, sans-serif" fontSize="40" fill={MANE} stroke={INK} strokeWidth="2">
          ?
        </text>
      )}
      {pose === 'sleep' && (
        <g fontFamily="Bungee, sans-serif" fill={INK}>
          <text x="138" y="44" fontSize="22">z</text>
          <text x="156" y="26" fontSize="16">z</text>
        </g>
      )}
    </svg>
  )
}
