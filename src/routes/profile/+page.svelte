<script lang="ts">
    let changePasswordModal: HTMLDialogElement
</script>

<!-- Change Password Popup -->
<dialog class="modal" bind:this={changePasswordModal}>
    <div class="modal-box flex flex-col justify-center items-center">
        <h3 class="text-lg font-bold mb-2">Change Password</h3>
        
        <fieldset class="fieldset w-full">
            <legend class="fieldset-legend">Current Password</legend>
            <input type="password" class="input" placeholder="Enter Password" />
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend">New Password</legend>
            <input type="password" class="input" placeholder="Enter Password" />
        </fieldset>

        <fieldset class="fieldset">
            <legend class="fieldset-legend">Confirm New Password</legend>
            <input type="password" class="input" placeholder="Enter Password" />
        </fieldset>

        <button class="btn mt-4">Change Password</button>
    </div>
    
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<!-- Profile Overall -->
<div class="flex flex-col items-center justify-center h-full gap-4">
    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
        <legend class="fieldset-legend">Profile Information</legend>

        <div class="avatar flex justify-center items-center">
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
        
        <div class="badge badge-primary w-full mb-4">Purple</div>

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

    <!-- <button class="btn btn-wide" onclick={() => changePasswordModal.showModal()}>Change Password</button> -->
    <!-- <button class="btn btn-wide" onclick={() => changePasswordModal.showModal()}>Change Password</button> -->
</div>