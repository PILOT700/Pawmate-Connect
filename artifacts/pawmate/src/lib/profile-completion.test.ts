import { describe, expect, it } from "vitest";
import { profileCompletion } from "./profile-completion";

const full = {
  avatarUrl: "/a.png",
  age: 34,
  city: "Тбилиси",
  bio: "Люблю долгие прогулки",
  lifestyleTags: ["Night owl"],
  lookingFor: ["friendship"],
  petName: "Барсик",
  petPhotoUrl: "/p.png",
};

describe("how finished a profile is", () => {
  it("names one thing to do, and it is the one that matters most", () => {
    // Three gaps at once. The photograph wins because a profile without one is
    // scrolled past, which makes every other gap moot.
    const { next } = profileCompletion({
      ...full,
      avatarUrl: null,
      bio: null,
      city: null,
    });

    expect(next).toBe("profile.stepPhoto");
  });

  it("moves to the pet once there is a photograph", () => {
    expect(profileCompletion({ ...full, petName: null, petPhotoUrl: null, bio: null }).next)
      .toBe("profile.stepPet");
  });

  it("stops asking when there is nothing left", () => {
    const { percent, next } = profileCompletion(full);
    expect(percent).toBe(100);
    expect(next).toBeNull();
  });

  it("counts an empty profile as zero rather than dividing by nothing", () => {
    const { percent, next } = profileCompletion({});
    expect(percent).toBe(0);
    expect(next).toBe("profile.stepPhoto");
  });

  it("does not count whitespace as an answer", () => {
    // A bio of three spaces is not a bio, and telling someone they are done
    // when they are not is worse than the bar reading low.
    const { next } = profileCompletion({ ...full, bio: "   " });
    expect(next).toBe("profile.stepBio");
  });

  it("treats an age of zero as given", () => {
    // Nonsense as an age, but it is a value and not an absence — the check has
    // to be `!= null` rather than truthiness, or 0 silently reopens the step.
    expect(profileCompletion({ ...full, age: 0 }).next).toBeNull();
  });

  it("advances by about an eighth per step and lands exactly on the ends", () => {
    // Rounding makes the steps alternate 12 and 13, which is fine; what is not
    // fine is a bar that never reaches either end or jumps unevenly enough to
    // notice.
    const one = profileCompletion({ avatarUrl: "/a.png" }).percent;
    const two = profileCompletion({ avatarUrl: "/a.png", petName: "Барсик" }).percent;

    expect(one).toBeGreaterThan(0);
    expect(two - one).toBeGreaterThanOrEqual(12);
    expect(two - one).toBeLessThanOrEqual(13);
    expect(profileCompletion({}).percent).toBe(0);
    expect(profileCompletion(full).percent).toBe(100);
  });
});
