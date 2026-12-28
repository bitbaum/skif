/**
 * Who was given Operations and when: AccountKit's own tables
 * (@bitbaum/accountkit/auth/managers), read by src/server/ops-access.ts.
 */
import { createManagerTables } from "@bitbaum/accountkit/auth/schema";

export const { adminInvites, adminEvents } = createManagerTables();
