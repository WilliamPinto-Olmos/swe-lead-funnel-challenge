import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MoveLeadToStage } from '../../src/application/use-cases/MoveLeadToStage';
import { Funnel } from '../../src/domain/entities/Funnel';
import { Lead } from '../../src/domain/entities/Lead';
import { InvalidStageTransitionError } from '../../src/domain/errors/InvalidStageTransitionError';
import { LeadNotFoundError } from '../../src/domain/errors/LeadNotFoundError';
import { StageCapacityExceededError } from '../../src/domain/errors/StageCapacityExceededError';
import { StageNotFoundError } from '../../src/domain/errors/StageNotFoundError';
import { RejectSameStageMovePolicy } from '../../src/domain/policies/RejectSameStageMovePolicy';
import { LeadRepository } from '../../src/domain/repositories/LeadRepository';

describe('MoveLeadToStage', () => {
  const funnel = new Funnel('sales', [
    { id: 'new', name: 'New' },
    { id: 'contacted', name: 'Contacted', capacity: 1 },
  ]);
  let repository: jest.Mocked<LeadRepository>;

  beforeEach(() => {
    repository = {
      add: jest.fn<LeadRepository['add']>(),
      move: jest.fn<LeadRepository['move']>(),
      findByPhone: jest.fn<LeadRepository['findByPhone']>(),
      findByStage: jest.fn<LeadRepository['findByStage']>(),
    };
  });

  it('moves an existing lead to a valid stage with capacity', async () => {
    repository.findByPhone.mockResolvedValue(
      new Lead('1234567890', 'Ada', 'new')
    );
    repository.findByStage.mockResolvedValue([]);

    await new MoveLeadToStage(
      repository,
      funnel,
      new RejectSameStageMovePolicy()
    ).execute({
      phone: '1234567890',
      targetStageId: 'contacted',
    });

    expect(repository.move).toHaveBeenCalledWith({
      funnelId: 'sales',
      lead: new Lead('1234567890', 'Ada', 'contacted'),
      expectedSourceStageId: 'new',
      expectedTargetOccupancy: 0,
      targetCapacity: 1,
    });
  });

  it('rejects a phone absent from the funnel before other validations', async () => {
    repository.findByPhone.mockResolvedValue(null);

    await expect(
      new MoveLeadToStage(
        repository,
        funnel,
        new RejectSameStageMovePolicy()
      ).execute({ phone: '1234567890', targetStageId: 'missing' })
    ).rejects.toBeInstanceOf(LeadNotFoundError);
  });

  it('rejects a missing target stage', async () => {
    repository.findByPhone.mockResolvedValue(
      new Lead('1234567890', 'Ada', 'new')
    );

    await expect(
      new MoveLeadToStage(
        repository,
        funnel,
        new RejectSameStageMovePolicy()
      ).execute({ phone: '1234567890', targetStageId: 'missing' })
    ).rejects.toBeInstanceOf(StageNotFoundError);
  });

  it('rejects moving a lead to its current stage before checking capacity', async () => {
    repository.findByPhone.mockResolvedValue(
      new Lead('1234567890', 'Ada', 'new')
    );

    await expect(
      new MoveLeadToStage(
        repository,
        funnel,
        new RejectSameStageMovePolicy()
      ).execute({ phone: '1234567890', targetStageId: 'new' })
    ).rejects.toBeInstanceOf(InvalidStageTransitionError);
    expect(repository.findByStage).not.toHaveBeenCalled();
  });

  it('rejects a target stage at capacity', async () => {
    repository.findByPhone.mockResolvedValue(
      new Lead('1234567890', 'Ada', 'new')
    );
    repository.findByStage.mockResolvedValue([
      new Lead('0987654321', 'Grace', 'contacted'),
    ]);

    await expect(
      new MoveLeadToStage(
        repository,
        funnel,
        new RejectSameStageMovePolicy()
      ).execute({ phone: '1234567890', targetStageId: 'contacted' })
    ).rejects.toBeInstanceOf(StageCapacityExceededError);
  });
});
