/** A photograph taped into a diary. The frame and tape are part of the supplied picture. */
export const PolaroidImage = ({ src, className = '' }: { src: string; className?: string }) => (
  <img src={src} alt="" draggable={false} className={`block w-full max-w-60 mix-blend-multiply drop-shadow-[0_6px_10px_rgb(90_70_60/.12)] ${className}`} />
)
