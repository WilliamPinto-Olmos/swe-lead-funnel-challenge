# Part 2 — Systems Analysis

Answer the four questions from the README here. Bullet points are fine; be concrete.

## 0. Assumptions & time spent

1. A backward move is valid. The only transition rejected by default is a move to the lead's current stage.
2. Validation precedence is observable. Adding checks first-stage capacity before duplicate phone. Moving checks lead existence, target-stage existence, transition policies, and destination capacity, in that order.
3. A funnel requires a non-empty id and at least two stages so that a transition is possible.
4. Stage ids are unique within a funnel. Stage ids and names cannot be empty.
5. Stage capacity must be a positive integer. `undefined` means unlimited; `null`, zero, negative, and fractional values are invalid.
6. Phone validation is intentionally simple: after trimming, one optional initial `+` is removed and the remaining value must contain 10–14 digits. The canonical digits-only value is stored and used for duplicate detection.
7. Lead names are trimmed and cannot be empty.
8. Phone uniqueness is scoped to a funnel. The repository therefore receives `funnelId` for every operation.
9. Leads are immutable. A move creates a new instance so callers cannot mutate repository state through a retrieved reference.
10. Repository writes use explicit atomic `add` and `move` operations. The in-memory adapter maintains a phone index and a stage-membership index per funnel.
11. No pagination or ordering was added because Part 1 does not request either.
12. Transition rules are composed at the application entry point and injected through one policy interface. The initial composition only rejects same-stage moves.
13. AI assistance was used. Actual elapsed time: ~1 hour and 50 minutes.

## 1. Concurrency

The current design uses a check-then-act pattern: validate the operation (duplicate phone, capacity, transition) and then write. It is not race-safe in general: the repository methods are async, so between findByPhone and save the event loop can interleave another operation. In a real (relational) database I would enforce it per scenario:

- Duplicate phone using a `UNIQUE(funnel_id, phone)` constraint. The DB rejects the second insert regardless of timing.
- Last-slot capacity race using a transaction plus either row/range locking (`SELECT ... FOR UPDATE` while counting the stage) or an atomic conditional insert (`INSERT ... WHERE (SELECT count(*) ...) < capacity`).
- Same lead moved to two stages at once using a row lock on the lead row, so one write wins and the other retries or fails.

## 2. Integration

To fully decouple from consumers, I would:

- Publish to a message broker (pub/sub) the subscribers subscribe independently and new consumers are added without touching this service.
- Write the event in the same transaction as the stage change (outbox pattern)

New failure modes this introduces, and how I'd handle them:

- At-least-once delivery (duplicates): consumers must be idempotent (dedupe by `eventId`).
- Eventual consistency: consumers lag behind the write, depending on non-functional requirements we should determine the tolerance window.
- Failing workers: dead-letter queue and alerting, and lag monitoring.

## 3. Scale

First of all it breaks my design in one way in terms of functionality:

- My current interface does not allow for pagination or ordering (explicitly stated in the README)

But it also breaks my design in another way in terms of implementation:

- The way I'm storing the data is using a Map to ensure fast lookup, for both the phone index and the stage index, so no easy way to move it forward to ordering by creation date without walking the entire collection.

That said, I would do three things:

- Update the interface to allow for pagination or ordering (explicitly stated in the README)
- Update the Lead interface to include a creation date.
- I would keep the map and would swap the Set for a LinkedList or an array that preserve ordering to ensure ordering by creation date, that way I can take the N first elements of the list and return them as a page, but tha requires extra storage and extra complexity, ideally this would work better in a real relational or document database.

## 4. Evolution

I've implemented StageMovePolicy that is injected in the MoveLeadToStage constructor to allow for easy extension and customization of the move logic, if the per-workspace validation feature is required this should scale with a way to retrieve these policies per workspace using Dependency Injection.
