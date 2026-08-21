import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AddLeadToFunnel } from '../../src/application/use-cases/AddLeadToFunnel';
import { Funnel } from '../../src/domain/entities/Funnel';
import { Lead } from '../../src/domain/entities/Lead';
import { DuplicateLeadError } from '../../src/domain/errors/DuplicateLeadError';
import { StageCapacityExceededError } from '../../src/domain/errors/StageCapacityExceededError';
import { LeadRepository } from '../../src/domain/repositories/LeadRepository';

describe('AddLeadToFunnel', () => {
  let repository: jest.Mocked<LeadRepository>;

  beforeEach(() => {
    repository = {
      add: jest.fn<LeadRepository['add']>(),
      move: jest.fn<LeadRepository['move']>(),
      findByPhone: jest.fn<LeadRepository['findByPhone']>(),
      findByStage: jest.fn<LeadRepository['findByStage']>(),
    };
  });

  it('adds a new lead to the first stage', async () => {
    const funnel = new Funnel('sales', [
      { id: 'new', name: 'New', capacity: 2 },
      { id: 'contacted', name: 'Contacted' },
    ]);
    repository.findByStage.mockResolvedValue([]);
    repository.findByPhone.mockResolvedValue(null);

    await new AddLeadToFunnel(repository, funnel).execute({
      phone: '+521234567890',
      name: 'Ada',
    });

    expect(repository.add).toHaveBeenCalledWith({
      funnelId: 'sales',
      lead: new Lead('521234567890', 'Ada', 'new'),
      stageCapacity: 2,
    });
  });

  it('rejects a duplicate phone in the same funnel', async () => {
    const funnel = new Funnel('sales', [
      { id: 'new', name: 'New' },
      { id: 'contacted', name: 'Contacted' },
    ]);
    const existingLead = new Lead('1234567890', 'Existing', 'contacted');
    repository.findByStage.mockResolvedValue([]);
    repository.findByPhone.mockResolvedValue(existingLead);

    await expect(
      new AddLeadToFunnel(repository, funnel).execute({
        phone: '1234567890',
        name: 'Ada',
      })
    ).rejects.toBeInstanceOf(DuplicateLeadError);
  });

  it('checks first-stage capacity before checking duplicates', async () => {
    const funnel = new Funnel('sales', [
      { id: 'new', name: 'New', capacity: 1 },
      { id: 'contacted', name: 'Contacted' },
    ]);
    repository.findByStage.mockResolvedValue([
      new Lead('1234567890', 'Existing', 'new'),
    ]);

    await expect(
      new AddLeadToFunnel(repository, funnel).execute({
        phone: '0987654321',
        name: 'Ada',
      })
    ).rejects.toBeInstanceOf(StageCapacityExceededError);
    expect(repository.findByPhone).not.toHaveBeenCalled();
  });

  it('scopes duplicate lookup to the injected funnel', async () => {
    const funnel = new Funnel('secondary', [
      { id: 'new', name: 'New' },
      { id: 'contacted', name: 'Contacted' },
    ]);
    repository.findByStage.mockResolvedValue([]);
    repository.findByPhone.mockResolvedValue(null);

    await new AddLeadToFunnel(repository, funnel).execute({
      phone: '1234567890',
      name: 'Ada',
    });

    expect(repository.findByPhone).toHaveBeenCalledWith(
      'secondary',
      '1234567890'
    );
  });
});
