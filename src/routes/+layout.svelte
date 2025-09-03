<script lang="ts">
	import '../app.css';
	let { children } = $props();

	import { onMount } from 'svelte';
	import { OAuthProvider } from 'appwrite';
	import { account } from '$lib/appwrite.client';

	let currentUser = null;

	function toggleTheme() {
		const html = document.querySelector('html');
		const currentTheme = html.getAttribute('data-theme');
		html.setAttribute('data-theme', currentTheme === 'light' ? 'dark' : 'light');
	}

	onMount(async () => {
		// Set initial theme
		document.querySelector('html').setAttribute('data-theme', 'dark');
		console.log(await account.get());
	});

	const links = {
		Home: '/',
		Scoreboard: '/scoreboard',
		'Sport Event': '/sport-event',
		Reservation: '/reservation'
		//"Download" : "/download",
		// "Reserve location": "/reservation",
		//"Accounting": "/accounting",
		//"Member Management": "/member",
		//"Chat": "/chat",
		//"Admin Dashboard": "/dashboard",
	};
</script>

<div class="drawer min-h-screen bg-base-100">
	<input id="drawerer" type="checkbox" class="drawer-toggle" />
	<div class="drawer-content flex flex-col">
		<div
			class="navbar sticky top-8 z-10 mx-5 lg:mx-auto my-4 w-[9vh] lg:w-[calc(90%-2rem)] max-w-[1280px]
            rounded-full bg-base-300/90 px-4 shadow-2xl backdrop-blur-xl"
		>
			<div class="navbar-start">
				<div class="flex-none lg:hidden">
					<label
						for="drawerer"
						aria-label="open sidebar"
						class="btn btn-square btn-ghost lg:hidden"
					>
						<img src="/menu.png" alt="menu" class="h-6 w-6" />
					</label>
				</div>

				<a href="/" class="m-2 flex flex-row items-center text-xl">
					<img class="h-10 opacity-0 lg:opacity-100" alt="cru" src="/cru-new.png" />
					<div class="divider divider-horizontal mx-1 my-2"></div>
					<p class="opacity-0 lg:opacity-100 font-sans text-[clamp(0.05rem,5cqw,2rem)] gradient-logo font-extrabold text-primary">CRU</p>
				</a>
			</div>
			<div class="navbar-end gap-2">
				<div class="hidden flex-row items-center justify-evenly gap-9 lg:flex">
					{#each Object.entries(links) as [name, url]}
						<a
							href={url}
							class="relative inline-block rounded-4xl
								text-[clamp(0.005rem,2cqw,1rem)] font-sans font-medium text-base-content/70
								after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0
								after:bg-primary after:transition-all after:duration-300 
								hover:after:w-full hover:text-base-content"
						>
							{name}
						</a>
					{/each}
					
					{#if currentUser}
						<p>yay</p>
					{:else}
						<img
							src="/profile.png"
							alt="profile"
							class="h-[5vh] w-[5vh] cursor-pointer object-cover"
							onclick={async () => {
								account.createOAuth2Session(
									OAuthProvider.Google, 
									'http://localhost:5173',
									'http://localhost:5173',
									['email', 'profile']
								)
							}}
						/>
					{/if}
				</div>
			</div>
		</div>

		{@render children()}

		<!-- Theme Toggle Button -->
		<button
			class="btn btn-circle btn-primary fixed bottom-4 right-4 z-50 shadow-lg"
			onclick={toggleTheme}
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
			</svg>
		</button>
	</div>

	<div class="drawer-side z-20">
		<label for="drawerer" aria-label="close sidebar" class="drawer-overlay"></label>
		<ul class="menu p-4 w-3/5 min-h-full bg-base-200">
			{#each Object.entries(links) as [name, url]}
				<li><a href={url} class="text-base-content">{name}</a></li>
			{/each}
		</ul>
		<ul class="menu bg-base-200 min-h-full w-3/5 p-4">
			{#each Object.entries(links) as [name, url]}
				<li><a href={url}>{name}</a></li>
			{/each}
		</ul>
	</div>
</div>

<!-- <div class="circle relative w-[50rem] h-[50rem] bg-amber-50"></div> -->