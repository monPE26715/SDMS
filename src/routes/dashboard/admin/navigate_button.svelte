<script lang="ts">
	import { goto } from '$app/navigation';
	import { t } from '$lib/i18n';
	import { colors } from '$lib/types/dashboard/dashboard_types';
	const { icon, name, href, disabled } = $props();
</script>

<div class="wrapper">
	<button
		class={`relative w-full flex flex-col justify-center gap-1 aspect-square h-full cursor-pointer place-items-center rounded-lg
                    border-none bg-[var(--dashboard-btn-bg)] py-[2rem] text-[clamp(0.5rem,3vw,1rem)] transition-colors duration-200
                    hover:bg-transparent style:background-image={disabled ? 'none' : gradient}`}
		onclick={() => {
			console.log(href)
			goto(href);
		}}
		disabled={disabled}
	>
		<div class="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">
			{@html icon}
		</div>
		<span class="text-center">{name}</span>
	</button>
</div>

<style>
	.btn::before,
	button::after {
		content: '';
		position: absolute;
		inset: 0;
		margin: -0.1rem;
		border-radius: 0.5rem;
		background-image: var(--dashboard-btn-bg-gradient);
		z-index: -1;
	}
	.wrapper {
		transform: scale(1); /* this creates a stacking context without messing up your layout */
	}
	.btn::after {
		z-index: -2;
		transition: filter 0.2s ease;
	}

	.btn.disabled::before,
	.btn.disabled::after {
		background-image: none; /* removes gradient when disabled */
	}

	.btn:hover::after {
		filter: blur(2rem);
	}
</style>
