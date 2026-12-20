/*
 * Keeps the Specmoor surfaces on one page in step without polling. The
 * work item panel and the sidebar are separate modules, so when a button in
 * one of them changes something (a step of the demo guide, a resolution),
 * the other would only find out at its next guide check or a manual Refresh.
 *
 * Instead, the module that made the change announces it, with the fresh data
 * it already has, over Forge bridge events (which reach the other modules of
 * this app on the same page) and to the other listeners in its own module.
 * A listener applies the data it was sent when it is for the same place, so
 * keeping in step costs no SQL request; only a listener on another place
 * reloads, once, and only after a person pressed a button.
 *
 * Pure apart from the transport passed in, so it is unit-tested.
 */

export const CHANGED_EVENT = 'specmoor-changed';

/**
 * transport: { emit(name, payload) => Promise, on(name, cb) => Promise<{ unsubscribe }> }
 * instance:  id of this module, so a module never handles its own bridge echo.
 */
export function createSync(transport, instance = Math.random().toString(36).slice(2)) {
  const local = new Map();
  let nextId = 1;
  let remote = null;

  const deliver = (payload, skipId) => {
    for (const [id, listener] of local) {
      if (id === skipId) continue;
      if (listener.remoteOnly && payload.instance === instance) continue;
      try {
        listener.onChange(payload);
      } catch (e) {
        // One broken listener must not stop the others.
      }
    }
  };

  const ensureRemote = () => {
    if (remote || !transport) return;
    try {
      remote = Promise.resolve(
        transport.on(CHANGED_EVENT, (payload) => {
          // Changes from this module were already delivered locally.
          if (!payload || payload.instance === instance) return;
          deliver(payload, null);
        }),
      ).catch(() => null);
    } catch (e) {
      // No bridge events on this host: the guide's own checks still catch up.
      remote = Promise.resolve(null);
    }
  };

  return {
    instance,
    /** Registers a listener; returns its id (pass it to announce to skip yourself) and an unsubscribe. */
    listen(onChange, { remoteOnly = false } = {}) {
      const id = nextId++;
      local.set(id, { onChange, remoteOnly });
      ensureRemote();
      return {
        id,
        unsubscribe: () => {
          local.delete(id);
        },
      };
    },
    /** Tells every other listener, here and in the other modules on the page, what changed. */
    announce(change, fromId = null) {
      const payload = { ...change, instance };
      deliver(payload, fromId);
      try {
        if (transport) Promise.resolve(transport.emit(CHANGED_EVENT, payload)).catch(() => null);
      } catch (e) {
        // As above: without bridge events only this module is kept in step.
      }
      return payload;
    },
  };
}

/** True when a guide answer was made for the same place this guide shows, so it can be applied as is. */
export function samePlace(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === 'issue') return a.issueKey === b.issueKey;
  if (a.kind === 'page') return String(a.pageId) === String(b.pageId);
  return a.kind === 'project';
}
