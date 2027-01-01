import { AREA_BY_ID, AREA_INDEX } from '../data';
import type { RegionId } from '../data/regions';
import type { ChecklistEntry } from '../types/game';

export const regionOf = (areaId: string): RegionId => AREA_BY_ID.get(areaId)!.region;

/** Skills you can learn in a region. One found in several regions is listed in each, with the same tick. */
export const skillsIn = (region: RegionId, skills: ChecklistEntry[]) =>
  skills.filter((e) => e.learnFrom?.some((l) => l.areas.some((a) => regionOf(a) === region)));

/** Skills an area offers, from the point in the story where the guide first suggests them. */
export const skillsAt = (areaId: string, skills: ChecklistEntry[]) =>
  skills.filter(
    (e) =>
      e.areaId === areaId ||
      (AREA_INDEX.get(areaId)! > AREA_INDEX.get(e.areaId)! && e.learnFrom?.some((l) => l.areas.includes(areaId))),
  );

/** "Mage Goo: Cedar Woods, Yraall Road", leaving out places still hidden. */
export function whereText(e: ChecklistEntry, region: RegionId, revealed: (areaId: string) => boolean): string {
  return (e.learnFrom ?? [])
    .map((l) => {
      const places = new Set(l.areas.filter((a) => regionOf(a) === region && revealed(a)).map((a) => AREA_BY_ID.get(a)!).map((a) => a.place ?? a.location));
      return places.size ? `${l.enemy}: ${[...places].join(', ')}` : '';
    })
    .filter(Boolean)
    .join('. ');
}
