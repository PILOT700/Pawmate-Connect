import type { TranslationKey } from "@/lib/i18n";
import { lifestyleTagKey } from "@/lib/lifestyle-tags";

/**
 * What to say first, based on something these two actually share.
 *
 * §2.4 asks the empty chat to name a concrete trait of this pair rather than
 * offer a general tip. "Break the ice!" is what an app says when it knows
 * nothing about you; this screen has both profiles, so it can do better.
 *
 * Ordered by how much conversation each opener invites. A shared habit is best
 * because it asks for a story. A shared species is a fact you can ask about.
 * The pet's name is the floor — always there, never generic, because a name is
 * not a category.
 */

export interface ChatOpener {
  key: TranslationKey;
  /**
   * Plain values — a pet's name. Substituted as they are.
   *
   * `name` is carried but no wording uses it: a Russian sentence would need it
   * declined ("Спросите Марину"), and a template cannot decline. The person's
   * name is in the chat header two lines above anyway.
   */
  vars: Record<string, string>;
  /**
   * Values that are themselves dictionary keys and have to be translated before
   * substitution. Kept apart from `vars` on purpose: passing one of these
   * through untranslated renders "lifestyle.nightOwl" to the reader, which is a
   * bug this codebase has shipped once already.
   */
  keyVars: Record<string, TranslationKey>;
}

export function chatOpener(opts: {
  myLifestyle: string[];
  theirLifestyle: string[];
  myPetSpecies?: string | null;
  theirPetSpecies?: string | null;
  theirName: string;
  theirPetName?: string | null;
}): ChatOpener | null {
  const { theirName, theirPetName } = opts;

  // A habit both people ticked. Only tags this build knows how to say out loud
  // qualify — an unrecognised one would appear in whatever language it was
  // stored in, which is the failure this whole system exists to prevent.
  const shared = opts.theirLifestyle.find(
    (tag) => opts.myLifestyle.includes(tag) && lifestyleTagKey(tag),
  );
  if (shared) {
    return {
      key: "chat.openerLifestyle",
      vars: { name: theirName },
      keyVars: { trait: lifestyleTagKey(shared)! },
    };
  }

  // The same kind of animal at home.
  if (opts.myPetSpecies && opts.theirPetSpecies && opts.myPetSpecies === opts.theirPetSpecies) {
    return {
      key: "chat.openerSpecies",
      vars: { name: theirName },
      keyVars: { species: `species.${opts.theirPetSpecies}` as TranslationKey },
    };
  }

  if (theirPetName) {
    return {
      key: "chat.openerPet",
      vars: { pet: theirPetName, name: theirName },
      keyVars: {},
    };
  }

  // Nothing shared and no pet on file. Better to say nothing than to invent a
  // common interest, so the caller falls back to a plain greeting.
  return null;
}
