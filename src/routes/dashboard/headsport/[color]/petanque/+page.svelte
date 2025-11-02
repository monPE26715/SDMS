<script lang="ts">
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';

	let { data }: { data: PageData } = $props();

	const colorParam = data.color;

	// Petanque categories
	const categories = [
		{
			id: 'petanque_duo',
			thai_name: 'เปตองคู่',
			icon: '👥'
		},
		{
			id: 'petanque_team',
			thai_name: 'เปตองทีม',
			icon: '👨‍👩‍👧'
		}
	];

	// Color definitions (matching the football page structure)
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600' }
	] as const;

	const currentColor = colors.find((c) => c.id === colorParam);

	function navigateToCategory(categoryId: string) {
		goto(`/dashboard/headsport/${colorParam}/${categoryId}`);
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Page Header (matching football page style) -->
		<div class="{currentColor?.bgClass || 'bg-primary'} text-white mb-4 rounded-lg p-4 shadow-lg sm:p-6">
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้ากีฬา'} - การจัดการกีฬา
					</h1>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-7xl">
			<!-- Main Content Card -->
			<div class="card bg-base-100 shadow-xl">
				<div class="card-body p-6">
					<!-- Title Section -->
					<div class="mb-6 text-center">
						<h2 class="text-2xl font-bold mb-2">เลือกประเภทการแข่งขันเปตอง</h2>
					</div>

					<!-- Categories Grid - Centered -->
					<div class="flex justify-center items-center">
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl w-full">
							{#each categories as category}
								<a
									href="/dashboard/headsport/{colorParam}/{category.id}"
									class="btn btn-lg h-auto bg-base-200 shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1 border-2 border-base-300 hover:border-primary p-8 no-underline"
								>
									<!-- Icon and Title -->
									<div class="flex flex-col items-center gap-4">
										<div class="text-6xl">
											{category.icon}
										</div>
										<h3 class="text-2xl font-bold">
											{category.thai_name}
										</h3>
									</div>
								</a>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
