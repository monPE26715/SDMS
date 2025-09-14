<script lang="ts">
	// Note: Member management should be a seperate page. Unnecessary for now.

	import { t } from '$lib/i18n';
	import type { ColorName, EventType, LocationType } from '$lib/types/types';
	import { colors } from '$lib/types/dashboard/dashboard_types';

	let newEvent = $state({
		name: '',
		type: 'Sports' as EventType,
		date: '',
		startTime: '',
		endTime: '',
		hasEndTime: false,
		location: 'A Building' as LocationType,
		description: ''
	});

	let newMember = $state({
		name: '',
		studentId: '',
		color: 'Red' as ColorName,
		events: [] as EventType[]
	});

	function addMember() {
		if (newMember.name && newMember.studentId) {
			// Do your backend call here later
			newMember = { name: '', studentId: '', color: 'Red', events: [] };
		}
	}
</script>

<!-- Member Management -->
<div class="border-base-300 rounded-2xl border bg-[var(--menu-background)] p-6">
	<h2 class="text-base-content mb-6 flex items-center gap-3 text-2xl font-bold">
		<svg class="text-base-content/70 h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"
			></path>
		</svg>
		{$t('nav.member_management')}
	</h2>

	<div class="border-base-300 rounded-lg border bg-[var(--menu-background)] p-4">
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<div>
				<label for="member-name" class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('profile.full_name')}</label
				>
				<input
					id="member-name"
					type="text"
					bind:value={newMember.name}
					class="input input-bordered w-full"
					disabled
				/>
			</div>
			<div>
				<label for="member-id" class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('profile.student_id')}</label
				>
				<input
					id="member-id"
					type="text"
					bind:value={newMember.studentId}
					class="input input-bordered w-full"
					disabled
				/>
			</div>
			<div>
				<label for="member-color" class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('profile.color_team')}</label
				>
				<select
					id="member-color"
					bind:value={newMember.color}
					class="select select-bordered w-full"
					disabled
				>
					{#each colors as color}
						<option value={color.name}>{$t(`color_names.${color.name.toLowerCase()}`)}</option>
					{/each}
				</select>
			</div>
			<div>
				<label for="member-type" class="text-base-content/80 mb-2 block text-sm font-medium"
					>{$t('event.type')}</label
				>
				<select
					id="member-type"
					bind:value={newEvent.type}
					class="select select-bordered w-full"
					disabled
				>
					<option value="Sports">{$t('categories.sports')}</option>
					<option value="Parades">{$t('categories.parades')}</option>
					<option value="Cheering">{$t('categories.cheering')}</option>
					<option value="Meeting">{$t('categories.meeting')}</option>
				</select>
			</div>
		</div>

		<button onclick={addMember} class="btn-disabled btn btn-primary mt-4 w-full"
			>{$t('actions.add')}</button
		>
	</div>
</div>
