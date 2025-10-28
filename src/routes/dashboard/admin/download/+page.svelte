<script lang="ts">
	import { t } from '$lib/i18n';
	import { exportFootballExcel } from './download';

	let players = [
		{
			team: 'สีม่วง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายพงษ์ฐิกร ทองอาจ',
			class: '6/5',
			student_id: '49764',
			number: '27'
		},
		{
			team: 'สีแดง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายสมชาย ทองดี',
			class: '6/2',
			student_id: '49123',
			number: '10'
		}
	];
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="text-base-content mb-2 text-4xl font-bold">ดาวน์โหลด</h1>
			<p class="text-base-content/60">จัดการและดาวน์โหลดข้อมูล</p>
		</div>

		<!-- Content Area -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h2 class="card-title">เนื้อหาจะมาที่นี่</h2>
				<p>หน้านี้พร้อมสำหรับการพัฒนาเพิ่มเติม</p>
			</div>
		</div>
	</div>
	<button class="btn btn-success" onclick={() => exportFootballExcel(players)}>
		ดาวน์โหลดไฟล์ Excel
	</button>
</div>
