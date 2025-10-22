<script lang="ts">
	import { t } from '$lib/i18n';
	import { page } from '$app/stores';
	import type { PageProps } from './$types';
	const { data }: PageProps = $props();

	type ColorName = 'Red' | 'Blue' | 'Green' | 'Yellow' | 'Purple' | 'Pink';
	type Color = { name: ColorName; bg: string; border: string; text: string };
	type Scores = { parades: number; sports: number; cheering: number };

	const colors: Color[] = [
		{ name: 'Red', bg: 'bg-red-500', border: 'border-red-500', text: 'text-red-500' },
		{ name: 'Blue', bg: 'bg-blue-500', border: 'border-blue-500', text: 'text-blue-500' },
		{ name: 'Green', bg: 'bg-green-500', border: 'border-green-500', text: 'text-green-500' },
		{ name: 'Yellow', bg: 'bg-yellow-500', border: 'border-yellow-500', text: 'text-yellow-500' },
		{ name: 'Purple', bg: 'bg-purple-500', border: 'border-purple-500', text: 'text-purple-500' },
		{ name: 'Pink', bg: 'bg-pink-500', border: 'border-pink-500', text: 'text-pink-500' }
	];

	let scores = $state<Record<ColorName, Scores>>(data.scores);

	const getColor = (name: ColorName) => colors.find((c) => c.name === name)!;
	const colorLabel = (name: ColorName) => $t(`color_names.${name.toLowerCase()}`);

	let rankings = $derived(() =>
		colors
			.map((c) => ({
				...c,
				parades: scores[c.name].parades,
				sports: scores[c.name].sports,
				cheering: scores[c.name].cheering,
				total: scores[c.name].parades + scores[c.name].sports + scores[c.name].cheering
			}))
			.sort((a, b) => b.total - a.total)
	);

	let top = $derived(() => rankings()[0]);

	let winners = $derived(() => {
		const paradesName = colors.reduce((p, c) =>
			scores[c.name].parades > scores[p.name].parades ? c : p
		).name as ColorName;

		const sportsName = colors.reduce((p, c) =>
			scores[c.name].sports > scores[p.name].sports ? c : p
		).name as ColorName;

		const cheeringName = colors.reduce((p, c) =>
			scores[c.name].cheering > scores[p.name].cheering ? c : p
		).name as ColorName;

		return {
			parades: { color: getColor(paradesName), score: scores[paradesName].parades },
			sports: { color: getColor(sportsName), score: scores[sportsName].sports },
			cheering: { color: getColor(cheeringName), score: scores[cheeringName].cheering }
		};
	});
</script>

<div class="pointer-events-none absolute inset-0 overflow-hidden">
		<!-- Floating orbs -->
		<div class="floating-orb orb-1 bg-primary/30 absolute h-32 w-32 rounded-full blur-xl"></div>
		<div class="floating-orb orb-2 bg-secondary/40 absolute h-24 w-24 rounded-full blur-xl"></div>
		<div class="floating-orb orb-3 bg-accent/20 absolute h-40 w-40 rounded-full blur-2xl"></div>
		<div class="floating-orb orb-4 bg-info/30 absolute h-20 w-20 rounded-full blur-xl"></div>
		<div class="floating-orb orb-5 bg-primary/25 absolute h-28 w-28 rounded-full blur-xl"></div>

		<!-- Animated grid lines -->
		<div class="grid-lines absolute inset-0 opacity-10">
			<div class="grid-line line-1"></div>
			<div class="grid-line line-2"></div>
			<div class="grid-line line-3"></div>
		</div>

		<!-- Pulsing dots -->
		<div class="pulse-dot dot-1 bg-primary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-2 bg-secondary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-3 bg-accent absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-4 bg-info absolute h-2 w-2 rounded-full"></div>
	</div>
	

<div class="bg-base-100 text-base-content min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Navigation Buttons -->
		<div class="mb-6 flex justify-center gap-4">
			<a
				href="/scoreboard"
				class="btn {$page.url.pathname === '/scoreboard'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				{$t('nav.overall_scoreboard')}
			</a>
			<a
				href="/sport-scoreboard"
				class="btn {$page.url.pathname === '/sport-scoreboard'
					? 'btn-primary'
					: 'btn-outline btn-primary'} rounded-lg px-6 py-2"
			>
				{$t('nav.sport_scoreboard')}
			</a>
		</div>

		<!-- Overall Winner Card -->
		<div
			class="card border-base-300 mb-8 rounded-2xl border bg-[var(--menu-background)] shadow-2xl"
		>
			<div class="card-body items-center text-center">
				<div class="mb-2 flex items-center justify-center gap-3">
					<svg
						class="text-warning h-8 w-8"
						fill="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
						/>
					</svg>
					<h2 class="text-3xl font-bold">🏆 {$t('scoreboard.overall_champion')} 🏆</h2>
					<svg
						class="text-warning h-8 w-8"
						fill="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
						/>
					</svg>
				</div>

				<div class="mb-4 flex items-center justify-center gap-4">
					<div class={`h-16 w-16 rounded-full ${top().bg} ring-warning/30 shadow-lg ring-4`}></div>
					<div>
						<h3 class="mb-2 text-5xl font-bold">{colorLabel(top().name)}</h3>
						<p class="text-base-content/70 text-2xl font-semibold">
							{top().total}
							{$t('scoreboard.total_points')}
						</p>
					</div>
					<div class={`h-16 w-16 rounded-full ${top().bg} ring-warning/30 shadow-lg ring-4`}></div>
				</div>

				<div class="mx-auto grid max-w-md grid-cols-3 gap-6">
					<div class="bg-base-300 border-base-300 rounded-lg border p-4">
						<p class="text-base-content/70 text-sm font-semibold">{$t('scoreboard.parades')}</p>
						<p class="text-xl font-bold">{top().parades}</p>
					</div>
					<div class="bg-base-300 border-base-300 rounded-lg border p-4">
						<p class="text-base-content/70 text-sm font-semibold">{$t('scoreboard.sports')}</p>
						<p class="text-xl font-bold">{top().sports}</p>
					</div>
					<div class="bg-base-300 border-base-300 rounded-lg border p-4">
						<p class="text-base-content/70 text-sm font-semibold">{$t('scoreboard.cheering')}</p>
						<p class="text-xl font-bold">{top().cheering}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Category Winners Cards -->
		<div class="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg
							class="text-warning h-6 w-6"
							fill="currentColor"
							viewBox="0 0 24 24"
							aria-hidden="true"
							><path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/></svg
						>
						<h3 class="text-lg font-bold">{$t('scoreboard.parades_leader')}</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${winners().parades.color.bg} bg-opacity-20 ${winners().parades.color.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${winners().parades.color.bg} ring-base-100 ring-2`}
						></div>
						<span class="font-semibold">{colorLabel(winners().parades.color.name)}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${winners().parades.color.text}`}>
						{winners().parades.score}
						{$t('scoreboard.pts')}
					</p>
				</div>
			</div>

			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg
							class="text-warning h-6 w-6"
							fill="currentColor"
							viewBox="0 0 24 24"
							aria-hidden="true"
							><path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/></svg
						>
						<h3 class="text-lg font-bold">{$t('scoreboard.sports_leader')}</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${winners().sports.color.bg} bg-opacity-20 ${winners().sports.color.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${winners().sports.color.bg} ring-base-100 ring-2`}
						></div>
						<span class="font-semibold">{colorLabel(winners().sports.color.name)}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${winners().sports.color.text}`}>
						{winners().sports.score}
						{$t('scoreboard.pts')}
					</p>
				</div>
			</div>

			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<div class="text-center">
					<div class="mb-3 flex items-center justify-center gap-2">
						<svg
							class="text-warning h-6 w-6"
							fill="currentColor"
							viewBox="0 0 24 24"
							aria-hidden="true"
							><path
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/></svg
						>
						<h3 class="text-lg font-bold">{$t('scoreboard.cheering_leader')}</h3>
					</div>
					<div
						class={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${winners().cheering.color.bg} bg-opacity-20 ${winners().cheering.color.border} border`}
					>
						<div
							class={`h-4 w-4 rounded-full ${winners().cheering.color.bg} ring-base-100 ring-2`}
						></div>
						<span class="font-semibold">{colorLabel(winners().cheering.color.name)}</span>
					</div>
					<p class={`mt-2 text-2xl font-bold ${winners().cheering.color.text}`}>
						{winners().cheering.score}
						{$t('scoreboard.pts')}
					</p>
				</div>
			</div>
		</div>

		<!-- Overall Rankings Table -->
		<div
			class="border-base-300 mb-8 overflow-hidden rounded-xl border bg-[var(--menu-background)] shadow-xl"
		>
			<div class="border-base-300 border-b p-6">
				<div class="flex items-center gap-3">
					<svg
						class="text-base-content/70 h-6 w-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
						></path>
					</svg>
					<h2 class="text-2xl font-bold">{$t('scoreboard.overall_rankings')}</h2>
				</div>
			</div>

			<div class="overflow-x-auto">
				<table class="table">
					<thead class="bg-base-300">
						<tr>
							<th class="text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.rank')}</th
							>
							<th class="text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.color')}</th
							>
							<th class="text-center text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.parades')}</th
							>
							<th class="text-center text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.sports')}</th
							>
							<th class="text-center text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.cheering')}</th
							>
							<th class="text-center text-xs font-medium tracking-wider uppercase"
								>{$t('scoreboard.table.total')}</th
							>
						</tr>
					</thead>
					<tbody>
						{#each rankings() as color, index}
							<tr class="hover">
								<td>
									<div class="flex items-center gap-2">
										{#if index === 0}
											<svg
												class="text-warning h-5 w-5"
												fill="currentColor"
												viewBox="0 0 24 24"
												aria-hidden="true"
												><path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/></svg
											>
										{:else if index === 1}
											<svg
												class="text-base-content/50 h-5 w-5"
												fill="currentColor"
												viewBox="0 0 24 24"
												aria-hidden="true"
												><path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/></svg
											>
										{:else if index === 2}
											<svg
												class="text-warning/70 h-5 w-5"
												fill="currentColor"
												viewBox="0 0 24 24"
												aria-hidden="true"
												><path
													d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
												/></svg
											>
										{/if}
										<span class="text-sm font-medium">#{index + 1}</span>
									</div>
								</td>
								<td>
									<div class="flex items-center gap-3">
										<div class={`h-6 w-6 rounded-full ${color.bg}`}></div>
										<span class="font-semibold">{colorLabel(color.name)}</span>
									</div>
								</td>
								<td class="text-center"><span class="font-medium">{color.parades}</span></td>
								<td class="text-center"><span class="font-medium">{color.sports}</span></td>
								<td class="text-center"><span class="font-medium">{color.cheering}</span></td>
								<td class="text-center"
									><span class={`text-lg font-bold ${color.text}`}>{color.total}</span></td
								>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>

		<!-- Category Breakdown Charts -->
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<h3 class="mb-6 text-center text-xl font-bold">{$t('scoreboard.parades_scores')}</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].parades - scores[a.name].parades) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium">{colorLabel(color.name)}</span>
							<div class="flex items-center gap-2">
								<div class="bg-base-300 h-2 w-24 rounded-full">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${scores[color.name].parades}%`}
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

			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<h3 class="mb-6 text-center text-xl font-bold">{$t('scoreboard.sports_scores')}</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].sports - scores[a.name].sports) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium">{colorLabel(color.name)}</span>
							<div class="flex items-center gap-2">
								<div class="bg-base-300 h-2 w-24 rounded-full">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${scores[color.name].sports}%`}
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

			<div class="border-base-300 rounded-xl border bg-[var(--menu-background)] p-6">
				<h3 class="mb-6 text-center text-xl font-bold">{$t('scoreboard.cheering_scores')}</h3>
				<div class="space-y-3">
					{#each colors.sort((a, b) => scores[b.name].cheering - scores[a.name].cheering) as color}
						<div class="flex items-center gap-3">
							<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
							<span class="flex-1 font-medium">{colorLabel(color.name)}</span>
							<div class="flex items-center gap-2">
								<div class="bg-base-300 h-2 w-24 rounded-full">
									<div
										class={`h-2 rounded-full ${color.bg}`}
										style={`width: ${scores[color.name].cheering}%`}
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

