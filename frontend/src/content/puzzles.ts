// Pictures live in public/play. All come from Wikimedia Commons; the licence and
// author are shown once a puzzle is solved (required for the CC BY photos).
// x, y and width pick the detail that is shown, as fractions of the picture.
export const PUZZLES = [
  { id: "mona-lisa", category: "art", x: 0.45, y: 0.31, width: 0.17, answers: ["mona lisa", "monalisa", "gioconda", "la joconde"],
    artist: "Leonardo da Vinci", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg" },
  { id: "pearl-earring", category: "art", x: 0.61, y: 0.545, width: 0.2, answers: ["girl with a pearl earring", "pearl earring", "moça com brinco de pérola", "moça com o brinco de pérola", "menina do brinco de pérola"],
    artist: "Johannes Vermeer", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg" },
  { id: "starry-night", category: "art", x: 0.38, y: 0.21, width: 0.3, answers: ["starry night over the rhone", "starry night", "noite estrelada sobre o ródano", "noite estrelada"],
    artist: "Vincent van Gogh", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg" },
  { id: "venus", category: "art", x: 0.5, y: 0.79, width: 0.2, answers: ["birth of venus", "nascimento de vênus", "nascimento da vênus"],
    artist: "Sandro Botticelli", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_046.jpg" },
  { id: "great-wave", category: "art", x: 0.3, y: 0.25, width: 0.24, answers: ["great wave off kanagawa", "great wave", "grande onda de kanagawa", "grande onda"],
    artist: "Katsushika Hokusai", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Tsunami_by_hokusai_19th_century.jpg" },
  { id: "paris", category: "city", x: 0.5, y: 0.55, width: 0.22, answers: ["paris"],
    artist: "Benh LIEU SONG", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Tour_Eiffel_Wikimedia_Commons.jpg" },
  { id: "rome", category: "city", x: 0.43, y: 0.4, width: 0.2, answers: ["rome", "roma"],
    artist: "Wilfredo Rodríguez (Wilfredor)", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Colosseum_of_Rome_and_Roman_forum.jpg" },
  { id: "rio", category: "city", x: 0.17, y: 0.245, width: 0.22, answers: ["rio de janeiro", "rio"],
    artist: "Arne Müseler", license: "CC BY-SA 3.0 de", source: "https://commons.wikimedia.org/wiki/File:Christ_the_Redeemer_-_Cristo_Redentor.jpg" },
  { id: "london", category: "city", x: 0.35, y: 0.54, width: 0.22, answers: ["london", "londres"],
    artist: "Julian Herzog (Website)", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Big_Ben_Elizabeth_Tower_London_2023_01.jpg" },
  { id: "sydney", category: "city", x: 0.36, y: 0.65, width: 0.2, answers: ["sydney", "sidney"],
    artist: "Bernard Spragg. NZ from Christchurch, New Zealand", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Sydney_Opera_House._(50729318547).jpg" },
  { id: "carmen", category: "opera", x: 0.62, y: 0.53, width: 0.3, answers: ["carmen"],
    artist: "Prudent-Louis Leray (1820-1879); Restored by Adam Cuerden", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Prudent-Louis_Leray_-_Poster_for_the_premi%C3%A8re_of_Georges_Bizet%27s_Carmen.jpg" },
  { id: "tosca", category: "opera", x: 0.52, y: 0.17, width: 0.3, answers: ["tosca"],
    artist: "Adolfo Hohenstein", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Tosca_(1899).jpg" },
  { id: "turandot", category: "opera", x: 0.45, y: 0.19, width: 0.25, answers: ["turandot"],
    artist: "Leopoldo Metlicovitz", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Poster_Turandot.jpg" },
  { id: "aida", category: "opera", x: 0.5, y: 0.55, width: 0.2, answers: ["aida", "aída"],
    artist: "The Otis Lithograph Co, Cleveland and New York", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Aida_poster_colors_fixed.jpg" },
] as const

export type Puzzle = (typeof PUZZLES)[number]
export type PuzzleCategory = Puzzle['category']
