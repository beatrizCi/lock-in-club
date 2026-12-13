// In the order of the design. `width` is each photograph's own width, so that
// side by side they keep the proportions of the reference collage.
const PHOTOS = [
  { file: 'pilates-portrait', width: 261 },
  { file: 'studio-bike', width: 265 },
  { file: 'pink-activewear', width: 250 },
  { file: 'pilates-equipment', width: 258 },
  { file: 'pink-workout-outfit', width: 214 },
  { file: 'minimal-gym', width: 242 },
]

export const FitnessBanner = () => (
  <div aria-hidden="true" className="flex h-28 flex-none overflow-hidden @3xl:aspect-[1490/238] @3xl:h-auto @3xl:max-h-60 @3xl:min-h-[11.25rem]">
    {PHOTOS.map((p) => (
      <img key={p.file} src={`${import.meta.env.BASE_URL}images/fitness-journal/${p.file}.webp`} alt="" draggable={false}
        style={{ flexGrow: p.width }} className="h-full w-0 min-w-0 object-cover" />
    ))}
  </div>
)
