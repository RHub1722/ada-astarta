import { describe, expect, it } from 'vitest';
import { IMAGES } from '../../scripts/image-manifest.mjs';

const FOLDERS = ['author', 'art', 'cosplay', 'covers', 'merch', 'news', 'stories'];

describe('image manifest', () => {
  it('lists every image of the current site exactly once', () => {
    expect(IMAGES).toHaveLength(42);
    expect(new Set(IMAGES.map((i: { dest: string }) => i.dest)).size).toBe(42);
  });

  it('files each image into a known asset folder', () => {
    for (const image of IMAGES) expect(FOLDERS).toContain(image.dest.split('/')[0]);
  });

  it('has the expected number of images per folder', () => {
    const count = (folder: string) => IMAGES.filter((i: { dest: string }) => i.dest.startsWith(`${folder}/`)).length;
    expect(Object.fromEntries(FOLDERS.map((f) => [f, count(f)]))).toEqual({
      author: 1, art: 14, cosplay: 9, covers: 4, merch: 3, news: 1, stories: 10,
    });
  });
});
