<script lang="ts">
	import { updateScoreX } from '$lib/utils';
	import { t } from '$lib/i18n';
	import type { ColorName, EventType, Event, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';
</script>

<div class="border-base-300 mb-8 rounded-2xl border bg-[var(--menu-background)] p-6">
	<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
		<svg class="text-base-content/70 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
			></path>
		</svg>
		{$t('colors.overview_title')}
	</h2>
	<div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
		{#each colors as color}
			<div class="border-base-300 bg-base-300 rounded-lg border p-4">
				<div class="mb-2 flex items-center gap-3">
					<div class={`h-4 w-4 rounded-full ${color.bg}`}></div>
					<span class="text-base-content font-semibold">
						{$t(`color_names.${color.name.toLowerCase()}`)}
					</span>
				</div>
				<p class={`text-2xl font-bold ${color.text}`}>{color.count}</p>
				<p class="text-base-content/60 text-sm">{$t('colors.members')}</p>
			</div>
		{/each}
	</div>
</div>
