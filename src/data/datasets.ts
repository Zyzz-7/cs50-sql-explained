// Teaching datasets. Our own, so nothing here gives away a CS50 problem set.
// movies: real films; "genre" is one main genre picked for teaching, "minutes" the usual theatrical runtime.
export type Movie = { id: number; title: string; year: number; director: string; genre: string; country: string; minutes: number };

export const MOVIES: Movie[] = [
  { id: 1, title: "Spirited Away", year: 2001, director: "Hayao Miyazaki", genre: "Animation", country: "Japan", minutes: 125 },
  { id: 2, title: "Princess Mononoke", year: 1997, director: "Hayao Miyazaki", genre: "Animation", country: "Japan", minutes: 134 },
  { id: 3, title: "My Neighbor Totoro", year: 1988, director: "Hayao Miyazaki", genre: "Animation", country: "Japan", minutes: 86 },
  { id: 4, title: "Howl's Moving Castle", year: 2004, director: "Hayao Miyazaki", genre: "Animation", country: "Japan", minutes: 119 },
  { id: 5, title: "Your Name", year: 2016, director: "Makoto Shinkai", genre: "Animation", country: "Japan", minutes: 106 },
  { id: 6, title: "Toy Story", year: 1995, director: "John Lasseter", genre: "Animation", country: "USA", minutes: 81 },
  { id: 7, title: "Up", year: 2009, director: "Pete Docter", genre: "Animation", country: "USA", minutes: 96 },
  { id: 8, title: "Inside Out", year: 2015, director: "Pete Docter", genre: "Animation", country: "USA", minutes: 95 },
  { id: 9, title: "Coco", year: 2017, director: "Lee Unkrich", genre: "Animation", country: "USA", minutes: 105 },
  { id: 10, title: "Ratatouille", year: 2007, director: "Brad Bird", genre: "Animation", country: "USA", minutes: 111 },
  { id: 11, title: "Inception", year: 2010, director: "Christopher Nolan", genre: "Sci-Fi", country: "USA", minutes: 148 },
  { id: 12, title: "Interstellar", year: 2014, director: "Christopher Nolan", genre: "Sci-Fi", country: "USA", minutes: 169 },
  { id: 13, title: "The Dark Knight", year: 2008, director: "Christopher Nolan", genre: "Action", country: "USA", minutes: 152 },
  { id: 14, title: "Oppenheimer", year: 2023, director: "Christopher Nolan", genre: "Drama", country: "USA", minutes: 180 },
  { id: 15, title: "Jurassic Park", year: 1993, director: "Steven Spielberg", genre: "Adventure", country: "USA", minutes: 127 },
  { id: 16, title: "Jaws", year: 1975, director: "Steven Spielberg", genre: "Thriller", country: "USA", minutes: 124 },
  { id: 17, title: "Parasite", year: 2019, director: "Bong Joon Ho", genre: "Thriller", country: "South Korea", minutes: 132 },
  { id: 18, title: "Amélie", year: 2001, director: "Jean-Pierre Jeunet", genre: "Comedy", country: "France", minutes: 122 },
  { id: 19, title: "The Matrix", year: 1999, director: "The Wachowskis", genre: "Sci-Fi", country: "USA", minutes: 136 },
  { id: 20, title: "Back to the Future", year: 1985, director: "Robert Zemeckis", genre: "Sci-Fi", country: "USA", minutes: 116 },
  { id: 21, title: "Get Out", year: 2017, director: "Jordan Peele", genre: "Horror", country: "USA", minutes: 104 },
  { id: 22, title: "Whiplash", year: 2014, director: "Damien Chazelle", genre: "Drama", country: "USA", minutes: 106 },
  { id: 23, title: "La La Land", year: 2016, director: "Damien Chazelle", genre: "Musical", country: "USA", minutes: 128 },
  { id: 24, title: "Pan's Labyrinth", year: 2006, director: "Guillermo del Toro", genre: "Fantasy", country: "Mexico", minutes: 118 },
  { id: 25, title: "Mad Max: Fury Road", year: 2015, director: "George Miller", genre: "Action", country: "Australia", minutes: 120 },
  { id: 26, title: "Persepolis", year: 2007, director: "Marjane Satrapi", genre: "Animation", country: "France", minutes: 96 },
];
export const MOVIE_COLS = ["id", "title", "year", "director", "genre", "country", "minutes"] as const;

// cats: a made-up cat café, for the practice mission.
export type Cat = { id: number; name: string; breed: string; color: string; age: number; adopted: string };
export const CATS: Cat[] = [
  { id: 1, name: "Biscuit", breed: "Tabby", color: "orange", age: 2, adopted: "no" },
  { id: 2, name: "Noodle", breed: "Siamese", color: "cream", age: 4, adopted: "yes" },
  { id: 3, name: "Pixel", breed: "Bombay", color: "black", age: 1, adopted: "no" },
  { id: 4, name: "Mochi", breed: "Ragdoll", color: "white", age: 3, adopted: "no" },
  { id: 5, name: "Waffles", breed: "Tabby", color: "orange", age: 6, adopted: "yes" },
  { id: 6, name: "Sushi", breed: "Siamese", color: "cream", age: 2, adopted: "no" },
  { id: 7, name: "Gizmo", breed: "Maine Coon", color: "brown", age: 5, adopted: "no" },
  { id: 8, name: "Luna", breed: "Bombay", color: "black", age: 7, adopted: "yes" },
  { id: 9, name: "Pumpkin", breed: "Tabby", color: "orange", age: 1, adopted: "no" },
  { id: 10, name: "Clementine", breed: "Persian", color: "white", age: 9, adopted: "no" },
  { id: 11, name: "Byte", breed: "Sphynx", color: "pink", age: 3, adopted: "yes" },
  { id: 12, name: "Toast", breed: "Maine Coon", color: "orange", age: 4, adopted: "no" },
  { id: 13, name: "Shadow", breed: "Bombay", color: "black", age: 2, adopted: "no" },
  { id: 14, name: "Marble", breed: "Ragdoll", color: "grey", age: 8, adopted: "yes" },
  { id: 15, name: "Dumpling", breed: "Persian", color: "white", age: 1, adopted: "no" },
  { id: 16, name: "Ziggy", breed: "Siamese", color: "cream", age: 6, adopted: "no" },
];

const q = (v: string | number) => (typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);
export const MOVIES_SQL = `
CREATE TABLE "movies" ("id" INTEGER PRIMARY KEY, "title" TEXT, "year" INTEGER, "director" TEXT, "genre" TEXT, "country" TEXT, "minutes" INTEGER);
${MOVIES.map((m) => `INSERT INTO "movies" VALUES (${[m.id, m.title, m.year, m.director, m.genre, m.country, m.minutes].map(q).join(", ")});`).join("\n")}
`;
export const CATS_SQL = `
CREATE TABLE "cats" ("id" INTEGER PRIMARY KEY, "name" TEXT, "breed" TEXT, "color" TEXT, "age" INTEGER, "adopted" TEXT);
${CATS.map((c) => `INSERT INTO "cats" VALUES (${[c.id, c.name, c.breed, c.color, c.age, c.adopted].map(q).join(", ")});`).join("\n")}
`;
