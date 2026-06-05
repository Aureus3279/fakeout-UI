import { motion, useReducedMotion } from 'framer-motion'

/**
 * Scroll-reveal wrapper. Fades + rises into view once.
 * Respects prefers-reduced-motion (renders static).
 *
 * props:
 *  - as: motion element tag (default 'div')
 *  - delay: stagger delay in seconds
 *  - y: starting offset
 *  - amount: how much must be visible to trigger (0-1)
 */
export default function Reveal({
  children,
  as = 'div',
  delay = 0,
  y = 28,
  amount = 0.3,
  className = '',
  ...rest
}) {
  const reduce = useReducedMotion()
  const M = motion[as] || motion.div

  if (reduce) {
    const Tag = as
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    )
  }

  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </M>
  )
}

/** Container that staggers its <Reveal> / motion children. */
export function RevealGroup({ children, className = '', stagger = 0.09, amount = 0.2 }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  )
}

export const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}
