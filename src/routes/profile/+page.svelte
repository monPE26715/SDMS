<script lang="ts">
	import { logout, deauthorize, resetProfilePicture } from '$lib/appwrite';
	import { t } from '$lib/i18n';

	let { data } = $props();
	const { user, color, roles, student, avatar } = data.locals;

	import { Capitalize } from '$lib/utils';

	let Contact = $state({
		Phone: student.phone || '',
		Line: student.line || '',
		Instagram: student.instagram || '',
		Facebook: student.facebook || ''
	});
</script>

<!-- Profile Page -->
<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-4xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="text-base-content mb-2 text-4xl font-bold">{$t('profile.title')}</h1>
			<p class="text-base-content/70">{$t('profile.subtitle')}</p>
		</div>

		<!-- Profile Information Card -->
		<div class="border-base-300 bg-base-200 rounded-2xl border p-8 shadow-xl">
			<div class="mb-6 flex items-center gap-3">
				<svg
					class="text-base-content/70 h-6 w-6"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
					></path>
				</svg>
				<h2 class="text-base-content text-2xl font-bold">{$t('profile.profile_info')}</h2>
			</div>

			<!-- Avatar Section -->
			<div class="mb-8 flex justify-center">
				<div class="relative">
					<div
						class={`h-32 w-32 overflow-hidden rounded-full border-4 border-${color}-500 shadow-lg`}
					>
						<img src={avatar} alt="Profile" class="h-full w-full object-cover" />
					</div>
				</div>
			</div>

			<!-- Student Information -->
			<div class="space-y-6">
				<div class="border-base-300 border-b pb-4">
					<h3 class="text-base-content mb-4 flex items-center gap-2 text-lg font-semibold">
						<svg
							class="text-base-content/70 h-5 w-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
							></path>
						</svg>
						{$t('profile.student_info')}
					</h3>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label for="student-name" class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.full_name')}</label
							>
							<input
								id="student-name"
								type="text"
								value={user.name}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="John Doe"
								disabled
							/>
						</div>

						<div>
							<label for="student-class" class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.student_id')}</label
							>
							<input
								id="student-id"
								type="text"
								value={student.id}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="49123"
								disabled
							/>
						</div>

						<div>
							<label for="student-class" class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.class')}</label
							>
							<input
								id="student-class"
								type="text"
								value={student.class}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="1/1"
								disabled
							/>
						</div>

						<div>
							<label
								for="student-number"
								class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.number')}</label
							>
							<input
								id="student-number"
								type="text"
								value={student.number}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="1"
								disabled
							/>
						</div>
					</div>
				</div>

				<!-- Color Team & Tags -->
				<div class="border-base-300 border-b pb-4">
					<h3 class="text-base-content mb-4 flex items-center gap-2 text-lg font-semibold">
						<svg
							class="text-base-content/70 h-5 w-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
							></path>
						</svg>
						{$t('profile.team_tags')}
					</h3>

					{#if color}
						<div>
							<p class="text-base-content/80 mb-2 block text-sm font-medium">
								{$t('profile.color_team')}
							</p>
							<div
								class={`bg-opacity-20 inline-flex items-center gap-3 rounded-lg border border-${color}-500 bg-${color}-600 px-4 py-2`}
							>
								<div class={`h-4 w-4 rounded-full bg-${color}-500 ring-2 ring-white`}></div>
								<span class="font-semibold text-${color}-400">{Capitalize(color)}</span>
							</div>
						</div>
					{/if}

					{#if roles}
						<div class="mt-4">
							<p class="text-base-content/80 mb-2 block text-sm font-medium">
								{$t('profile.roles')}
							</p>
							<div class="flex flex-wrap gap-2">
								{#each roles as role}
									<span
										class="border-base-300 bg-base-200 text-base-content/80 rounded-full border px-3 py-1 text-sm"
										>{Capitalize(role)}</span
									>
								{/each}
							</div>
						</div>
					{/if}
				</div>

				<!-- Social Contacts -->
				<!-- <div>
					<h3 class="text-base-content mb-4 flex items-center gap-2 text-lg font-semibold">
						<svg
							class="text-base-content/70 h-5 w-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
							></path>
						</svg>
						ช่องทางติดต่อ
					</h3>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label for="contact-phone" class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.phone')}</label
							>
							<input
								id="contact-phone"
								type="tel"
								bind:value={Contact.Phone}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="0123456789"
							/>
						</div>

						<div>
							<label for="contact-line" class="text-base-content/80 mb-2 block text-sm font-medium"
								>{$t('profile.line_id')}</label
							>
							<input
								id="contact-line"
								type="text"
								bind:value={Contact.Line}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="john.doe"
							/>
						</div>

						<div>
							<label
								for="contact-instagram"
								class="text-base-content/80 mb-2 block text-sm font-medium">Instagram</label
							>
							<input
								id="contact-instagram"
								type="text"
								bind:value={Contact.Instagram}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="john.doe"
							/>
						</div>

						<div>
							<label
								for="contact-facebook"
								class="text-base-content/80 mb-2 block text-sm font-medium">Facebook</label
							>
							<input
								id="contact-facebook"
								type="text"
								bind:value={Contact.Facebook}
								class="input input-bordered placeholder:text-base-content/60 w-full"
								placeholder="John Doe"
							/>
						</div>
					</div>
				</div> -->
			</div>

			<!-- <button
				class="mt-8 w-full transform rounded-lg bg-green-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-green-700"
				onclick={async () => await updateSocial(Contact)}
			>
				{$t('profile.save')}
			</button> -->

			<button
				class="mt-4 w-full transform rounded-lg bg-red-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-red-700"
				onclick={async () => await resetProfilePicture(user.$id)}
			>
				รีเซ็ตรูปโปรไฟล์
			</button>

			<button
				class="mt-4 w-full transform rounded-lg bg-red-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-red-700"
				onclick={logout}
			>
				ออกจากระบบ
			</button>

			<button
				class="mt-4 w-full transform rounded-lg bg-red-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-red-700"
				onclick={deauthorize}
			>
				ออกจากระบบทุกอุปกรณ์
			</button>
		</div>
	</div>
</div>
