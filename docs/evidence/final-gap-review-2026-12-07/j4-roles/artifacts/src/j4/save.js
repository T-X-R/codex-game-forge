/**
 * Parse JSON text containing exactly own `score` and `health` numeric fields.
 * Both numbers must be finite; health must be nonnegative. No score range or
 * integer restriction is imposed by this fixture. Returns a fresh selected object.
 * Throws SyntaxError for malformed JSON and TypeError for invalid shape/values.
 * Errors never include the supplied text. No storage, logging or prototype merge.
 * This validates data only; it does not authenticate or encrypt a saved game.
 * @example parseSave('{"score":2,"health":14}') // {score:2, health:14}
 */
export function parseSave(text) {
  if (typeof text !== 'string') throw new TypeError('Save input must be JSON text');
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new SyntaxError('Invalid save JSON');
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)
      || Object.keys(data).length !== 2
      || !Object.hasOwn(data, 'score') || !Object.hasOwn(data, 'health')) {
    throw new TypeError('Save must contain only score and health');
  }
  if (!Number.isFinite(data.score) || !Number.isFinite(data.health) || data.health < 0) {
    throw new TypeError('Save requires finite numeric score and nonnegative finite health');
  }
  return {score:data.score, health:data.health};
}
