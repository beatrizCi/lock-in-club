import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** The centred text under a shelf. `id` restarts the fade when the selection changes. */
export function ShelfDetails({ id, label, heading, line, children }: { id: string; label: string; heading: string; line: string; children?: ReactNode }) {
  return (
    <motion.div key={id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="text-center">
      <p className="label m-0 !font-normal !tracking-[.22em]">{label}</p>
      <h2 className="m-0 mt-1 text-base">{heading}</h2>
      <p className="m-0 mt-0.5 text-[.76rem] text-muted">{line}</p>
      {children}
    </motion.div>
  )
}
