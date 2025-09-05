<script lang="ts">
	// Define types
	type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';

	type Color = {
		name: ColorName;
		bg: string;
		border: string;
		text: string;
	};

	type Scores = {
		parades: number;
		sports: number;
		cheering: number;
	};

	// Color teams data
	const colors: Color[] = [
		{ name: 'Red', bg: 'bg-red-500', border: 'border-red-500', text: 'text-red-500' },
		{ name: 'Blue', bg: 'bg-blue-500', border: 'border-blue-500', text: 'text-blue-500' },
		{ name: 'Green', bg: 'bg-green-500', border: 'border-green-500', text: 'text-green-500' },
		{ name: 'Yellow', bg: 'bg-yellow-500', border: 'border-yellow-500', text: 'text-yellow-500' },
		{ name: 'Purple', bg: 'bg-purple-500', border: 'border-purple-500', text: 'text-purple-500' },
		{ name: 'Pink', bg: 'bg-pink-500', border: 'border-pink-500', text: 'text-pink-500' }
	];

	// Scoreboard data
	let scores = $state<Record<ColorName, Scores>>({
		Red: { parades: 85, sports: 92, cheering: 88 },
		Blue: { parades: 78, sports: 89, cheering: 94 },
		Green: { parades: 91, sports: 76, cheering: 82 },
		Yellow: { parades: 83, sports: 95, cheering: 79 },
		Purple: { parades: 89, sports: 81, cheering: 91 },
		Pink: { parades: 76, sports: 87, cheering: 85 }
	});

	// Calculate total scores and rankings
	let rankings = $derived(() => {
		return colors
			.map((color) => ({
				...color,
				parades: scores[color.name].parades,
				sports: scores[color.name].sports,
				cheering: scores[color.name].cheering,
				total: scores[color.name].parades + scores[color.name].sports + scores[color.name].cheering
			}))
			.sort((a, b) => b.total - a.total);
	});

	// Get category winners
	let categoryWinners = $derived(() => {
		const parades = colors.reduce((prev, curr) =>
			scores[curr.name].parades > scores[prev.name].parades ? curr : prev
		);
		const sports = colors.reduce((prev, curr) =>
			scores[curr.name].sports > scores[prev.name].sports ? curr : prev
		);
		const cheering = colors.reduce((prev, curr) =>
			scores[curr.name].cheering > scores[prev.name].cheering ? curr : prev
		);
		return { parades, sports, cheering };
	});
</script>

<!-- Scoreboard -->
<div class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Overall Winner Card -->
		<div
			class="mb-8 rounded-2xl border-2 border-yellow-400 bg-gradient-to-r from-yellow-600 to-yellow-500 p-8 shadow-2xl"
		>
			<div class="text-center">
				<div class="mb-4 flex items-center justify-center gap-3">
					<svg class="h-12 w-12 text-yellow-100" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
						/>
					</svg>
					<h2 class="text-3xl font-bold text-yellow-100">🏆 OVERALL CHAMPION 🏆</h2>
					<svg class="h-12 w-12 text-yellow-100" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
						/>
					</svg>
				</div>

				<div class="mb-4 flex items-center justify-center gap-4">
					<div
						class={`h-16 w-16 rounded-full ${rankings()[0].bg} shadow-lg ring-4 ring-yellow-100`}
					></div>
					<div>
						<h3 class="mb-2 text-5xl font-bold text-white">{rankings()[0].name}</h3>
						<p class="text-2xl font-semibold text-yellow-100">{rankings()[0].total} Total Points</p>
					</div>
					<div
						class={`h-16 w-16 rounded-full ${rankings()[0].bg} shadow-lg ring-4 ring-yellow-100`}
					></div>
				</div>

				<div class="mx-auto grid max-w-md grid-cols-3 gap-6">
					<div class="bg-opacity-80 rounded-lg border border-gray-600 bg-gray-800 p-4">
						<p class="text-sm font-semibold text-yellow-300">Parades</p>
						<p class="text-xl font-bold text-white">{rankings()[0].parades}</p>
					</div>
					<div class="bg-opacity-80 rounded-lg border border-gray-600 bg-gray-800 p-4">
						<p class="text-sm font-semibold text-yellow-300">Sports</p>
						<p class="text-xl font-bold text-white">{rankings()[0].sports}</p>
					</div>
					<div class="bg-opacity-80 rounded-lg border border-gray-600 bg-gray-800 p-4">
						<p class="text-sm font-semibold text-yellow-300">Cheering</p>
						<p class="text-xl font-bold text-white">{rankings()[0].cheering}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Category Winners Cards -->
		<div class="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
			<!-- Parades Winner -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg class="h-6 w-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
							<path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/>
						</svg>
						<h3 class="text-lg font-bold text-white">Parades Leader</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${categoryWinners().parades.bg} bg-opacity-20 ${categoryWinners().parades.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${categoryWinners().parades.bg} ring-2 ring-white`}
						></div>
						<span class="font-semibold text-white">{categoryWinners().parades.name}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${categoryWinners().parades.text}`}>
						{scores[categoryWinners().parades.name].parades} pts
					</p>
				</div>
			</div>

			<!-- Sports Winner -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg class="h-6 w-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
							<path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/>
						</svg>
						<h3 class="text-lg font-bold text-white">Sports Leader</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${categoryWinners().sports.bg} bg-opacity-20 ${categoryWinners().sports.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${categoryWinners().sports.bg} ring-2 ring-white`}
						></div>
						<span class="font-semibold text-white">{categoryWinners().sports.name}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${categoryWinners().sports.text}`}>
						{scores[categoryWinners().sports.name].sports} pts
					</p>
				</div>
			</div>

			<!-- Cheering Winner -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg class="h-6 w-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
							<path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/>
						</svg>
						<h3 class="text-lg font-bold text-white">Cheering Leader</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${categoryWinners().cheering.bg} bg-opacity-20 ${categoryWinners().cheering.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${categoryWinners().cheering.bg} ring-2 ring-white`}
						></div>
						<span class="font-semibold text-white">{categoryWinners().cheering.name}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${categoryWinners().cheering.text}`}>
						{scores[categoryWinners().cheering.name].cheering} pts
					</p>
				</div>
			</div>
		</div>

		<!-- Overall Rankings Table -->
		<div class="mb-8 overflow-hidden rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
			<div class="border-b border-gray-700 p-6">
				<div class="flex items-center gap-3">
					<svg class="h-6 w-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
						></path>
					</svg>
					<h2 class="text-2xl font-bold text-white">Overall Rankings</h2>
				</div>
			</div>

			<div class="overflow-x-auto">
				<table class="w-full">
					<thead class="bg-gray-700">
						<tr>
							<th
								class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Rank</th
							>
							<th
								class="px-6 py-4 text-left text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Color</th
							>
							<th
								class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Parades</th
							>
							<th
								class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Sports</th
							>
							<th
								class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Cheering</th
							>
							<th
								class="px-6 py-4 text-center text-xs font-medium tracking-wider text-gray-300 uppercase"
								>Total</th
							>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-600">
						{#each rankings() as color, index}
							<tr class="transition-colors hover:bg-gray-700">
								<td class="px-6 py-4 whitespace-nowrap">
									<div class="flex items-center gap-2">
										{#if index === 0}
											<svg class="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
												<path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/>
											</svg>
										{:else if index === 1}
											<svg class="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
												<path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/>
											</svg>
										{:else if index === 2}
											<svg class="h-5 w-5 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
												<path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/>
											</svg>
										{/if}
										<span class="text-sm font-medium text-gray-300">#{index + 1}</span>
									</div>
								</td>
								<td class="px-6 py-4 whitespace-nowrap">
									<div class="flex items-center gap-3">
										<div class={`h-6 w-6 rounded-full ${color.bg}`}></div>
										<span class="font-semibold text-white">{color.name}</span>
									</div>
								</td>
								<td class="px-6 py-4 text-center whitespace-nowrap">
									<span class="font-medium text-gray-300">{color.parades}</span>
								</td>
								<td class="px-6 py-4 text-center whitespace-nowrap">
									<span class="font-medium text-gray-300">{color.sports}</span>
								</td>
								<td class="px-6 py-4 text-center whitespace-nowrap">
									<span class="font-medium text-gray-300">{color.cheering}</span>
								</td>
								<td class="px-6 py-4 text-center whitespace-nowrap">
									<span class={`text-lg font-bold ${color.text}`}>{color.total}</span>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<!-- Category Breakdown Charts -->
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
			<!-- Parades Chart -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<h3 class="mb-6 text-center text-xl font-bold text-white">Parades Scores</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].parades - scores[a.name].parades) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium text-gray-300">{color.name}</span>
							<div class="flex items-center gap-2">
								<div class="h-2 w-24 rounded-full bg-gray-600">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${(scores[color.name].parades / 100) * 100}%`}
									></div>
								</div>
								<span class={`text-sm font-bold ${color.text} w-8 text-right`}
									>{scores[color.name].parades}</span
								>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Sports Chart -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<h3 class="mb-6 text-center text-xl font-bold text-white">Sports Scores</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].sports - scores[a.name].sports) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium text-gray-300">{color.name}</span>
							<div class="flex items-center gap-2">
								<div class="h-2 w-24 rounded-full bg-gray-600">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${(scores[color.name].sports / 100) * 100}%`}
									></div>
								</div>
								<span class={`text-sm font-bold ${color.text} w-8 text-right`}
									>{scores[color.name].sports}</span
								>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Cheering Chart -->
			<div class="rounded-xl border border-gray-700 bg-gray-800 p-6">
				<h3 class="mb-6 text-center text-xl font-bold text-white">Cheering Scores</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].cheering - scores[a.name].cheering) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium text-gray-300">{color.name}</span>
							<div class="flex items-center gap-2">
								<div class="h-2 w-24 rounded-full bg-gray-600">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${(scores[color.name].cheering / 100) * 100}%`}
									></div>
								</div>
								<span class={`text-sm font-bold ${color.text} w-8 text-right`}
									>{scores[color.name].cheering}</span
								>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
