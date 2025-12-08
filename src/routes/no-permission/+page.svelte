<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { derived } from 'svelte/store';

	// Get the query param "nopermissionto"
	const targetPage = derived(page, ($page) => {
		const param = $page.url.searchParams.get('name');
		if (!param) goto('/');
		return param ?? 'หน้านี้'; // default text
	});
</script>

<div class="flex min-h-screen flex-col items-center justify-center p-6">
	<div class="w-full max-w-md rounded-xl bg-[var(--menu-background)] p-8 text-center shadow-lg">
		<h1 class="mb-4 text-4xl font-bold text-red-600">🚫 สิทธิ์ไม่เพียงพอ</h1>
		<div class="mb-6 flex flex-col text-lg">
			<div class="">ระดับการอนุญาติของคุณไม่เพียงพอกับการเข้า</div>
			<strong>{$targetPage}</strong>
		</div>
		<a
			href="/"
			class="inline-block rounded-lg bg-red-600 px-6 py-3 text-white transition hover:bg-red-700"
		>
			กลับไปหน้าหลัก
		</a>
	</div>
</div>

<style>
	body {
		font-family: 'Inter', sans-serif;
	}
</style>
