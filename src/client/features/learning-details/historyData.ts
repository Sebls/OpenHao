export interface CharacterHistoryRecord {
  characters: string[];
  meaning?: string;
  forms: { unified_id: string; file: string; label: string; period?: string }[];
  origin?: { text: string; sources: { url: string; label: string }[] };
}

const entries = import.meta.glob<CharacterHistoryRecord>(
  "./history/*/entry.json",
  {
    eager: true,
    import: "default",
  },
);
export const historyByCharacter = new Map(
  Object.entries(entries).flatMap(([path, entry]) => {
    const directory = path.split("/").at(-2);
    return entry.characters.map(
      (character) =>
        [
          character,
          {
            ...entry,
            assetPath: `${import.meta.env.BASE_URL}hanzi-history/${directory}/`,
          },
        ] as const,
    );
  }),
);
