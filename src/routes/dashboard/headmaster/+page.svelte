<script lang="ts">
	import { goto } from '$app/navigation';
	import { t } from '$lib/i18n';

	// Color definitions with their styling
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600' }
	] as const;

	function selectColor(colorId: string) {
		goto(`/dashboard/headmaster/${colorId}`);
	}
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="text-base-content mb-2 text-4xl font-bold">จัดการทีมสี - หัวหน้าสี</h1>
			<p class="text-base-content/70 text-lg">เลือกสีของคุณเพื่อจัดการสมาชิก</p>
		</div>

		<!-- Color Team Buttons Grid -->
		<div class="mb-8">
			<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
				{#each colors as color}
					<button
						class="btn btn-lg h-auto flex-col space-y-2 border-none p-6 text-white {color.bgClass} {color.hoverClass}"
						onclick={() => selectColor(color.id)}
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-8 w-8"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
							/>
						</svg>
						<span class="text-center text-sm font-medium">{color.name}</span>
					</button>
				{/each}
			</div>
		</div>
	</div>
</div>
