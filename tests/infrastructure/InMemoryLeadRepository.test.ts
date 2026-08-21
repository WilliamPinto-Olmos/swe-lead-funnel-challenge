import { InMemoryLeadRepository } from '../../src/infrastructure/persistence/InMemoryLeadRepository';
import { verifyLeadRepositoryContract } from './LeadRepository.contract';

verifyLeadRepositoryContract(() => new InMemoryLeadRepository());
