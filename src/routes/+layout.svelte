<script lang="ts">
	import '../app.css';
	let { children } = $props();

	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { t, lang, setLanguage } from '$lib/i18n';
	import { user, login, logout, session } from '$lib/user';

	const links: Record<string, string> = {
		'nav.home': '/',
		'nav.scoreboard': '/scoreboard',
		'nav.sport_event': '/sport-event'
		/*'nav.reservation': '/reservation'*/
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

	let profile = $state('/profile.png');

	if ($session) {
		const token = $session.providerAccessToken;
		profile =
			'https://www.newtraderu.com/wp-content/uploads/10-Traits-Of-a-Sigma-Male-Are-You-a-Sigma.jpg';
		// fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })
		// 	.then(res => res.json())
		// 	.then(j => profile = j.picture)
	}
</script>

<!-- Desktop Navbar - Hidden on mobile/tablet -->
<div
	class="navbar bg-base-300/90 sticky top-8 z-100 mx-5 my-4 w-[9vh] max-w-[1280px] rounded-full px-4 shadow-2xl backdrop-blur-xl xl:mx-auto xl:w-[calc(90%-2rem)] hidden xl:flex"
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

			{#if $user}
				<button onclick={logout}>
					<img src={profile} alt={$user.name} class="h-[5vh] w-[5vh] cursor-pointer object-cover" />
				</button>
			{:else}
				<button onclick={login}>
					<img src="/profile.png" alt="guest" class="h-[5vh] w-[5vh] cursor-pointer object-cover" />
				</button>
			{/if}
		</div>
	</div>
</div>

<!-- Mobile/Tablet Bottom Navbar - Hidden on desktop -->
<div class="xl:hidden fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md">
	<div class="bg-base-100/90 backdrop-blur-xl rounded-full px-2 py-2 shadow-2xl border border-base-300/20 w-full">
		<div class="flex items-center justify-center gap-1">
			{#each Object.entries(links) as [key, url]}
				<a
					href={url}
					class="group relative flex flex-col items-center justify-center px-3 py-2 rounded-full transition-all duration-200 hover:bg-primary/10 flex-1 min-w-0"
					class:bg-primary={$page?.url?.pathname === url}
					class:text-primary-content={$page?.url?.pathname === url}
					class:opacity-70={$page?.url?.pathname !== url}
				>
					<!-- Icons for each navigation item -->
					{#if key === 'nav.home'}
						<svg class="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
							<path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
						</svg>
					{:else if key === 'nav.scoreboard'}
						<svg class="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
							<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
						</svg>
					{:else if key === 'nav.sport_event'}
						<svg class="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
							<path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
						</svg>
					{/if}
					<span class="text-xs font-medium truncate">{$t(key).split(' ')[0]}</span>
				</a>
			{/each}
			
			<!-- User Profile Button -->
			<div class="flex items-center">
				{#if $user}
					<button onclick={logout} class="group relative flex flex-col items-center justify-center px-2 py-2 rounded-full transition-all duration-200 hover:bg-primary/10 flex-shrink-0">
						<img src={profile} alt={$user.name} class="w-5 h-5 rounded-full object-cover mb-1" />
						<span class="text-xs font-medium text-base-content/70 truncate">Profile</span>
					</button>
				{:else}
					<button onclick={login} class="group relative flex flex-col items-center justify-center px-2 py-2 rounded-full transition-all duration-200 hover:bg-primary/10 flex-shrink-0">
						<img src="/profile.png" alt="guest" class="w-5 h-5 rounded-full object-cover mb-1" />
						<span class="text-xs font-medium text-base-content/70 truncate">Login</span>
					</button>
				{/if}
			</div>
		</div>
	</div>
</div>

<!-- Theme and Language Toggle Buttons -->
<!-- Desktop: Bottom right -->
<div class="fixed right-4 bottom-4 z-50 items-center gap-2 hidden xl:flex">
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
<div class="fixed right-4 top-4 z-50 flex items-center gap-2 xl:hidden">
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

{@render children()}
