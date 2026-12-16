import { describe, expect, it } from "vitest";
import { distanceKm, roundPosition } from "./places";

describe("map position helpers", () => {
  it("rounds coordinates to approximate kilometer precision", () => {
    expect(roundPosition(48.85661, 2.35222)).toEqual({ lat: 48.86, lng: 2.35 });
  });

  it("calculates great-circle distance", () => {
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.2, 0);
    expect(distanceKm({ lat: 48.8, lng: 2.3 }, { lat: 48.8, lng: 2.3 })).toBe(0);
  });
});
