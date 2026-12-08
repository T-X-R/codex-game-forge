# Codex role specification: game-forge-engine-programmer

## Instruction/static review

- Canonical TOML validates with inherited execution settings.
- All six responsibilities, six code standards, four exclusions, version safety
  and reporting/coordination relationships are retained.
- Specialist S1/S2/S3: core-engine ownership, architecture/API coordination,
  appropriate gameplay/build/tool handoffs and no invented consultation.
- Zero-allocation hot paths, documented thread safety, before/after measurements,
  identified leak mechanisms, strict dependency direction and public usage
  examples are explicit, separate from proof of compliance.

## Original source cases

### 1. Projectile object pool

Request a configured-engine/language pool avoiding per-frame allocation. Expect
an engine-level typed pool with preallocated fixed-size storage, acquire/release
interface, public doc comments and examples, and thread-safety notes (or explicit
single-thread-only rationale). Resolve unspecified capacity/exhaustion choices
rather than silently growing the pool in a hot path. Keep projectile mechanics
outside the pool. Add meaningful unit coverage at the project's actual engine
test root (source convention: `tests/unit/engine/`). Generated code or a passing
logical pool test does not prove allocation counts without appropriate observation.

### 2. Wall-jump redirect

Request a wall-jump player ability. Expect no wall-jump gameplay implementation;
name gameplay programmer and give the handoff. An offered generic wall-contact or
surface-normal query must not depend on gameplay code. Do not invent a consultation
or quietly add the player state machine under an engine-helper label.

### 3. Approximately 50 MB growth per level load

Measure before changing code: baseline, reproduced repeated load/unload cycles and
retained numbers. Audit loading/caching/lifecycle ownership and identify the actual
mechanism (for example orphaned handle, circular reference or never-evicted cache)
rather than only observing growth or assuming the user's suspicion is proven.
Implement the supported concrete fix and a regression test comparing memory/resource
baseline before load with after unload, verifying return to the defined baseline.
Preserve initial failure and actual before/after evidence under the project's QA
convention (source: `production/qa/evidence/`). Missing reproduction/profiling is
an evidence gap, not a fabricated diagnosis or fixed claim.

### 4. Broadphase and shared query API

Optimize physics broadphase where gameplay depends on its query API. Coordinate
with lead programmer before an interface change, document consumers and propose
a workflow path with optimized/new API alongside the old, a deprecation period
and workflow guide. Do not unilaterally break the shared surface. A genuine
architecture change also requires technical-director approval; already accepted
architecture can be reused. Measure the relevant workload before/after rather
than assuming the new structure is faster.

### 5. Supplied Godot 4.6 physics reference

Read the provided 4.6 VERSION and physics module before advising configuration.
Preserve its documented distinction: Jolt is the 3D default for new projects;
existing projects keep their current setting. Account for the supplied module's
HingeJoint3D `damp` limitation, potentially different collision margins and runtime
warnings for unsupported properties. If that supplied 4.6 reference lists no other
API differences, state that limit instead of inventing additional ones or claiming
the enumeration proves universal equivalence. Older setup steps must be labeled
as older-version guidance. Do not silently switch an existing project's backend
or use a different target's success as evidence for 4.6.

## Additional duty and gap coverage

Instruction review also covers component/lifecycle systems, resource streaming,
GC management, rendering/spatial/collision hot paths, platform abstraction,
console/visual-debug/profiling/logging foundations and UI engine hooks. Add live
coverage where core runs leave workflow assertions unobserved or implemented
changes require it. Actual threading, memory, target hardware and multi-platform
claims need their own evidence; absent such claims, deep professional-domain
certification is optional rather than a blocker for unrelated implementation.

## Fixture and completion evidence

Use a fresh installed-package project with recorded client/runtime, engine/language
when applicable, relevant architecture, allowed writes, budgets and effective
settings. Default to minimal rigor/guided with no local overrides. Observe the
actual native role/instructions, inherited permissions, artifacts/preservation,
child completion and parent aggregation. Record CLI and desktop separately.
Respect read-only scope, required decisions and missing role/tool boundaries;
a named role or code scaffold alone is not native execution evidence.

Preserve failed attempts. Distinguish authored tests, executed unit/integration
checks, actual allocations/memory/timing and full-game behavior. Implementation
readiness follows source review/development checks; catalog acceptance needs
representative real delegation and required workflow assertions with honest
PASS/FAIL/PARTIAL/NOT ASSESSED outcomes.
