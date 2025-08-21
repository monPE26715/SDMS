<script lang="ts">
	import { account } from '$lib/appwrite';
	import { OAuthProvider } from 'appwrite';
	import '../app.css';

	let { children } = $props();

	const links = {
		"Home": "/home",
		"Event Schedule": "/event",
		"Sport Schedule" : "/sport-event",
		"Scoreboard": "/scoreboard",
		"Download" : "/download",
		// "Reserve location": "/reservation",
		"Accounting": "/accounting",
		"Member Management": "/member",
		// "Chat": "/chat",
		"Admin Dashboard": "/dashboard",
		// "Certificate": "/certificate"
	}
</script>

<div class="drawer">
	<input id="drawerer" type="checkbox" class="drawer-toggle" />
	<div class="drawer-content flex flex-col">
		<div class="navbar bg-base-100 sticky top-0 z-10 shadow-sm">
			<div class="navbar-start">
				<div class="flex-none lg:hidden">
					<label for="drawerer" aria-label="open sidebar" class="btn btn-square btn-ghost">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							fill="none"
							viewBox="0 0 24 24"
							class="inline-block h-6 w-6 stroke-current"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 6h16M4 12h16M4 18h16"
							></path>
						</svg>
					</label>
				</div>

				<a href="/" class="m-2 flex flex-row items-center text-xl">
					<img class="h-10" alt="cru" src="/cru.png" />
					<div class="divider divider-horizontal mx-1 my-2"></div>
					<p class="font-bold">SDMS</p>
				</a>
			</div>
			<div class="navbar-end gap-2">
				<div class="hidden gap-2 lg:flex">
					{#each Object.entries(links) as [ name, url ]}
						<a class="btn btn-ghost" href={url}>{name}</a>
					{/each}
				</div>

				<button class="btn btn-primary" onclick={()=>{
					account.createOAuth2Session(
						OAuthProvider.Google, // provider
						'http://localhost:5173/server', // redirect here on success
						'http://localhost:5173/server', // redirect here on failure
					);
				}}>Sign in with Google</button>
			</div>
		</div>

		{@render children()}
	</div>

	<div class="drawer-side z-20">
		<label for="drawerer" aria-label="close sidebar" class="drawer-overlay"></label>
		<ul class="menu bg-base-200 min-h-full w-3/5 p-4"> 
			{#each Object.entries(links) as [ name, url ]}
				<li><a href={url}>{name}</a></li>
			{/each}
		</ul>
	</div>
</div>
