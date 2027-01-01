import { AREA_INDEX } from '../data';
import type { Build, BuildStep } from '../data/party';

/** The advice that applies where you are now: the latest step you've reached, or the first. */
export function currentStep(build: Build, areaId: string | undefined): BuildStep {
  const here = (areaId && AREA_INDEX.get(areaId)) || 0;
  return build.steps.findLast((s) => AREA_INDEX.get(s.from)! <= here) ?? build.steps[0];
}
