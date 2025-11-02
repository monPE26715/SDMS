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
					{ id: 1, name: categoryData.N1 || '', color: availableColors.find(c => c.name === categoryData.N1)?.color || '', position: 1 },
					{ id: 2, name: categoryData.N2 || '', color: availableColors.find(c => c.name === categoryData.N2)?.color || '', position: 2 },
					{ id: 3, name: categoryData.N3 || '', color: availableColors.find(c => c.name === categoryData.N3)?.color || '', position: 3 },
					{ id: 4, name: categoryData.N4 || '', color: availableColors.find(c => c.name === categoryData.N4)?.color || '', position: 4 },
					{ id: 5, name: categoryData.N5 || '', color: availableColors.find(c => c.name === categoryData.N5)?.color || '', position: 5 },
					{ id: 6, name: categoryData.N6 || '', color: availableColors.find(c => c.name === categoryData.N6)?.color || '', position: 6 }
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
			categories = categories.map(cat => 
				cat.category === category 
					? { ...cat, ...updateData }
					: cat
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
			// Shuffle available colors
			let shuffledColors = shuffleArray([...availableColors]);
			
			// Animate for 2 seconds
			const animationDuration = 2000;
			const intervalTime = 100;
			const iterations = animationDuration / intervalTime;
			
			for (let i = 0; i < iterations; i++) {
				shuffledColors = shuffleArray(shuffledColors);
				// Update teams with random colors during animation
				teams = teams.map((team, index) => ({
					...team,
					name: shuffledColors[index]?.name || '',
					color: shuffledColors[index]?.color || '#6B7280'
				}));
				await new Promise(resolve => setTimeout(resolve, intervalTime));
			}
			
			// Final assignment
			const finalColors = shuffleArray([...availableColors]);
			teams = teams.map((team, index) => ({
				...team,
				name: finalColors[index]?.name || '',
				color: finalColors[index]?.color || '#6B7280'
			}));
			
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
			teams = teams.map(team => ({
				...team,
				name: '',
				color: ''
			}));
			
			// Update local categories to reflect the reset
			categories = categories.map(cat => 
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


</script>

<div class="min-h-screen bg-linear-to-br  p-6 flex items-center justify-center">
	<div class="w-full max-w-[95vw] 2xl:max-w-[1400px]">
		<!-- Header -->
		<div class="text-center mb-6">
			<h1 class="text-4xl lg:text-5xl font-bold text-white mb-4 tracking-wide">ระบบสุ่มเรียงลำดับสี</h1>
			<p class="text-gray-300 text-lg">ระบบเรียงลำดับแบบสุ่ม</p>
		</div>

		<!-- Category Selection and Control Panel Side by Side -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 max-w-4xl mx-auto">
			<!-- Category Selection -->
			<div class="bg-linear-to-br from-slate-800 via-slate-700 to-slate-800 rounded-3xl p-6 shadow-2xl border border-slate-600/50 backdrop-blur-sm">
				<div class="block text-white font-bold text-xl mb-6 text-center">
					🎨 เลือกหมวดหมู่การแข่งขัน
				</div>
				
				{#if isLoadingCategories}
					<div class="flex items-center justify-center py-6">
						<span class="loading loading-spinner loading-lg text-purple-400"></span>
						<span class="text-gray-300 ml-3 text-lg">กำลังโหลด...</span>
					</div>
				{:else if categories.length > 0}
					<div class="relative">
						<select
							id="category-select"
							bind:value={selectedCategory}
							class="w-full px-6 py-4 bg-linear-to-r from-gray-900 to-gray-800 text-white border-2 border-slate-500 rounded-2xl font-semibold text-lg appearance-none cursor-pointer hover:border-purple-400 focus:ring-4 focus:ring-purple-500/50 focus:border-purple-400 transition-all shadow-xl backdrop-blur-sm"
						>
						{#each categories as category}
							<option value={category.category} class="py-3 bg-gray-800">
								{category.category}
							</option>
						{/each}
						</select>
						<!-- Custom dropdown arrow -->
						<div class="absolute inset-y-0 right-0 flex items-center px-6 pointer-events-none">
							<svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"></path>
							</svg>
						</div>
					</div>
				{:else}
					<div class="text-center py-6">
						<div class="text-4xl mb-3">😕</div>
						<p class="text-gray-400 text-lg">ไม่พบหมวดหมู่ในระบบ</p>
						<p class="text-gray-500 text-sm mt-2">ตรวจสอบตาราง randomextra ในฐานข้อมูล</p>
					</div>
				{/if}
			</div>

			<!-- Control Panel -->
			<div class="bg-linear-to-br from-purple-900 to-blue-900 rounded-3xl p-6 shadow-2xl border border-purple-500">
				<div class="text-center space-y-4">
					<div class="text-5xl">🎲</div>
					<div class="flex flex-col space-y-3">
						<button 
							onclick={randomizeTeams}
							disabled={isRandomizing || isResetting}
							class="bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-6 py-3 rounded-2xl transition-all duration-300 transform hover:scale-110 disabled:scale-100 shadow-2xl text-lg border-2 border-white/20"
						>
							{isRandomizing ? 'กำลังสุ่ม...' : 'สุ่มลำดับ'}
						</button>
						<button 
							onclick={showResetConfirmation}
							disabled={isRandomizing || isResetting}
							class="bg-linear-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-4 py-2 rounded-2xl transition-all duration-300 transform hover:scale-110 disabled:scale-100 shadow-2xl text-sm border-2 border-white/20"
						>
							{isResetting ? 'กำลังรีเซ็ต...' : 'รีเซ็ต'}
						</button>
					</div>
					<p class="text-gray-300 text-sm font-medium">
						กดปุ่มเพื่อเรียงลำดับหรือรีเซ็ต
					</p>
				</div>
			</div>
		</div>

		<!-- Horizontal 6 Position Layout -->
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-8 w-full">
			{#each teams as team, index}
				<div class="flex flex-col items-center space-y-6">
					<!-- Position Number -->
					<div class="gradient-logo-bg rounded-3xl px-8 py-6 text-center shadow-2xl border-2 border-white/20 w-full">
						<div class="text-5xl font-bold text-white mb-2">
							{team.position}
						</div>
						<span class="text-white font-bold text-xl">
							ลำดับที่ {team.position}
						</span>
					</div>
					
					<!-- Team Color Card -->
					<div 
						class="bg-linear-to-br from-gray-800 via-gray-700 to-gray-800 border-3 border-gray-600 rounded-3xl p-8 flex flex-col items-center justify-center gap-6 transition-all duration-300 hover:border-purple-400 hover:shadow-2xl transform hover:scale-105 w-full min-h-[220px] shadow-2xl"
						class:animate-pulse={isRandomizing || isLoadingTeams}
					>
						{#if team.name && team.color}
							<!-- Show actual team -->
							<div 
								class={`w-24 h-24 rounded-full shadow-2xl border-4 border-white ${gradientClasses[team.color]}`}
							></div>
							<div class="text-center">
								<span class="text-white font-bold text-2xl block">{team.name}</span>
							</div>
						{:else}
							<!-- Show skeleton -->
							<div class="w-24 h-24 rounded-full bg-gray-600 animate-pulse border-4 border-gray-500"></div>
							<div class="text-center space-y-2">
								<div class="bg-gray-600 rounded-lg h-8 w-24 animate-pulse mx-auto"></div>
								<div class="bg-gray-700 rounded-lg h-6 w-16 animate-pulse mx-auto"></div>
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
	<div class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
		<div class="bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-8 shadow-2xl border-2 border-red-500/50 max-w-md w-full transform transition-all duration-300 ease-in-out">
			<div class="text-center space-y-6">
				<!-- Warning Icon -->
				<div class="text-6xl">⚠️</div>
				
				<!-- Title -->
				<h3 class="text-2xl font-bold text-white">ยืนยันการรีเซ็ต</h3>
				
				<!-- Message -->
				<div class="space-y-3">
					<p class="text-gray-300 text-lg">
						คุณต้องการรีเซ็ตการเรียงลำดับสำหรับ
					</p>
					<div class="bg-linear-to-r from-purple-600 to-pink-600 rounded-xl px-4 py-2">
						<p class="text-white font-bold text-xl">"{selectedCategory}"</p>
					</div>
					<p class="text-red-400 font-semibold">
						⚠️ การดำเนินการนี้จะลบข้อมูลการเรียงลำดับทั้งหมด
					</p>
				</div>
				
				<!-- Buttons -->
				<div class="flex space-x-4 pt-4">
					<button 
						onclick={cancelReset}
						class="flex-1 bg-linear-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold py-3 px-6 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl border-2 border-gray-500"
					>
						❌ ยกเลิก
					</button>
					<button 
						onclick={confirmReset}
						class="flex-1 bg-linear-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-6 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl border-2 border-red-400"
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
		0%, 100% {
			opacity: 1;
		}
		50% {
			opacity: 0.7;
		}
	}
	
	.animate-pulse {
		animation: pulse 1s ease-in-out infinite;
	}
</style>
