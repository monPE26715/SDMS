<script lang="ts">
	import { slide } from 'svelte/transition';

	// Types
	interface Member {
		id: string;
		fullName: string;
		studentId: string;
		class: string;
	}

	// State
	let members: Member[] = [
		{ id: '1', fullName: 'John Smith', studentId: 'STD001', class: '10A' },
		{ id: '2', fullName: 'Emma Johnson', studentId: 'STD002', class: '10B' },
		{ id: '3', fullName: 'Michael Davis', studentId: 'STD003', class: '10A' },
		{ id: '4', fullName: 'Sarah Wilson', studentId: 'STD004', class: '11A' },
		{ id: '5', fullName: 'David Brown', studentId: 'STD005', class: '11B' }
	];

	let showAddForm = false;
	let newMember = { fullName: '', studentId: '', class: '' };

	// Functions
	function addMember() {
		if (newMember.fullName.trim() && newMember.studentId.trim() && newMember.class.trim()) {
			const member: Member = {
				id: Date.now().toString(),
				fullName: newMember.fullName.trim(),
				studentId: newMember.studentId.trim(),
				class: newMember.class.trim()
			};
			members = [...members, member];
			newMember = { fullName: '', studentId: '', class: '' };
			showAddForm = false;
		}
	}

	function removeMember(id: string) {
		members = members.filter(m => m.id !== id);
	}
</script>

<div class="min-h-screen bg-base-200 p-4">
	<div class="mx-auto max-w-4xl">
		<!-- Header -->
		<div class="card bg-base-100 shadow-xl mb-6">
			<div class="card-body">
				<div class="flex items-center justify-between">
					<h1 class="text-2xl font-bold">Football Team Members</h1>
					<button class="btn btn-primary" on:click={() => showAddForm = !showAddForm}>
						{showAddForm ? 'Cancel' : 'Add Member'}
					</button>
				</div>
			</div>
		</div>

		<!-- Add Form -->
		{#if showAddForm}
			<div class="card bg-base-100 shadow-xl mb-6" transition:slide={{ duration: 300 }}>
				<div class="card-body">
					<h3 class="font-semibold mb-4">Add New Member</h3>
					<form on:submit|preventDefault={addMember} class="grid grid-cols-1 md:grid-cols-4 gap-4">
						<input 
							type="text" 
							placeholder="Full Name" 
							class="input input-bordered"
							bind:value={newMember.fullName}
							required
						/>
						<input 
							type="text" 
							placeholder="Student ID" 
							class="input input-bordered"
							bind:value={newMember.studentId}
							required
						/>
						<input 
							type="text" 
							placeholder="Class" 
							class="input input-bordered"
							bind:value={newMember.class}
							required
						/>
						<button type="submit" class="btn btn-success">Add</button>
					</form>
				</div>
			</div>
		{/if}

		<!-- Members List -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="font-semibold mb-4">Members ({members.length})</h3>
				
				{#if members.length === 0}
					<p class="text-center text-base-content/60 py-8">No members yet. Add your first member!</p>
				{:else}
					<div class="overflow-x-auto">
						<table class="table">
							<thead>
								<tr>
									<th>Full Name</th>
									<th>Student ID</th>
									<th>Class</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{#each members as member (member.id)}
									<tr transition:slide={{ duration: 300 }}>
										<td class="font-medium">{member.fullName}</td>
										<td>{member.studentId}</td>
										<td>{member.class}</td>
										<td>
											<button 
												class="btn btn-sm btn-error"
												on:click={() => removeMember(member.id)}
											>
												Remove
											</button>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>