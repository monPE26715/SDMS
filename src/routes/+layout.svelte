<script lang="ts">
	import '../app.css';

	let { children } = $props();

	let loggedIn = $state(false);

	let loginModal: HTMLDialogElement;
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
					<img class="h-10" src="/cru.png" />
					<div class="divider divider-horizontal mx-1 my-2"></div>
					<p class="font-bold">SDMS</p>
				</a>
			</div>
			<div class="navbar-end gap-2">
				<div class="hidden gap-2 lg:flex">
					<a class="btn btn-ghost" href="/event">Event Schedule</a>
					<a class="btn btn-ghost" href="/scoreboard">Scoreboard</a>
					<a class="btn btn-ghost" href="/accounting">Reserve location</a>
					<a class="btn btn-ghost" href="/accounting">Accounting</a>
					<a class="btn btn-ghost" href="/accounting">Chat</a>
				</div>

				{#if loggedIn}
					<div class="dropdown dropdown-bottom dropdown-end">
						<div tabindex="0" role="button" class="avatar btn btn-ghost btn-circle">
							<img src="/raaah.png" />
						</div>
						<ul
							tabindex="0"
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
			<li><a class="text-2xl font-bold" href="/event">Event Schedule</a></li>
			<li><a class="text-2xl font-bold" href="/scoreboard">Scoreboard</a></li>
			<li><a href="/location">Reserve location</a></li>
			<li><a href="/accounting">Accounting</a></li>
			<li><a href="/chat">Chat</a></li>
		</ul>
	</div>
</div>
