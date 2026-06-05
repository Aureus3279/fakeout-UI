import { useReducedMotion } from 'framer-motion'

/**
 * Drop-in animated background (Google Flow / Veo export).
 *
 * USAGE — once you have the asset:
 *   1. Export from Flow as MP4 (preferred — far smaller than GIF).
 *   2. Save it to:  fakeout/public/hero-bg.mp4
 *      (optional poster still:  fakeout/public/hero-bg.jpg)
 *   3. That's it — this component already points at /hero-bg.mp4.
 *
 * Renders nothing distracting if the file is missing (just the light overlay),
 * and shows a static poster under prefers-reduced-motion.
 *
 * Props:
 *   - src / poster: override the asset paths
 *   - fixed: true → full-page parallax background (stays put while scrolling)
 *   - overlay: tailwind class for the readability wash (default light)
 */
export default function BackgroundMedia({
  src = '/hero-bg.mp4',
  webm = '/hero-bg.webm',
  poster = '/hero-bg.jpg',
  fixed = false,
  overlay = 'bg-base/55',
  fade = true,
  className = '',
}) {
  const reduce = useReducedMotion()
  const pos = fixed ? 'fixed' : 'absolute'

  return (
    <div className={`${pos} inset-0 -z-10 overflow-hidden ${className}`} aria-hidden="true">
      {reduce ? (
        <img src={poster} alt="" className="h-full w-full object-cover" />
      ) : (
        <video
          className="h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          poster={poster}
          preload="metadata"
        >
          <source src={webm} type="video/webm" />
          <source src={src} type="video/mp4" />
        </video>
      )}

      {/* readability wash so dark text stays legible on a light theme */}
      <div className={`absolute inset-0 ${overlay}`} />
      {fade && <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-base" />}
    </div>
  )
}
