<script lang="ts">
	import Member from '$cmp/member.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	import { enhance } from '$app/forms';

	interface Member {
		id: string;
		fullName: string;
		email: string;
		studentId: string;
		class: string;
		classNumber: string;
	}

	let showRemoveConfirm = $state(false);
	let memberToRemove: Member = $state({
		id: '',
		fullName: '',
		email: '',
		studentId: '',
		class: '',
		classNumber: ''
	});

	let head_master: Member = $state({
		id: '',
		fullName: '',
		email: '',
		studentId: '',
		class: '',
		classNumber: ''
	});

	let vice_head_master: Member = $state({
		id: '',
		fullName: '',
		email: '',
		studentId: '',
		class: '',
		classNumber: ''
	});

	function confirmRemove(member: Member) {
		showRemoveConfirm = true;
		memberToRemove = member;
	}

	function closeConfirmRemove() {
		showRemoveConfirm = false;
		memberToRemove = {
			id: '',
			fullName: '',
			email: '',
			studentId: '',
			class: '',
			classNumber: ''
		};
	}

	function removeRole(member: Member) {
		memberToRemove = member;
	}
	if (data.role.head_master) {
		head_master = {
			id: data.role.head_master.$id,
			fullName: data.role.head_master.name,
			email: data.role.head_master.email,
			studentId: data.role.head_master.studentId,
			class: data.role.head_master.prefs.class,
			classNumber: data.role.head_master.prefs.number
		};
	}

	if (data.role.head_master) {
		vice_head_master = {
			id: data.role.vice_headmaster.$id,
			fullName: data.role.vice_headmaster.name,
			email: data.role.vice_headmaster.email,
			studentId: data.role.head_master.studentId,
			class: data.role.vice_headmaster.prefs.class,
			classNumber: data.role.vice_headmaster.prefs.number
		};
	}

	const removeCallback = () => {
		return ({ result, update }: any) => {
			if (result.type === 'success') {
				closeConfirmRemove();
			}
		};
	};

	console.log(data.role.head_master);
	console.log(data.role.vice_headmaster);
</script>

<div class=" min-h-screen p-2 sm:p-4">
	<div class="mx-auto max-w-7xl">
		<div class="bg-base-200 min-h-screen rounded-4xl p-2 sm:p-4">
			<div class="mx-auto max-w-full">
				<div class="mb-4 mb-5 rounded-lg bg-red-500 p-4 text-white shadow-lg sm:p-6">
					<div class="mx-auto max-w-6xl">
						<div class="text-center">
							<h1 class="mb-2 text-2xl font-bold sm:text-3xl">
								สีแดง - การจัดการหัวหน้าทีมสี<!---->
							</h1>
						</div>
					</div>
				</div>
				<div class="bg-card-menu rounded-3xl p-8">
					<div class="space-y-4">
						<div class="mb-4">
							<button class="btn btn-ghost"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="mr-2 h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M10 19l-7-7m0 0l7-7m-7 7h18"
									></path></svg
								> กลับไปเลือกสี</button
							>
						</div>
						<div class="mb-8">
							<h2 class="mb-4 text-center text-xl font-bold">ประธานสีและรองประธานสี</h2>
							<div class="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">ประธานสี</h3>
											<button class="btn btn-primary btn-sm" disabled={head_master.id != ''}
												>เพิ่มสมาชิก</button
											><!---->
										</div>
										{#if head_master.id != ''}
											<div class="space-y-4">
												<div
													class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
												>
													<div class="mb-3 flex items-start gap-3">
														<div class="avatar placeholder flex-shrink-0">
															<div
																class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
															>
																<span class="text-lg font-bold">อ</span>
															</div>
														</div>
														<div class="min-w-0 flex-1">
															<h4 class="truncate text-base font-bold text-white">
																{head_master.fullName}
															</h4>
															<p class="truncate text-xs text-slate-400">
																{head_master.email}
															</p>
														</div>
														<button
															class="btn btn-error btn-xs"
															onclick={() => {
																confirmRemove(head_master);
															}}>ลบ</button
														>
													</div>
													<div class="grid grid-cols-3 gap-2 text-xs">
														<div>
															<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
															<p class="font-semibold text-white">{head_master.id}</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
															<p class="font-semibold text-white">
																{head_master.class}
															</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">เลขที่</p>
															<p class="font-semibold text-white">
																{head_master.classNumber}
															</p>
														</div>
													</div>
												</div>
											</div>
										{:else}
											<div class="py-8 text-center">
												<div
													class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
												>
													<svg
														xmlns="http://www.w3.org/2000/svg"
														class="text-base-content/40 h-6 w-6"
														fill="none"
														viewBox="0 0 24 24"
														stroke="currentColor"
														><path
															stroke-linecap="round"
															stroke-linejoin="round"
															stroke-width="2"
															d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
														></path></svg
													>
												</div>
												<p class="text-base-content/60 text-sm">ไม่มีประธานสีที่ได้รับมอบหมาย</p>
											</div>
										{/if}
										<!---->
									</div>
								</div>
								<!---->
								<div class="card bg-base-100 shadow-lg">
									<div class="card-body p-4 sm:p-6">
										<div class="mb-4 flex items-center justify-between">
											<h3 class="text-lg font-semibold">รองประธานสี</h3>
											<button class="btn btn-primary btn-sm" disabled={vice_head_master.id != ''}
												>เพิ่มสมาชิก</button
											><!---->
										</div>
										{#if vice_head_master.id != ''}
											<div class="space-y-4">
												<div
													class="rounded-xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lg"
												>
													<div class="mb-3 flex items-start gap-3">
														<div class="avatar placeholder flex-shrink-0">
															<div
																class="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white"
															>
																<span class="text-lg font-bold">อ</span>
															</div>
														</div>
														<div class="min-w-0 flex-1">
															<h4 class="truncate text-base font-bold text-white">
																{vice_head_master.fullName}
															</h4>
															<p class="truncate text-xs text-slate-400">
																{vice_head_master.email}
															</p>
														</div>
														<button
															class="btn btn-error btn-xs"
															onclick={() => {
																confirmRemove(vice_head_master);
															}}>ลบ</button
														>
													</div>
													<div class="grid grid-cols-3 gap-2 text-xs">
														<div>
															<p class="mb-0.5 text-slate-400">รหัสนักเรียน</p>
															<p class="font-semibold text-white">
																{vice_head_master.id}
															</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">ชั้นเรียน</p>
															<p class="font-semibold text-white">
																{vice_head_master.class}
															</p>
														</div>
														<div>
															<p class="mb-0.5 text-slate-400">เลขที่</p>
															<p class="font-semibold text-white">
																{vice_head_master.classNumber}
															</p>
														</div>
													</div>
												</div>
											</div>
										{:else}
											<div class="py-8 text-center">
												<div
													class="bg-base-200 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
												>
													<svg
														xmlns="http://www.w3.org/2000/svg"
														class="text-base-content/40 h-6 w-6"
														fill="none"
														viewBox="0 0 24 24"
														stroke="currentColor"
														><path
															stroke-linecap="round"
															stroke-linejoin="round"
															stroke-width="2"
															d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
														></path></svg
													>
												</div>
												<p class="text-base-content/60 text-sm">ไม่มีรองประธานสีที่ได้รับมอบหมาย</p>
											</div>
										{/if}
										<!---->
									</div>
								</div>
								<!---->
							</div>
						</div>
						<h2 class="mb-4 text-center text-xl font-bold">อื่น ๆ</h2>

						<div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							<button class="btn btn-primary btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									></path></svg
								> <span class="text-center text-sm font-medium">เลือกวงหัวหน้า</span></button
							>
							<button class="btn btn-secondary btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M13 10V3L4 14h7v7l9-11h-7z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการกีฬา</span></button
							>
							<button class="btn btn-accent btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการขบวนพาเหรด</span></button
							>
							<button class="btn btn-warning btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m4 0H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z"
									></path></svg
								> <span class="text-center text-sm font-medium">การจัดการสแตนด์เชียร์</span></button
							>
							<button class="btn btn-info btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
									></path></svg
								>
								<span class="text-center text-sm font-medium">การจัดการเชียร์ลีดเดอร์</span></button
							>
							<button class="btn btn-success btn-lg h-auto flex-col space-y-2 p-6"
								><svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-8 w-8"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									><path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
									></path></svg
								> <span class="text-center text-sm font-medium">การเงิน</span></button
							>
						</div>
					</div>
					<!---->
				</div>
			</div>
		</div>
	</div>
</div>

{#if showRemoveConfirm}
	<div class="modal modal-open">
		<div class="modal-box">
			<h3 class="text-lg font-bold">ลบสมาชิก</h3>
			<p class="py-4 text-sm">คุณแน่ใจหรือไม่ที่จะลบสมาชิกคนนี้? การกระทำนี้ไม่สามารถยกเลิกได้</p>
			<div class="bg-base-200 mb-4 rounded-lg p-3">
				<div class="font-medium">{memberToRemove.fullName}</div>
				<div class="text-sm opacity-70">
					ID: {memberToRemove.id} • ชั้น: {memberToRemove.class} • {memberToRemove.classNumber}
					<!---->
				</div>
			</div>
			<!---->
			<div class="modal-action">
				<button class="btn btn-ghost" onclick={closeConfirmRemove}> ยกเลิก </button>

				<form method="POST" action="?/removeLabel" use:enhance={removeCallback}>
					<input type="hidden" name="userId" value={memberToRemove.id} />
					<button class="btn btn-error" type="submit"> ยืนยัน </button>
				</form>
			</div>
		</div>
	</div>
{/if}
