<script lang="ts">
	import { page } from '$app/state';

	// Get error details from URL params if available
	const errorMessage = $derived(
		page.url.searchParams.get('message') || 'Unable to verify your identity'
	);
</script>

<svelte:head>
	<title>Chonchai Games - Login Failed</title>
</svelte:head>

<!-- Animated background -->
<div
	class="from-primary/20 via-base-200 to-secondary/20 relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br p-4"
>
	<!-- Animated background elements -->
	<div class="absolute inset-0 overflow-hidden">
		<!-- Floating orbs -->
		<div class="floating-orb orb-1 bg-primary/30 absolute h-32 w-32 rounded-full blur-xl"></div>
		<div class="floating-orb orb-2 bg-secondary/40 absolute h-24 w-24 rounded-full blur-lg"></div>
		<div class="floating-orb orb-3 bg-accent/20 absolute h-40 w-40 rounded-full blur-2xl"></div>
		<div class="floating-orb orb-4 bg-info/30 absolute h-20 w-20 rounded-full blur-lg"></div>
		<div class="floating-orb orb-5 bg-warning/25 absolute h-28 w-28 rounded-full blur-xl"></div>

		<!-- Animated grid lines -->
		<div class="grid-lines absolute inset-0 opacity-10">
			<div class="grid-line line-1"></div>
			<div class="grid-line line-2"></div>
			<div class="grid-line line-3"></div>
		</div>

		<!-- Pulsing dots -->
		<div class="pulse-dot dot-1 bg-primary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-2 bg-secondary absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-3 bg-accent absolute h-2 w-2 rounded-full"></div>
		<div class="pulse-dot dot-4 bg-info absolute h-2 w-2 rounded-full"></div>
	</div>

	<!-- Error container -->
	<div class="relative z-10 w-full max-w-md">
		<!-- Error card -->
		<div
			class="bg-base-100/95 border-base-300/20 card-float rounded-2xl border p-8 shadow-2xl backdrop-blur-sm"
		>
			<!-- Error icon -->
			<div class="mb-6 flex justify-center">
				<div class="error-shake bg-error/10 rounded-full p-4">
					<svg
						class="text-error h-16 w-16"
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<circle cx="12" cy="12" r="10" />
						<line x1="15" y1="9" x2="9" y2="15" />
						<line x1="9" y1="9" x2="15" y2="15" />
					</svg>
				</div>
			</div>

			<!-- Title and message -->
			<div class="mb-8 text-center">
				<h1 class="text-base-content mb-3 text-3xl font-bold">Login Failed</h1>
				<p class="text-base-content/70 text-lg leading-relaxed">{errorMessage}</p>
			</div>

			<!-- Action buttons -->
			<div class="mb-6 space-y-3">
				<a
					href="/login"
					class="btn btn-primary btn-lg button-glow w-full gap-3 text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<polyline points="1 4 1 10 7 10" />
						<path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
					</svg>
					Try Again
				</a>

				<a
					href="/"
					class="btn btn-outline btn-lg w-full gap-3 transition-all duration-200 hover:scale-105"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
						<polyline points="9 22 9 12 15 12 15 22" />
					</svg>
					Back to Home
				</a>
			</div>

			<!-- Help section -->
			<div class="collapse-arrow bg-base-200/50 collapse rounded-lg">
				<input type="checkbox" />
				<div class="collapse-title text-base-content font-medium">Need help?</div>
				<div class="collapse-content text-base-content/70">
					<p class="mb-3">If you continue to experience issues, please check:</p>
					<ul class="space-y-2 text-sm">
						<li class="flex items-start gap-2">
							<span class="text-primary">•</span>
							<span>Your internet connection</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-primary">•</span>
							<span>Google account access permissions (@cru.ac.th)</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-primary">•</span>
							<span>Try a different browser or incognito mode</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-primary">•</span>
							<span>Clear your browser cache and cookies</span>
						</li>
					</ul>
					<div class="divider my-3"></div>
					<p class="text-center text-sm">
						Contact us: <span class="text-primary font-semibold">LINE: mon26715</span>
					</p>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	/* Floating orbs animation */
	.floating-orb {
		animation: float 6s ease-in-out infinite;
	}

	.orb-1 {
		top: 10%;
		left: 10%;
		animation-delay: 0s;
		animation-duration: 8s;
	}

	.orb-2 {
		top: 20%;
		right: 15%;
		animation-delay: -2s;
		animation-duration: 6s;
	}

	.orb-3 {
		bottom: 20%;
		left: 5%;
		animation-delay: -4s;
		animation-duration: 10s;
	}

	.orb-4 {
		bottom: 30%;
		right: 20%;
		animation-delay: -1s;
		animation-duration: 7s;
	}

	.orb-5 {
		top: 50%;
		left: 80%;
		animation-delay: -3s;
		animation-duration: 9s;
	}

	@keyframes float {
		0%,
		100% {
			transform: translateY(0px) translateX(0px) scale(1);
		}
		25% {
			transform: translateY(-20px) translateX(10px) scale(1.1);
		}
		50% {
			transform: translateY(-10px) translateX(-15px) scale(0.9);
		}
		75% {
			transform: translateY(-30px) translateX(5px) scale(1.05);
		}
	}

	/* Grid lines animation */
	.grid-line {
		position: absolute;
		background: linear-gradient(90deg, transparent, hsl(var(--p)), transparent);
		height: 1px;
		width: 100%;
		animation: line-move 8s linear infinite;
	}

	.line-1 {
		top: 20%;
		animation-delay: 0s;
	}

	.line-2 {
		top: 50%;
		animation-delay: -2s;
	}

	.line-3 {
		top: 80%;
		animation-delay: -4s;
	}

	@keyframes line-move {
		0% {
			transform: translateX(-100%);
			opacity: 0;
		}
		50% {
			opacity: 1;
		}
		100% {
			transform: translateX(100%);
			opacity: 0;
		}
	}

	/* Pulsing dots */
	.pulse-dot {
		animation: pulse-scale 2s ease-in-out infinite;
	}

	.dot-1 {
		top: 15%;
		left: 25%;
		animation-delay: 0s;
	}

	.dot-2 {
		top: 70%;
		right: 30%;
		animation-delay: -0.5s;
	}

	.dot-3 {
		bottom: 25%;
		left: 70%;
		animation-delay: -1s;
	}

	.dot-4 {
		top: 40%;
		left: 15%;
		animation-delay: -1.5s;
	}

	@keyframes pulse-scale {
		0%,
		100% {
			transform: scale(1);
			opacity: 0.5;
		}
		50% {
			transform: scale(3);
			opacity: 1;
		}
	}

	/* Card floating animation */
	.card-float {
		animation: card-float 4s ease-in-out infinite;
	}

	@keyframes card-float {
		0%,
		100% {
			transform: translateY(0px);
		}
		50% {
			transform: translateY(-5px);
		}
	}

	/* Error icon shake animation */
	.error-shake {
		animation: error-shake 0.5s ease-in-out;
	}

	@keyframes error-shake {
		0%,
		100% {
			transform: translateX(0);
		}
		25% {
			transform: translateX(-10px) rotate(-5deg);
		}
		75% {
			transform: translateX(10px) rotate(5deg);
		}
	}

	/* Button glow effect */
	.button-glow:hover {
		box-shadow: 0 0 20px hsl(var(--p) / 0.5);
	}
</style>
