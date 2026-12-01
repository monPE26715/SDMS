<script lang="ts">
	import type { PageData } from './$types';
	import type { Models } from 'node-appwrite';

	const { data }: { data: PageData } = $props();

	const colorParam = data.color;

	// Types
	interface Leader {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
		classNumber: string;
		image?: string;
		email?: string;
	}

	interface SportHead extends Leader {
		sport: string;
	}

	// Helper function to get profile picture URL
	function getProfilePicture(leader: Leader): string {
		// If image URL is provided, use it
		if (leader.image) {
			return leader.image;
		}
		// If email is provided, generate Gmail avatar URL
		if (leader.email) {
			// Using Google's profile picture API
			return `https://ui-avatars.com/api/?name=${encodeURIComponent(leader.fullName)}&size=128&background=random`;
		}
		// Fallback to UI Avatars with name initials
		return `https://ui-avatars.com/api/?name=${encodeURIComponent(leader.fullName)}&size=128&background=random`;
	}

	// Color definitions
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', textClass: 'text-red-500' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', textClass: 'text-green-500' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', textClass: 'text-blue-500' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', textClass: 'text-pink-500' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', textClass: 'text-purple-500' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', textClass: 'text-yellow-500' }
	] as const;

	const currentColor = colors.find((c) => c.id === colorParam);

	const availableUsers = (data.availableUsers || []) as Models.User<Models.Preferences>[];
	const emptyLeader: Leader = {
		id: '',
		fullName: 'ยังไม่ได้มอบหมาย',
		studentId: '-',
		class: '-',
		classNumber: '-'
	};

	function toLeader(person: Models.User<Models.Preferences> | undefined): Leader {
		if (!person) return emptyLeader;
		const prefs = person.prefs as Record<string, unknown>;
		return {
			id: person.$id,
			fullName: person.name || 'ไม่มีชื่อ',
			studentId: String(prefs.studentId || prefs.id || person.$id),
			class: String(prefs.class || '-'),
			classNumber: String(prefs.number || '-'),
			email: person.email
		};
	}

	function findByLabel(label: string): Models.User<Models.Preferences> | undefined {
		return availableUsers.find((person) => person.labels?.includes(label));
	}

	let headmaster = $derived(toLeader(findByLabel('headmaster')));
	let viceHeadmaster = $derived(toLeader(findByLabel('viceheadmaster')));
	let headSports = $derived(toLeader(findByLabel('headsports')));
	let headCheerleaders = $derived(toLeader(findByLabel('headcheerleaders')));
	let headParades = $derived(toLeader(findByLabel('headparades')));
	let headStandcheers = $derived(toLeader(findByLabel('headstandcheers')));
	let headHospitality = $derived(toLeader(findByLabel('headhospitality')));
	let headTreasurer = $derived(toLeader(findByLabel('treasurer')));
	let headRegistration = $derived(toLeader(findByLabel('headregistration')));

	const sportLabelNames: Record<string, string> = {
		football: 'ฟุตบอล',
		basketball: 'บาสเกตบอล',
		female_basketball: 'บาสเกตบอลหญิง',
		volleyball: 'วอลเลย์บอล',
		basketball_3x3: 'บาสเกตบอล 3x3',
		table_tennis: 'เทเบิลเทนนิส',
		badminton: 'แบดมินตัน',
		sepaktakraw: 'ตะกร้อ',
		esport: 'อีสปอร์ต',
		frisbee: 'ฟรีสบี',
		petanque: 'เปตอง',
		running: 'กรีฑา',
		freefire: 'ฟรีไฟร์'
	};

	let sportHeads = $derived(
		availableUsers
			.filter((person) => person.labels?.some((label) => label.startsWith('head')))
			.flatMap((person) =>
				(person.labels || [])
					.filter(
						(label) =>
							label.startsWith('head') &&
							![
								'headmaster',
								'viceheadmaster',
								'headsports',
								'headcheerleaders',
								'headparades',
								'headstandcheers',
								'headhospitality',
								'headregistration'
							].includes(label)
					)
					.map((label) => ({
						...toLeader(person),
						sport: sportLabelNames[label.replace(/^head/, '')] || label.replace(/^head/, '')
					}))
			)
	);
</script>

<div class="bg-base-100 min-h-screen py-3 sm:py-8">
	<div class="mx-auto max-w-7xl px-2 sm:px-4">
		<!-- Current Color Display -->
		<div class="mb-4 flex flex-col items-center gap-2 sm:mb-8 sm:gap-4">
			<div
				class="card w-full max-w-2xl {currentColor?.bgClass || 'bg-gray-500'} text-white shadow-xl"
			>
				<div class="card-body py-3 text-center sm:py-8">
					<h1 class="text-xl font-bold drop-shadow-lg sm:text-4xl">
						👥 สมาชิกหัวหน้า{currentColor?.name || 'สี'}
					</h1>
				</div>
			</div>
		</div>

		<!-- Hierarchy Tree -->
		<div class="space-y-4 sm:space-y-8">
			<!-- Level 1: Headmaster & Vice -->
			<div class="flex flex-col items-center">
				<div class="grid w-full max-w-2xl grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:gap-8 sm:px-4">
					<!-- Headmaster -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div
								class="w-16 rounded-full ring-2 ring-purple-500 ring-offset-2 sm:w-24 sm:ring-4 md:w-28"
							>
								<img src={getProfilePicture(headmaster)} alt={headmaster.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs sm:badge-sm mb-0.5 border-none bg-purple-500 text-white sm:mb-1"
						>
							👑 ประธานสี
						</div>
						<h4 class="text-center text-xs font-bold sm:text-sm">{headmaster.fullName}</h4>
						<p class="mt-0.5 text-[10px] text-gray-600 sm:text-xs">{headmaster.class}</p>
					</div>

					<!-- Vice Headmaster -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div
								class="w-16 rounded-full ring-2 ring-indigo-500 ring-offset-2 sm:w-24 sm:ring-4 md:w-28"
							>
								<img src={getProfilePicture(viceHeadmaster)} alt={viceHeadmaster.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs sm:badge-sm mb-0.5 border-none bg-indigo-500 text-white sm:mb-1"
						>
							🎖️ รองประธานสี
						</div>
						<h4 class="text-center text-xs font-bold sm:text-sm">{viceHeadmaster.fullName}</h4>
						<p class="mt-0.5 text-[10px] text-gray-600 sm:text-xs">{viceHeadmaster.class}</p>
					</div>
				</div>
			</div>

			<!-- Level 2: Department Heads (Horizontal Layout) -->
			<div class="flex flex-col items-center">
				<div
					class="grid w-full max-w-5xl grid-cols-2 gap-3 px-2 sm:grid-cols-3 sm:gap-6 sm:px-4 md:grid-cols-4"
				>
					<!-- Head of Sports -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-orange-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headSports)} alt={headSports.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-orange-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							⚽ หัวหน้ากีฬา
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headSports.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headSports.class}</p>
					</div>

					<!-- Head of Cheerleaders -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-pink-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headCheerleaders)} alt={headCheerleaders.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-pink-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							📣 หัวหน้าเชียร์ลีดเดอร์
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headCheerleaders.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headCheerleaders.class}</p>
					</div>

					<!-- Head of Parades -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-blue-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headParades)} alt={headParades.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-blue-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							🎭 หัวหน้าขบวนพาเหรด
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headParades.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headParades.class}</p>
					</div>

					<!-- Head of Standcheers -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-green-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headStandcheers)} alt={headStandcheers.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-green-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							🎪 หัวหน้าสแตนด์เชียร์
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headStandcheers.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headStandcheers.class}</p>
					</div>

					<!-- Head of Hospitality -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-yellow-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headHospitality)} alt={headHospitality.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-yellow-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							🍽️ หัวหน้างานปฏิคม
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headHospitality.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headHospitality.class}</p>
					</div>

					<!-- Head of Treasurer -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-teal-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headTreasurer)} alt={headTreasurer.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-teal-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							💰 หัวหน้าเหรัญญิก
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headTreasurer.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headTreasurer.class}</p>
					</div>

					<!-- Head of Registration -->
					<div class="group flex flex-col items-center">
						<div
							class="avatar mb-1 transition-transform duration-300 group-hover:scale-110 sm:mb-2"
						>
							<div class="w-12 rounded-full ring-2 ring-violet-500 ring-offset-2 sm:w-20 sm:ring-3">
								<img src={getProfilePicture(headRegistration)} alt={headRegistration.fullName} />
							</div>
						</div>
						<div
							class="badge badge-xs mb-0.5 border-none bg-violet-500 text-[8px] text-white sm:mb-1 sm:text-xs"
						>
							📋 หัวหน้างานทะเบียน
						</div>
						<h4 class="max-w-[70px] text-center text-[10px] font-bold sm:max-w-[100px] sm:text-xs">
							{headRegistration.fullName}
						</h4>
						<p class="mt-0.5 text-[9px] text-gray-600 sm:text-xs">{headRegistration.class}</p>
					</div>
				</div>
			</div>

			<!-- Level 3: Sport Heads (under Head of Sports) -->
			<div class="flex flex-col items-center">
				<!-- Label -->
				<div
					class="badge badge-xs sm:badge-sm md:badge-md mb-2 border-orange-300 bg-orange-100 text-[10px] text-orange-700 sm:mb-3 sm:text-xs"
				>
					หัวหน้ากีฬาแต่ละประเภท
				</div>

				<!-- Sport Heads Grid -->
				<div
					class="grid w-full max-w-6xl grid-cols-3 gap-2 px-2 sm:grid-cols-4 sm:gap-4 sm:px-4 md:grid-cols-5 md:gap-5 lg:grid-cols-6"
				>
					{#each sportHeads as sportHead}
						<div class="group flex flex-col items-center">
							<div
								class="avatar mb-0.5 transition-transform duration-300 group-hover:scale-110 sm:mb-1"
							>
								<div
									class="w-10 rounded-full ring-1 ring-orange-400 ring-offset-2 sm:w-16 sm:ring-2 md:w-18"
								>
									<img src={getProfilePicture(sportHead)} alt={sportHead.fullName} />
								</div>
							</div>
							<div
								class="badge badge-xs mb-0.5 border-none bg-orange-500 text-[8px] text-white sm:text-xs"
							>
								{sportHead.sport}
							</div>
							<h4 class="max-w-[60px] text-center text-[9px] font-bold sm:max-w-[80px] sm:text-xs">
								{sportHead.fullName}
							</h4>
							<p class="mt-0.5 text-[8px] text-gray-600 sm:text-xs">{sportHead.class}</p>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
