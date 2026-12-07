// Admin Panel Utilities - Phase 1 Foundation

import type { Database } from './database.types';
import type { 
  BadgeRow, 
  BadgeInsertPayload, 
  AdminAuditLogRow, 
  AdminAuditLogInsertPayload 
} from './database.types';

const supabase = (globalThis as any).supabase;

// Economic effect calculation for badge assignments
export function calculateBadgeEconomicEffect(
  badge_type: 'positive' | 'negative',
  badge_name: string
): number {
  const positiveEffects = {
    'Moderator': 50,
    'Advocate': 75,
    'Community Member': 25,
    'Early Adopter': 30,
    'Bug Reporter': 40,
  };

  const negativeEffects = {
    'Bad Actor': -100,
    'Harasser': -150,
    'Spammer': -75,
    'Scammer': -200,
  };

  const baseEffect = 
    positiveEffects[badge_name] || 
    (positiveEffects.hasOwnProperty(badge_name) ? 10 : 10);
  
  return negativeEffects[badge_name] || -baseEffect;
}

// Assign badge to user with audit trail
export async function assignBadge(
  userId: string,
  badge_payload: BadgeInsertPayload,
  adminId: string
): Promise<{ success: boolean; data?: any; error?: any }> {
  try {
    const { data: badgeData, error } = await supabase
      .from('badges')
      .insert(badge_payload)
      .select()
      .single();

    if (error) throw error;

    await logAdminAction({
      admin_id: adminId,
      action_type: 'reward' as const,
      description: `Assigned ${badge_payload.badge_name} to @${userId}`,
      target_type: 'user',
      target_id: userId
    });

    return { success: true, data: badgeData };
  } catch (error) {
    console.error('Error assigning badge:', error);
    return { success: false, error };
  }
}

// Revoke badge from user
export async function revokeBadge(
  userId: string,
  adminId: string,
  targetBadgeId: string | null = null
): Promise<{ success: boolean; data?: any }> {
  let query = supabase
    .from('badges')
    .delete()
    .eq('user_id', userId);

  if (targetBadgeId) {
    query.eq('id', targetBadgeId);
  }

  const { data: deletedBadges, error } = await query;

  return { success: true, data: deletedBadges };
}

// Fine a user
export async function fineUser(
  userId: string,
  amount: number,
  reason: string,
  adminId: string
): Promise<{ success: boolean }> {
  const { data: updatedBalance, error } = await supabase
    .from('users')
    .update({ balance: supabase.raw(`balance - ${amount}`) })
    .eq('id', userId);

  return { success: true, data: updatedBalance };
}

// Reward a user
export async function rewardUser(
  userId: string,
  amount: number,
  reason: string,
  adminId: string
): Promise<{ success: boolean }> {
  const { data: updatedBalance, error } = await supabase
    .from('users')
    .update({ balance: supabase.raw(`balance + ${amount}`) })
    .eq('id', userId);

  return { success: true, data: updatedBalance };
}

// Freeze canvas access
export async function freezeCanvasAccess(
  userId: string,
  reason: string,
  adminId: string
): Promise<{ success: boolean }> {
  await logAdminAction({
    admin_id: adminId,
    action_type: 'freeze_canvas' as const,
    description: `Frozen canvas for @${userId} - Reason: ${reason}`,
    target_type: 'user',
    target_id: userId
  });

  return { success: true };
}

// Log admin action
export async function logAdminAction(payload: any) {
  const { data, error } = await supabase
    .from('admin_audit_log')
    .insert({ ...payload, timestamp: new Date().toISOString() })
    .select()
    .single();

  if (error) throw error;
}

// Get user's badges
export async function getUserBadges(userId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('badges')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;

  return data || [];
}

// Get all admin users with balances
export async function getAdminUsers(): Promise<any[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('is_admin', true);

  if (error) throw error;

  return data || [];
}

// Get recent audit log
export async function getAuditLog(adminId: string, limit: number = 20): Promise<any[]> {
  const { data, error } = await supabase
    .from('admin_audit_log')
    .select('*')
    .eq('admin_id', adminId)
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data || [];
}