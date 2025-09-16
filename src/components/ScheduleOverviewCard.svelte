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
      <div class="bg-white p-4 rounded-xl text-center shadow-lg w-3/4">
        <p class="mb-4 text-base font-medium">Are you sure you want to delete this schedule?</p>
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
  <div class="mb-7 flex items-center justify-evenly gap-15">
    <div class="sportContainer flex">
      {@html sportIconData['Basketball'].icon}
      <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">BasketBall</span>
    </div>
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">13/09/2568</span>
  </div>

  <!-- Teams -->
  <div class="mb-7 flex items-center justify-evenly gap-3">
    <div class="team1-container flex-column items-center justify-center">
      <div class={`team1-color aspect-square w-[5cqh] rounded-full bg-amber-100`}></div>
      <div class="mt-2 text-center">ส้ม</div>
    </div>
    <div class="dash">/</div>
    <div class="team1-container flex-column items-center justify-center">
      <div class={`team1-color aspect-square w-[5cqh] rounded-full bg-amber-100`}></div>
      <div class="mt-2 text-center">ส้ม</div>
    </div>
  </div>

  <!-- Location -->
  <div class="mb-2 flex items-center gap-3 pl-3">
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สถานที่:</span>
    <span class="text-base-content text-[clamp(0.7rem,2vw,1rem)] font-medium">สนามบาส</span>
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
