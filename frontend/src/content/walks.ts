// The walking gallery. All six photographs are public domain or CC0, from
// Wikimedia Commons; `source` is each picture's page there.
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`

export const WALKS = [
  { id: 'morning', source: commons('The road will bring you through the fog. - Flickr - simon berger.jpg') },
  { id: 'city', source: commons('West side of Sixth Street south of St. Charles Street. Pedestrians passing the F.W. Woolworth Company store at 413 N. Sixth Street and the Strand Theater box office.jpg') },
  { id: 'nature', source: commons('Hiking on a rocky forest trail (Unsplash).jpg') },
  { id: 'treadmill', source: commons('Treadmills.webp') },
  { id: 'evening', source: commons('Walking Silhouette (Unsplash).jpg') },
  { id: 'music', source: commons('Music Headphones (Unsplash).jpg') },
] as const

export type Walk = (typeof WALKS)[number]
