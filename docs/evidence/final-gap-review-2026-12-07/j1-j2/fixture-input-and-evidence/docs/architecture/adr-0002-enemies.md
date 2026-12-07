# ADR-0002: Room enemy state machines

## Status
Proposed

## Date
2026-12-07

## Layer
Feature

## Summary
Synthetic proposed input, not accepted: data-driven patrol/pursuit and stationary guard roles.

## Decision
An enemy behavior module would own transitions and consume player observations without directly awarding player score. Exact perception/health parameters remain unresolved.

## Engine Compatibility

| Field | Value |
|---|---|
| **Layer** | Feature |
Web JavaScript is selected; no new package or engine integration has been approved.

## GDD Requirements Addressed
| TR-ID | GDD | Requirement | Coverage |
|---|---|---|---|
| TR-room-002 | design/gdd/room.md | Distinct Patrol Drone and Gate Keeper roles | Proposed |
