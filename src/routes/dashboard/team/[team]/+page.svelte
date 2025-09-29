<script lang="ts">
	import { goto } from '$app/navigation';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="text-base-content mb-2 text-4xl font-bold">โปรไฟล์ทีม</h1>
		</div>

		<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
			<div class="wrapper">
				<button
					class="relative grid w-full cursor-pointer place-items-center rounded-full
                    border-none bg-[var(--dashboard-btn-bg)] py-[2rem] text-[1.2rem] transition-colors duration-200
                    hover:bg-transparent"
                    onclick = {() => {
                        goto(`/accounting`)
                    }}
				>
					<svg
						class="h-6 w-6 text-white"
						aria-hidden="true"
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						fill="none"
						viewBox="0 0 24 24"
					>
						<path
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2"
						/>
					</svg>

					การเงิน
				</button>
			</div>
			<div class="wrapper">
				<button
					class="relative grid w-full cursor-pointer place-items-center rounded-full
                    border-none bg-[var(--dashboard-btn-bg)] py-[2rem] text-[1.2rem] transition-colors duration-200
                    hover:bg-transparent"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						fill="currentColor"
						class="bi bi-person"
						viewBox="0 0 16 16"
					>
						<path
							d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"
						/>
					</svg>
					จัดการสมาชิก (ในฐานะ)
				</button>
			</div>
		</div>
	</div>
</div>

<style>
	.btn::before,
	button::after {
		content: '';
		position: absolute;
		inset: 0;
		margin: -0.2rem;
		border-radius: 1000px;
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

	.btn:hover::after {
		filter: blur(2rem);
	}
</style>
