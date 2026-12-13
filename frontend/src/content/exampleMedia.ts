// Sample records so the shelf is not empty. Ratings are left blank on purpose:
// nobody has rated anything yet. Album art comes from Apple's catalogue, book
// covers from Open Library, and the posters in public/shelf are public domain.
import type { MediaItem } from '../api/types'

const apple = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/600x600bb.jpg`
const openLibrary = (path: string) => `https://covers.openlibrary.org/b/${path}-L.jpg`
const poster = (name: string) => `${import.meta.env.BASE_URL}shelf/${name}.jpg`

const base = { notes: '', favourite: false }

export const EXAMPLE_MEDIA: MediaItem[] = [
  { ...base, id: 'm-rumours', kind: 'music', title: 'Rumours', artist: 'Fleetwood Mac', year: 1977, label: 'Warner Bros.', link: 'https://music.apple.com/us/album/rumours/594061854',
    cover: apple('Music124/v4/4d/13/ba/4d13bac3-d3d5-7581-2c74-034219eadf2b/081227970949.jpg') },
  { ...base, id: 'b-friend', kind: 'book', title: 'My Brilliant Friend', author: 'Elena Ferrante', year: 2011, status: 'toRead', cover: openLibrary('isbn/9781609450786') },
  { ...base, id: 'f-kid', kind: 'film', title: 'The Kid', director: 'Charles Chaplin', year: 1921, status: 'toWatch', rating: null, cover: poster('kid') },
  { ...base, id: 'c-bruant', kind: 'concert', title: 'Aux Ambassadeurs', artist: 'Aristide Bruant', venue: 'Les Ambassadeurs', city: 'Paris', date: '', status: 'wishlist', cover: poster('bruant') },
  { ...base, id: 'm-love', kind: 'music', title: 'Love Deluxe', artist: 'Sade', year: 1992, label: 'Epic', link: 'https://music.apple.com/us/album/love-deluxe/158796559',
    cover: apple('Music125/v4/18/c8/d7/18c8d7bc-8491-09e6-df0d-6e0a83ead680/mzi.wsikzifg.jpg') },
  { ...base, id: 'b-kids', kind: 'book', title: 'Just Kids', author: 'Patti Smith', year: 2010, status: 'toRead', cover: openLibrary('id/6671097') },
  { ...base, id: 'f-caligari', kind: 'film', title: 'Das Cabinet des Dr. Caligari', director: 'Robert Wiene', year: 1920, status: 'toWatch', rating: null, cover: poster('caligari') },
  { ...base, id: 'c-avril', kind: 'concert', title: 'Jardin de Paris', artist: 'Jane Avril', venue: 'Jardin de Paris', city: 'Paris', date: '', status: 'wishlist', cover: poster('avril') },
  { ...base, id: 'm-africa', kind: 'music', title: 'África Brasil', artist: 'Jorge Ben Jor', year: 1976, label: 'Philips', link: 'https://music.apple.com/us/album/africa-brasil/1444050820',
    cover: apple('Music125/v4/fe/8f/08/fe8f0815-5573-0fd9-bc5d-3d6a69841d97/07UMGIM12579.rgb.jpg') },
  { ...base, id: 'b-estrela', kind: 'book', title: 'A hora da estrela', author: 'Clarice Lispector', year: 1977, status: 'toRead', cover: openLibrary('id/650866') },
  { ...base, id: 'f-metropolis', kind: 'film', title: 'Metropolis', director: 'Fritz Lang', year: 1927, status: 'toWatch', rating: null, cover: poster('metropolis') },
  { ...base, id: 'm-vespertine', kind: 'music', title: 'Vespertine', artist: 'Björk', year: 2001, label: 'One Little Indian', link: 'https://music.apple.com/us/album/vespertine/20920260',
    cover: apple('Music116/v4/32/d6/28/32d62861-0e24-2111-d3ed-3b54f23083d5/081227607265.jpg') },
  { ...base, id: 'c-divan', kind: 'concert', title: 'Le Divan japonais', artist: 'Yvette Guilbert', venue: 'Le Divan japonais', city: 'Paris', date: '', status: 'wishlist', cover: poster('divan') },
  { ...base, id: 'b-belljar', kind: 'book', title: 'The Bell Jar', author: 'Sylvia Plath', year: 1963, status: 'toRead', cover: openLibrary('id/8477115') },
  { ...base, id: 'm-charm', kind: 'music', title: 'Charm', artist: 'Clairo', year: 2024, label: '', link: 'https://music.apple.com/us/album/charm/1742301413',
    cover: apple('Music211/v4/f7/8c/19/f78c1951-ced5-fea6-251b-50914d96fd62/00196922948305_Cover.jpg') },
]
