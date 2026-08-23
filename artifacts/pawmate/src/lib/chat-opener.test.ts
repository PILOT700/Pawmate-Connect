import { describe, expect, it } from "vitest";
import { chatOpener } from "./chat-opener";

const base = {
  myLifestyle: [] as string[],
  theirLifestyle: [] as string[],
  theirName: "Мария",
};

describe("what the empty chat suggests saying", () => {
  it("prefers a habit both people ticked", () => {
    const opener = chatOpener({
      ...base,
      myLifestyle: ["Night owl", "Foodie"],
      theirLifestyle: ["Foodie", "Traveler"],
      myPetSpecies: "cat",
      theirPetSpecies: "cat",
      theirPetName: "Барсик",
    });

    // A shared habit beats a shared species and a pet name, both of which also
    // applied here — the order is the point.
    expect(opener?.key).toBe("chat.openerLifestyle");
    expect(opener?.keyVars.trait).toBe("lifestyle.foodie");
  });

  it("falls to a shared species when no habit matches", () => {
    const opener = chatOpener({
      ...base,
      myLifestyle: ["Night owl"],
      theirLifestyle: ["Homebody"],
      myPetSpecies: "cat",
      theirPetSpecies: "cat",
      theirPetName: "Барсик",
    });

    expect(opener?.key).toBe("chat.openerSpecies");
    expect(opener?.keyVars.species).toBe("species.cat");
  });

  it("falls to the pet's name when the species differ", () => {
    const opener = chatOpener({
      ...base,
      myPetSpecies: "dog",
      theirPetSpecies: "cat",
      theirPetName: "Барсик",
    });

    expect(opener?.key).toBe("chat.openerPet");
    expect(opener?.vars.pet).toBe("Барсик");
  });

  it("says nothing rather than inventing something shared", () => {
    // No common habit, different species, no pet on file. An app that produces
    // a warm sentence here is making something up about two real people.
    expect(chatOpener({ ...base, myPetSpecies: "dog", theirPetSpecies: "cat" })).toBeNull();
    expect(chatOpener(base)).toBeNull();
  });

  it("ignores a tag it cannot say out loud", () => {
    // A tag stored before this build knew about it has no dictionary key, so
    // using it would print English into a Russian sentence.
    const opener = chatOpener({
      ...base,
      myLifestyle: ["Skydiver"],
      theirLifestyle: ["Skydiver"],
      theirPetName: "Барсик",
    });

    expect(opener?.key).toBe("chat.openerPet");
  });

  it("keeps plain values and dictionary keys apart", () => {
    const opener = chatOpener({
      ...base,
      myLifestyle: ["Foodie"],
      theirLifestyle: ["Foodie"],
    });

    // Anything in `vars` is substituted as-is; anything in `keyVars` has to be
    // translated first. Mixing them is how a raw key reaches a reader.
    expect(opener?.vars.name).toBe("Мария");
    expect(Object.values(opener?.keyVars ?? {}).every((v) => v.includes("."))).toBe(true);
    expect(Object.values(opener?.vars ?? {}).every((v) => !v.includes("."))).toBe(true);
  });
});
