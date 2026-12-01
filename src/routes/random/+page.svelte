<script lang="ts">
	import { onMount } from 'svelte';
	import { random, updateRandomCategory, resetRandomCategory } from '#lib/utils.ts';

	// Tournament bracket state - default empty with skeleton
	let teams = $state([
		{ id: 1, name: '', color: '', group: 'A', position: 'A1' },
		{ id: 2, name: '', color: '', group: 'A', position: 'A2' },
		{ id: 3, name: '', color: '', group: 'A', position: 'A3' },
		{ id: 4, name: '', color: '', group: 'B', position: 'B1' },
		{ id: 5, name: '', color: '', group: 'B', position: 'B2' },
		{ id: 6, name: '', color: '', group: 'B', position: 'B3' }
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

	// Category selection state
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
			const data = await random();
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

	// Load teams from selected category
	async function loadTeamsFromCategory(category: string) {
		if (!category) return;

		isLoadingTeams = true;
		try {
			const data = await random();
			const categoryData = data?.find((item: any) => item.category === category);

			if (categoryData) {
				// Update teams with data from database
				teams = teams.map((team) => {
					const dbValue = categoryData[team.position];
					if (dbValue) {
						// Find color data for this team name
						const colorData = availableColors.find((c) => c.name === dbValue);
						return {
							...team,
							name: dbValue,
							color: colorData?.color || '#6B7280' // Default gray if not found
						};
					}
					return team;
				});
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
			// Create update object with team positions and status
			const updateData: any = {
				status: true // Mark as randomized
			};

			// Add team data to positions
			teamsData.forEach((team) => {
				if (team.position && team.name) {
					updateData[team.position] = team.name;
				}
			});

			console.log('Saving to database:', { category, updateData });

			// Actually save to database
			await updateRandomCategory(category, updateData);

			console.log('Successfully saved randomization to database!');

			// Update local categories to reflect the new status
			categories = categories.map((cat) =>
				cat.category === category ? { ...cat, status: true, ...updateData } : cat
			);
		} catch (error) {
			console.error('Error saving teams to database:', error);
			// Re-throw the error so the UI can handle it
			throw error;
		}
	}

	// Randomize teams function
	async function randomizeTeams() {
		if (!selectedCategory) return;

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

			// Save to database and update status
			await saveTeamsToDatabase(selectedCategory, teams);

			console.log('Randomization completed and saved successfully!');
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
			await resetRandomCategory(selectedCategory);

			// Reset local teams to empty state
			teams = teams.map((team) => ({
				...team,
				name: '',
				color: ''
			}));

			// Update local categories to reflect the reset status
			categories = categories.map((cat) =>
				cat.category === selectedCategory
					? { ...cat, status: false, A1: null, A2: null, A3: null, B1: null, B2: null, B3: null }
					: cat
			);

			console.log('Successfully reset randomization!');
		} catch (error) {
			console.error('Error during reset:', error);
			alert('เกิดข้อผิดพลาดในการรีเซ็ตข้อมูล กรุณาลองใหม่อีกครั้ง');
		} finally {
			isResetting = false;
		}
	}

	// Get teams by group
	const selectedCategoryRecord = $derived(
		categories.find((category) => category.category === selectedCategory)
	);
	const isSelectedCategoryRandomized = $derived(selectedCategoryRecord?.status === true);

	const groupA = $derived(teams.filter((team) => team.group === 'A'));
	const groupB = $derived(teams.filter((team) => team.group === 'B'));
</script>

<div class="flex h-screen items-start justify-center p-4 pt-20">
	<div class="flex h-full w-full max-w-5xl flex-col">
		<!-- Header -->
		<div class="mb-12 text-center">
			<h1 class="mb-6 text-5xl font-bold tracking-wide text-white lg:text-6xl">ระบบสุ่มแบ่งกลุ่มสี</h1>

			<!-- Category Selection -->
			<div class="mx-auto mb-8 max-w-lg">
				<div
					class="rounded-3xl border border-slate-600/50 bg-linear-to-br from-slate-800 via-slate-700 to-slate-800 p-6 shadow-2xl backdrop-blur-sm"
				>
					<label for="category-select" class="mb-6 block text-center text-xl font-bold text-white">
						🏆 เลือกหมวดหมู่การแข่งขัน
					</label>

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
										{category.status === true ? '✅' : '❌'}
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
						</div>
					{/if}
				</div>
			</div>

			<p class="text-lg text-gray-300">ระบบจัดกลุ่มทีมแบบสุ่ม</p>
		</div>

		<!-- Main Content Grid -->
		<div class="mb-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
			<!-- Group A -->
			<div class="space-y-6">
				<div
					class="blue-gradient rounded-3xl border border-white/20 px-8 py-4 text-center shadow-2xl"
				>
					<span class="text-2xl font-bold text-gray-800">⭐ กลุ่ม A</span>
				</div>

				<div class="space-y-4">
					{#each groupA as team, index}
						<div
							class="from-gray-1000 flex transform items-center justify-center gap-4 rounded-2xl border-2 border-gray-600 bg-linear-to-r to-gray-900 p-6 transition-all duration-300 hover:scale-105 hover:border-blue-400 hover:shadow-xl"
							class:animate-pulse={isRandomizing || isLoadingTeams}
							class:randomize-glow={isRandomizing}
						>
							{#if team.name && team.color}
								<!-- Show actual team -->
								<div
									class={`h-10 w-10 rounded-full border-2 border-white shadow-lg ${gradientClasses[team.color]}`}
								></div>
								<span class="text-2xl font-bold text-white">{team.name}</span>
							{:else}
								<!-- Show skeleton -->
								<div
									class="h-10 w-10 animate-pulse rounded-full border-2 border-gray-500 bg-gray-600"
								></div>
								<div class="h-6 w-24 animate-pulse rounded-lg bg-gray-600"></div>
							{/if}
						</div>
					{/each}
				</div>
			</div>

			<!-- Center Control Panel -->
			<div class="flex flex-col items-center justify-center space-y-8">
				<!-- VS Indicator -->
				<div class="rounded-full bg-gray-700 px-6 py-3 shadow-xl">
					<span class="text-xl font-bold text-white">⚔️ VS ⚔️</span>
				</div>
				<div class="mb-20 rounded-3xl bg-linear-to-br p-8 shadow-2xl">
					<div class="space-y-6 text-center">
						<div class="text-6xl">🎲</div>
						<div class="flex flex-col space-y-4">
							<button
								onclick={randomizeTeams}
								disabled={isRandomizing || isResetting || isSelectedCategoryRandomized}
								class={`transform rounded-2xl border-2 px-8 py-4 text-xl font-bold shadow-2xl transition-all duration-300 ${
									isRandomizing || isResetting || isSelectedCategoryRandomized
										? 'cursor-not-allowed border-gray-500 bg-gray-600 text-gray-300 shadow-none'
										: 'green-gradient border-white/20 text-black hover:scale-110 hover:from-purple-700 hover:to-pink-700'
								}`}
							>
								{isRandomizing ? 'กำลังสุ่ม...' : 'สุ่มทีม'}
							</button>
							<button
								onclick={showResetConfirmation}
								disabled={isRandomizing || isResetting}
								class="red-gradient transform rounded-2xl border-2 border-white/20 px-6 py-3 text-lg font-bold text-white shadow-2xl transition-all duration-300 hover:scale-110 hover:from-red-700 hover:to-orange-700 disabled:scale-100 disabled:from-gray-600 disabled:to-gray-700"
							>
								{isResetting ? 'กำลังรีเซ็ต...' : '🗑️ รีเซ็ต'}
							</button>
						</div>
						<p class="text-lg font-medium text-gray-300">กดปุ่มเพื่อแบ่งกลุ่มหรือรีเซ็ต</p>
					</div>
				</div>
			</div>

			<!-- Group B -->
			<div class="space-y-6">
				<div
					class="pink-gradient rounded-3xl border border-white/20 px-8 py-4 text-center shadow-2xl"
				>
					<span class="text-2xl font-bold text-gray-800">⭐ กลุ่ม B</span>
				</div>

				<div class="space-y-4">
					{#each groupB as team, index}
						<div
							class="to-gray-1000 flex transform items-center justify-center gap-4 rounded-2xl border-2 border-gray-600 bg-linear-to-r from-gray-900 p-6 transition-all duration-300 hover:scale-105 hover:border-pink-400 hover:shadow-xl"
							class:animate-pulse={isRandomizing || isLoadingTeams}
							class:randomize-glow={isRandomizing}
						>
							{#if team.name && team.color}
								<!-- Show actual team -->
								<div
									class={`h-10 w-10 rounded-full border-2 border-white shadow-lg ${gradientClasses[team.color]}`}
								></div>
								<span class="text-2xl font-bold text-white">{team.name}</span>
							{:else}
								<!-- Show skeleton -->
								<div
									class="h-10 w-10 animate-pulse rounded-full border-2 border-gray-500 bg-gray-600"
								></div>
								<div class="h-6 w-24 animate-pulse rounded-lg bg-gray-600"></div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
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
					<p class="text-lg text-gray-300">คุณต้องการรีเซ็ตการจับสลากสำหรับ</p>
					<div class="rounded-xl bg-linear-to-r from-purple-600 to-pink-600 px-4 py-2">
						<p class="text-xl font-bold text-white">"{selectedCategory}"</p>
					</div>
					<p class="font-semibold text-red-400">⚠️ การดำเนินการนี้จะลบข้อมูลการจับสลากทั้งหมด</p>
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
			box-shadow:
				0 0 0 0 rgba(168, 85, 247, 0.2),
				0 0 0 0 rgba(59, 130, 246, 0.15);
			outline-color: rgba(255, 255, 255, 0);
		}
		50% {
			box-shadow:
				0 0 0 4px rgba(168, 85, 247, 0.45),
				0 0 28px rgba(59, 130, 246, 0.35);
			outline-color: rgba(255, 255, 255, 0.9);
		}
	}

	.randomize-glow {
		outline: 2px solid rgba(255, 255, 255, 0.18);
		animation: randomizeGlow 0.85s ease-in-out infinite;
	}
</style>
