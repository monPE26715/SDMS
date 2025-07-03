<script lang="ts">
	import '../app.css';

	let { children } = $props();

	let loggedIn = $state(true)

	$effect(() => {
		setInterval(() => {
			loggedIn = !loggedIn
		}, 3000)
	})
</script>

<div class="drawer">
	<input id="drawerer" type="checkbox" class="drawer-toggle" />
	<div class="drawer-content flex flex-col">
		<div class="navbar bg-base-100 shadow-sm sticky top-0">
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

				<a href="/" class="flex flex-row items-center text-xl m-2">
					<img class="h-10" src="/cru.png" />
					<div class="divider divider-horizontal mx-1 my-2"></div>
					<p class="font-bold">Sports Day Management System</p>
				</a>
			</div>
			<div class="navbar-end gap-2">
				<div class="gap-2 hidden lg:flex">
					<a class="btn btn-ghost" href="/accounting">Scoreboard</a>
					<a class="btn btn-ghost" href="/accounting">Reserve location</a>
					<a class="btn btn-ghost" href="/accounting">Accounting</a>
					<a class="btn btn-ghost" href="/accounting">Chat</a>
				</div>

				{#if loggedIn}
					<div class="dropdown dropdown-bottom dropdown-end">
						<div tabindex="0" role="button" class="avatar btn btn-ghost btn-circle ">
							<img src="/raaah.png" />
						</div>
						<ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
							<li><a href="/profile">Profile</a></li>
							<li><a href="/logout">Sign out</a></li>
						</ul>
					</div>
				{:else}
					<a class="btn btn-primary" href="/login">Login</a>
				{/if}
			</div>
		</div>

		{@render children()}
	</div>

	<div class="drawer-side">
		<label for="drawerer" aria-label="close sidebar" class="drawer-overlay"></label>
		<ul class="menu bg-base-200 min-h-full w-3/5 p-4">
			<li><a class="text-2xl font-bold" href="/scoreboard">Scoreboard</a></li>
			<li><a href="/location">Reserve location</a></li>
			<li><a href="/accounting">Accounting</a></li>
			<li><a href="/chat">Chat</a></li>
		</ul>
	</div>
</div>

