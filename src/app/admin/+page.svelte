<script lang="ts">
  import type { PageData } from './$types';
  
  let data = $props<{ 
    adminUsers: any[],
    auditLog: any[]
  }>();

  const formatCurrency = (amount: number): string => `$${Math.floor(amount)}`;
</script>

<main class="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 class="text-3xl font-bold text-white mb-2">🛡️ Admin Panel</h1>
      <p class="text-gray-400">Manage economy and monitor activity</p>
    </div>
    
    <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
      <p class="text-sm text-gray-400 mb-1">Total Platform Balance (Monitored)</p>
      <p class="text-2xl font-bold text-green-400">{formatCurrency(data.adminUsers.reduce((s, u) => s + u.balance, 0))}</p>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-gray-800 border border-gray-700 rounded-xl p-5">
      <span class="text-3xl">💸</span>
      <h2 class="font-bold text-white mt-2">Fine User</h2>
      <button class="mt-4 px-3 py-1 bg-red-600 rounded-lg hover:bg-red-700 text-white text-sm font-medium">Take Action</button>
    </div>

    <div class="bg-gray-800 border border-gray-700 rounded-xl p-5">
      <span class="text-3xl">💰</span>
      <h2 class="font-bold text-white mt-2">Reward User</h2>
      <button class="mt-4 px-3 py-1 bg-green-600 rounded-lg hover:bg-green-700 text-white text-sm font-medium">Take Action</button>
    </div>

    <div class="bg-gray-800 border border-gray-700 rounded-xl p-5">
      <span class="text-3xl">📋</span>
      <h2 class="font-bold text-white mt-2">Audit Log</h2>
      <button class="mt-4 px-3 py-1 bg-yellow-600 rounded-lg hover:bg-yellow-700 text-white text-sm font-medium">View Log</button>
    </div>

    <div class="bg-gray-800 border border-gray-700 rounded-xl p-5">
      <span class="text-3xl">👥</span>
      <h2 class="font-bold text-white mt-2">Users</h2>
      <button class="mt-4 px-3 py-1 bg-blue-600 rounded-lg hover:bg-blue-700 text-white text-sm font-medium">List Users</button>
    </div>
  </div>

  {#if auditLog.length > 0}
    <section class="bg-gray-800 border border-gray-700 rounded-xl p-6 mt-6">
      <h2 class="text-xl font-bold text-white mb-4 flex items-center gap-3">📋 Audit Log</h2>
      <div class="space-y-3 max-h-96 overflow-y-auto pr-2">
        {#each auditLog as entry}
          <div class="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <span class="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300 capitalize">{entry.action_type}</span>
            <p class="text-sm text-gray-300 mt-2">{entry.description}</p>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  {#if data.adminUsers.length > 0}
    <section class="bg-gray-800 border border-gray-700 rounded-xl p-6 mt-6">
      <h2 class="text-xl font-bold text-white mb-4 flex items-center gap-3">👥 Admin Users ({data.adminUsers.length})</h2>
      {#each data.adminUsers as user}
        <div class="bg-gray-900 border border-gray-700 rounded-lg p-4 mb-3">
          <h3 class="font-bold text-white">@{user.username}</h3>
          <p class="text-sm text-gray-400 mb-2">{user.balance} 💰</p>
          <p class="text-xs text-gray-500 mt-2">{user.badges_count} badges</p>
        </div>
      {/each}
    </section>
  {/if}
</main>

<style is：“true">
  main { max-width: 100%; }
</style>