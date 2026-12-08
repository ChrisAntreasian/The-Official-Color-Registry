export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
	graphql_public: {
		Tables: {
			[_ in never]: never;
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			graphql: {
				Args: {
					extensions?: Json;
					operationName?: string;
					query?: string;
					variables?: Json;
				};
				Returns: Json;
			};
		};
		Enums: {
			[_ in never]: never;
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
	public: {
		Tables: {
			admin_audit_log: {
				Row: {
					action_type: string | null;
					admin_id: string | null;
					description: string | null;
					id: string;
					target_id: string;
					target_type: string | null;
					timestamp: string | null;
				};
				Insert: {
					action_type?: string | null;
					admin_id?: string | null;
					description?: string | null;
					id?: string;
					target_id: string;
					target_type?: string | null;
					timestamp?: string | null;
				};
				Update: {
					action_type?: string | null;
					admin_id?: string | null;
					description?: string | null;
					id?: string;
					target_id?: string;
					target_type?: string | null;
					timestamp?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'admin_audit_log_admin_id_fkey';
						columns: ['admin_id'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					}
				];
			};
			badges: {
				Row: {
					assigned_by: string | null;
					badge_name: string;
					badge_type: string | null;
					created_at: string | null;
					description: string;
					id: string;
					user_id: string | null;
				};
				Insert: {
					assigned_by?: string | null;
					badge_name: string;
					badge_type?: string | null;
					created_at?: string | null;
					description: string;
					id?: string;
					user_id?: string | null;
				};
				Update: {
					assigned_by?: string | null;
					badge_name?: string;
					badge_type?: string | null;
					created_at?: string | null;
					description?: string;
					id?: string;
					user_id?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'badges_assigned_by_fkey';
						columns: ['assigned_by'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'badges_user_id_fkey';
						columns: ['user_id'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					}
				];
			};
			colors: {
				Row: {
					created_at: string;
					for_sale: boolean;
					hex: string;
					is_premium: boolean;
					is_rented: boolean;
					name: string | null;
					named_at: string | null;
					owner_id: string | null;
					price: number;
					rental_expires: string | null;
				};
				Insert: {
					created_at?: string;
					for_sale?: boolean;
					hex: string;
					is_premium?: boolean;
					is_rented?: boolean;
					name?: string | null;
					named_at?: string | null;
					owner_id?: string | null;
					price?: number;
					rental_expires?: string | null;
				};
				Update: {
					created_at?: string;
					for_sale?: boolean;
					hex?: string;
					is_premium?: boolean;
					is_rented?: boolean;
					name?: string | null;
					named_at?: string | null;
					owner_id?: string | null;
					price?: number;
					rental_expires?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'colors_owner_id_fkey';
						columns: ['owner_id'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					}
				];
			};
			listings: {
				Row: {
					color_hex: string;
					created_at: string;
					expires_at: string | null;
					id: string;
					price: number;
					seller_id: string;
					type: Database['public']['Enums']['listing_type'];
				};
				Insert: {
					color_hex: string;
					created_at?: string;
					expires_at?: string | null;
					id?: string;
					price: number;
					seller_id: string;
					type: Database['public']['Enums']['listing_type'];
				};
				Update: {
					color_hex?: string;
					created_at?: string;
					expires_at?: string | null;
					id?: string;
					price?: number;
					seller_id?: string;
					type?: Database['public']['Enums']['listing_type'];
				};
				Relationships: [
					{
						foreignKeyName: 'listings_color_hex_fkey';
						columns: ['color_hex'];
						isOneToOne: true;
						referencedRelation: 'colors';
						referencedColumns: ['hex'];
					},
					{
						foreignKeyName: 'listings_seller_id_fkey';
						columns: ['seller_id'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					}
				];
			};
			transactions: {
				Row: {
					color_hex: string;
					created_at: string;
					from_user: string | null;
					id: string;
					price: number;
					to_user: string;
					type: Database['public']['Enums']['transaction_type'];
				};
				Insert: {
					color_hex: string;
					created_at?: string;
					from_user?: string | null;
					id?: string;
					price: number;
					to_user: string;
					type: Database['public']['Enums']['transaction_type'];
				};
				Update: {
					color_hex?: string;
					created_at?: string;
					from_user?: string | null;
					id?: string;
					price?: number;
					to_user?: string;
					type?: Database['public']['Enums']['transaction_type'];
				};
				Relationships: [
					{
						foreignKeyName: 'transactions_color_hex_fkey';
						columns: ['color_hex'];
						isOneToOne: false;
						referencedRelation: 'colors';
						referencedColumns: ['hex'];
					},
					{
						foreignKeyName: 'transactions_from_user_fkey';
						columns: ['from_user'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'transactions_to_user_fkey';
						columns: ['to_user'];
						isOneToOne: false;
						referencedRelation: 'users';
						referencedColumns: ['id'];
					}
				];
			};
			users: {
				Row: {
					balance: number;
					created_at: string;
					email: string;
					id: string;
					is_admin: boolean | null;
					role: string | null;
					updated_at: string;
					username: string;
				};
				Insert: {
					balance?: number;
					created_at?: string;
					email: string;
					id: string;
					is_admin?: boolean | null;
					role?: string | null;
					updated_at?: string;
					username: string;
				};
				Update: {
					balance?: number;
					created_at?: string;
					email?: string;
					id?: string;
					is_admin?: boolean | null;
					role?: string | null;
					updated_at?: string;
					username?: string;
				};
				Relationships: [];
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			buy_color: {
				Args: { buyer_id: string; listing_id: string };
				Returns: Json;
			};
			claim_color: {
				Args: { hex_value: string; user_id: string };
				Returns: Json;
			};
			expire_rentals: { Args: never; Returns: number };
			fine_user: {
				Args: { p_amount: number; p_reason: string; p_user_id: string };
				Returns: Json;
			};
			get_admin_users: { Args: never; Returns: Json };
			get_audit_log: { Args: { p_limit?: number }; Returns: Json };
			get_color_price: { Args: { hex_value: string }; Returns: number };
			list_color_for_sale: {
				Args: {
					hex_value: string;
					sale_price: number;
					sale_type?: string;
					user_id: string;
				};
				Returns: Json;
			};
			remove_listing: {
				Args: { hex_value: string; user_id: string };
				Returns: Json;
			};
			rename_color: {
				Args: { p_hex_value: string; p_new_name: string; p_user_id: string };
				Returns: Json;
			};
			reward_user: {
				Args: { p_amount: number; p_reason: string; p_user_id: string };
				Returns: Json;
			};
		};
		Enums: {
			listing_type: 'sale' | 'rental';
			transaction_type: 'claim' | 'buy' | 'sell' | 'rent';
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
	DefaultSchemaTableNameOrOptions extends
		| keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		| { schema: keyof DatabaseWithoutInternals },
	TableName extends DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
				DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
		: never = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
			DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
			Row: infer R;
		}
		? R
		: never
	: DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
				Row: infer R;
			}
			? R
			: never
		: never;

export type TablesInsert<
	DefaultSchemaTableNameOrOptions extends
		| keyof DefaultSchema['Tables']
		| { schema: keyof DatabaseWithoutInternals },
	TableName extends DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Insert: infer I;
		}
		? I
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Insert: infer I;
			}
			? I
			: never
		: never;

export type TablesUpdate<
	DefaultSchemaTableNameOrOptions extends
		| keyof DefaultSchema['Tables']
		| { schema: keyof DatabaseWithoutInternals },
	TableName extends DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Update: infer U;
		}
		? U
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Update: infer U;
			}
			? U
			: never
		: never;

export type Enums<
	DefaultSchemaEnumNameOrOptions extends
		| keyof DefaultSchema['Enums']
		| { schema: keyof DatabaseWithoutInternals },
	EnumName extends DefaultSchemaEnumNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
		: never = never
> = DefaultSchemaEnumNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
	: DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
		? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
		: never;

export type CompositeTypes<
	PublicCompositeTypeNameOrOptions extends
		| keyof DefaultSchema['CompositeTypes']
		| { schema: keyof DatabaseWithoutInternals },
	CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
		: never = never
> = PublicCompositeTypeNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
	: PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
		? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
		: never;

export const Constants = {
	graphql_public: {
		Enums: {}
	},
	public: {
		Enums: {
			listing_type: ['sale', 'rental'],
			transaction_type: ['claim', 'buy', 'sell', 'rent']
		}
	}
} as const;
// ============================================
// Custom types for joined/component data
// ============================================

// Base table row types
export type ColorRow = Tables<'colors'>;
export type UserRow = Tables<'users'>;
export type TransactionRow = Tables<'transactions'>;
export type ListingRow = Tables<'listings'>;

// Color with owner relationship
export type ColorWithOwner = ColorRow & {
	users?: { id: string; username: string } | null;
};

// Transaction with user profiles
export type TransactionWithUsers = TransactionRow & {
	to_user_profile?: { username: string } | null;
	from_user_profile?: { username: string } | null;
};

// Listing with color and seller
export type ListingWithDetails = ListingRow & {
	color?: ColorRow;
	seller?: { id: string; username: string };
};

// Profile type (subset of UserRow used in layouts)
export type Profile = Pick<UserRow, 'id' | 'username' | 'balance'>;

// ============================================
// NEW TABLES FOR COLOR ECONOMY PLATFORM
// ============================================

// Admin users table
export type UserRowWithAdminFlags = Tables<'users'> & {
	is_admin: boolean;
};

// Badge types for user behavior tracking
type BadgeType = 'positive' | 'negative';

// Badges row - tracks user behavior effects on economy
export type BadgeRow = {
	id: string;
	user_id: string;
	badge_type: BadgeType; // positive (reward) or negative (penalty)
	badge_name: string; // e.g., "Moderator", "Bad Actor"
	description: string; // e.g., "Flagged 5+ racist images correctly"
	created_at: string;
	assigned_by: string | null; // Admin ID who assigned it
};

// Insert payload for new badges
export type BadgeInsertPayload = {
	user_id: string;
	badge_type: BadgeType;
	badge_name: string;
	description: string;
	created_at?: string;
	assigned_by: string | null;
};

// Update payload for existing badges
export type BadgeUpdatePayload = Partial<Omit<BadgeRow, 'id' | 'created_at'>>;

// Admin audit log - tracks all admin actions for transparency
type AdminActionType = 'fine' | 'reward' | 'freeze_canvas' | 'override' | 'ban_user';

export type AdminAuditLogRow = {
	id: string;
	admin_id: string;
	action_type: AdminActionType;
	description: string; // What triggered this? What was the result?
	target_type: 'user' | 'color' | 'canvas';
	target_id: string; // User ID, color HEX, or canvas session ID
	timestamp: string;
};

// Insert payload for audit logs
export type AdminAuditLogInsertPayload = {
	admin_id: string;
	action_type: AdminActionType;
	description: string;
	target_type: 'user' | 'color' | 'canvas';
	target_id: string;
	timestamp?: string;
};

// Update payload for audit logs
export type AdminAuditLogUpdatePayload = Partial<Omit<AdminAuditLogRow, 'id' | 'timestamp'>>;
