<!-- Profile Overall -->
<div class="flex h-full flex-col items-center justify-center gap-4">
	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
		<legend class="fieldset-legend">Profile Information</legend>

		<div class="avatar flex items-center justify-center">
			<div class="ring-primary ring-offset-base-100 w-24 rounded-full ring-2 ring-offset-2">
				<img src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp" />
			</div>
		</div>

		<div class="divider">Student Information</div>

		<label class="label">Name</label>
		<input class="input" disabled placeholder="John Doe" />

		<label class="label">Student ID</label>
		<input class="input" disabled placeholder="69420" />

		<label class="label">Class</label>
		<input class="input" disabled placeholder="6/9" />

		<label class="label">Number</label>
		<input class="input" disabled placeholder="69" />

		<div class="divider">Tags</div>

		<div class="badge badge-primary mb-4 w-full">Purple</div>

		<div class="flex gap-2">
			<span class="badge badge-outline">President</span>
			<span class="badge badge-outline">Prostitute</span>
			<span class="badge badge-outline">Asshole</span>
		</div>

		<div class="divider">Social Contacts</div>

		<label class="label">Phone Number</label>
		<input class="input" placeholder="0694206969" />

		<label class="label">LINE ID</label>
		<input class="input" placeholder="@sexhod69" />

		<label class="label">Instagram</label>
		<input class="input" placeholder="john.doe" />

		<label class="label">Facebook</label>
		<input class="input" placeholder="John Doe" />

		<div class="divider"></div>

		<button class="btn btn-neutral mt-4">Save</button>
	</fieldset>

	<fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
		<legend class="fieldset-legend">Change Password</legend>

		<label class="label">Current Password</label>
		<input type="password" class="input" placeholder="Password" />

		<label class="label">New Password</label>
		<input type="password" class="input" placeholder="Password" />

		<label class="label">Confirm New Password</label>
		<input type="password" class="input" placeholder="Password" />

		<button class="btn btn-neutral mt-4">Save</button>
	</fieldset>
</div>
