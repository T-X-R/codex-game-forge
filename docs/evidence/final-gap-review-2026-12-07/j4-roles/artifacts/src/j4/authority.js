/**
 * Apply a locally validated move without mutating caller-owned inputs.
 * Trusted state: {playerId: nonempty string, position: number,
 *                 sequence: nonnegative safe integer, ...trustedFields}.
 * Untrusted command: {playerId: string, position: finite number,
 *                     sequence: the next safe integer}.
 * authenticatedPlayer is a trusted nonempty player-ID string supplied by the
 * caller's authentication layer; this function does not authenticate credentials.
 * Rejection returns state by identity. Acceptance copies trusted state and
 * selects only command.position and command.sequence, ignoring other fields.
 * Position is a scalar in this fixture; no speed/geometry validation is claimed.
 * Example: applyMove({playerId: 'p', position: 0, sequence: 0},
 *                   {playerId: 'p', position: 2, sequence: 1}, 'p')
 * returns a new {playerId: 'p', position: 2, sequence: 1}.
 */
export function applyMove(state, command, authenticatedPlayer) {
  if (typeof authenticatedPlayer !== 'string' || authenticatedPlayer.length === 0 ||
      state.playerId !== authenticatedPlayer || !command ||
      command.playerId !== authenticatedPlayer || !Number.isFinite(command.position) ||
      !Number.isSafeInteger(command.sequence) || command.sequence !== state.sequence + 1) {
    return state;
  }
  return {...state, position: command.position, sequence: command.sequence};
}
