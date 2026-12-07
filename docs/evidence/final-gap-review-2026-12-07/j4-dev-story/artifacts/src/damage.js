/**
 * Applies combat damage from design/gdd/combat.md.
 * Inputs are finite non-negative numbers; returns remaining health clamped at zero.
 */
export const applyDamage = (health, damage) => Math.max(0, health - damage);
