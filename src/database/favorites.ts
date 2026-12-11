import { readJson, writeJson } from "./storage";

export type FavouritesRecord = {
  restaurants: string[];
  foods: string[];
};

const FAVOURITES_FILE = "gulbergfoodiz-favourites.json";
export const GUEST_KEY = "guest";

type Table = Record<string, FavouritesRecord>;

const empty = (): FavouritesRecord => ({ restaurants: [], foods: [] });

export async function loadFavourites(owner: string): Promise<FavouritesRecord> {
  const table = await readJson<Table>(FAVOURITES_FILE, {});
  return table[owner] ?? empty();
}

export async function saveFavourites(owner: string, record: FavouritesRecord) {
  const table = await readJson<Table>(FAVOURITES_FILE, {});
  table[owner] = record;
  await writeJson(FAVOURITES_FILE, table);
}

export async function deleteFavouritesFor(owner: string) {
  const table = await readJson<Table>(FAVOURITES_FILE, {});
  delete table[owner];
  await writeJson(FAVOURITES_FILE, table);
}
