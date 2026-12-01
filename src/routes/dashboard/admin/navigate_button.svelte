<script lang="ts">
	import { goto } from '$app/navigation';
	import { t } from '#lib/i18n/index.ts';
	import { colors } from '#lib/types/dashboard/dashboard_types.ts';
	const { icon, name, href, disabled } = $props();
</script>

<div class="wrapper">
	<button
		class={`style:background-image={disabled ? 'none' : gradient} relative flex aspect-square h-full w-full cursor-pointer
                    flex-col place-items-center justify-center gap-1 rounded-lg border-none
                    bg-[var(--dashboard-btn-bg)] py-[2rem] text-[clamp(0.5rem,3vw,1rem)] transition-colors duration-200 hover:bg-transparent`}
		onclick={() => {
			console.log(href);
			goto(href);
		}}
		{disabled}
	>
		<div class="flex h-8 w-8 items-center justify-center sm:h-10 sm:w-10">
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
