<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { derived } from 'svelte/store';

	// Get the query param "nopermissionto"
	const targetPage = derived(page, ($page) => {
		const param = $page.url.searchParams.get('name');
		if (!param) goto('/')
		return param ?? 'หน้านี้'; // default text
	});
</script>

<div class="flex flex-col items-center justify-center min-h-screen p-6">
	<div class="max-w-md w-full bg-[var(--menu-background)] shadow-lg rounded-xl p-8 text-center">
		<h1 class="text-4xl font-bold text-red-600 mb-4">🚫 สิทธิ์ไม่เพียงพอ</h1>
		<div class="text-lg flex flex-col mb-6">
			<div class="">ระดับการอนุญาติของคุณไม่เพียงพอกับการเข้า</div>
			<strong>{$targetPage}</strong>
		</div>
		<a href="/" class="inline-block px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
			กลับไปหน้าหลัก
		</a>
	</div>
</div>

<style>
	body {
		font-family: 'Inter', sans-serif;
	}
</style>
