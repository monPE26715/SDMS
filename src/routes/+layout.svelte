<script lang="ts">
	import '../app.css';

	let { children } = $props();

	let loggedIn = $state(true);

	let loginModal: HTMLDialogElement;

	const links = {
		"Event Schedule": "/event",
		"Scoreboard": "/scoreboard",
		"Reserve location": "/reservation",
		"Accounting": "/accounting",
		// "Chat": "/chat",
		"Admin Dashboard": "/dashboard",
		"Certificate": "/certificate"
	}
</script>

<dialog bind:this={loginModal} class="modal">
	<div class="modal-box">
		<h3 class="text-xl font-bold">Welcome!</h3>
		<p>Please sign in with your credentials.</p>

		<!-- <button class="font-bold text-sm btn btn-sm btn-circle btn-ghost absolute right-2 top-2">X</button> -->

		<form class="mt-2 flex w-full flex-col gap-1">
			<fieldset class="fieldset">
				<legend class="fieldset-legend text-sm">Email</legend>
				<input type="email" class="input input-lg w-full" />
			</fieldset>

			<fieldset class="fieldset">
				<legend class="fieldset-legend text-sm">Password</legend>
				<input type="password" class="input input-lg w-full" />
			</fieldset>

			<button
				class="btn btn-lg btn-primary disabled:btn-disabled mt-4 w-full rounded-xl"
				type="submit">Sign in</button
			>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>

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

				{#if loggedIn}
					<div class="dropdown dropdown-bottom dropdown-end">
						<div tabindex="0" role="button" class="avatar btn btn-ghost btn-circle">
							<img alt="pfp" src="/raaah.png" />
						</div>
						<ul
							class="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm"
						>
							<li><a href="/profile">Profile</a></li>
							<li><a href="/logout">Sign out</a></li>
						</ul>
					</div>
				{:else}
					<button class="btn btn-primary" onclick={() => loginModal.showModal()}>Login</button>
				{/if}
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
