import { describe, expect, it } from '@jest/globals';
import { Lead } from '../../src/domain/entities/Lead';
import { InvalidLeadNameError } from '../../src/domain/errors/InvalidLeadNameError';
import { InvalidPhoneNumberError } from '../../src/domain/errors/InvalidPhoneNumberError';
import { RejectSameStageMovePolicy } from '../../src/domain/policies/RejectSameStageMovePolicy';

describe('Lead', () => {
  it('rejects a phone with fewer than 10 digits', () => {
    expect(() => new Lead('123456789', 'Ada', 'new')).toThrow(
      InvalidPhoneNumberError
    );
  });

  it('rejects a phone with more than 14 digits', () => {
    expect(() => new Lead('123456789012345', 'Ada', 'new')).toThrow(
      InvalidPhoneNumberError
    );
  });

  it('accepts an initial plus and stores the canonical digits', () => {
    const lead = new Lead(' +521234567890 ', 'Ada', 'new');

    expect(lead.phone).toBe('521234567890');
  });

  it('rejects an empty name', () => {
    expect(() => new Lead('1234567890', '  ', 'new')).toThrow(
      InvalidLeadNameError
    );
  });

  it('returns a new instance when it moves', () => {
    const lead = new Lead('1234567890', 'Ada', 'new');

    const movedLead = lead.moveTo(
      'contacted',
      new RejectSameStageMovePolicy()
    );

    expect(movedLead).not.toBe(lead);
    expect(movedLead.stageId).toBe('contacted');
    expect(lead.stageId).toBe('new');
  });

  it('rejects moving to the current stage', () => {
    const lead = new Lead('1234567890', 'Ada', 'new');

    expect(() =>
      lead.moveTo('new', new RejectSameStageMovePolicy())
    ).toThrow('Lead 1234567890 is already in stage new');
  });
});
