import { describe, expect, it } from "vitest";
import { MAX_SHORTCUTS, resolveShortcut, validateShortcut, validateTemplate, type TemplateDraft } from "./extras";
import type { Shortcut } from "@/core/schema";

const draft: TemplateDraft = { name: "Weekly shop", title: "Buy groceries", notes: "", priority: "medium", category: "Errands", dueInDays: "2" };

describe("task templates", () => {
  it("accepts a valid template and keeps the due-in-days number", () => {
    const r = validateTemplate(draft, [], [], "t1");
    expect(r.ok && r.value.dueInDays).toBe(2);
  });
  it("rejects a duplicate name", () => {
    const first = validateTemplate(draft, [], [], "t1");
    if (!first.ok) throw new Error("expected ok");
    const r = validateTemplate({ ...draft, name: "weekly SHOP" }, [first.value], [], "t2");
    expect(r.ok).toBe(false);
  });
  it("rejects due-in-days above 365 and unknown categories", () => {
    const r = validateTemplate({ ...draft, dueInDays: "400", category: "Nope" }, [], [], "t1");
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(["category", "dueInDays"]);
  });
  it("allows an owner-added category", () => {
    expect(validateTemplate({ ...draft, category: "School" }, [], ["School"], "t1").ok).toBe(true);
  });
});

describe("dashboard shortcuts", () => {
  it("blocks unsafe website links", () => {
    expect(validateShortcut({ label: "Bad", kind: "url", target: "javascript:alert(1)" }, [], "s1").ok).toBe(false);
  });
  it("links a section to its page", () => {
    const r = validateShortcut({ label: "My bills", kind: "module", target: "bills" }, [], "s1");
    if (!r.ok) throw new Error("expected ok");
    expect(resolveShortcut(r.value)).toEqual({ kind: "module", to: "/bills" });
  });
  it(`stops at ${MAX_SHORTCUTS} shortcuts`, () => {
    const full: Shortcut[] = Array.from({ length: MAX_SHORTCUTS }, (_, i) => ({ id: `s${i}`, label: `S${i}`, kind: "module", target: "bills" }));
    expect(validateShortcut({ label: "One more", kind: "module", target: "help" }, full, "new").ok).toBe(false);
  });
  it("ignores a stored shortcut whose section no longer exists", () => {
    expect(resolveShortcut({ id: "x", label: "Old", kind: "module", target: "gone" })).toBeNull();
  });
});
