// ============================================
// Admin Layout - Protects admin-only routes
// ============================================

import type { LayoutLoad } from './$types';
import type { UserRowWithAdminFlags } from '$lib/database.types';

export const load: LayoutLoad = async ({ locals }) => {
  // Check if user is admin
  const user = (await locals.safeGetSession())?.user as UserRowWithAdminFlags;

  if (!user || !user.is_admin) {
    throw new Response('Unauthorized', { status: 401 });
  }

  return {};
};
