import { AREA_INDEX } from '../data';
import type { Build, BuildStep } from '../data/party';
import type { MasterId } from '../types/game';

/** The advice that applies where you are now: the latest step you've reached, or the first. */
export function currentStep(build: Build, areaId: string | undefined): BuildStep {
  const here = (areaId && AREA_INDEX.get(areaId)) || 0;
  return build.steps.findLast((s) => AREA_INDEX.get(s.from)! <= here) ?? build.steps[0];
}

/** The best master where you are now: null for none, undefined while there is nothing to say yet. */
export function recommendedMaster(build: Build, areaId: string | undefined): MasterId | null | undefined {
  const upTo = build.steps.indexOf(currentStep(build, areaId));
  return build.steps.slice(0, upTo + 1).findLast((s) => s.master !== undefined)?.master;
}

/** Whether someone has left the party by this point in the story. */
export const hasLeft = (c: { leavesAfter?: string }, areaId: string | undefined) =>
  !!c.leavesAfter && !!areaId && (AREA_INDEX.get(areaId) ?? 0) > AREA_INDEX.get(c.leavesAfter)!;
