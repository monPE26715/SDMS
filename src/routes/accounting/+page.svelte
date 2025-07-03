<script lang="ts">
	import { browser } from "$app/environment";
	import { onMount } from "svelte";

  let depositButton: HTMLDialogElement
  let expenseButton: HTMLDialogElement

  let depositAmount = "";
  let depositSource = "";

  let calEl = $state() as HTMLElement

  $effect(() => {
    if (calEl) {
      calEl.addEventListener("change", (e) => {
        console.log(e.target!.value)
      })
    }
  })

  let showCalendar = $state(false);
  let depositDate = $state(null);

  const handleCalendarChange = (event) => {
    depositDate = event.detail.value;
    showCalendar = false;
  };

  onMount(async () => {
    await import("cally")
  })

  let depositDescription = "";
</script>

<!-- Balance Header -->
<h1 class="font-bold">Balance</h1>

<!-- Current Balance -->
<div class="stats shadow flex flex-col justify-center items-center">
  <div class="stat">
    <div class="stat-title">Current Balance</div>
    <div class="stat-value">{depositAmount} Robux</div>
  </div>
</div>

<!-- Accounting Header -->
<h1 class="font-bold">Accounting</h1>

<!-- Deposit Button -->
<dialog class="modal" bind:this={depositButton}>
    <div class="modal-box flex flex-col justify-center items-center">
        <h3 class="text-lg font-bold mb-2">Deposit</h3>
        
        <fieldset class="fieldset w-full flex flex-col items-center">
          <legend class="fieldset-legend text-center">Deposit Amount</legend>
          <input class="input" type="number" placeholder="Enter Deposit Amount" bind:value={depositAmount} />
        </fieldset>

        <fieldset class="fieldset w-full flex flex-col items-center">
          <legend class="fieldset-legend text-center">Income Source</legend>
          <select class="select" bind:value={depositSource}>
            <option disabled value="">Select Source</option>
            <option>School</option>
            <option>Class Budget</option>
            <option>Sponsor</option>
          </select>
        </fieldset>

        <fieldset class="fieldset w-full flex flex-col items-center" style="position:relative;">
          <legend class="fieldset-legend text-center">Date</legend>

          <button
            class="input input-border"
            type="button"
            onclick={() => showCalendar = !showCalendar}
          >
            {depositDate ? depositDate : "Pick a date"}
          </button>

          {#if showCalendar}
            <calendar-date
              class="cally"
              bind:this={calEl}
            >
              <svg aria-label="Previous" class="fill-current size-4" slot="previous" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="M15.75 19.5 8.25 12l7.5-7.5"></path>
              </svg>
              <svg aria-label="Next" class="fill-current size-4" slot="next" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="m8.25 4.5 7.5 7.5-7.5 7.5"></path>
              </svg>
              <calendar-month></calendar-month>
            </calendar-date>
          {/if}
        </fieldset>

        <fieldset class="fieldset w-full flex flex-col items-center">
          <legend class="fieldset-legend text-center">Description</legend>
          <input class="input" placeholder="Enter Description" bind:value={depositDescription} />
        </fieldset>

        <button class="btn mt-4">Save</button>
    </div>
</dialog>

<button class="btn btn-wide" onclick={() => depositButton.showModal()}>Deposit</button>