import { describe, it, expect } from 'vitest';
import { formatBytes, formatDuration, looksLikeUrl } from './format';

describe('format helpers', () => {
  it('formats bytes', () => { expect(formatBytes(1536)).toBe('1.5 KB'); expect(formatBytes(0)).toBe('—'); });
  it('formats duration', () => { expect(formatDuration(75)).toBe('1:15'); expect(formatDuration(3725)).toBe('1:02:05'); });
  it('validates urls', () => {
    expect(looksLikeUrl('https://vimeo.com/123')).toBe(true);
    expect(looksLikeUrl('vimeo.com/123')).toBe(true);
    expect(looksLikeUrl('hello world')).toBe(false);
    expect(looksLikeUrl('javascript:alert(1)')).toBe(false);
    expect(looksLikeUrl('localhost')).toBe(false);
  });
});
