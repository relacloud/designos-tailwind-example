interface PageHistoryEntry {
  id: string;
  page: any;
  label: string;
  source?: "manual" | "agent" | "restore";
  timestamp: number;
}

interface PageHistoryPersistence {
  load(input: { pageId: string }): Promise<PageHistoryEntry[]>;
  save(input: { pageId: string; entries: PageHistoryEntry[] }): Promise<void>;
  clear?(input: { pageId: string }): Promise<void>;
}

const histories = new Map<string, PageHistoryEntry[]>();

function key(namespace: string, pageId: string): string {
  return `designos:local-demo-history:${namespace}:${pageId}`;
}

/**
 * Demo-only host adapter. History survives editor remounts in this browser
 * process but is intentionally not persisted to localStorage or a backend.
 */
export function createMemoryPageHistory(namespace: string): PageHistoryPersistence {
  return {
    async load({ pageId }) {
      return structuredClone(histories.get(key(namespace, pageId)) ?? []);
    },
    async save({ pageId, entries }) {
      histories.set(key(namespace, pageId), structuredClone(entries));
    },
    async clear({ pageId }) {
      histories.delete(key(namespace, pageId));
    },
  };
}
