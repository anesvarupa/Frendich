import { describe, expect, it } from "vitest";
import {
  clampCropOffset,
  clampZoom,
  computeSourceCropRect,
} from "@/domain/avatar-crop";

describe("avatar crop geometry", () => {
  it("centers a landscape photo cleanly at 1x zoom", () => {
    const rect = computeSourceCropRect(
      { x: 0, y: 0 },
      { imageWidth: 1000, imageHeight: 500, frameSize: 240, zoom: 1 }
    );

    expect(rect.sSize).toBeCloseTo(500);
    expect(rect.sx).toBeCloseTo(250);
    expect(rect.sy).toBeCloseTo(0);
  });

  it("clamps pan offsets so the crop never leaves the image bounds", () => {
    const clamped = clampCropOffset(
      { x: 9999, y: -9999 },
      { imageWidth: 1000, imageHeight: 500, frameSize: 240, zoom: 1 }
    );

    // At 1x zoom on a 1000x500 photo in a 240px frame: display is 480x240 -> maxX = 120, maxY = 0
    expect(clamped.x).toBeCloseTo(120);
    expect(clamped.y).toBeCloseTo(0);
  });

  it("shrinks the source crop window proportionally when zoomed in", () => {
    const rect = computeSourceCropRect(
      { x: 0, y: 0 },
      { imageWidth: 800, imageHeight: 800, frameSize: 240, zoom: 2 }
    );

    expect(rect.sSize).toBeCloseTo(400);
    expect(rect.sx).toBeCloseTo(200);
    expect(rect.sy).toBeCloseTo(200);
  });

  it("clamps zoom within supported bounds", () => {
    expect(clampZoom(0.4)).toBe(1);
    expect(clampZoom(5)).toBe(3);
  });
});
