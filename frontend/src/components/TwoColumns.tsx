import type { ReactNode } from 'react'

/** A thin rule with two columns under it; they stack on phones. */
export const TwoColumns = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 grid items-start gap-6 border-t border-[#dddcd6] pt-5 @3xl:grid-cols-2 @3xl:gap-10">{children}</div>
)
