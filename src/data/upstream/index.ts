import inquestExtensionJson from './inquest-extension.json' with { type: 'json' };
import inquestMcpJson from './inquest-mcp.json' with { type: 'json' };
import remandJson from './remand.json' with { type: 'json' };
import syncStateJson from './sync-state.json' with { type: 'json' };

export const UPSTREAM_INQUEST_MCP = inquestMcpJson;
export const UPSTREAM_INQUEST_EXTENSION = inquestExtensionJson;
export const UPSTREAM_REMAND = remandJson;
export const UPSTREAM_SYNC_STATE = syncStateJson;
