<script lang="ts">
	import { slide, fade } from 'svelte/transition';
	import { t, lang } from '#lib/i18n/index.ts';

	// Types
	type Kind = 'certificate' | 'photo';
	interface DownloadItem {
		id: string;
		title: string;
		description: string;
		type: Kind;
		driveLink: string;
		dateUploaded: string;
		fileSize?: string;
		preview?: string;
	}

	// Sample data - replace with real Google Drive links
	let certificates = $state<DownloadItem[]>([
		{
			id: '1',
			title: 'Sports Day Participation Certificate',
			description: 'Certificate for participating in Annual Sports Day 2025',
			type: 'certificate',
			driveLink: 'https://drive.google.com/file/d/1ABC123/view?usp=sharing',
			dateUploaded: '2025-08-15',
			fileSize: '2.1 MB',
			preview: '/certificate-preview.jpg'
		},
		{
			id: '2',
			title: 'Football Championship Winner',
			description: 'Winner certificate for Inter-School Football Championship',
			type: 'certificate',
			driveLink: 'https://drive.google.com/file/d/1XYZ789/view?usp=sharing',
			dateUploaded: '2025-08-10',
			fileSize: '1.8 MB'
		},
		{
			id: '3',
			title: 'Basketball Team Achievement',
			description: 'Team achievement certificate for regional tournament',
			type: 'certificate',
			driveLink: 'https://drive.google.com/file/d/1DEF456/view?usp=sharing',
			dateUploaded: '2025-08-05',
			fileSize: '2.3 MB'
		}
	]);

	let photoAlbums = $state<DownloadItem[]>([
		{
			id: '4',
			title: 'Sports Day 2025 Photos',
			description: 'Complete photo collection from Annual Sports Day event',
			type: 'photo',
			driveLink: 'https://drive.google.com/drive/folders/1PHOTOS123/view?usp=sharing',
			dateUploaded: '2025-08-16',
			fileSize: '156 MB (45 photos)'
		},
		{
			id: '5',
			title: 'Football Championship Gallery',
			description: 'Action shots and team photos from the championship',
			type: 'photo',
			driveLink: 'https://drive.google.com/drive/folders/1FOOTBALL456/view?usp=sharing',
			dateUploaded: '2025-08-12',
			fileSize: '89 MB (28 photos)'
		},
		{
			id: '6',
			title: 'Basketball Tournament Memories',
			description: 'Highlights and memorable moments from basketball tournament',
			type: 'photo',
			driveLink: 'https://drive.google.com/drive/folders/1BASKETBALL789/view?usp=sharing',
			dateUploaded: '2025-08-08',
			fileSize: '124 MB (36 photos)'
		},
		{
			id: '7',
			title: 'Team Building Activities',
			description: 'Fun moments from various team building events',
			type: 'photo',
			driveLink: 'https://drive.google.com/drive/folders/1TEAMBUILDING/view?usp=sharing',
			dateUploaded: '2025-08-01',
			fileSize: '203 MB (67 photos)'
		}
	]);

	let selectedTab = $state<'certificates' | 'photos'>('certificates');

	// Helpers
	function openGoogleDrive(link: string) {
		window.open(link, '_blank');
	}

	function formatDate(dateString: string): string {
		const locale = $lang === 'th' ? 'th-TH' : 'en-US';
		return new Date(dateString).toLocaleDateString(locale, {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	function getFileIcon(type: Kind): string {
		return type === 'certificate'
			? 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z'
			: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z';
	}
</script>

<div class="bg-base-200 min-h-screen p-4">
	<div class="mx-auto max-w-6xl">
		<!-- Header -->
		<div class="card bg-base-100 mb-6 shadow-xl">
			<div class="card-body">
				<div class="text-center">
					<h1 class="text-base-content mb-2 text-3xl font-bold">
						{$t('downloads.title')}
					</h1>
				</div>
			</div>
		</div>

		<!-- Tabs -->
		<div class="tabs tabs-boxed bg-base-100 mb-6 shadow-xl">
			<button
				class="tab flex-1"
				class:tab-active={selectedTab === 'certificates'}
				on:click={() => (selectedTab = 'certificates')}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-2 h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d={getFileIcon('certificate')}
					/>
				</svg>
				{$t('downloads.tabs.certificates')} ({certificates.length})
			</button>
			<button
				class="tab flex-1"
				class:tab-active={selectedTab === 'photos'}
				on:click={() => (selectedTab = 'photos')}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="mr-2 h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d={getFileIcon('photo')}
					/>
				</svg>
				{$t('downloads.tabs.photos')} ({photoAlbums.length})
			</button>
		</div>

		<!-- Content -->
		{#if selectedTab === 'certificates'}
			<!-- Certificates Section -->
			<div class="grid gap-6" transition:fade={{ duration: 200 }}>
				<div class="card bg-base-100 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4 text-xl">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d={getFileIcon('certificate')}
								/>
							</svg>
							{$t('downloads.certificates.title')}
						</h2>

						{#if certificates.length === 0}
							<div class="py-12 text-center">
								<div class="mb-4 text-6xl">📜</div>
								<h3 class="mb-2 text-xl font-semibold">
									{$t('downloads.certificates.empty_title')}
								</h3>
								<p class="text-base-content/60">{$t('downloads.certificates.empty_desc')}</p>
							</div>
						{:else}
							<div class="grid gap-4">
								{#each certificates as cert}
									<div
										class="card bg-base-200 border-base-300 border transition-all duration-200 hover:shadow-lg"
										transition:slide={{ duration: 300 }}
									>
										<div class="card-body p-4">
											<div class="flex items-start justify-between">
												<div class="flex-1">
													<h3 class="mb-2 text-lg font-semibold">{cert.title}</h3>
													<p class="text-base-content/70 mb-3">{cert.description}</p>
													<div class="text-base-content/60 flex flex-wrap gap-3 text-sm">
														<span class="flex items-center gap-1">
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-4 w-4"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
																/>
															</svg>
															{formatDate(cert.dateUploaded)}
														</span>
														{#if cert.fileSize}
															<span class="flex items-center gap-1">
																<svg
																	xmlns="http://www.w3.org/2000/svg"
																	class="h-4 w-4"
																	fill="none"
																	viewBox="0 0 24 24"
																	stroke="currentColor"
																>
																	<path
																		stroke-linecap="round"
																		stroke-linejoin="round"
																		stroke-width="2"
																		d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
																	/>
																</svg>
																{cert.fileSize}
															</span>
														{/if}
													</div>
												</div>
												<div class="flex flex-col gap-2">
													<button
														class="btn btn-primary btn-sm"
														on:click={() => openGoogleDrive(cert.driveLink)}
													>
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-4 w-4"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
															/>
														</svg>
														{$t('downloads.buttons.download')}
													</button>
													<button
														class="btn btn-ghost btn-sm"
														on:click={() => openGoogleDrive(cert.driveLink)}
													>
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-4 w-4"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
															/>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
															/>
														</svg>
														{$t('downloads.buttons.view')}
													</button>
												</div>
											</div>
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<!-- Photos Section -->
			<div class="grid gap-6" transition:fade={{ duration: 200 }}>
				<div class="card bg-base-100 shadow-xl">
					<div class="card-body">
						<h2 class="card-title mb-4 text-xl">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-6 w-6"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d={getFileIcon('photo')}
								/>
							</svg>
							{$t('downloads.photos.title')}
						</h2>

						{#if photoAlbums.length === 0}
							<div class="py-12 text-center">
								<div class="mb-4 text-6xl">📸</div>
								<h3 class="mb-2 text-xl font-semibold">{$t('downloads.photos.empty_title')}</h3>
								<p class="text-base-content/60">{$t('downloads.photos.empty_desc')}</p>
							</div>
						{:else}
							<div class="grid gap-6 md:grid-cols-2">
								{#each photoAlbums as album}
									<div
										class="card from-base-200 to-base-300 border-base-300 group border bg-gradient-to-br transition-all duration-200 hover:shadow-xl"
										transition:slide={{ duration: 300 }}
									>
										<div class="card-body">
											<div class="flex items-start gap-4">
												<div class="avatar placeholder">
													<div class="bg-primary text-primary-content h-12 w-12 rounded-lg">
														<svg
															xmlns="http://www.w3.org/2000/svg"
															class="h-6 w-6"
															fill="none"
															viewBox="0 0 24 24"
															stroke="currentColor"
														>
															<path
																stroke-linecap="round"
																stroke-linejoin="round"
																stroke-width="2"
																d={getFileIcon('photo')}
															/>
														</svg>
													</div>
												</div>
												<div class="flex-1">
													<h3
														class="group-hover:text-primary mb-2 text-lg font-semibold transition-colors"
													>
														{album.title}
													</h3>
													<p class="text-base-content/70 mb-3 text-sm">{album.description}</p>
													<div class="text-base-content/60 mb-4 flex flex-wrap gap-3 text-xs">
														<span class="flex items-center gap-1">
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-3 w-3"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
																/>
															</svg>
															{formatDate(album.dateUploaded)}
														</span>
														{#if album.fileSize}
															<span class="flex items-center gap-1">
																<svg
																	xmlns="http://www.w3.org/2000/svg"
																	class="h-3 w-3"
																	fill="none"
																	viewBox="0 0 24 24"
																	stroke="currentColor"
																>
																	<path
																		stroke-linecap="round"
																		stroke-linejoin="round"
																		stroke-width="2"
																		d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
																	/>
																</svg>
																{album.fileSize}
															</span>
														{/if}
													</div>
													<div class="flex gap-2">
														<button
															class="btn btn-primary btn-sm flex-1"
															on:click={() => openGoogleDrive(album.driveLink)}
														>
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-4 w-4"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
																/>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
																/>
															</svg>
															{$t('downloads.buttons.view_gallery')}
														</button>
														<button
															class="btn btn-outline btn-sm"
															on:click={() => openGoogleDrive(album.driveLink)}
															aria-label="Download {album.title}"
														>
															<svg
																xmlns="http://www.w3.org/2000/svg"
																class="h-4 w-4"
																fill="none"
																viewBox="0 0 24 24"
																stroke="currentColor"
															>
																<path
																	stroke-linecap="round"
																	stroke-linejoin="round"
																	stroke-width="2"
																	d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
																/>
															</svg>
														</button>
													</div>
												</div>
											</div>
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>

				<!-- Instructions Card -->
				<div class="card bg-info/10 border-info/20 border">
					<div class="card-body">
						<h3 class="card-title text-info">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							{$t('downloads.instructions.title')}
						</h3>
						<ul class="text-base-content/70 list-inside list-disc space-y-2 text-sm">
							<li>{$t('downloads.instructions.step1')}</li>
							<li>{$t('downloads.instructions.step2')}</li>
							<li>{$t('downloads.instructions.step3')}</li>
							<li>{$t('downloads.instructions.step4')}</li>
						</ul>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>
