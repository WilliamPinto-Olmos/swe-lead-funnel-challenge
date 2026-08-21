import { describe, expect, it } from '@jest/globals';
import { Funnel, Stage } from '../../src/domain/entities/Funnel';
import { DuplicateStageIdError } from '../../src/domain/errors/DuplicateStageIdError';
import { InvalidFunnelStagesError } from '../../src/domain/errors/InvalidFunnelStagesError';
import { InvalidStageCapacityError } from '../../src/domain/errors/InvalidStageCapacityError';
import { InvalidStageError } from '../../src/domain/errors/InvalidStageError';
import { hasAvailableCapacity } from '../../src/domain/validation/hasAvailableCapacity';

const validStages: readonly Stage[] = [
  { id: 'new', name: 'New' },
  { id: 'contacted', name: 'Contacted' },
];

describe('Funnel', () => {
  it('rejects an empty stage array', () => {
    expect(() => new Funnel('sales', [])).toThrow(InvalidFunnelStagesError);
  });

  it('rejects a single stage', () => {
    expect(() => new Funnel('sales', [validStages[0]])).toThrow(
      InvalidFunnelStagesError
    );
  });

  it('rejects duplicated stage ids', () => {
    expect(
      () =>
        new Funnel('sales', [
          { id: 'new', name: 'New' },
          { id: 'new', name: 'Another new' },
        ])
    ).toThrow(DuplicateStageIdError);
  });

  it.each([
    [
      { id: '', name: 'New' },
      { id: 'contacted', name: 'Contacted' },
    ],
    [
      { id: 'new', name: ' ' },
      { id: 'contacted', name: 'Contacted' },
    ],
  ])('rejects a stage with an empty id or name', (...stages: Stage[]) => {
    expect(() => new Funnel('sales', stages)).toThrow(InvalidStageError);
  });

  it.each([0, -1, 1.5, null])(
    'rejects invalid stage capacity %p',
    (capacity) => {
      expect(
        () =>
          new Funnel('sales', [
            { id: 'new', name: 'New', capacity: capacity as number },
            validStages[1],
          ])
      ).toThrow(InvalidStageCapacityError);
    }
  );

  it('treats an undefined capacity as unlimited', () => {
    const funnel = new Funnel('sales', validStages);

    expect(
      hasAvailableCapacity(funnel.getFirstStage().capacity, 1_000_000)
    ).toBe(true);
  });

  it('returns undefined for a missing stage', () => {
    const funnel = new Funnel('sales', validStages);

    expect(funnel.findStage('missing')).toBeUndefined();
  });
});
