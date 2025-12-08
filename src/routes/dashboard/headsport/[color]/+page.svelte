<script lang="ts">
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';

	const { data }: { data: PageData } = $props();

	const colorParam = data.color;
	const sports: any = data.sports;

	// Color configuration
	const colorConfig: Record<string, { bgClass: string; textClass: string; borderClass: string }> = {
		red: { bgClass: 'bg-red-500', textClass: 'text-red-500', borderClass: 'border-red-500' },
		blue: { bgClass: 'bg-blue-500', textClass: 'text-blue-500', borderClass: 'border-blue-500' },
		yellow: {
			bgClass: 'bg-yellow-500',
			textClass: 'text-yellow-500',
			borderClass: 'border-yellow-500'
		},
		pink: { bgClass: 'bg-pink-500', textClass: 'text-pink-500', borderClass: 'border-pink-500' },
		green: {
			bgClass: 'bg-green-500',
			textClass: 'text-green-500',
			borderClass: 'border-green-500'
		},
		purple: {
			bgClass: 'bg-purple-500',
			textClass: 'text-purple-500',
			borderClass: 'border-purple-500'
		}
	};

	const currentColor = colorConfig[colorParam.toLowerCase()] || colorConfig.red;

	function navigateToSport(sportId: string) {
		goto(`/dashboard/headsport/${colorParam}/${sportId}`);
	}
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-7xl">
		<!-- Header Card -->
		<div class="card bg-base-100 mb-4 shadow-xl">
			<div class="card-body p-4 sm:p-6">
				<div class="flex items-center gap-3">
					<div class="h-12 w-12 rounded-lg {currentColor.bgClass} flex items-center justify-center">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6 text-white"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 10V3L4 14h7v7l9-11h-7z"
							/>
						</svg>
					</div>
					<div>
						<h1 class="text-2xl font-bold capitalize sm:text-3xl">
							{colorParam} Sports
						</h1>
						<p class="text-base-content/60 text-sm">เลือกกีฬาเพื่อจัดการสมาชิก</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Sports Grid -->
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
			{#each sports as sport}
				<button
					onclick={() => navigateToSport(sport.sport_id)}
					class="card bg-base-100 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
				>
					<div class="card-body p-4 sm:p-6">
						<div class="flex items-start justify-between gap-2">
							<div class="flex-1">
								<h3 class="text-lg font-bold {currentColor.textClass}">
									{sport.thai_name || sport.sport_id}
								</h3>
								{#if sport.english_name}
									<p class="text-base-content/60 mt-1 text-sm">
										{sport.english_name}
									</p>
								{/if}
							</div>
							<div class="badge badge-outline {currentColor.borderClass} {currentColor.textClass}">
								{sport.sport_id}
							</div>
						</div>

						<div class="mt-4 flex items-center justify-end gap-2">
							<span class="text-base-content/60 text-xs">จัดการ</span>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 {currentColor.textClass}"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</div>
					</div>
				</button>
			{/each}
		</div>

		{#if sports.length === 0}
			<div class="card bg-base-100 shadow-xl">
				<div class="card-body p-12 text-center">
					<div
						class="bg-base-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="text-base-content/40 h-8 w-8"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 10V3L4 14h7v7l9-11h-7z"
							/>
						</svg>
					</div>
					<p class="text-base-content/60">ไม่พบข้อมูลกีฬา</p>
				</div>
			</div>
		{/if}
	</div>
</div>
