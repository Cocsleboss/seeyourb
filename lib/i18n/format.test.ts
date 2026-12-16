import { beforeAll, describe, expect, it } from "vitest";
import { loadLanguage } from "./index";
import { formatMessage } from "./format";

describe("formatMessage", () => {
  beforeAll(async () => {
    await loadLanguage("fr");
  });

  it("uses exact zero and one branches before plural categories", () => {
    const message = "{n, plural, =0{aucun} =1{un précis} one{un} other{{n} autres}}";
    expect(formatMessage(message, { n: 0 }, "fr")).toBe("aucun");
    expect(formatMessage(message, { n: 1 }, "fr")).toBe("un précis");
    expect(formatMessage(message, { n: 2 }, "fr")).toBe("2 autres");
  });

  it("uses locale one/other categories and formats nested placeholders", () => {
    const categorized = "{n, plural, one{un élément} other{{n} éléments}}";
    expect(formatMessage(categorized, { n: 0 }, "fr")).toBe("un élément");
    expect(formatMessage(categorized, { n: 2 }, "fr")).toBe("2 éléments");
    expect(formatMessage("{n, plural, other{{name} et {n} autres}}", { name: "Marie", n: 3 }, "fr")).toBe("Marie et 3 autres");
  });
});
