import type {
  InquestExtensionManifest,
  InquestMcpManifest,
  RemandManifest,
  SyncState,
} from '../../../tools/sync-upstream/src/schema-types.ts';
import rawInquestExtension from './inquest-extension.json' with { type: 'json' };
import rawInquestMcp from './inquest-mcp.json' with { type: 'json' };
import rawRemand from './remand.json' with { type: 'json' };
import rawSyncState from './sync-state.json' with { type: 'json' };

export const UPSTREAM_INQUEST_MCP = rawInquestMcp as InquestMcpManifest;
export const UPSTREAM_INQUEST_EXTENSION = rawInquestExtension as InquestExtensionManifest;
export const UPSTREAM_REMAND = rawRemand as RemandManifest;
export const UPSTREAM_SYNC_STATE = rawSyncState as SyncState;
