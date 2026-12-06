import { useId, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { SIDEBAR_SPRING } from '@/lib/motion/sidebar.js'

const OPTIONS = [
  { value: 'username', label: 'Nombre' },
  { value: 'genre', label: 'Género más escuchado' },
]

const TUCK_UNDER_PILL = -32

const NO_OVERSHOOT_SPRING = {
  type: 'spring',
  stiffness: SIDEBAR_SPRING.stiffness,
  mass: SIDEBAR_SPRING.mass,
  damping: 2 * Math.sqrt(SIDEBAR_SPRING.stiffness * SIDEBAR_SPRING.mass),
}

export default function PeopleFilterDrawer({ open, value, onChange }) {
  const reduce = useReducedMotion()
  const indicatorId = useId()
  const drawerRef = useRef(null)
  const transition = reduce ? { duration: 0 } : NO_OVERSHOOT_SPRING

  const revealDrawer = () => {
    drawerRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'instant' : 'smooth' })
  }

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="people-filter"
          ref={drawerRef}
          initial={{ width: 0, marginLeft: 0 }}
          animate={{ width: 'auto', marginLeft: TUCK_UNDER_PILL }}
          exit={{ width: 0, marginLeft: 0 }}
          transition={transition}
          onAnimationComplete={(definition) => {
            if (definition?.width === 'auto') revealDrawer()
          }}
          className="flex shrink-0 justify-end overflow-hidden rounded-full"
        >
          <fieldset className="SurfaceLight flex shrink-0 items-center gap-1 rounded-full py-1 pr-1 pl-10">
            <legend className="sr-only">Buscar personas por</legend>
            {OPTIONS.map((option) => {
              const checked = value === option.value

              return (
                <label
                  key={option.value}
                  className="TextMedium relative cursor-pointer rounded-full px-4 py-1.5 font-bold whitespace-nowrap has-focus-visible:outline-2 has-focus-visible:outline-ring"
                >
                  {checked ? (
                    <motion.span
                      layoutId={indicatorId}
                      transition={transition}
                      className="Plaster absolute inset-0 rounded-full"
                    />
                  ) : null}
                  <input
                    type="radio"
                    name="people-search-filter"
                    value={option.value}
                    checked={checked}
                    onChange={() => onChange(option.value)}
                    className="sr-only"
                  />
                  <span className={`relative ${checked ? 'text-primary-foreground' : 'text-foreground'}`}>
                    {option.label}
                  </span>
                </label>
              )
            })}
          </fieldset>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
