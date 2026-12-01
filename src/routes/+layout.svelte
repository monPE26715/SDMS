<script lang="ts">
	import '../app.css';
	let { children, data } = $props();
	const { user, color } = data;

	import { t } from '#lib/i18n/index.ts';
	import { goto } from '$app/navigation';
	import { page, navigating } from '$app/state';

	// Filter links based on user role
	const allLinks: Record<string, string> = {
		'nav.home': '/',
		'nav.sport_event': '/sportevent',
		'nav.scoreboard': '/sport-scoreboard',
		'nav.dashboard': '/dashboard'
	};

	// Remove dashboard link for regular members
	let links = $derived(() => {
		// Remove dashboard if user has no labels or only has 'member' label
		if (
			!user?.labels ||
			user.labels.length === 0 ||
			(user.labels.includes('member') && user.labels.length === 1)
		) {
			const { 'nav.dashboard': _, ...memberLinks } = allLinks;
			return memberLinks;
		}
		return allLinks;
	});

	// $effect(() => {
	// 	if (browser) {
	// 		const html = document.documentElement;
	// 		html.setAttribute('lang', $lang);
	// 		// Optional: swap font per language (EN: Bai Jamjuree, TH: Prompt)
	// 		html.style.setProperty(
	// 			'--font-main',
	// 			$lang === 'th' ? '"Prompt", sans-serif' : '"Bai Jamjuree", system-ui, sans-serif'
	// 		);
	// 	}
	// });
</script>

{#if !page.route.id?.startsWith('/login')}
	<!-- Desktop Navbar - Hidden on mobile/tablet -->
	<div
		class="navbar bg-base-300/90 sticky top-8 z-100 mx-5 my-4 hidden w-[9vh] max-w-7xl rounded-full px-4 shadow-2xl backdrop-blur-xl xl:mx-auto xl:flex xl:w-[calc(90%-2rem)]"
	>
		<div class="navbar-start">
			<a href="/" class="m-2 flex flex-row items-center text-xl">
				<img class="h-10 opacity-0 xl:opacity-100" alt="cru" src="/cru-new.png" />
				<div class="divider divider-horizontal mx-1 my-2"></div>
				<p
					class="gradient-logo text-primary font-sans text-[clamp(0.05rem,5cqw,2rem)] font-extrabold opacity-0 xl:opacity-100"
				>
					CRU
				</p>
			</a>
		</div>

		<div class="navbar-end gap-2">
			<div class="hidden flex-row items-center justify-evenly gap-9 xl:flex">
				{#each Object.entries(links()) as [key, url]}
					<button
						onclick={() => goto(url)}
						class="text-base-content/70 after:bg-primary hover:text-base-content
            relative inline-block rounded-4xl font-sans
            text-[clamp(0.005rem,2cqw,1rem)] font-medium after:absolute after:-bottom-1 after:left-0
            after:h-0.5 after:w-0 after:transition-all
            after:duration-300 hover:after:w-full"
					>
						{$t(key)}
					</button>
				{/each}
				<!-- <a
						href='/dashboard/team/red'
						class="text-base-content/70 after:bg-primary hover:text-base-content
            relative inline-block rounded-4xl font-sans
            text-[clamp(0.005rem,2cqw,1rem)] font-medium after:absolute after:-bottom-1 after:left-0
            after:h-[2px] after:w-0 after:transition-all
            after:duration-300 hover:after:w-full"
					>
						Team
					</a> -->
				{#if user}
					<a href="/profile">
						<img
							src="/profile.png"
							alt={user.name}
							class="h-[5vh] w-[5vh] cursor-pointer rounded-full border-2 object-cover border-{color}-500"
						/>
					</a>
				{:else}
					<button onclick={() => goto('/login')}>
						<img
							src="/profile.png"
							alt="guest"
							class="h-[5vh] w-[5vh] cursor-pointer object-cover"
						/>
					</button>
				{/if}
			</div>
		</div>
	</div>

	<!-- Mobile/Tablet Bottom Navbar - Hidden on desktop -->
	<div class="fixed bottom-4 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 transform xl:hidden">
		<div
			class="bg-base-100/90 border-base-300/20 w-full rounded-full border px-1.5 py-1.5 shadow-2xl backdrop-blur-xl"
		>
			<div class="flex items-center justify-evenly gap-0.5">
				{#each Object.entries(links()) as [key, url]}
					<a
						href={url}
						class="group hover:bg-primary/10 relative flex flex-col items-center justify-center rounded-full px-2 py-1.5 transition-all duration-200"
						class:bg-primary={page?.url?.pathname === url}
						class:text-primary-content={page?.url?.pathname === url}
						class:opacity-70={page?.url?.pathname !== url}
					>
						<!-- Icons for each navigation item -->
						{#if key === 'nav.home'}
							<svg
								class="mb-0.5 h-4 w-4"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"
								/>
							</svg>
						{:else if key === 'nav.scoreboard'}
							<svg
								class="mb-0.5 h-4 w-4"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						{:else if key === 'nav.sport_event'}
							<svg
								class="mb-0.5 h-4 w-4"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									fill-rule="evenodd"
									d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
									clip-rule="evenodd"
								/>
							</svg>
						{:else if key === 'nav.dashboard'}
							<svg
								class="mb-0.5 h-4 w-4"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"
								/>
							</svg>
						{/if}
						<span class="max-w-[50px] truncate text-[10px] font-medium"
							>{$t(key).split(' ')[0]}</span
						>
					</a>
				{/each}

				<!-- User Profile Button -->
				<div class="flex items-center">
					{#if user}
						<a
							class="group hover:bg-primary/10 relative flex shrink-0 flex-col items-center justify-center rounded-full px-1.5 py-1.5 transition-all duration-200"
							href="/profile"
						>
							<img
								src="/profile.png"
								alt={user.name}
								class="mb-0.5 h-4 w-4 rounded-full border-2 object-cover border-{color}-500"
							/>
							<span class="text-base-content/70 max-w-[50px] truncate text-[10px] font-medium"
								>โปรไฟล์</span
							>
						</a>
					{:else}
						<button
							onclick={() => goto('/login')}
							class="group hover:bg-primary/10 relative flex shrink-0 flex-col items-center justify-center rounded-full px-1.5 py-1.5 transition-all duration-200"
						>
							<img
								src="/profile.png"
								alt="guest"
								class="mb-0.5 h-4 w-4 rounded-full object-cover"
							/>
							<span class="text-base-content/70 max-w-[50px] truncate text-[10px] font-medium"
								>เข้าสู่ระบบ</span
							>
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}

<!-- Global Loading Modal -->
{#if navigating.type}
	<div class="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 backdrop-blur-sm">
		<div class="card bg-base-100 w-80 shadow-2xl">
			<div class="card-body items-center text-center">
				<div class="loading loading-spinner loading-lg text-primary"></div>
				<h3 class="mt-4 text-lg font-bold">กำลังโหลด...</h3>
				<p class="text-base-content/70 text-sm">กรุณารอสักครู่</p>
			</div>
		</div>
	</div>
{/if}

<main class="pb-20 xl:pb-0">
	{@render children()}
</main>
