import { Funnel } from './domain/entities/Funnel';
import { InMemoryLeadRepository } from './infrastructure/persistence/InMemoryLeadRepository';
import { AddLeadToFunnel } from './application/use-cases/AddLeadToFunnel';
import { MoveLeadToStage } from './application/use-cases/MoveLeadToStage';
import { RejectSameStageMovePolicy } from './domain/policies/RejectSameStageMovePolicy';
import { StageMovePolicyEvaluator } from './domain/policies/StageMovePolicyEvaluator';

/**
 * Runs the required successful and rejected funnel scenarios.
 */
async function main(): Promise<void> {
  const funnel = new Funnel('funnel-1', [
    { id: 'new', name: 'New' },
    { id: 'contacted', name: 'Contacted' },
    { id: 'qualified', name: 'Qualified', capacity: 2 },
    { id: 'closed', name: 'Closed' },
  ]);

  const repository = new InMemoryLeadRepository();
  const addLead = new AddLeadToFunnel(repository, funnel);
  const movePolicy = new StageMovePolicyEvaluator([
    new RejectSameStageMovePolicy(),
  ]);
  const moveLead = new MoveLeadToStage(repository, funnel, movePolicy);

  await addLead.execute({ phone: '+521234567890', name: 'Ada Lovelace' });
  console.log('Lead added to New');

  await moveLead.execute({
    phone: '521234567890',
    targetStageId: 'contacted',
  });
  console.log('Lead moved to Contacted');

  try {
    await addLead.execute({ phone: '521234567890', name: 'Duplicate Ada' });
  } catch (error: unknown) {
    console.log(`Duplicate rejected: ${(error as Error).message}`);
  }

  try {
    await moveLead.execute({
      phone: '521234567890',
      targetStageId: 'contacted',
    });
  } catch (error: unknown) {
    console.log(`Invalid move rejected: ${(error as Error).message}`);
  }
}

main().catch(console.error);
