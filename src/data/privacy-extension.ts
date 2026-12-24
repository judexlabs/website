import { UPSTREAM_INQUEST_EXTENSION } from '@/data/upstream';

export interface DataDisclosureRow {
  readonly featureMode: string;
  readonly dataProcessed: string;
  readonly transmittedOffDevice: string;
  readonly destination: string;
}

export interface PermissionRow {
  readonly permission: string;
  readonly type: 'permissions' | 'host_permissions';
  readonly justification: string;
}

export const EXTENSION_DATA_DISCLOSURES: readonly DataDisclosureRow[] =
  UPSTREAM_INQUEST_EXTENSION.dataDisclosures;

export const EXTENSION_PERMISSIONS: readonly PermissionRow[] =
  UPSTREAM_INQUEST_EXTENSION.permissions as readonly PermissionRow[];

export const CHROME_DATA_USE_CERTIFICATIONS: readonly string[] =
  UPSTREAM_INQUEST_EXTENSION.chromeDataUseCertifications;
