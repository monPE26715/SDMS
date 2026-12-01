<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import type { ColorName, EventType } from '#lib/types/types.ts';
	import { colors } from '#lib/types/dashboard/dashboard_types.ts';
	import { addScore, removeScore, updateScore } from '#lib/utils.ts';

	let color: ColorName = $state('Red');
	let category: EventType = $state('Sports');
	let score = $state(0);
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
		<div class="space-y-4">
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label for="score-color" class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('score.color_team')}</label
					>
					<select id="score-color" bind:value={color} class="select select-bordered w-full">
						{#each colors as color}
							<option value={color.name}>{$t(`color_names.${color.name.toLowerCase()}`)}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="score-category" class="text-base-content/80 mb-2 block text-sm font-medium"
						>{$t('score.category')}</label
					>
					<select id="score-category" bind:value={category} class="select select-bordered w-full">
						<option value="Sports">{$t('categories.sports')}</option>
						<option value="Parades">{$t('categories.parades')}</option>
						<option value="Cheering">{$t('categories.cheering')}</option>
					</select>
				</div>
			</div>

			<div>
				<label for="score-input" class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('score.score')}</label
				>
				<input
					id="score-input"
					type="number"
					bind:value={score}
					min="0"
					max="100"
					class="input input-bordered w-full"
				/>
			</div>

			<div class="grid grid-cols-3 gap-2">
				<button
					onclick={async () => await addScore(color, category, score)}
					class="w-full rounded bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-700"
				>
					{$t('score.add_button')}
				</button>

				<button
					onclick={async () => await removeScore(color, category, score)}
					class="w-full rounded bg-red-600 px-4 py-2 font-medium text-white transition-colors hover:bg-red-700"
				>
					{$t('score.remove_button')}
				</button>

				<button
					onclick={async () => await updateScore(color, category, score)}
					class="w-full rounded bg-yellow-600 px-4 py-2 font-medium text-white transition-colors hover:bg-yellow-700"
				>
					{$t('score.update_button')}
				</button>
			</div>
		</div>
	</div>
</div>
