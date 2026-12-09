import { getStore } from '@netlify/blobs'

// The workbook's publisher granted reuse. This flag provides an operational pause.
export const reuseAuthorized = () => process.env.VCS_REUSE_AUTHORIZED !== 'false'
export const snapshotKey = 'snapshot-v1'
export const snapshotStore = () => getStore({ name: 'vegan-cheat-sheet', consistency: 'strong' })
