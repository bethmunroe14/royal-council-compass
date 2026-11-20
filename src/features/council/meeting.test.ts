import { describe, expect, it } from "vitest";
import { buildRoster, customToMember } from "./roster";
import { MAX_MEETING_MEMBERS, meetingAnswers, pickSmartMember, validateMeetingSelection } from "./meeting";
import { createDefaultCustomization } from "@/core/schema";

const roster = buildRoster(createDefaultCustomization());

describe("Council meeting (demo)", () => {
  it("smart selection sends money questions to the Koi Fish Detective", () => {
    expect(pickSmartMember("Can you help me with my rent and budget?", roster)?.member.id).toBe("koi-fish-detective");
  });

  it("smart selection never picks an archived member", () => {
    const archived = roster.map((m) => (m.id === "koi-fish-detective" ? { ...m, archived: true } : m));
    expect(pickSmartMember("help with my budget", archived)?.member.id).not.toBe("koi-fish-detective");
  });

  it("smart selection can choose an owner-added member by skill", () => {
    const custom = customToMember(
      { id: "custom-x", name: "Garden Gnome", emoji: "🌱", imageDataUrl: null, tone: "green", specialty: "Gardening", tagline: "", personality: "", description: "", skills: ["Tomatoes"], greeting: "", createdAt: "" },
      false,
    );
    expect(pickSmartMember("my tomatoes are wilting", [...roster, custom])?.member.id).toBe("custom-x");
  });

  it("compare needs at least 2 members and at most the meeting limit", () => {
    expect(validateMeetingSelection("compare", ["a"])).not.toBeNull();
    expect(validateMeetingSelection("compare", ["a", "b"])).toBeNull();
    expect(validateMeetingSelection("together", Array.from({ length: MAX_MEETING_MEMBERS + 1 }, (_, i) => `m${i}`))).not.toBeNull();
  });

  it("gives one answer per selected active member, in order", () => {
    const ids = ["cat-detective", "dino-detective"];
    expect(meetingAnswers("hello", roster, ids).map((a) => a.member.id)).toEqual(ids);
  });
});
