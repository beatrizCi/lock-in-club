import type { ReactNode } from 'react'

/** The frame every cover sits in, so all the shelves match. */
export const ShelfCover = ({ children }: { children: ReactNode }) => (
  <span className="relative block h-[134px] w-24 overflow-hidden rounded-md bg-ink shadow-[0_8px_18px_rgb(20_25_45/.28)] @3xl:h-[175px] @3xl:w-[125px]">
    {children}
  </span>
)
