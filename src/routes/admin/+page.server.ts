import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { SupabaseClient } from '@supabase/supabase-js';

// Dashboard data comes exclusively from the ticket-003 RPCs
// (supabase/migrations/20261207000001_admin_rpc_functions.sql):
// get_admin_users, get_audit_log, fine_user, reward_user.
// No direct table reads here on purpose — the RPCs self-enforce is_admin
// and fine/reward write the audit trail server-side.

const AUDIT_LOG_LIMIT = 50;

// users.id is UUID (001_initial_schema.sql), so reject malformed ids
// before they hit Postgres.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AdminUserRow {
	id: string;
	username: string;
	balance: number;
	is_admin: boolean;
	role: string;
	created_at: string;
}

export interface AuditEntry {
	id: string;
	admin_id: string;
	action_type: string;
	description: string;
	target_type: string | null;
	target_id: string | null;
	timestamp: string;
}

// Every admin RPC returns JSONB shaped like { success, ... } | { success: false, error }.
type UsersPayload = { success?: boolean; users?: AdminUserRow[]; error?: string } | null;
type AuditPayload = { success?: boolean; entries?: AuditEntry[]; error?: string } | null;
type AdjustmentPayload = { success?: boolean; new_balance?: number; error?: string } | null;

async function loadAuditLog(
	supabase: SupabaseClient
): Promise<{ entries: AuditEntry[]; error?: string }> {
	const { data, error } = await supabase.rpc('get_audit_log', { p_limit: AUDIT_LOG_LIMIT });

	if (error) {
		return { entries: [], error: error.message };
	}

	const payload = data as AuditPayload;
	if (payload && payload.success === false) {
		return { entries: [], error: payload.error ?? 'Unable to load audit log' };
	}

	return { entries: payload?.entries ?? [] };
}

export const load: PageServerLoad = async ({ locals }) => {
	const { data, error } = await locals.supabase.rpc('get_admin_users');

	let adminUsers: AdminUserRow[] = [];
	let usersError: string | undefined;

	if (error) {
		// Surface RPC failures (e.g. migration not yet applied) to the page
		// instead of silently rendering an empty dashboard.
		usersError = error.message;
	} else {
		const payload = data as UsersPayload;
		if (payload && payload.success === false) {
			usersError = payload.error ?? 'Unable to load users';
		} else {
			adminUsers = payload?.users ?? [];
		}
	}

	const audit = await loadAuditLog(locals.supabase);

	return {
		adminUsers,
		auditLog: audit.entries,
		usersError,
		auditError: audit.error
	};
};

async function adjustment(
	request: Request,
	locals: App.Locals,
	rpcName: 'fine_user' | 'reward_user',
	verb: string,
	formAction: 'fine' | 'reward'
) {
	const formData = await request.formData();
	const userId = String(formData.get('user_id') ?? '').trim();
	const amountRaw = String(formData.get('amount') ?? '').trim();
	const reason = String(formData.get('reason') ?? '').trim();

	if (!userId || !UUID_RE.test(userId)) {
		return fail(400, { action: formAction, error: 'Select a valid user.' });
	}

	const amount = Number(amountRaw);
	if (amountRaw === '' || !Number.isInteger(amount) || amount <= 0) {
		return fail(400, { action: formAction, error: 'Amount must be a positive whole number.' });
	}

	if (!reason) {
		return fail(400, { action: formAction, error: 'A reason is required for the audit trail.' });
	}

	const { data, error } = await locals.supabase.rpc(rpcName, {
		p_user_id: userId,
		p_amount: amount,
		p_reason: reason
	});

	if (error) {
		return fail(500, { action: formAction, error: error.message });
	}

	const payload = data as AdjustmentPayload;
	if (!payload || payload.success !== true) {
		// Covers the RPC's own is_admin / balance / user-not-found rejections.
		return fail(400, {
			action: formAction,
			error: payload?.error ?? `Unable to ${formAction} user.`
		});
	}

	// Reload the audit log so the dashboard reflects the new entry.
	const audit = await loadAuditLog(locals.supabase);

	return {
		ok: true as const,
		action: formAction,
		message: `${verb} ${amount} credit${amount === 1 ? '' : 's'} for ${userId}. New balance: ${payload.new_balance}.`,
		auditError: audit.error
	};
}

// Authorization stays server-side: the /admin layout guard (ticket 002) plus
// the RPC's own is_admin check. No client-side-only protection here.
export const actions: Actions = {
	fine: ({ request, locals }) => adjustment(request, locals, 'fine_user', 'Fined', 'fine'),
	reward: ({ request, locals }) => adjustment(request, locals, 'reward_user', 'Rewarded', 'reward')
};
