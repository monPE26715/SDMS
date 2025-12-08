<script lang="ts">
	import type { PageData } from './$types';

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

	// TODO: Fetch from database
	// Mock data for demonstration
	let headmaster = $state<Leader>({
		id: '1',
		fullName: 'สมชาย ใจดี',
		studentId: 'STD001',
		class: 'ม.6/1',
		classNumber: '1',
		email: 'somchai@example.com'
	});

	let viceHeadmaster = $state<Leader>({
		id: '2',
		fullName: 'สมหญิง รักเรียน',
		studentId: 'STD002',
		class: 'ม.6/2',
		classNumber: '5',
		email: 'somying@example.com'
	});

	let headSports = $state<Leader>({
		id: '3',
		fullName: 'ดาวใจ สดใส',
		studentId: 'STD003',
		class: 'ม.5/1',
		classNumber: '12',
		email: 'dawjai@example.com'
	});

	let headCheerleaders = $state<Leader>({
		id: '4',
		fullName: 'มานี มีสุข',
		studentId: 'STD004',
		class: 'ม.5/2',
		classNumber: '8',
		email: 'manee@example.com'
	});

	let headParades = $state<Leader>({
		id: '5',
		fullName: 'วิชัย ชนะเลิศ',
		studentId: 'STD005',
		class: 'ม.5/3',
		classNumber: '15',
		email: 'wichai@example.com'
	});

	let headStandcheers = $state<Leader>({
		id: '6',
		fullName: 'สุดา แสนดี',
		studentId: 'STD006',
		class: 'ม.5/4',
		classNumber: '20',
		email: 'suda@example.com'
	});

	let headHospitality = $state<Leader>({
		id: '7',
		fullName: 'ประพันธ์ พัฒนา',
		studentId: 'STD007',
		class: 'ม.5/5',
		classNumber: '3',
		email: 'prapan@example.com'
	});

	let headTreasurer = $state<Leader>({
		id: '8',
		fullName: 'สมศักดิ์ รวยเงิน',
		studentId: 'STD008',
		class: 'ม.5/6',
		classNumber: '18',
		email: 'somsak@example.com'
	});

	let headRegistration = $state<Leader>({
		id: '9',
		fullName: 'วิมล จัดการ',
		studentId: 'STD009',
		class: 'ม.5/7',
		classNumber: '11',
		email: 'wimon@example.com'
	});

	// Sport heads - TODO: Fetch from database based on available sports
	let sportHeads = $state<SportHead[]>([
		{
			id: '10',
			fullName: 'กิตติ นักเตะ',
			studentId: 'STD010',
			class: 'ม.4/1',
			classNumber: '10',
			sport: 'ฟุตบอล',
			email: 'kitti@example.com'
		},
		{
			id: '11',
			fullName: 'สมศรี ตัวเล็ก',
			studentId: 'STD011',
			class: 'ม.4/2',
			classNumber: '7',
			sport: 'บาสเกตบอล',
			email: 'somsri@example.com'
		},
		{
			id: '12',
			fullName: 'วิไล วอลเลย์',
			studentId: 'STD012',
			class: 'ม.4/3',
			classNumber: '18',
			sport: 'วอลเลย์บอล',
			email: 'wilai@example.com'
		},
		{
			id: '13',
			fullName: 'สมบัติ ตะกร้อ',
			studentId: 'STD013',
			class: 'ม.4/4',
			classNumber: '5',
			sport: 'ตะกร้อ',
			email: 'sombat@example.com'
		},
		{
			id: '14',
			fullName: 'ชัยวัฒน์ นักวิ่ง',
			studentId: 'STD014',
			class: 'ม.4/5',
			classNumber: '22',
			sport: 'กรีฑา',
			email: 'chaiwat@example.com'
		},
		{
			id: '15',
			fullName: 'ธนพล แบดเทค',
			studentId: 'STD015',
			class: 'ม.4/1',
			classNumber: '13',
			sport: 'แบดมินตัน',
			email: 'thanapol@example.com'
		},
		{
			id: '16',
			fullName: 'นาวิน นักว่าย',
			studentId: 'STD016',
			class: 'ม.4/2',
			classNumber: '9',
			sport: 'ว่ายน้ำ',
			email: 'nawin@example.com'
		},
		{
			id: '17',
			fullName: 'รัตนา ตีลูก',
			studentId: 'STD017',
			class: 'ม.4/3',
			classNumber: '16',
			sport: 'เทเบิลเทนนิส',
			email: 'rattana@example.com'
		},
		{
			id: '18',
			fullName: 'ประยุทธ์ ชกดี',
			studentId: 'STD018',
			class: 'ม.4/4',
			classNumber: '11',
			sport: 'มวย',
			email: 'prayut@example.com'
		},
		{
			id: '19',
			fullName: 'กฤษณา จับดาบ',
			studentId: 'STD019',
			class: 'ม.4/5',
			classNumber: '6',
			sport: 'ฟันดาบ',
			email: 'kritsana@example.com'
		},
		{
			id: '20',
			fullName: 'อรรถพล ยิงแม่น',
			studentId: 'STD020',
			class: 'ม.4/1',
			classNumber: '14',
			sport: 'ยิงปืน',
			email: 'attapol@example.com'
		}
	]);

	// TODO: Replace with actual database fetch
	async function fetchMemberTree() {
		// This should fetch the complete hierarchy from the database
		// const response = await fetch(`/api/member-tree/${colorParam}`);
		// const data = await response.json();
		// return data;
	}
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
