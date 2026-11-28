// Deterministic gem-match rules. AI never decides; it may only narrate.
import { SIGNS } from './vedic-calc';

export const SIGN_LORD: Record<string, string> = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon', Leo: 'Sun', Virgo: 'Mercury',
  Libra: 'Venus', Scorpio: 'Mars', Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

export const PLANET_GEM: Record<string, string> = {
  Sun: 'ruby', Moon: 'pearl', Mars: 'red-coral', Mercury: 'emerald', Jupiter: 'yellow-sapphire',
  Venus: 'diamond', Saturn: 'blue-sapphire', Rahu: 'hessonite', Ketu: 'cats-eye',
};

export interface MatchPick { planet: string; gemSlug: string; role: 'primary' | 'support' | 'avoid' | 'consult'; reason: string; houses: number[] }

export function lordsByHouse(lagnaSign: string): Record<number, string> {
  const li = SIGNS.indexOf(lagnaSign as any);
  const out: Record<number, string> = {};
  for (let h = 1; h <= 12; h++) out[h] = SIGN_LORD[SIGNS[(li + h - 1) % 12]];
  return out;
}

const ORD = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

export function matchGems(lagnaSign: string, planets: { planet: string; house: number; dignity?: string[] }[]): MatchPick[] {
  const lords = lordsByHouse(lagnaSign);
  const ruled: Record<string, number[]> = {};
  for (let h = 1; h <= 12; h++) (ruled[lords[h]] ||= []).push(h);
  const lagnaLord = lords[1];
  const picks: MatchPick[] = [];
  const posOf = (p: string) => planets.find((x) => x.planet === p);

  const lp = posOf(lagnaLord);
  picks.push({
    planet: lagnaLord, gemSlug: PLANET_GEM[lagnaLord], role: 'primary', houses: ruled[lagnaLord],
    reason: `${lagnaLord} rules your ${lagnaSign} rising (the 1st house) and sits in your ${lp ? ORD(lp.house) + ' house' : 'chart'}. The lagna lord is the planet most aligned with you, so its stone is the safest to strengthen.`,
  });

  const trikona = [5, 9]
    .map((h) => ({ h, p: lords[h] }))
    .filter((x) => x.p !== lagnaLord)
    .filter((x, i, a) => a.findIndex((y) => y.p === x.p) === i);
  for (const t of trikona) {
    picks.push({
      planet: t.p, gemSlug: PLANET_GEM[t.p], role: 'support', houses: ruled[t.p],
      reason: `${t.p} rules your ${ORD(t.h)} house, a trine of fortune and merit. It supports the lagna lord and is traditionally a harmonious second stone.`,
    });
  }

  const dust = [6, 8, 12]
    .map((h) => ({ h, p: lords[h] }))
    .filter((x) => x.p !== lagnaLord && !trikona.some((t) => t.p === x.p) && !(ruled[x.p] || []).some((h) => [1, 5, 9].includes(h)))
    .filter((x, i, a) => a.findIndex((y) => y.p === x.p) === i);
  for (const d of dust) {
    picks.push({
      planet: d.p, gemSlug: PLANET_GEM[d.p], role: 'avoid', houses: ruled[d.p],
      reason: `${d.p} rules your ${ORD(d.h)} house, a house of struggle or loss. Strengthening it with a gem can amplify those themes, so we suggest avoiding ${d.p}'s stone.`,
    });
  }

  for (const n of ['Rahu', 'Ketu']) {
    picks.push({
      planet: n, gemSlug: PLANET_GEM[n], role: 'consult', houses: [],
      reason: `${n}'s stone is powerful and unpredictable. We only recommend it after a one-to-one consultation with an astrologer.`,
    });
  }
  return picks;
}

export function minCarat(weightKg: number, per10kg: number) {
  return Math.round(Math.max(0.5, (weightKg / 10) * per10kg) * 100) / 100;
}
