import type { CoverId } from '../content/catalog'

const GRADIENTS: Record<CoverId, string> = {
  sky: 'linear-gradient(#24549a, #9dbbd8)',
  dusk: 'linear-gradient(#2b2450, #d49aa8)',
  meadow: 'linear-gradient(#2f5d3f, #b4cd93)',
}

export function Cover({ cover, image, className = 'h-36' }: { cover: CoverId | 'custom'; image?: string | null; className?: string }) {
  if (cover === 'custom' && image) return <img src={image} alt="" className={`w-full rounded-xl object-cover ${className}`} />
  // Older saved covers that no longer exist fall back to the sky.
  return <div aria-hidden="true" className={`w-full rounded-xl ${className}`} style={{ background: GRADIENTS[cover as CoverId] ?? GRADIENTS.sky }} />
}
