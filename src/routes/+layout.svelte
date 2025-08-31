<script lang="ts">
	import { account } from '$lib/appwrite';
	import { OAuthProvider } from 'appwrite';
	import '../app.css';

	let { children } = $props();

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

<div data-theme="darktheme" class="drawer">
	<input id="drawerer" type="checkbox" class="drawer-toggle" />
	<div class="drawer-content flex flex-col">
		<div
			class="navbar sticky top-8 z-10  mx-5 lg:mx-auto my-4 w-[9vh] lg:w-[calc(90%-2rem)] max-w-[1280px]
            rounded-full bg-[#1a1b22e6] px-4 shadow-2xl drop-shadow-xl backdrop-blur-xl"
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
					<p class="opacity-0 lg:opacity-100 gradient-logo font-sans text-[clamp(0.05rem,5cqw,2rem)] font-extrabold">CRU</p>
				</a>
			</div>
			<div class="navbar-end gap-2">
				<div class="hidden flex-row items-center justify-evenly gap-9 lg:flex">
					{#each Object.entries(links) as [name, url]}
						<a
							href={url}
							class="relative inline-block rounded-4xl
								text-[clamp(0.005rem,2cqw,1rem)] font-sans font-medium text-gray-400
								after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0
								after:bg-gradient-to-r after:from-[var(--gradient-logo-primary)] after:to-[var(--gradient-logo-secondary)]
								after:transition-all after:duration-300 hover:after:w-full hover:text-gray-50"
						>
							{name}
						</a>
					{/each}

					<img
						src="/profile.png"
						alt="profile"
						class="h-[5vh] w-[5vh] cursor-pointer object-cover"
						onclick={() => {
							account.createOAuth2Session(
								OAuthProvider.Google, // provider
								'http://localhost:5173/server', // redirect here on success
								'http://localhost:5173/server' // redirect here on failur e
							);
						}}
					/>
				</div>
				<!-- <button class="btn btn-primary" onclick={()=>{
						account.createOAuth2Session(
							OAuthProvider.Google, // provider
							'http://localhost:5173/server', // redirect here on success
							'http://localhost:5173/server', // redirect here on failure
						);
					}}>Sign in with Google</button> -->
			</div>
		</div>

		{@render children()}
	</div>

	<div class="drawer-side z-20">
		<label for="drawerer" aria-label="close sidebar" class="drawer-overlay"></label>
		<ul class="menu bg-base-200 min-h-full w-3/5 p-4">
			{#each Object.entries(links) as [name, url]}
				<li><a href={url}>{name}</a></li>
			{/each}
		</ul>
	</div>
</div>

<!-- <div class="circle relative w-[50rem] h-[50rem] bg-amber-50"></div>
 -->