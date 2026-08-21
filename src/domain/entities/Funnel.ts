import { DuplicateStageIdError } from '../errors/DuplicateStageIdError';
import { InvalidFunnelIdError } from '../errors/InvalidFunnelIdError';
import { InvalidFunnelStagesError } from '../errors/InvalidFunnelStagesError';
import { InvalidStageCapacityError } from '../errors/InvalidStageCapacityError';
import { InvalidStageError } from '../errors/InvalidStageError';

export interface Stage {
  readonly id: string;
  readonly name: string;
  readonly capacity?: number;
}

export class Funnel {
  public readonly id: string;
  public readonly stages: readonly Stage[];

  /**
   * Creates an immutable funnel with at least two valid, uniquely identified stages.
   *
   * @throws {InvalidFunnelIdError} When the funnel id is empty.
   * @throws {InvalidFunnelStagesError} When fewer than two stages are provided.
   * @throws {InvalidStageError} When a stage id or name is empty.
   * @throws {DuplicateStageIdError} When stage ids are not unique.
   * @throws {InvalidStageCapacityError} When capacity is not a positive integer.
   */
  constructor(
    id: string,
    stages: readonly Stage[]
  ) {
    if (id.trim().length === 0) {
      throw new InvalidFunnelIdError();
    }
    if (stages.length < 2) {
      throw new InvalidFunnelStagesError();
    }

    const stageIds = new Set<string>();
    const normalizedStages = stages.map((stage): Stage => {
      const stageId = stage.id.trim();
      const stageName = stage.name.trim();

      if (stageId.length === 0 || stageName.length === 0) {
        throw new InvalidStageError();
      }
      if (stageIds.has(stageId)) {
        throw new DuplicateStageIdError(stageId);
      }
      if (
        stage.capacity !== undefined &&
        (!Number.isInteger(stage.capacity) || stage.capacity < 1)
      ) {
        throw new InvalidStageCapacityError(stageId);
      }

      stageIds.add(stageId);
      return Object.freeze({
        id: stageId,
        name: stageName,
        capacity: stage.capacity,
      });
    });

    this.id = id.trim();
    this.stages = Object.freeze(normalizedStages);
  }

  /**
   * Returns the first stage where every new lead enters the funnel.
   */
  getFirstStage(): Stage {
    return this.stages[0];
  }

  /**
   * Finds a stage by id or returns undefined when it is not part of the funnel.
   */
  findStage(stageId: string): Stage | undefined {
    return this.stages.find((stage) => stage.id === stageId);
  }
}
