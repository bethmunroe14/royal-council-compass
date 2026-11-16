import { describe, expect, it } from "vitest";
import { PERSONAS, getPersona } from "./personas";
import { detectTopic, generateDemoReply } from "./replies";

describe("Royal AI Council", () => {
  it("has exactly 24 personas with unique ids", () => {
    expect(PERSONAS).toHaveLength(24);
    expect(new Set(PERSONAS.map((p) => p.id)).size).toBe(24);
  });

  it("suggests the Koi Fish Detective for money questions asked elsewhere", () => {
    const r = generateDemoReply(getPersona("cat-detective")!, "I need help with my rent bill");
    expect(r.topic).toBe("money");
    expect(r.suggestedHelperId).toBe("koi-fish-detective");
    expect(r.action?.to).toBe("/bills");
  });

  it("puts emergency guidance first", () => {
    const r = generateDemoReply(getPersona("koala")!, "this is an emergency");
    expect(r.isEmergency).toBe(true);
    expect(r.text).toMatch(/911/);
  });

  it("returns a generic but helpful reply for unknown topics", () => {
    expect(detectTopic("hmm")).toBeNull();
    expect(generateDemoReply(getPersona("dragon")!, "hmm").text.length).toBeGreaterThan(20);
  });
});
