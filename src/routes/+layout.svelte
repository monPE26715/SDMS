<script lang="ts">
	import '../app.css';
	let { children } = $props();

	import { browser } from '$app/environment';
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

<div
	class="navbar bg-base-300/90 sticky top-8 z-100 mx-5 my-4 w-[9vh] max-w-[1280px] rounded-full px-4 shadow-2xl backdrop-blur-xl lg:mx-auto lg:w-[calc(90%-2rem)]"
>
	<div class="navbar-start">
		<a href="/" class="m-2 flex flex-row items-center text-xl">
			<img class="h-10 opacity-0 lg:opacity-100" alt="cru" src="/cru-new.png" />
			<div class="divider divider-horizontal mx-1 my-2"></div>
			<p
				class="gradient-logo text-primary font-sans text-[clamp(0.05rem,5cqw,2rem)] font-extrabold opacity-0 lg:opacity-100"
			>
				CRU
			</p>
		</a>
	</div>

	<div class="navbar-end gap-2">
		<div class="hidden flex-row items-center justify-evenly gap-9 lg:flex">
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

<div class="fixed right-4 bottom-4 z-50 flex items-center gap-2">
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
