<script lang="ts">
	import { goto } from '$app/navigation';
</script>

<svelte:head>
	<title>Chonchai Games - Login</title>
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

	<!-- Login container -->
	<div class="relative z-10 w-full max-w-md">
		<!-- Login card -->
		<div
			class="bg-base-100/95 border-base-300/20 card-float rounded-2xl border p-8 shadow-2xl backdrop-blur-sm"
		>
			<!-- Logo and branding -->
			<div class="mb-8 text-center">
				<div class="logo-bounce mb-6 flex items-center justify-center gap-2">
					<img class="h-16 w-16" alt="CRU Logo" src="/cru-new.png" />
					<div class="divider divider-horizontal"></div>
					<h1 class="gradient-logo text-4xl font-extrabold">CRU</h1>
				</div>
				<div class="flex flex-col items-center gap-2 text-center">
					<h2 class="text-base-content text-2xl font-bold">CRU SDMS</h2>
					<p class="text-base-content/70 text-lg">Sports Day Management System</p>
					<p class="text-base-content/50 text-sm">Chonradsadornumrung School</p>
				</div>
			</div>

			<!-- Google OAuth Login Button -->
			<button
				onclick={() => goto('/login/oauth')}
				class="btn btn-primary btn-lg button-glow mb-6 w-full gap-3 text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
			>
				<!-- Google Icon -->
				<svg class="h-6 w-6" viewBox="0 0 24 24">
					<path
						fill="currentColor"
						d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
					/>
					<path
						fill="currentColor"
						d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
					/>
					<path
						fill="currentColor"
						d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
					/>
					<path
						fill="currentColor"
						d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
					/>
				</svg>
				Continue with Google
			</button>

			<!-- Info text -->
			<div class="text-center">
				<p class="text-base-content/60 text-sm leading-relaxed">
					<span class="text-white">Only school emails are allowed! (@cru.ac.th)</span>
					Experiencing problems? Contact LINE: mon26715
				</p>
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

	/* Logo bounce animation */
	.logo-bounce {
		animation: logo-bounce 2s ease-in-out infinite;
	}

	@keyframes logo-bounce {
		0%,
		100% {
			transform: translateY(0px);
		}
		50% {
			transform: translateY(-3px);
		}
	}

	/* Button glow effect */
	.button-glow:hover {
		box-shadow: 0 0 20px hsl(var(--p) / 0.5);
	}

	/* Text glow animation */
	@keyframes text-glow {
		0% {
			filter: drop-shadow(0 0 5px hsl(var(--p) / 0.3));
		}
		100% {
			filter: drop-shadow(0 0 10px hsl(var(--p) / 0.6));
		}
	}
</style>
