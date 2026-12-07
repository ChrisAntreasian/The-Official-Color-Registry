import { describe, expect, it, vi } from 'vitest';
import { load, actions } from './+page.server';
import { createSupabaseMock, type RpcResult } from '$lib/test/supabase-query';

const USER_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

// Loose shape for what load/actions resolve to in these assertions.
type LoadResult = {
	adminUsers: unknown[];
	auditLog: unknown[];
	usersError?: string;
	auditError?: string;
};
type ActionResultLike = {
	ok?: boolean;
	status?: number;
	message?: string;
	data?: { error?: string };
};

const usersPayload = {
	success: true,
	users: [
		{
			id: USER_ID,
			username: 'alice',
			balance: 100,
			is_admin: false,
			role: 'user',
			created_at: '2026-01-01T00:00:00Z'
		}
	]
};

const OK_USERS: RpcResult = { data: usersPayload, error: null };

const auditPayload = {
	success: true,
	entries: [
		{
			id: 'entry-1',
			admin_id: 'admin-1',
			action_type: 'fine',
			description: 'Fined 5 credits: spam',
			target_type: 'user',
			target_id: USER_ID,
			timestamp: '2026-12-07T00:00:00Z'
		}
	]
};
const OK_AUDIT: RpcResult = { data: auditPayload, error: null };

function makeLocals(rpcResults: Record<string, RpcResult>) {
	return {
		safeGetSession: vi.fn(),
		supabase: createSupabaseMock({}, rpcResults)
	};
}

function adjustmentRequest(body: Record<string, string>) {
	return new Request('http://localhost:5173/admin?/fine', {
		method: 'POST',
		body: new URLSearchParams(body)
	});
}

describe('admin page load', () => {
	it('calls both admin RPCs and returns users and audit entries', async () => {
		const locals = makeLocals({ get_admin_users: OK_USERS, get_audit_log: OK_AUDIT });

		const result = (await load({ locals } as never)) as LoadResult;

		expect(locals.supabase.rpc).toHaveBeenCalledWith('get_admin_users');
		expect(locals.supabase.rpc).toHaveBeenCalledWith('get_audit_log', { p_limit: 50 });
		expect(result.adminUsers).toEqual(usersPayload.users);
		expect(result.auditLog).toEqual(auditPayload.entries);
		expect(result.usersError).toBeUndefined();
		expect(result.auditError).toBeUndefined();
	});

	it('surfaces an RPC transport error instead of returning an empty dashboard', async () => {
		const locals = makeLocals({
			get_admin_users: {
				data: null,
				error: { message: 'function "get_admin_users" does not exist' }
			},
			get_audit_log: OK_AUDIT
		});

		const result = (await load({ locals } as never)) as LoadResult;

		expect(result.adminUsers).toEqual([]);
		expect(result.usersError).toContain('does not exist');
	});

	it('surfaces the RPC not-authorized payload when the caller is not an admin', async () => {
		const locals = makeLocals({
			get_admin_users: { data: { success: false, error: 'Not authorized' }, error: null },
			get_audit_log: { data: { success: false, error: 'Not authorized' }, error: null }
		});

		const result = (await load({ locals } as never)) as LoadResult;

		expect(result.usersError).toBe('Not authorized');
		expect(result.auditError).toBe('Not authorized');
	});
});

describe('admin fine action', () => {
	const valid = { user_id: USER_ID, amount: '25', reason: 'spam' };

	it('calls fine_user with validated args and reloads the audit log', async () => {
		const locals = makeLocals({
			fine_user: { data: { success: true, new_balance: 75 }, error: null },
			get_audit_log: OK_AUDIT
		});

		const result = (await actions.fine({
			request: adjustmentRequest(valid),
			locals
		} as never)) as ActionResultLike;

		expect(locals.supabase.rpc).toHaveBeenCalledWith('fine_user', {
			p_user_id: USER_ID,
			p_amount: 25,
			p_reason: 'spam'
		});
		expect(locals.supabase.rpc).toHaveBeenCalledWith('get_audit_log', { p_limit: 50 });
		expect(result).toMatchObject({ ok: true });
	});

	it.each<[string, Record<string, string>]>([
		['amount <= 0', { ...valid, amount: '0' }],
		['negative amount', { ...valid, amount: '-5' }],
		['missing amount', { ...valid, amount: '' }],
		['empty reason', { ...valid, reason: '   ' }],
		['missing user id', { user_id: '', amount: '10', reason: 'spam' }],
		['invalid user id', { ...valid, user_id: 'not-a-uuid' }]
	])('rejects %s without calling the RPC', async (_label, body) => {
		const locals = makeLocals({ get_audit_log: OK_AUDIT });

		const result = (await actions.fine({
			request: adjustmentRequest(body),
			locals
		} as never)) as ActionResultLike;

		expect(result).toMatchObject({ status: 400 });
		expect(result.data?.error).toBeTruthy();
		expect(locals.supabase.rpc).not.toHaveBeenCalledWith('fine_user', expect.anything());
	});

	it('fails with the RPC error message when fine_user reports failure', async () => {
		const locals = makeLocals({
			fine_user: { data: { success: false, error: 'Insufficient balance' }, error: null },
			get_audit_log: OK_AUDIT
		});

		const result = (await actions.fine({
			request: adjustmentRequest(valid),
			locals
		} as never)) as ActionResultLike;

		expect(result).toMatchObject({ status: 400 });
		expect(result.data?.error).toBe('Insufficient balance');
	});

	it('fails when the RPC rejects a non-admin caller', async () => {
		const locals = makeLocals({
			fine_user: { data: { success: false, error: 'Not authorized' }, error: null },
			get_audit_log: OK_AUDIT
		});

		const result = (await actions.fine({
			request: adjustmentRequest(valid),
			locals
		} as never)) as ActionResultLike;

		expect(result).toMatchObject({ status: 400 });
		expect(result.data?.error).toBe('Not authorized');
	});
});

describe('admin reward action', () => {
	const valid = { user_id: USER_ID, amount: '50', reason: 'great contribution' };

	it('calls reward_user with validated args and reloads the audit log', async () => {
		const locals = makeLocals({
			reward_user: { data: { success: true, new_balance: 150 }, error: null },
			get_audit_log: OK_AUDIT
		});

		const result = (await actions.reward({
			request: adjustmentRequest(valid),
			locals
		} as never)) as ActionResultLike;

		expect(locals.supabase.rpc).toHaveBeenCalledWith('reward_user', {
			p_user_id: USER_ID,
			p_amount: 50,
			p_reason: 'great contribution'
		});
		expect(locals.supabase.rpc).toHaveBeenCalledWith('get_audit_log', { p_limit: 50 });
		expect(result).toMatchObject({ ok: true });
	});

	it.each<[string, Record<string, string>]>([
		['amount <= 0', { ...valid, amount: '0' }],
		['empty reason', { ...valid, reason: '' }]
	])('rejects %s without calling the RPC', async (_label, body) => {
		const locals = makeLocals({ get_audit_log: OK_AUDIT });

		const result = (await actions.reward({
			request: adjustmentRequest(body),
			locals
		} as never)) as ActionResultLike;

		expect(result).toMatchObject({ status: 400 });
		expect(result.data?.error).toBeTruthy();
		expect(locals.supabase.rpc).not.toHaveBeenCalledWith('reward_user', expect.anything());
	});
});
