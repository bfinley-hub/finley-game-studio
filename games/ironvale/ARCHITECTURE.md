# Ironvale architecture

## Local demo

The static entry point is `dist/index.html`. Vite emits relative asset URLs. All artwork comes from drawing code, inline vector paths and CSS. Sound effects use Web Audio. The browser needs no application server or remote assets.

| Module | Responsibility |
| --- | --- |
| `src/data/` | Shared map, pathfinding, classes, loot tables, recipes and quest definitions |
| `src/sim/create.ts` | Deterministic initial entities and player state |
| `src/sim/types.ts` | Serializable state, player commands and event contracts |
| `src/sim/world.ts` | Applies commands and advances movement, gathering, interactions, economy and combat |
| `src/sim/combat.ts` and `progress.ts` | Attacks, enemy AI, statuses, rewards and derived stats |
| `src/sim/save.ts` | Versioned JSON snapshots and validation |
| `src/main.ts` | Input binding, local tick loop, event dispatch and HUD updates |
| `src/render/` and `src/ui/` | Canvas scene, interface, audio and browser persistence |

The simulation imports only TypeScript data and simulation modules. It owns no global clock or external I/O. Coordinates use world pixels, angles use radians, and durations use seconds. A tile spans 32 pixels. The generated 96 × 96 map is shared immutable-by-convention data. Each session owns its own mutable `WorldState`. Calls mutate that instance synchronously and return ordered events for the client. Each client effect, such as screen shake or a sound, is presentation only.

```ts
import { applyIntent, createWorld, stepWorld } from "./src/sim/world"
import { serializeSave, deserializeSave } from "./src/sim/save"

const state = createWorld("Ranger", "Shrimp")
const events = applyIntent(state, { type: "moveTo", x: 720, y: 1040 })
events.push(...stepWorld(state, 1 / 60))
const restored = deserializeSave(serializeSave(state))
```

The browser accumulates elapsed time in fixed 1/60 second ticks and caps the backlog after a stall. The solo game pauses while panels are open. Save, periodic autosave and page exit use `src/ui/storage.ts` and the single key `ironvale_save_v1`. Invalid snapshots yield null. Starting another character replaces that slot when the player enters the world. A restored session releases held keys.

## Hosting an authoritative simulation

A Node.js service on a VPS can bundle the same simulation and data entry points with a TypeScript-aware build tool. The service can run the example above as one instance per session. No Canvas or browser polyfills are needed. A WebSocket transport would replace the local command and tick wiring in `main.ts`. The renderer consumes the latest world view and the HUD reads the same fields and events in both modes.

1. Authenticate the connection. Select the character from a server-owned record. Load the versioned snapshot or create a world. Validate every incoming intent against a runtime schema, including finite bounded coordinates, known IDs, allowed slots and item keys. Enforce message size, rate and sequence limits. Never accept client state, rewards or time deltas as authoritative.
2. Queue commands by monotonically increasing input sequence. On each server tick, call `applyIntent` for queued inputs in order, then `stepWorld(world, 1/60)` once. Use server time and a bounded catch-up loop. Continue ticking when a client opens a panel.
3. Publish an initial view, then numbered snapshots or deltas at a lower network frequency, for example 15 Hz. Include the acknowledged input sequence and ordered events. Send a full view after reconnects or lost delta baselines. Interpolate entity positions between views on the client. Pass the resulting state to `Renderer.draw` and the existing HUD. Dispatch each sound, effect, notification and panel event once.
4. Save server-owned snapshots in durable storage. Keep private inventory, quest data and combat messages scoped to the owning session. Clear outstanding movement on disconnect.

The current world has one real player. The three wandering adventurers are simulated NPCs. A shared shard needs a player registry, actor IDs on commands and projectiles, enemy threat and loot attribution, and per-player visibility filtering. Advance shared enemies and timers once per shard tick. Build each recipient's view with their character in `player` and nearby peers represented as actor records. These additions belong in simulation and transport code. Canvas drawing and HUD presentation can retain the same view contract.

## Verification

Run `npm run typecheck`, `npm test` and `npm run build` from this directory. Vitest runs the simulation without a browser. The journey tests use commands and elapsed time to finish the quest chain as each class. The combat and progression tests also cover individual abilities, interruptions, boss timing, respawn and equipment changes.
