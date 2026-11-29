/**
 * Room events: small things a room shares with everyone else in it (a sculpture raised, a lever pulled), relayed by the
 * server to the players in the same room and kept there for a while (the last few hundred a room) so someone who
 * arrives later gets them too, flagged `replay`. A room uses it through its context (`ctx.sendRoomEvent`,
 * `ctx.onRoomEvent`); the app connects it to the multiplayer client (`setSender`, `deliver`).
 *
 * Your own events never come back to you. Each delivered event has the server's `id` (rising within a room), so a room
 * mounted twice (the one you're in and a portal's preview of it) can apply each once.
 */

/** How big an event's data may be, as JSON (bytes). */
export const MAX_ROOM_EVENT_BYTES = 4096;

export interface RoomEventFrom {
  /** the player who sent it */
  playerId: string;
  /** the server's number for it, rising within a room */
  id: number;
  /** when the server took it (ms since the epoch) */
  sentAt: number;
  /** true when it's from before you arrived (the room's kept log, replayed on entry) */
  replay: boolean;
}

export type RoomEventHandler = (data: unknown, from: RoomEventFrom) => void;

export class RoomEventBus {
  private readonly handlers = new Map<string, Set<RoomEventHandler>>();
  private sender: ((worldId: string, data: unknown) => boolean) | null = null;

  /** the app's way to the server (null: offline, events go nowhere) */
  setSender(fn: ((worldId: string, data: unknown) => boolean) | null): void {
    this.sender = fn;
  }

  /** share `data` with the others in `worldId`: false if it's too big or there's no connection */
  send(worldId: string, data: unknown): boolean {
    let json: string;
    try { json = JSON.stringify(data); } catch { return false; }
    if (json === undefined || json.length > MAX_ROOM_EVENT_BYTES) return false;
    return this.sender ? this.sender(worldId, data) : false;
  }

  /** listen to `worldId`'s events; returns the way to stop */
  on(worldId: string, fn: RoomEventHandler): () => void {
    let set = this.handlers.get(worldId);
    if (!set) this.handlers.set(worldId, (set = new Set()));
    set.add(fn);
    return () => { set!.delete(fn); };
  }

  /** an event from the server, to the room's listeners */
  deliver(worldId: string, data: unknown, from: RoomEventFrom): void {
    for (const fn of this.handlers.get(worldId) ?? []) {
      try { fn(data, from); } catch (error) { console.warn(`[room-events] ${worldId} listener failed`, error); }
    }
  }
}

/** the one bus the app and its rooms share */
export const roomEvents = new RoomEventBus();
