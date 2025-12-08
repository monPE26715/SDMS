<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const colorParam = data.color;

	// Running categories
	const categories = [
		{
			id: 'running_100_meters',
			thai_name: 'วิ่ง 100 เมตร',
			icon: '🏃‍♂️'
		},
		{
			id: 'running_200_meters',
			thai_name: 'วิ่ง 200 เมตร',
			icon: '🏃‍♀️'
		},
		{
			id: 'running_400_meters',
			thai_name: 'วิ่ง 400 เมตร',
			icon: '🏃'
		},
		{
			id: 'running_800_meters',
			thai_name: 'วิ่ง 800 เมตร',
			icon: '🏃‍♂️'
		},
		{
			id: 'running_1500_meters',
			thai_name: 'วิ่ง 1500 เมตร',
			icon: '🏃‍♀️'
		},
		{
			id: 'running_4x100_meters',
			thai_name: 'วิ่งผลัด 4x100 เมตร',
			icon: '👨‍👩‍👧‍👦'
		},
		{
			id: 'running_4x400_meters',
			thai_name: 'วิ่งผลัด 4x400 เมตร',
			icon: '👨‍👩‍👧‍👦'
		}
	];

	// Color definitions
	const colors = [
		{ id: 'red', name: 'สีแดง', bgClass: 'bg-red-500', hoverClass: 'hover:bg-red-600' },
		{ id: 'green', name: 'สีเขียว', bgClass: 'bg-green-500', hoverClass: 'hover:bg-green-600' },
		{ id: 'blue', name: 'สีน้ำเงิน', bgClass: 'bg-blue-500', hoverClass: 'hover:bg-blue-600' },
		{ id: 'pink', name: 'สีชมพู', bgClass: 'bg-pink-500', hoverClass: 'hover:bg-pink-600' },
		{ id: 'purple', name: 'สีม่วง', bgClass: 'bg-purple-500', hoverClass: 'hover:bg-purple-600' },
		{ id: 'yellow', name: 'สีเหลือง', bgClass: 'bg-yellow-500', hoverClass: 'hover:bg-yellow-600' }
	] as const;

	const currentColor = colors.find((c) => c.id === colorParam);
</script>

<div class="bg-base-200 min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-full">
		<!-- Page Header -->
		<div
			class="{currentColor?.bgClass ||
				'bg-primary'} mb-4 rounded-lg p-4 text-white shadow-lg sm:p-6"
		>
			<div class="mx-auto max-w-6xl">
				<div class="text-center">
					<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
						{currentColor ? currentColor.name : 'แดชบอร์ดหัวหน้ากีฬา'} - การจัดการกีฬา
					</h1>
				</div>
			</div>
		</div>

		<div class="mx-auto max-w-7xl">
			<!-- Main Content Card -->
			<div class="card bg-base-100 shadow-xl">
				<div class="card-body p-6">
					<!-- Title Section -->
					<div class="mb-6 text-center">
						<h2 class="mb-2 text-2xl font-bold">เลือกประเภทการแข่งขันวิ่ง</h2>
					</div>

					<!-- Categories Grid - Centered -->
					<div class="flex items-center justify-center">
						<div class="grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
							{#each categories as category}
								<a
									href="/dashboard/headsport/{colorParam}/{category.id}"
									class="btn btn-lg bg-base-200 border-base-300 hover:border-primary h-auto border-2 p-8 no-underline shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
								>
									<!-- Icon and Title -->
									<div class="flex flex-col items-center gap-4">
										<div class="text-6xl">
											{category.icon}
										</div>
										<h3 class="text-2xl font-bold">
											{category.thai_name}
										</h3>
									</div>
								</a>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
