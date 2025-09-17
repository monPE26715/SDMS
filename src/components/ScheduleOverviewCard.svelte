<script lang="ts">
  import { sportIconData } from '$lib/icon/sport_icon';
  import type { SportName, LocationType, ColorName } from '$lib/types/types';
  import { onMount } from 'svelte';

  interface Props {
    id: string,
    name: SportName,
    sport_type: string,
    date: string,
    startTime: string,
    location: LocationType,
    team1: ColorName,
    team2: ColorName,
    card_status: string,
    onDelete: (value: string) => void
  }

  let { id, name, sport_type, date, startTime, location, team1, team2, onDelete  }: Props = $props();

  let showConfirm = $state(false); // local state for confirmation popup

  function handleDeleteClick() {
    showConfirm = true;
  }

  function confirmDelete() {
    onDelete(id);
    showConfirm = false;
  }

  function cancelDelete() {
    showConfirm = false;
  }

  onMount(() => {
    console.log(id);
  })
  const teamData: Record<ColorName, { name: string; gradient: string }> = {
		Purple: {
			name: 'Purple',
			gradient: 'purple-gradient'
		},
		Red: {
			name: 'Red',
			gradient: 'red-gradient'
		},
		Green: {
			name: 'Green',
			gradient: 'green-gradient'
		},
		Yellow: {
			name: 'Yellow',
			gradient: 'yellow-gradient'
		},
		Pink: {
			name: 'Pink',
			gradient: 'pink-gradient'
		},
		Blue: {
			name: 'Blue',
			gradient: 'blue-gradient'
		},
		TBD: {
			name: 'TBD',
			gradient: 'tbd-gradient'
		}
	};
</script>

<div class="border-base-300 bg-card-menu relative rounded-4xl border p-4">
  <!-- Delete button -->
  <button
    type="button"
    class="bg-amber- textarea-xs absolute -top-2 -right-2 aspect-square w-[8%] rounded-full bg-[var(--dashboard-delete-schedule-btn)] hover:text-red-700"
    aria-label="Delete"
    on:click={handleDeleteClick}
  >
    X
  </button>

  <!-- Confirm popup inside card -->
  {#if showConfirm}
    <div class="absolute top-0 left-0 w-full h-full bg-black/50 flex items-center justify-center rounded-4xl z-50">
      <div class="bg-[var(--dashboard-confirm_delete-background)] p-4 rounded-xl text-center shadow-lg w-3/4">
        <p class="mb-4 text-base font-medium">คุณต้องการลบตารางเวลานี้หรือไม่</p>
        <div class="flex justify-evenly gap-4">
          <button
            class="px-4 py-2 bg-red-500 text-white rounded-full"
            on:click={confirmDelete}
          >
            Delete
          </button>
          <button
            class="px-4 py-2 bg-gray-300 text-black rounded-full"
            on:click={cancelDelete}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Header: Sport + Date -->
  <div class="mb-7 flex items-center justify-evenly gap-8">
    <div class="sportContainer flex">
      {@html sportIconData['Basketball'].icon}
      <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">{name}</span>
    </div>
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium text-center">{date}</span>
  </div>

  <!-- Teams -->
  <div class="mb-7 flex items-center justify-evenly gap-3">
    <div class="team1-container flex-column items-center justify-center">
      <div class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team1].gradient}`}></div>
      <div class="mt-2 text-center">{team1}</div>
    </div>
    <div class="dash">/</div>
    <div class="team1-container flex-column items-center justify-center">
      <div class={`team1-color aspect-square w-[5cqh] rounded-full ${teamData[team2].gradient}`}></div>
      <div class="mt-2 text-center">{team2}</div>
    </div>
  </div>

  <!-- Location -->
  <div class="mb-2 flex items-center gap-3 pl-3">
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สถานที่:</span>
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">{location}</span>
  </div>

  <!-- Buttons -->
  <div class="flex items-center gap-1">
    <button class="btn-disabled mt-4 h-7 w-2/6 rounded-full bg-[var(--dashboard-edit-schedule-btn)]">
      แก้ไข
    </button>
    <button class="btn-disabled mt-4 h-7 w-4/6 rounded-full bg-[var(--dashboard-start-schedule-btn)]">
      เริ่มการแข่งขัน
    </button>
  </div>
</div>
