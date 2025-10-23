<script lang="ts">
	import '../app.css';
	let { children, data } = $props();
	const { user, roles } = data.locals;

	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { t, lang, setLanguage } from '$lib/i18n';
	import { goto } from '$app/navigation';

	const links: Record<string, string> = {
		'nav.home': '/',
		'nav.scoreboard': '/scoreboard',
		'nav.sport_event': '/sport-event',
		'nav.dashboard': '/dashboard/admin'
	};

	$effect(() => {
		if (browser) {
			const html = document.documentElement;
			html.setAttribute('lang', $lang);
			// Optional: swap font per language (EN: Bai Jamjuree, TH: Prompt)
			html.style.setProperty(
				'--font-main',
				$lang === 'th' ? '"Prompt", sans-serif' : '"Bai Jamjuree", system-ui, sans-serif'
			);
		}
	});
</script>

{#if page.route.id != '/login'}
	<!-- Desktop Navbar - Hidden on mobile/tablet -->
	<div
		class="navbar bg-base-300/90 sticky top-8 z-100 mx-5 my-4 hidden w-[9vh] max-w-[1280px] rounded-full px-4 shadow-2xl backdrop-blur-xl xl:mx-auto xl:flex xl:w-[calc(90%-2rem)]"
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
				{#each Object.entries(links) as [key, url]}
					<a
						href={url}
						class="text-base-content/70 after:bg-primary hover:text-base-content
            relative inline-block rounded-4xl font-sans
            text-[clamp(0.005rem,2cqw,1rem)] font-medium after:absolute after:-bottom-1 after:left-0
            after:h-[2px] after:w-0 after:transition-all
            after:duration-300 hover:after:w-full"
					>
						{$t(key)}
					</a>
				{/each}
				<a
						href='/dashboard/team/red'
						class="text-base-content/70 after:bg-primary hover:text-base-content
            relative inline-block rounded-4xl font-sans
            text-[clamp(0.005rem,2cqw,1rem)] font-medium after:absolute after:-bottom-1 after:left-0
            after:h-[2px] after:w-0 after:transition-all
            after:duration-300 hover:after:w-full"
					>
						Team
					</a>
				{#if user}
					<a href="/profile">
						<img
							src={'/profile.png'}
							alt={user.name}
							class="h-[5vh] w-[5vh] cursor-pointer rounded-full object-cover"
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
			class="bg-base-100/90 border-base-300/20 w-full rounded-full border px-2 py-2 shadow-2xl backdrop-blur-xl"
		>
			<div class="flex items-center justify-center gap-1">
				{#each Object.entries(links) as [key, url]}
					<a
						href={url}
						class="group hover:bg-primary/10 relative flex min-w-0 flex-1 flex-col items-center justify-center rounded-full px-3 py-2 transition-all duration-200"
						class:bg-primary={page?.url?.pathname === url}
						class:text-primary-content={page?.url?.pathname === url}
						class:opacity-70={page?.url?.pathname !== url}
					>
						<!-- Icons for each navigation item -->
						{#if key === 'nav.home'}
							<svg
								class="mb-1 h-5 w-5"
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
								class="mb-1 h-5 w-5"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						{:else if key === 'nav.sport_event'}
							<svg
								class="mb-1 h-5 w-5"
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
								class="mb-1 h-5 w-5"
								fill="currentColor"
								viewBox="0 0 20 20"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
							</svg>
						{/if}
						<span class="truncate text-xs font-medium">{$t(key).split(' ')[0]}</span>
					</a>
				{/each}

				<!-- User Profile Button -->
				<div class="flex items-center">
					{#if user}
						<a
							class="group hover:bg-primary/10 relative flex flex-shrink-0 flex-col items-center justify-center rounded-full px-2 py-2 transition-all duration-200"
							href="/profile"
						>
							<img
								src={'/profile.png'}
								alt={user.name}
								class="mb-1 h-5 w-5 rounded-full object-cover"
							/>
							<span class="text-base-content/70 truncate text-xs font-medium">Profile</span>
						</a>
					{:else}
						<button
							onclick={() => goto('/login')}
							class="group hover:bg-primary/10 relative flex flex-shrink-0 flex-col items-center justify-center rounded-full px-2 py-2 transition-all duration-200"
						>
							<img src="/profile.png" alt="guest" class="mb-1 h-5 w-5 rounded-full object-cover" />
							<span class="text-base-content/70 truncate text-xs font-medium">Login</span>
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>

	<!-- Theme and Language Toggle Buttons -->
	<!-- Desktop: Bottom right -->
	<div class="fixed right-4 bottom-4 z-50 hidden items-center gap-2 xl:flex">
		<button
			class="btn btn-circle btn-secondary shadow-lg"
			aria-label="Language Toggle Button"
			onclick={() => setLanguage($lang === 'en' ? 'th' : 'en')}
		>
			<span class="text-xs font-bold">{$lang === 'en' ? 'EN' : 'ไทย'}</span>
		</button>

		<button
			class="btn btn-circle btn-primary shadow-lg"
			aria-label="Theme Toggle Button"
			onclick={() => {
				const html = document.querySelector('html');
				const next = html?.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
				html?.setAttribute('data-theme', next || 'light');
			}}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
				/>
			</svg>
		</button>
	</div>

	<!-- Mobile/Tablet: Top right -->
	<div class="fixed top-4 right-4 z-50 flex items-center gap-2 xl:hidden">
		<button
			class="btn btn-circle btn-secondary shadow-lg"
			aria-label="Language Toggle Button"
			onclick={() => setLanguage($lang === 'en' ? 'th' : 'en')}
		>
			<span class="text-xs font-bold">{$lang === 'en' ? 'EN' : 'ไทย'}</span>
		</button>

		<button
			class="btn btn-circle btn-primary shadow-lg"
			aria-label="Theme Toggle Button"
			onclick={() => {
				const html = document.querySelector('html');
				const next = html?.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
				html?.setAttribute('data-theme', next || 'light');
			}}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
				/>
			</svg>
		</button>
	</div>
{/if}

<main class="pb-20 xl:pb-0">
	{@render children()}
</main>
