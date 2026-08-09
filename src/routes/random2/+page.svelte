<script lang="ts">
	import { onMount } from 'svelte';
	import { randomextra, updateRandomExtraCategory, resetRandomExtraCategory } from '$lib/utils';

	// Tournament ranking state - positions 1 to 6
	let teams = $state([
		{ id: 1, name: '', color: '', position: 1 },
		{ id: 2, name: '', color: '', position: 2 },
		{ id: 3, name: '', color: '', position: 3 },
		{ id: 4, name: '', color: '', position: 4 },
		{ id: 5, name: '', color: '', position: 5 },
		{ id: 6, name: '', color: '', position: 6 }
	]);

	const gradientClasses: Record<string, string> = $state({
		Red: 'red-gradient',
		Blue: 'blue-gradient',
		Green: 'green-gradient',
		Yellow: 'yellow-gradient',
		Purple: 'purple-gradient',
		Pink: 'pink-gradient',
		TBD: 'tbd-gradient'
	});

	let isRandomizing = $state(false);
	let isLoadingTeams = $state(false);
	let isResetting = $state(false);
	let showResetModal = $state(false);

	// Category selection state (placeholder for later database integration)
	let categories = $state<any[]>([]);
	let selectedCategory = $state<string>('');
	let isLoadingCategories = $state(false);

	// Available colors for randomization
	const availableColors = [
		{ name: 'ชมพู', color: 'Pink' },
		{ name: 'เหลือง', color: 'Yellow' },
		{ name: 'ม่วง', color: 'Purple' },
		{ name: 'เขียว', color: 'Green' },
		{ name: 'แดง', color: 'Red' },
		{ name: 'น้ำเงิน', color: 'Blue' }
	];

	// Load categories from database
	async function loadCategories() {
		isLoadingCategories = true;
		try {
			const data = await randomextra();
			categories = data || [];
			if (categories.length > 0) {
				selectedCategory = categories[0].category;
				await loadTeamsFromCategory(categories[0].category);
			}
		} catch (error) {
			console.error('Error loading categories:', error);
		} finally {
			isLoadingCategories = false;
		}
	}

	async function loadTeamsFromCategory(category: string) {
		if (!category) return;

		isLoadingTeams = true;
		try {
			const data = await randomextra();
			const categoryData = data?.find((item: any) => item.category === category);

			if (categoryData) {
				// Update teams with data from database (positions N1-N6)
				teams = [
					{
						id: 1,
						name: categoryData.N1 || '',
						color: availableColors.find((c) => c.name === categoryData.N1)?.color || '',
						position: 1
					},
					{
						id: 2,
						name: categoryData.N2 || '',
						color: availableColors.find((c) => c.name === categoryData.N2)?.color || '',
						position: 2
					},
					{
						id: 3,
						name: categoryData.N3 || '',
						color: availableColors.find((c) => c.name === categoryData.N3)?.color || '',
						position: 3
					},
					{
						id: 4,
						name: categoryData.N4 || '',
						color: availableColors.find((c) => c.name === categoryData.N4)?.color || '',
						position: 4
					},
					{
						id: 5,
						name: categoryData.N5 || '',
						color: availableColors.find((c) => c.name === categoryData.N5)?.color || '',
						position: 5
					},
					{
						id: 6,
						name: categoryData.N6 || '',
						color: availableColors.find((c) => c.name === categoryData.N6)?.color || '',
						position: 6
					}
				];
			}
		} catch (error) {
			console.error('Error loading teams:', error);
		} finally {
			isLoadingTeams = false;
		}
	}

	// Watch for category changes
	$effect(() => {
		if (selectedCategory) {
			loadTeamsFromCategory(selectedCategory);
		}
	});

	onMount(() => {
		loadCategories();
	});

	// Random shuffle function
	function shuffleArray<T>(array: T[]): T[] {
		const newArray = [...array];
		for (let i = newArray.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[newArray[i], newArray[j]] = [newArray[j], newArray[i]];
		}
		return newArray;
	}

	// Save teams to database
	async function saveTeamsToDatabase(category: string, teamsData: typeof teams) {
		try {
			// Create update object with team positions only (no status)
			const updateData: any = {
				N1: teamsData[0]?.name || null,
				N2: teamsData[1]?.name || null,
				N3: teamsData[2]?.name || null,
				N4: teamsData[3]?.name || null,
				N5: teamsData[4]?.name || null,
				N6: teamsData[5]?.name || null
			};

			console.log('Saving to database:', { category, updateData });

			// Actually save to database
			await updateRandomExtraCategory(category, updateData);

			console.log('Successfully saved randomization to database!');

			// Update local categories to reflect the new data
			categories = categories.map((cat) =>
				cat.category === category ? { ...cat, ...updateData } : cat
			);
		} catch (error) {
			console.error('Error saving teams to database:', error);
			console.error('Error details:', JSON.stringify(error, null, 2));
			// Re-throw the error so the UI can handle it
			throw error;
		}
	}

	// Randomize teams function
	async function randomizeTeams() {
		if (!selectedCategory) {
			alert('กรุณาเลือกหมวดหมู่ก่อนทำการสุ่ม');
			return;
		}

		isRandomizing = true;

		try {
			const animationStep = 220;
			const revealFrames = 6;
			const finalColors = shuffleArray([...availableColors]);
			const baseTeams = [...teams];

			for (let revealIndex = 0; revealIndex < baseTeams.length; revealIndex++) {
				const finalColor = finalColors[revealIndex] || availableColors[0];

				for (let frame = 0; frame < revealFrames; frame++) {
					const animatedColor = shuffleArray([...availableColors])[0];

					teams = baseTeams.map((team, index) => {
						if (index < revealIndex) {
							return {
								...team,
								name: finalColors[index]?.name || '',
								color: finalColors[index]?.color || '#6B7280'
							};
						}

						if (index === revealIndex) {
							return {
								...team,
								name: animatedColor?.name || '',
								color: animatedColor?.color || '#6B7280'
							};
						}

						return {
							...team,
							name: '',
							color: ''
						};
					});

					await new Promise((resolve) => setTimeout(resolve, animationStep));
				}

				teams = baseTeams.map((team, index) => {
					if (index < revealIndex) {
						return {
							...team,
							name: finalColors[index]?.name || '',
							color: finalColors[index]?.color || '#6B7280'
						};
					}

					if (index === revealIndex) {
						return {
							...team,
							name: finalColor.name,
							color: finalColor.color
						};
					}

					return {
						...team,
						name: '',
						color: ''
					};
				});
			}

			// Save to database
			await saveTeamsToDatabase(selectedCategory, teams);

			console.log('Randomization completed successfully!');
		} catch (error) {
			console.error('Error during randomization:', error);
			alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
		} finally {
			isRandomizing = false;
		}
	}

	// Show reset confirmation modal
	function showResetConfirmation() {
		if (!selectedCategory) return;
		showResetModal = true;
	}

	// Cancel reset
	function cancelReset() {
		showResetModal = false;
	}

	// Confirm and execute reset
	async function confirmReset() {
		showResetModal = false;
		isResetting = true;

		try {
			// Reset in database
			await resetRandomExtraCategory(selectedCategory);

			// Reset local teams to empty state
			teams = teams.map((team) => ({
				...team,
				name: '',
				color: ''
			}));

			// Update local categories to reflect the reset
			categories = categories.map((cat) =>
				cat.category === selectedCategory
					? { ...cat, N1: null, N2: null, N3: null, N4: null, N5: null, N6: null }
					: cat
			);

			console.log('Successfully reset ranking!');
		} catch (error) {
			console.error('Error during reset:', error);
			alert('เกิดข้อผิดพลาดในการรีเซ็ตข้อมูล กรุณาลองใหม่อีกครั้ง');
		} finally {
			isResetting = false;
		}
	}

	const selectedCategoryRecord = $derived(
		categories.find((category) => category.category === selectedCategory)
	);
	const isSelectedCategoryRandomized = $derived(
		Boolean(
			selectedCategoryRecord?.N1 &&
			selectedCategoryRecord?.N2 &&
			selectedCategoryRecord?.N3 &&
			selectedCategoryRecord?.N4 &&
			selectedCategoryRecord?.N5 &&
			selectedCategoryRecord?.N6
		)
	);
</script>

<div class="flex min-h-screen items-center justify-center bg-linear-to-br p-6">
	<div class="w-full max-w-[95vw] 2xl:max-w-[1400px]">
		<!-- Header -->
		<div class="mb-6 text-center">
			<h1 class="mb-4 text-4xl font-bold tracking-wide text-white lg:text-5xl">
				ระบบสุ่มเรียงลำดับสี
			</h1>
			<p class="text-lg text-gray-300">ระบบเรียงลำดับแบบสุ่ม</p>
		</div>

		<!-- Category Selection and Control Panel Side by Side -->
		<div class="mx-auto mb-8 grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-2">
			<!-- Category Selection -->
			<div
				class="rounded-3xl border border-slate-600/50 bg-linear-to-br from-slate-800 via-slate-700 to-slate-800 p-6 shadow-2xl backdrop-blur-sm"
			>
				<div class="mb-6 block text-center text-xl font-bold text-white">
					🎨 เลือกหมวดหมู่การแข่งขัน
				</div>

				{#if isLoadingCategories}
					<div class="flex items-center justify-center py-6">
						<span class="loading loading-spinner loading-lg text-purple-400"></span>
						<span class="ml-3 text-lg text-gray-300">กำลังโหลด...</span>
					</div>
				{:else if categories.length > 0}
					<div class="relative">
						<select
							id="category-select"
							bind:value={selectedCategory}
							class="w-full cursor-pointer appearance-none rounded-2xl border-2 border-slate-500 bg-linear-to-r from-gray-900 to-gray-800 px-6 py-4 text-lg font-semibold text-white shadow-xl backdrop-blur-sm transition-all hover:border-purple-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-500/50"
						>
							{#each categories as category}
								<option value={category.category} class="bg-gray-800 py-3">
									{category.category}
								</option>
							{/each}
						</select>
						<!-- Custom dropdown arrow -->
						<div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-6">
							<svg
								class="h-6 w-6 text-purple-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="3"
									d="M19 9l-7 7-7-7"
								></path>
							</svg>
						</div>
					</div>
				{:else}
					<div class="py-6 text-center">
						<div class="mb-3 text-4xl">😕</div>
						<p class="text-lg text-gray-400">ไม่พบหมวดหมู่ในระบบ</p>
						<p class="mt-2 text-sm text-gray-500">ตรวจสอบตาราง randomextra ในฐานข้อมูล</p>
					</div>
				{/if}
			</div>

			<!-- Control Panel -->
			<div
				class="rounded-3xl border border-purple-500 bg-linear-to-br from-purple-900 to-blue-900 p-6 shadow-2xl"
			>
				<div class="space-y-4 text-center">
					<div class="text-5xl">🎲</div>
					<div class="flex flex-col space-y-3">
						<button
							onclick={randomizeTeams}
							disabled={isRandomizing || isResetting || isSelectedCategoryRandomized}
							class={`transform rounded-2xl border-2 px-6 py-3 text-lg font-bold shadow-2xl transition-all duration-300 ${
								isRandomizing || isResetting || isSelectedCategoryRandomized
									? 'cursor-not-allowed border-gray-500 bg-gray-600 text-gray-300 shadow-none'
									: 'border-white/20 bg-linear-to-r from-purple-600 to-pink-600 text-white hover:scale-110 hover:from-purple-700 hover:to-pink-700'
							}`}
						>
							{isRandomizing ? 'กำลังสุ่ม...' : 'สุ่มลำดับ'}
						</button>
						<button
							onclick={showResetConfirmation}
							disabled={isRandomizing || isResetting}
							class="transform rounded-2xl border-2 border-white/20 bg-linear-to-r from-red-600 to-orange-600 px-4 py-2 text-sm font-bold text-white shadow-2xl transition-all duration-300 hover:scale-110 hover:from-red-700 hover:to-orange-700 disabled:scale-100 disabled:from-gray-600 disabled:to-gray-700"
						>
							{isResetting ? 'กำลังรีเซ็ต...' : 'รีเซ็ต'}
						</button>
					</div>
					<p class="text-sm font-medium text-gray-300">กดปุ่มเพื่อเรียงลำดับหรือรีเซ็ต</p>
				</div>
			</div>
		</div>

		<!-- Horizontal 6 Position Layout -->
		<div class="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
			{#each teams as team, index}
				<div class="flex flex-col items-center space-y-6">
					<!-- Position Number -->
					<div
						class="gradient-logo-bg w-full rounded-3xl border-2 border-white/20 px-8 py-6 text-center shadow-2xl"
					>
						<div class="mb-2 text-5xl font-bold text-white">
							{team.position}
						</div>
						<span class="text-xl font-bold text-white">
							ลำดับที่ {team.position}
						</span>
					</div>

					<!-- Team Color Card -->
					<div
						class="flex min-h-[220px] w-full transform flex-col items-center justify-center gap-6 rounded-3xl border-3 border-gray-600 bg-linear-to-br from-gray-800 via-gray-700 to-gray-800 p-8 shadow-2xl transition-all duration-300 hover:scale-105 hover:border-purple-400 hover:shadow-2xl"
						class:animate-pulse={isRandomizing || isLoadingTeams}
						class:randomize-glow={isRandomizing}
					>
						{#if team.name && team.color}
							<!-- Show actual team -->
							<div
								class={`h-24 w-24 rounded-full border-4 border-white shadow-2xl ${gradientClasses[team.color]}`}
							></div>
							<div class="text-center">
								<span class="block text-2xl font-bold text-white">{team.name}</span>
							</div>
						{:else}
							<!-- Show skeleton -->
							<div
								class="h-24 w-24 animate-pulse rounded-full border-4 border-gray-500 bg-gray-600"
							></div>
							<div class="space-y-2 text-center">
								<div class="mx-auto h-8 w-24 animate-pulse rounded-lg bg-gray-600"></div>
								<div class="mx-auto h-6 w-16 animate-pulse rounded-lg bg-gray-700"></div>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>

<!-- Custom Reset Confirmation Modal -->
{#if showResetModal}
	<div class="bg-opacity-75 fixed inset-0 z-50 flex items-center justify-center bg-black p-4">
		<div
			class="w-full max-w-md transform rounded-3xl border-2 border-red-500/50 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 p-8 shadow-2xl transition-all duration-300 ease-in-out"
		>
			<div class="space-y-6 text-center">
				<!-- Warning Icon -->
				<div class="text-6xl">⚠️</div>

				<!-- Title -->
				<h3 class="text-2xl font-bold text-white">ยืนยันการรีเซ็ต</h3>

				<!-- Message -->
				<div class="space-y-3">
					<p class="text-lg text-gray-300">คุณต้องการรีเซ็ตการเรียงลำดับสำหรับ</p>
					<div class="rounded-xl bg-linear-to-r from-purple-600 to-pink-600 px-4 py-2">
						<p class="text-xl font-bold text-white">"{selectedCategory}"</p>
					</div>
					<p class="font-semibold text-red-400">⚠️ การดำเนินการนี้จะลบข้อมูลการเรียงลำดับทั้งหมด</p>
				</div>

				<!-- Buttons -->
				<div class="flex space-x-4 pt-4">
					<button
						onclick={cancelReset}
						class="flex-1 transform rounded-2xl border-2 border-gray-500 bg-linear-to-r from-gray-600 to-gray-700 px-6 py-3 font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:from-gray-700 hover:to-gray-800"
					>
						❌ ยกเลิก
					</button>
					<button
						onclick={confirmReset}
						class="flex-1 transform rounded-2xl border-2 border-red-400 bg-linear-to-r from-red-600 to-red-700 px-6 py-3 font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:from-red-700 hover:to-red-800"
					>
						🗑️ รีเซ็ต
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.7;
		}
	}

	.animate-pulse {
		animation: pulse 1s ease-in-out infinite;
	}

	@keyframes randomizeGlow {
		0%,
		100% {
			box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.2), 0 0 0 0 rgba(59, 130, 246, 0.15);
			outline-color: rgba(255, 255, 255, 0);
		}
		50% {
			box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.45), 0 0 28px rgba(59, 130, 246, 0.35);
			outline-color: rgba(255, 255, 255, 0.9);
		}
	}

	.randomize-glow {
		outline: 2px solid rgba(255, 255, 255, 0.18);
		animation: randomizeGlow 0.85s ease-in-out infinite;
	}
</style>
