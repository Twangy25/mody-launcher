// Временный список игр с сайта (цвета обложек-заглушек).
// Позже заменим на games.json с правилами установки.
const GAMES: { name: string; gradient: string }[] = [
  { name: 'Cyberpunk 2077',              gradient: 'linear-gradient(135deg, #0e3a47, #07151a)' },
  { name: 'The Elder Scrolls V: Skyrim', gradient: 'linear-gradient(135deg, #064e3b, #022c22)' },
  { name: 'Minecraft',                   gradient: 'linear-gradient(135deg, #4c1d95, #2e1065)' },
  { name: 'S.T.A.L.K.E.R. 2',            gradient: 'linear-gradient(135deg, #450a0a, #1a0505)' },
  { name: "Baldur's Gate 3",             gradient: 'linear-gradient(135deg, #854d0e, #422006)' },
  { name: 'The Witcher 3',               gradient: 'linear-gradient(135deg, #1e3a8a, #172554)' },
  { name: 'Rimworld',                    gradient: 'linear-gradient(135deg, #9a3412, #431407)' },
  { name: 'HOI 4',                       gradient: 'linear-gradient(135deg, #3f3f46, #18181b)' },
  { name: 'Factorio',                    gradient: 'linear-gradient(135deg, #a16207, #422006)' },
];

const DEFAULT_GRADIENT = 'linear-gradient(135deg, #1e293b, #0f172a)';

export function gameGradient(name: string | null | undefined): string {
  return GAMES.find((g) => g.name === name)?.gradient ?? DEFAULT_GRADIENT;
}

// Позиция игры в списке (для порядка групп); неизвестные игры идут в конце
export function gameIndex(name: string | null | undefined): number {
  const i = GAMES.findIndex((g) => g.name === name);
  return i === -1 ? 1000 : i;
}
