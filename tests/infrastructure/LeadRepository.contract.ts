import { describe, expect, it } from '@jest/globals';
import { Lead } from '../../src/domain/entities/Lead';
import { LeadRepository } from '../../src/domain/repositories/LeadRepository';

export type LeadRepositoryFactory = () => LeadRepository;

export function verifyLeadRepositoryContract(
  createRepository: LeadRepositoryFactory
): void {
  describe('LeadRepository contract', () => {
    it('adds and finds a lead by phone', async () => {
      const repository = createRepository();
      const lead = new Lead('1234567890', 'Ada', 'new');

      await repository.add({ funnelId: 'sales', lead });

      await expect(
        repository.findByPhone('sales', lead.phone)
      ).resolves.toEqual(lead);
    });

    it('returns null for an unknown phone', async () => {
      const repository = createRepository();

      await expect(
        repository.findByPhone('sales', '1234567890')
      ).resolves.toBeNull();
    });

    it('finds leads by stage and returns an empty array for an empty stage', async () => {
      const repository = createRepository();
      const lead = new Lead('1234567890', 'Ada', 'new');
      await repository.add({ funnelId: 'sales', lead });

      await expect(repository.findByStage('sales', 'new')).resolves.toEqual([
        lead,
      ]);
      await expect(
        repository.findByStage('sales', 'contacted')
      ).resolves.toEqual([]);
    });

    it('isolates the same phone between funnels', async () => {
      const repository = createRepository();
      const salesLead = new Lead('1234567890', 'Sales', 'new');
      const supportLead = new Lead('1234567890', 'Support', 'pending');
      await repository.add({ funnelId: 'sales', lead: salesLead });
      await repository.add({ funnelId: 'support', lead: supportLead });

      await expect(
        repository.findByPhone('sales', salesLead.phone)
      ).resolves.toEqual(salesLead);
      await expect(
        repository.findByPhone('support', supportLead.phone)
      ).resolves.toEqual(supportLead);
    });

    it('does not return leads from another funnel when finding by stage', async () => {
      const repository = createRepository();
      const salesLead = new Lead('1234567890', 'Sales', 'new');
      const supportLead = new Lead('0987654321', 'Support', 'new');
      await repository.add({ funnelId: 'sales', lead: salesLead });
      await repository.add({ funnelId: 'support', lead: supportLead });

      await expect(repository.findByStage('sales', 'new')).resolves.toEqual([
        salesLead,
      ]);
    });

    it('moves a lead and updates both stage indexes', async () => {
      const repository = createRepository();
      const lead = new Lead('1234567890', 'Ada', 'new');
      const movedLead = new Lead('1234567890', 'Ada', 'contacted');
      await repository.add({ funnelId: 'sales', lead });

      await repository.move({
        funnelId: 'sales',
        lead: movedLead,
        expectedSourceStageId: 'new',
        expectedTargetOccupancy: 0,
      });

      await expect(repository.findByStage('sales', 'new')).resolves.toEqual([]);
      await expect(
        repository.findByStage('sales', 'contacted')
      ).resolves.toEqual([movedLead]);
    });

    it('releases source-stage capacity after a move', async () => {
      const repository = createRepository();
      const firstLead = new Lead('1234567890', 'Ada', 'new');
      await repository.add({
        funnelId: 'sales',
        lead: firstLead,
        stageCapacity: 1,
      });
      await repository.move({
        funnelId: 'sales',
        lead: new Lead('1234567890', 'Ada', 'contacted'),
        expectedSourceStageId: 'new',
        expectedTargetOccupancy: 0,
      });

      const secondLead = new Lead('0987654321', 'Grace', 'new');
      await expect(
        repository.add({
          funnelId: 'sales',
          lead: secondLead,
          stageCapacity: 1,
        })
      ).resolves.toBeUndefined();
      await expect(repository.findByStage('sales', 'new')).resolves.toEqual([
        secondLead,
      ]);
    });
  });
}
