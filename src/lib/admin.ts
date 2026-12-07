// Admin Panel Utilities - Phase 1 Foundation
//
// Every async function takes an explicitly typed Supabase client as its first
// argument (e.g. `event.locals.supabase` from src/hooks.server.ts, or a client
// from createSupabaseClient in src/lib/supabase.ts). This module must never
// reach for a global singleton client.

import type { SupabaseClient } from '@supabase/supabase-js';
import type {
	AdminAuditLogInsertPayload,
	AdminAuditLogRow,
	BadgeInsertPayload,
	BadgeRow,
	Database,
	UserRow
} from './database.types';

type AdminClient = SupabaseClient<Database>;

// Economic effects for badge assignments, keyed by badge name. The sign of the
// effect is encoded in the map itself, so lookups never need a badge_type hint.
const POSITIVE_BADGE_EFFECTS: Readonly<Record<string, number>> = {
	Moderator: 50,
	Advocate: 75,
	'Community Member': 25,
	'Early Adopter': 30,
	'Bug Reporter': 40
};

const NEGATIVE_BADGE_EFFECTS: Readonly<Record<string, number>> = {
	'Bad Actor': -100,
	Harasser: -150,
	Spammer: -75,
	Scammer: -200
};

/**
 * Economic effect of assigning a badge, derived from the badge name alone.
 *
 * Positive badges (e.g. 'Moderator') return their positive value; negative
 * badges (e.g. 'Bad Actor') return their negative value. Unknown badge names
 * have no economic effect and return 0. The old `badge_type` parameter was
 * redundant (the name determines the sign) and was dropped in ticket 001.
 */
export function calculateBadgeEconomicEffect(badge_name: string): number {
	return POSITIVE_BADGE_EFFECTS[badge_name] ?? NEGATIVE_BADGE_EFFECTS[badge_name] ?? 0;
}

// Assign badge to user with audit trail
export async function assignBadge(
	client: AdminClient,
	userId: string,
	badge_payload: BadgeInsertPayload,
	adminId: string
): Promise<{ success: true; data: BadgeRow | null } | { success: false; error: unknown }> {
	try {
		const { data, error } = await client.from('badges').insert(badge_payload).select().single();

		if (error) return { success: false, error };

		await logAdminAction(client, {
			admin_id: adminId,
			action_type: 'reward',
			description: `Assigned ${badge_payload.badge_name} to @${userId}`,
			target_type: 'user',
			target_id: userId
		});

		return { success: true, data };
	} catch (error) {
		console.error('Error assigning badge:', error);
		return { success: false, error };
	}
}

// Revoke badge from user
// NOTE: out of scope for ticket 001 — still ignores query errors; ticket 003
// should replace this with an RPC that enforces and audits revocations.
export async function revokeBadge(
	client: AdminClient,
	userId: string,
	adminId: string,
	targetBadgeId: string | null = null
): Promise<{ success: boolean; data?: BadgeRow[] }> {
	let query = client.from('badges').delete().eq('user_id', userId);

	if (targetBadgeId) {
		query = query.eq('id', targetBadgeId);
	}

	const { data } = await query;

	return { success: true, data: data ?? undefined };
}

// Fine a user
// The previous implementation called `supabase.raw(...)`, which does not exist
// on a Supabase client. Real enforcement lands as the `fine_user` RPC
// (ticket 003) — do not build balance logic here.
export async function fineUser(
	client: AdminClient,
	userId: string,
	amount: number,
	reason: string,
	adminId: string
): Promise<never> {
	// Parameters are the intended fine_user RPC API; referenced here so the
	// stub keeps its signature without tripping no-unused-vars.
	void [client, userId, amount, reason, adminId];
	throw new Error('fineUser is not implemented: use the fine_user RPC instead (ticket 003)');
}

// Reward a user
// Superseded by the `reward_user` RPC (ticket 003); see fineUser above.
export async function rewardUser(
	client: AdminClient,
	userId: string,
	amount: number,
	reason: string,
	adminId: string
): Promise<never> {
	// Parameters are the intended reward_user RPC API; referenced here so the
	// stub keeps its signature without tripping no-unused-vars.
	void [client, userId, amount, reason, adminId];
	throw new Error('rewardUser is not implemented: use the reward_user RPC instead (ticket 003)');
}

// Freeze canvas access
// NOTE: only writes an audit row — actual canvas freezing is Phase 2
// (planned `canvas_sessions` table, docs/dev/features/color-economy.md).
export async function freezeCanvasAccess(
	client: AdminClient,
	userId: string,
	reason: string,
	adminId: string
): Promise<{ success: boolean }> {
	await logAdminAction(client, {
		admin_id: adminId,
		action_type: 'freeze_canvas',
		description: `Frozen canvas for @${userId} - Reason: ${reason}`,
		target_type: 'user',
		target_id: userId
	});

	return { success: true };
}

// Log admin action
export async function logAdminAction(
	client: AdminClient,
	payload: AdminAuditLogInsertPayload
): Promise<void> {
	const { error } = await client
		.from('admin_audit_log')
		.insert({ ...payload, timestamp: new Date().toISOString() })
		.select()
		.single();

	if (error) throw error;
}

// Get user's badges
export async function getUserBadges(client: AdminClient, userId: string): Promise<BadgeRow[]> {
	const { data, error } = await client.from('badges').select('*').eq('user_id', userId);

	if (error) throw error;

	return data ?? [];
}

// Get all admin users with balances
export async function getAdminUsers(client: AdminClient): Promise<UserRow[]> {
	const { data, error } = await client.from('users').select('*').eq('is_admin', true);

	if (error) throw error;

	return data ?? [];
}

// Get recent audit log
// NOTE: out of scope for ticket 001 — this filters `.eq('admin_id', adminId)`,
// i.e. entries made *by* that admin, which is likely wrong for an audit view.
// Ticket 003's RPC should define correct semantics and this can be deleted.
export async function getAuditLog(
	client: AdminClient,
	adminId: string,
	limit = 20
): Promise<AdminAuditLogRow[]> {
	const { data, error } = await client
		.from('admin_audit_log')
		.select('*')
		.eq('admin_id', adminId)
		.order('timestamp', { ascending: false })
		.limit(limit);

	if (error) throw error;

	return data ?? [];
}
