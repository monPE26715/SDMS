<script lang="ts">
	import { updateScoreX } from '$lib/utils';
	import { t } from '$lib/i18n';
	import type { ColorName, EventType, Event, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';

	let scoreUpdate = $state({
		color: 'Red' as ColorName,
		category: 'Sports' as EventType,
		score: 0
	});
	async function updateScore() {
		if (scoreUpdate.score > 0) {
			await updateScoreX(
				scoreUpdate.color.toLowerCase(),
				scoreUpdate.category.toLowerCase(),
				scoreUpdate.score
			);
		}
	}
</script>

<div class="border-base-300 rounded-2xl border bg-[var(--menu-background)] p-6">
	<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
		<svg class="text-base-content/70 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
			></path>
		</svg>
		{$t('score.title')}
	</h2>

	<div class="border-base-300 rounded-lg border bg-[var(--menu-background)] p-4">
		<h3 class="text-base-content mb-4 text-lg font-semibold">
			{$t('score.update_scores')}
		</h3>

		<div class="space-y-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('score.color_team')}</label
					>
					<select bind:value={scoreUpdate.color} class="select select-bordered w-full">
						{#each colors as color}
							<option value={color.name}>{$t(`color_names.${color.name.toLowerCase()}`)}</option>
						{/each}
					</select>
				</div>

				<div>
					<label class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('score.category')}</label
					>
					<select bind:value={scoreUpdate.category} class="select select-bordered w-full">
						<option value="Sports">{$t('categories.sports')}</option>
						<option value="Parades">{$t('categories.parades')}</option>
						<option value="Cheering">{$t('categories.cheering')}</option>
					</select>
				</div>
			</div>

			<div>
				<label class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('score.score')}</label
				>
				<input
					type="number"
					bind:value={scoreUpdate.score}
					min="0"
					max="100"
					class="input input-bordered w-full"
				/>
			</div>

			<button
				onclick={updateScore}
				class="w-full rounded bg-yellow-600 px-4 py-2 font-medium text-white transition-colors hover:bg-yellow-700"
			>
				{$t('score.update_button')}
			</button>
		</div>
	</div>
</div>
