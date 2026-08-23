import type { TranslationKey } from "@/lib/i18n";

/**
 * How finished a profile is, and the one thing to do next.
 *
 * §2.5 asks the hint under the bar to name a single concrete action rather than
 * list what is missing. A list is a chore; one sentence is a next step. So the
 * order below is not arbitrary — it is the order in which these things actually
 * help someone get found, and the first gap in that order is what gets named.
 *
 * A photograph comes first because a profile without one is skipped. The pet
 * comes second because it is what this app is for. The rest fill in the person.
 */

export interface ProfileStep {
  done: boolean;
  /** The sentence shown under the bar when this is the first thing missing. */
  hint: TranslationKey;
}

export interface ProfileCompletion {
  percent: number;
  /** Null when everything is filled in — then the hint is replaced by praise. */
  next: TranslationKey | null;
}

export function profileCompletion(opts: {
  avatarUrl?: string | null;
  age?: number | null;
  city?: string | null;
  bio?: string | null;
  lifestyleTags?: string[] | null;
  lookingFor?: string[] | null;
  petName?: string | null;
  petPhotoUrl?: string | null;
}): ProfileCompletion {
  const steps: ProfileStep[] = [
    { done: Boolean(opts.avatarUrl), hint: "profile.stepPhoto" },
    { done: Boolean(opts.petName), hint: "profile.stepPet" },
    { done: Boolean(opts.petPhotoUrl), hint: "profile.stepPetPhoto" },
    { done: Boolean(opts.bio?.trim()), hint: "profile.stepBio" },
    { done: Boolean(opts.city?.trim()), hint: "profile.stepCity" },
    { done: opts.age != null, hint: "profile.stepAge" },
    { done: (opts.lifestyleTags?.length ?? 0) > 0, hint: "profile.stepTags" },
    { done: (opts.lookingFor?.length ?? 0) > 0, hint: "profile.stepLookingFor" },
  ];

  const done = steps.filter((s) => s.done).length;

  return {
    percent: Math.round((done / steps.length) * 100),
    next: steps.find((s) => !s.done)?.hint ?? null,
  };
}
