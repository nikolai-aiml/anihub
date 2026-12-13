import type { AnimeListItem } from "../types";

interface PosterReplacement {
  original: string;
  large: string;
  fallback?: string;
}

// Substitute only the stock catalog URLs so posters edited in admin take priority.
const replacements = new Map<string, PosterReplacement>([
  ["5 Centimeters per Second", {
    original: "https://cdn.myanimelist.net/images/anime/1410/112994.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1410/112994l.jpg",
  }],
  ["A Silent Voice", {
    original: "https://cdn.myanimelist.net/images/anime/1122/96435.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1122/96435l.jpg",
  }],
  ["Attack on Titan: The Final Season", {
    original: "https://cdn.myanimelist.net/images/anime/1000/110531.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1000/110531l.jpg",
  }],
  ["Bleach", {
    original: "https://cdn.myanimelist.net/images/anime/3/40451.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1541/147774l.jpg",
  }],
  ["Bleach: Thousand-Year Blood War", {
    original: "https://cdn.myanimelist.net/images/anime/3/40451.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1908/135431l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1908/135431.jpg",
  }],
  ["Bungo Stray Dogs", {
    original: "https://cdn.myanimelist.net/images/anime/3/79409.jpg",
    large: "https://cdn.myanimelist.net/images/anime/3/79409l.jpg",
  }],
  ["Chainsaw Man", {
    original: "https://cdn.myanimelist.net/images/anime/1806/126216.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1806/126216l.jpg",
  }],
  ["Code Geass", {
    original: "https://cdn.myanimelist.net/images/anime/5/50331.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1032/135088l.jpg",
  }],
  ["Cowboy Bebop", {
    original: "https://cdn.myanimelist.net/images/anime/4/19644.jpg",
    large: "https://cdn.myanimelist.net/images/anime/4/19644l.jpg",
  }],
  ["Death Note", {
    original: "https://cdn.myanimelist.net/images/anime/9/9453l.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1079/138100l.jpg",
  }],
  ["Demon Slayer", {
    original: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1286/99889l.jpg",
  }],
  ["Demon Slayer: Hashira Training Arc", {
    original: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1565/142711l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1565/142711.jpg",
  }],
  ["Demon Slayer: Mugen Train", {
    original: "https://cdn.myanimelist.net/images/anime/1704/106947.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1704/106947l.jpg",
  }],
  ["Frieren: Beyond Journey's End", {
    original: "https://cdn.myanimelist.net/images/anime/1015/138006.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1015/138006l.jpg",
  }],
  ["Fullmetal Alchemist: Brotherhood", {
    original: "https://cdn.myanimelist.net/images/anime/1208/94745.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1208/94745l.jpg",
  }],
  ["Ghost in the Shell", {
    original: "https://cdn.myanimelist.net/images/anime/10/82594.jpg",
    large: "https://cdn.myanimelist.net/images/anime/10/82594l.jpg",
  }],
  ["Gintama", {
    original: "https://cdn.myanimelist.net/images/anime/10/73274.jpg",
    large: "https://cdn.myanimelist.net/images/anime/10/73274l.jpg",
  }],
  ["Haikyuu!!", {
    original: "https://cdn.myanimelist.net/images/anime/7/76014.jpg",
    large: "https://cdn.myanimelist.net/images/anime/7/76014l.jpg",
  }],
  ["Horimiya", {
    original: "https://cdn.myanimelist.net/images/anime/1695/111486.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1695/111486l.jpg",
  }],
  ["Howl's Moving Castle", {
    original: "https://cdn.myanimelist.net/images/anime/5/75810.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1470/138723l.jpg",
  }],
  ["Hunter x Hunter", {
    original: "https://cdn.myanimelist.net/images/anime/11/33657.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1337/99013l.jpg",
  }],
  ["Jujutsu Kaisen", {
    original: "https://cdn.myanimelist.net/images/anime/1171/109222.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1171/109222l.jpg",
  }],
  ["Jujutsu Kaisen 0", {
    original: "https://avatars.mds.yandex.net/i?id=93e61b4b1177215234075cf9307ad08d076d115f-5305509-images-thumbs&n=13",
    large: "https://cdn.myanimelist.net/images/anime/1121/119044l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1121/119044.jpg",
  }],
  ["Kaguya-sama: Love is War", {
    original: "https://cdn.myanimelist.net/images/anime/1295/106551.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1295/106551l.jpg",
  }],
  ["KonoSuba", {
    original: "https://cdn.myanimelist.net/images/anime/8/77831.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1895/142748l.jpg",
  }],
  ["Mob Psycho 100", {
    original: "https://cdn.myanimelist.net/images/anime/8/80356.jpg",
    large: "https://cdn.myanimelist.net/images/anime/8/80356l.jpg",
  }],
  ["Mob Psycho 100 III", {
    original: "https://cdn.myanimelist.net/images/anime/8/80356.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1228/125011l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1228/125011.jpg",
  }],
  ["Monster", {
    original: "https://cdn.myanimelist.net/images/anime/10/18793.jpg",
    large: "https://cdn.myanimelist.net/images/anime/10/18793l.jpg",
  }],
  ["Mushoku Tensei", {
    original: "https://cdn.myanimelist.net/images/anime/1530/117776.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1530/117776l.jpg",
  }],
  ["My Hero Academia", {
    original: "https://cdn.myanimelist.net/images/anime/10/78745.jpg",
    large: "https://cdn.myanimelist.net/images/anime/10/78745l.jpg",
  }],
  ["My Hero Academia Season 7", {
    original: "https://cdn.myanimelist.net/images/anime/10/78745.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1573/157212l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1573/157212.jpg",
  }],
  ["My Neighbor Totoro", {
    original: "https://cdn.myanimelist.net/images/anime/4/75923.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1110/147278l.jpg",
  }],
  ["Naruto", {
    original: "https://cdn.myanimelist.net/images/anime/13/17405.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1141/142503l.jpg",
  }],
  ["Neon Genesis Evangelion", {
    original: "https://cdn.myanimelist.net/images/anime/1314/108941.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1314/108941l.jpg",
  }],
  ["One Piece", {
    original: "https://cdn.myanimelist.net/images/anime/6/73245.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1244/138851l.jpg",
  }],
  ["One Punch Man", {
    original: "https://cdn.myanimelist.net/images/anime/12/76049.jpg",
    large: "https://cdn.myanimelist.net/images/anime/12/76049l.jpg",
  }],
  ["Overlord", {
    original: "https://cdn.myanimelist.net/images/anime/7/88019.jpg",
    large: "https://cdn.myanimelist.net/images/anime/7/88019l.jpg",
  }],
  ["Parasyte", {
    original: "https://cdn.myanimelist.net/images/anime/3/73178.jpg",
    large: "https://cdn.myanimelist.net/images/anime/3/73178l.jpg",
  }],
  ["Princess Mononoke", {
    original: "https://cdn.myanimelist.net/images/anime/7/75919.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1355/147277l.jpg",
  }],
  ["Psycho-Pass", {
    original: "https://cdn.myanimelist.net/images/anime/1314/108941.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1314/142015l.jpg",
    fallback: "https://cdn.myanimelist.net/images/anime/1314/142015.jpg",
  }],
  ["Re:Zero", {
    original: "https://cdn.myanimelist.net/images/anime/1522/128039.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1522/128039l.jpg",
  }],
  ["Spirited Away", {
    original: "https://cdn.myanimelist.net/images/anime/6/79597.jpg",
    large: "https://cdn.myanimelist.net/images/anime/6/79597l.jpg",
  }],
  ["Steins;Gate", {
    original: "https://cdn.myanimelist.net/images/anime/5/73199.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1935/127974l.jpg",
  }],
  ["Sword Art Online", {
    original: "https://cdn.myanimelist.net/images/anime/11/39717.jpg",
    large: "https://cdn.myanimelist.net/images/anime/11/39717l.jpg",
  }],
  ["The Garden of Words", {
    original: "https://cdn.myanimelist.net/images/anime/6/49237.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1597/112995l.jpg",
  }],
  ["Tokyo Ghoul", {
    original: "https://cdn.myanimelist.net/images/anime/5/64449.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1498/134443l.jpg",
  }],
  ["Vinland Saga", {
    original: "https://cdn.myanimelist.net/images/anime/1500/103005.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1500/103005l.jpg",
  }],
  ["Your Lie in April", {
    original: "https://cdn.myanimelist.net/images/anime/3/67177.jpg",
    large: "https://cdn.myanimelist.net/images/anime/1405/143284l.jpg",
  }],
  ["Your Name", {
    original: "https://cdn.myanimelist.net/images/anime/5/87048.jpg",
    large: "https://cdn.myanimelist.net/images/anime/5/87048l.jpg",
  }],
]);

export function animePosterSources(anime: Pick<AnimeListItem, "title_en" | "poster_url">): string[] {
  const replacement = anime.title_en ? replacements.get(anime.title_en) : undefined;
  if (replacement && (!anime.poster_url || anime.poster_url === replacement.original)) {
    return [replacement.large, replacement.fallback ?? replacement.original];
  }
  return anime.poster_url ? [anime.poster_url] : [];
}
