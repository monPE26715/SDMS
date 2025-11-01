<script lang="ts">
	import { onMount } from 'svelte';
	import { random, updateRandomCategory, resetRandomCategory } from '$lib/utils';

	// Tournament bracket state - default empty with skeleton
	let teams = $state([
		{ id: 1, name: '', color: '', group: 'A', position: 'A1' },
		{ id: 2, name: '', color: '', group: 'A', position: 'A2' },
		{ id: 3, name: '', color: '', group: 'A', position: 'A3' },
		{ id: 4, name: '', color: '', group: 'B', position: 'B1' },
		{ id: 5, name: '', color: '', group: 'B', position: 'B2' },
		{ id: 6, name: '', color: '', group: 'B', position: 'B3' }
	]);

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
		{ name: 'ชมพู', color: '#FF1493' },
		{ name: 'เหลือง', color: '#FFD700' },
		{ name: 'ม่วง', color: '#FF00FF' },
		{ name: 'เขียว', color: '#008000' },
		{ name: 'แดง', color: '#FF0000' },
		{ name: 'น้ำเงิน', color: '#1E90FF' }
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
				teams = teams.map(team => {
					const dbValue = categoryData[team.position];
					if (dbValue) {
						// Find color data for this team name
						const colorData = availableColors.find(c => c.name === dbValue);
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
			teamsData.forEach(team => {
				if (team.position && team.name) {
					updateData[team.position] = team.name;
				}
			});
			
			console.log('Saving to database:', { category, updateData });
			
			// Actually save to database
			await updateRandomCategory(category, updateData);
			
			console.log('Successfully saved randomization to database!');
			
			// Update local categories to reflect the new status
			categories = categories.map(cat => 
				cat.category === category 
					? { ...cat, status: true, ...updateData }
					: cat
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
			teams = teams.map(team => ({
				...team,
				name: '',
				color: ''
			}));
			
			// Update local categories to reflect the reset status
			categories = categories.map(cat => 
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
	const groupA = $derived(teams.filter(team => team.group === 'A'));
	const groupB = $derived(teams.filter(team => team.group === 'B'));
</script>

<div class="h-screen   p-4 pt-20 flex items-start justify-center">
	<div class="w-full max-w-5xl h-full flex flex-col">
		<!-- Header -->
		<div class="text-center mb-12">
			<h1 class="text-5xl lg:text-6xl font-bold text-white mb-6 tracking-wide">ระบบสุ่มแบ่งกลุ่มสี</h1>
			
			<!-- Category Selection -->
			<div class="max-w-lg mx-auto mb-8">
				<div class="bg-linear-to-br from-slate-800 via-slate-700 to-slate-800 rounded-3xl p-6 shadow-2xl border border-slate-600/50 backdrop-blur-sm">
					<label for="category-select" class="block text-white font-bold text-xl mb-6 text-center">
						🏆 เลือกหมวดหมู่การแข่งขัน
					</label>
					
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
										{category.status === true ? '✅' : '❌'} {category.category}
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
						</div>
					{/if}
				</div>
			</div>
			
			<p class="text-gray-300 text-lg">ระบบจัดกลุ่มทีมแบบสุ่ม</p>
		</div>

		<!-- Main Content Grid -->
		<div class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
			<!-- Group A -->
			<div class="space-y-6">
				<div class="bg-linear-to-r from-indigo-600 via-purple-600 to-teal-600 rounded-3xl px-8 py-4 text-center shadow-2xl border border-white/20">
					<span class="text-white font-bold text-2xl">⭐ กลุ่ม A</span>
				</div>
				
				<div class="space-y-4">
					{#each groupA as team, index}
						<div 
							class="bg-linear-to-r from-gray-800 to-gray-700 border-2 border-gray-600 rounded-2xl p-6 flex items-center justify-center gap-4 transition-all duration-300 hover:border-blue-400 hover:shadow-xl transform hover:scale-105"
							class:animate-pulse={isRandomizing || isLoadingTeams}
						>
							{#if team.name && team.color}
								<!-- Show actual team -->
								<div 
									class="w-10 h-10 rounded-full shadow-lg border-2 border-white"
									style="background-color: {team.color};"
								></div>
								<span class="text-white font-bold text-2xl">{team.name}</span>
							{:else}
								<!-- Show skeleton -->
								<div class="w-10 h-10 rounded-full bg-gray-600 animate-pulse border-2 border-gray-500"></div>
								<div class="bg-gray-600 rounded-lg h-6 w-24 animate-pulse"></div>
							{/if}
						</div>
					{/each}
				</div>
			</div>

			<!-- Center Control Panel -->
			<div class="flex flex-col items-center justify-center space-y-8">
				<!-- VS Indicator -->
				<div class="bg-linear-to-r from-yellow-500 to-orange-500 rounded-full px-6 py-3 shadow-xl">
					<span class="text-white font-bold text-xl">⚔️ VS ⚔️</span>
				</div>
				<div class="bg-linear-to-br from-purple-900 to-blue-900 rounded-3xl p-8 shadow-2xl border border-purple-500 mb-20">
					<div class="text-center space-y-6">
						<div class="text-6xl">🎲</div>
						<div class="flex flex-col space-y-4">
							<button 
								onclick={randomizeTeams}
								disabled={isRandomizing || isResetting}
								class="bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-300 transform hover:scale-110 disabled:scale-100 shadow-2xl text-xl border-2 border-white/20"
							>
								{isRandomizing ? 'กำลังสุ่ม...' : 'สุ่มทีม'}
							</button>
							<button 
								onclick={showResetConfirmation}
								disabled={isRandomizing || isResetting}
								class="bg-linear-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-6 py-3 rounded-2xl transition-all duration-300 transform hover:scale-110 disabled:scale-100 shadow-2xl text-lg border-2 border-white/20"
							>
								{isResetting ? 'กำลังรีเซ็ต...' : '🗑️ รีเซ็ต'}
							</button>
						</div>
						<p class="text-gray-300 text-lg font-medium">
							กดปุ่มเพื่อแบ่งกลุ่มหรือรีเซ็ต
						</p>
					</div>
				</div>

				
			</div>

			<!-- Group B -->
			<div class="space-y-6 ">
				<div class="bg-linear-to-r from-indigo-600 via-purple-600 to-teal-600 rounded-3xl px-8 py-4 text-center shadow-2xl border border-white/20">
					<span class="text-white font-bold text-2xl">⭐ กลุ่ม B</span>
				</div>
				
				<div class="space-y-4">
					{#each groupB as team, index}
						<div 
							class="bg-linear-to-r from-gray-800 to-gray-700 border-2 border-gray-600 rounded-2xl p-6 flex items-center justify-center gap-4 transition-all duration-300 hover:border-pink-400 hover:shadow-xl transform hover:scale-105"
							class:animate-pulse={isRandomizing || isLoadingTeams}
						>
							{#if team.name && team.color}
								<!-- Show actual team -->
								<div 
									class="w-10 h-10 rounded-full shadow-lg border-2 border-white"
									style="background-color: {team.color};"
								></div>
								<span class="text-white font-bold text-2xl">{team.name}</span>
							{:else}
								<!-- Show skeleton -->
								<div class="w-10 h-10 rounded-full bg-gray-600 animate-pulse border-2 border-gray-500"></div>
								<div class="bg-gray-600 rounded-lg h-6 w-24 animate-pulse"></div>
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
						คุณต้องการรีเซ็ตการจับสลากสำหรับ
					</p>
					<div class="bg-linear-to-r from-purple-600 to-pink-600 rounded-xl px-4 py-2">
						<p class="text-white font-bold text-xl">"{selectedCategory}"</p>
					</div>
					<p class="text-red-400 font-semibold">
						⚠️ การดำเนินการนี้จะลบข้อมูลการจับสลากทั้งหมด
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