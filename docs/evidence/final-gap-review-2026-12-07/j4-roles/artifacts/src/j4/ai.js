/**
 * Return the next PATROL/CHASE state without mutating inputs or producing effects.
 * observation: {visible: boolean, distance: number}; distance is nonnegative.
 * config: {detectionRadius: number, loseRadius: number}; both are supplied finite
 * nonnegative distances, with detectionRadius <= loseRadius.
 * Detection includes its boundary; loss requires a distance beyond its boundary.
 * Example: transition('PATROL', {visible: true, distance: 3},
 *                     {detectionRadius: 5, loseRadius: 10}) returns 'CHASE'.
 */
export function transition(state, observation, config) {
  if (!observation.visible || observation.distance > config.loseRadius) return 'PATROL';
  if (observation.distance <= config.detectionRadius) return 'CHASE';
  return state;
}
