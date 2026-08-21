import { InvalidLeadNameError } from '../errors/InvalidLeadNameError';
import { StageMovePolicy } from '../policies/StageMovePolicy';
import { normalizePhone } from '../validation/normalizePhone';

export class Lead {
  public readonly phone: string;
  public readonly name: string;
  public readonly stageId: string;

  /**
   * Creates an immutable lead and canonicalizes its phone to digits only.
   *
   * @throws {InvalidPhoneNumberError} When the phone has an unsupported format.
   * @throws {InvalidLeadNameError} When the normalized name is empty.
   */
  constructor(
    phone: string,
    name: string,
    stageId: string
  ) {
    const normalizedPhone = normalizePhone(phone);
    const normalizedName = name.trim();
    if (normalizedName.length === 0) {
      throw new InvalidLeadNameError();
    }

    this.phone = normalizedPhone;
    this.name = normalizedName;
    this.stageId = stageId;
  }

  /**
   * Validates a stage transition and returns a new lead at the destination.
   *
   * @throws {InvalidStageTransitionError} When the supplied policy rejects the move.
   */
  moveTo(targetStageId: string, policy: StageMovePolicy): Lead {
    policy.validate(this, targetStageId);
    return new Lead(this.phone, this.name, targetStageId);
  }
}
