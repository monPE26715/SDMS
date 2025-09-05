<script lang="ts">
	let profileData = $state({
		name: 'John Doe',
		studentId: '69420',
		class: '6/9',
		number: '69',
		color: 'Purple',
		tags: ['President', 'Leader', 'Champion'],
		phone: '0694206969',
		lineId: '@sexhod69',
		instagram: 'john.doe',
		facebook: 'John Doe'
	});

	let passwordData = $state({
		current: '',
		new: '',
		confirm: ''
	});
</script>

<!-- Profile Page -->
<div class="min-h-screen bg-base-100 py-8">
	<div class="mx-auto max-w-4xl px-4">
		<!-- Header -->
		<div class="mb-8 text-center">
			<h1 class="mb-2 text-4xl font-bold text-base-content">Profile Settings</h1>
			<p class="text-base-content/70">Manage your personal information and account settings</p>
		</div>

		<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
			<!-- Profile Information Card -->
			<div class="rounded-2xl border border-base-300 bg-base-200 p-8 shadow-xl">
				<div class="mb-6 flex items-center gap-3">
					<svg class="h-6 w-6 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
						></path>
					</svg>
					<h2 class="text-2xl font-bold text-base-content">Profile Information</h2>
				</div>

				<!-- Avatar Section -->
				<div class="mb-8 flex justify-center">
					<div class="relative">
						<div class="h-32 w-32 overflow-hidden rounded-full border-4 border-purple-500 shadow-lg">
							<img
								src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp"
								alt="Profile"
								class="h-full w-full object-cover"
							/>
						</div>
						<button
							class="absolute right-2 bottom-2 rounded-full bg-purple-600 p-2 text-white transition-colors hover:bg-purple-700"
						>
							<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
								></path>
							</svg>
						</button>
					</div>
				</div>

				<!-- Student Information -->
				<div class="space-y-6">
					<div class="border-b border-base-300 pb-4">
						<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-base-content">
							<svg class="h-5 w-5 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
								></path>
							</svg>
							Student Information
						</h3>

						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Full Name</label>
								<input
									type="text"
									bind:value={profileData.name}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Full name"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Student ID</label>
								<input
									type="text"
									bind:value={profileData.studentId}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Student ID"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Class</label>
								<input
									type="text"
									bind:value={profileData.class}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Class"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Number</label>
								<input
									type="text"
									bind:value={profileData.number}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Number"
								/>
							</div>
						</div>
					</div>

					<!-- Color Team & Tags -->
					<div class="border-b border-base-300 pb-4">
						<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-base-content">
							<svg class="h-5 w-5 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
								></path>
							</svg>
							Team & Tags
						</h3>

						<div class="mb-4">
							<label class="mb-2 block text-sm font-medium text-base-content/80">Color Team</label>
							<div class="inline-flex items-center gap-3 rounded-lg border border-purple-500 bg-purple-600 bg-opacity-20 px-4 py-2">
								<div class="h-4 w-4 rounded-full bg-purple-500 ring-2 ring-white"></div>
								<span class="font-semibold text-purple-400">{profileData.color}</span>
							</div>
						</div>

						<div>
							<label class="mb-2 block text-sm font-medium text-base-content/80">Tags</label>
							<div class="flex flex-wrap gap-2">
								{#each profileData.tags as tag}
									<span class="rounded-full border border-base-300 bg-base-200 px-3 py-1 text-sm text-base-content/80">{tag}</span>
								{/each}
							</div>
						</div>
					</div>

					<!-- Social Contacts -->
					<div>
						<h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-base-content">
							<svg class="h-5 w-5 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
								></path>
							</svg>
							Social Contacts
						</h3>

						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Phone Number</label>
								<input
									type="tel"
									bind:value={profileData.phone}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Phone number"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">LINE ID</label>
								<input
									type="text"
									bind:value={profileData.lineId}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="LINE ID"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Instagram</label>
								<input
									type="text"
									bind:value={profileData.instagram}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Instagram"
								/>
							</div>

							<div>
								<label class="mb-2 block text-sm font-medium text-base-content/80">Facebook</label>
								<input
									type="text"
									bind:value={profileData.facebook}
									class="input input-bordered w-full placeholder:text-base-content/60"
									placeholder="Facebook"
								/>
							</div>
						</div>
					</div>
				</div>

				<button class="mt-8 w-full transform rounded-lg bg-purple-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-purple-700">
					Save Profile
				</button>
			</div>

			<!-- Password Change Card -->
			<div class="rounded-2xl border border-base-300 bg-base-200 p-8 shadow-xl">
				<div class="mb-6 flex items-center gap-3">
					<svg class="h-6 w-6 text-base-content/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
						></path>
					</svg>
					<h2 class="text-2xl font-bold text-base-content">Change Password</h2>
				</div>

				<div class="space-y-6">
					<div>
						<label class="mb-2 block text-sm font-medium text-base-content/80">Current Password</label>
						<input
							type="password"
							bind:value={passwordData.current}
							placeholder="Enter current password"
							class="input input-bordered w-full placeholder:text-base-content/60 focus:ring-2 focus:ring-purple-500"
						/>
					</div>

					<div>
						<label class="mb-2 block text-sm font-medium text-base-content/80">New Password</label>
						<input
							type="password"
							bind:value={passwordData.new}
							placeholder="Enter new password"
							class="input input-bordered w-full placeholder:text-base-content/60 focus:ring-2 focus:ring-purple-500"
						/>
					</div>

					<div>
						<label class="mb-2 block text-sm font-medium text-base-content/80">Confirm New Password</label>
						<input
							type="password"
							bind:value={passwordData.confirm}
							placeholder="Confirm new password"
							class="input input-bordered w-full placeholder:text-base-content/60 focus:ring-2 focus:ring-purple-500"
						/>
					</div>
				</div>

				<button class="mt-8 w-full transform rounded-lg bg-red-600 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 ease-in-out hover:scale-105 hover:bg-red-700">
					Update Password
				</button>

				<!-- Security Tips -->
				<div class="mt-6 rounded-lg border border-blue-500 bg-blue-600 bg-opacity-20 p-4">
					<div class="flex items-start gap-3">
						<svg class="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							></path>
						</svg>
						<div>
							<h4 class="mb-1 text-sm font-semibold text-blue-400">Security Tips</h4>
							<ul class="space-y-1 text-xs text-blue-300">
								<li>• Use at least 8 characters</li>
								<li>• Include uppercase and lowercase letters</li>
								<li>• Add numbers and special characters</li>
								<li>• Don't use personal information</li>
							</ul>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
