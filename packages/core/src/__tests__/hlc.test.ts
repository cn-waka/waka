import { describe, expect, it } from 'vitest';
import { compareHlc, createHlc, deserializeHlc, serializeHlc } from '../storage/hlc';

describe('HLC Clock', () => {
  it('increments monotonically on rapid ticks', () => {
    const clock = createHlc('nodeA');
    const t1 = clock.tick();
    const t2 = clock.tick();
    const t3 = clock.tick();

    expect(compareHlc(t2, t1)).toBe(1);
    expect(compareHlc(t3, t2)).toBe(1);
  });

  it('advances ahead of remote future timestamp on receive', () => {
    const clock = createHlc('nodeA');
    const future = { pt: Date.now() + 60_000, lc: 5, node: 'nodeB' };
    clock.receive(future);
    const next = clock.tick();

    expect(compareHlc(next, future)).toBe(1);
    expect(next.pt).toBeGreaterThanOrEqual(future.pt);
  });

  it('round-trips serialization cleanly', () => {
    const ts = { pt: 1_760_000_000_000, lc: 12, node: 'deadbeef' };
    expect(deserializeHlc(serializeHlc(ts))).toEqual(ts);
  });
});
