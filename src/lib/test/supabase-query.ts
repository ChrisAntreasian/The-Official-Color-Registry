import { vi } from 'vitest';

type QueryResult<T> = {
	data: T;
	count?: number | null;
};

export function createQueryBuilder<T>(result: QueryResult<T>) {
	const response = {
		data: result.data,
		count: result.count ?? null
	};

	const builder = {
		select: vi.fn(() => builder),
		eq: vi.fn(() => builder),
		not: vi.fn(() => builder),
		or: vi.fn(() => builder),
		order: vi.fn(() => builder),
		range: vi.fn(() => builder),
		limit: vi.fn(() => builder),
		single: vi.fn(() => Promise.resolve(response)),
		then<TResult1 = typeof response, TResult2 = never>(
			onfulfilled?: ((value: typeof response) => TResult1 | PromiseLike<TResult1>) | null,
			onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
		) {
			return Promise.resolve(response).then(onfulfilled, onrejected);
		}
	};

	return builder;
}

export function createSupabaseMock(builders: Record<string, unknown>) {
	return {
		from: vi.fn((table: string) => {
			const builder = builders[table];

			if (!builder) {
				throw new Error(`No mock registered for table: ${table}`);
			}

			return builder;
		})
	};
}