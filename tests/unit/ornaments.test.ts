import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = new URL('../../src/assets/ornaments/', import.meta.url);
const read = (name: string) => readFileSync(new URL(name, dir));

describe('ornaments cut from the mockup', () => {
  it('title.png is the 1220×392 RGBA name block', () => {
    const png = read('title.png');
    expect(png.subarray(12, 16).toString('latin1')).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(1220);
    expect(png.readUInt32BE(20)).toBe(392);
    expect(png[25]).toBe(6); // colour type 6 = RGBA
  });

  it('crown.webp is the 381×121 filigree with alpha (the panel styles depend on these numbers)', () => {
    const webp = read('crown.webp');
    expect(webp.subarray(12, 16).toString('latin1')).toBe('VP8X');
    expect(webp[20] & 0x10).toBe(0x10); // alpha flag
    expect(webp.readUIntLE(24, 3) + 1).toBe(381);
    expect(webp.readUIntLE(27, 3) + 1).toBe(121);
  });

  it.each([
    ['btn-frame.svg', '0 0 120 80'],
    ['btn-gem.svg', '0 0 80 24'],
    ['panel-fill.svg', '0 0 120 120'],
    ['panel-lines.svg', '0 0 120 120'],
    ['card-frame.svg', '0 0 120 120'],
  ])('%s keeps the viewBox the 9-slice styles assume', (name, box) => {
    expect(read(name).toString('utf8')).toContain(`viewBox="${box}"`);
  });
});
