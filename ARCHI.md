# ARCHITECTURE

## Data Flow Diagram
(client) -> draw event -> (server) -> broadcast -> (clients)
Include: join_room, draw, op_update, state

## WebSocket Protocol
List message types and sample payloads (draw, op, state, cursor, undo, redo, clear)

## Undo/Redo Strategy
- Immutable ops with active flag
- Undo toggles active=false
- Redraw by replaying active ops

## Performance Decisions
- Paths (coarse ops) rather than per-move events
- Offscreen redraw strategy recommended
- Snapshotting once ops exceed threshold

## Conflict Resolution
- Global ops replay ensures deterministic final canvas
- Option: restrict undo to owner for user-scoped undo (explain pros/cons)
