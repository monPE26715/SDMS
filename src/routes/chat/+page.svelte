
<script lang="ts">
	import { onMount } from 'svelte';
	let messages = [
		{ user: 'You', text: 'Hey! This is your message.', side: 'right', avatar: 'https://img.daisyui.com/images/profile/demo/spiderperson@192.webp' },
		{ user: 'Alex', text: 'Hi! This is a reply from the other side.', side: 'left', avatar: 'https://img.daisyui.com/images/profile/demo/rocketman@192.webp' }
	];
	let input = '';
	let chatBox: HTMLDivElement;
	let isFocused = false;

	function sendMessage() {
		if (input.trim()) {
			messages = [...messages, { user: 'You', text: input, side: 'right', avatar: 'https://img.daisyui.com/images/profile/demo/spiderperson@192.webp' }];
			input = '';
			setTimeout(() => {
				chatBox.scrollTop = chatBox.scrollHeight;
			}, 0);
		}
	}

	function handleKey(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			sendMessage();
		}
	}
</script>

<style>
				.chat-skeleton {
					width: 100%;
					max-width: 340px;
					margin: 1.2rem auto;
					border-radius: 1.2rem;
					box-shadow: 0 2px 16px 0 #0002;
					background: #171717;
					display: flex;
					flex-direction: column;
					height: 70vh;
					border: 1px solid #232323;
					overflow: hidden;
					transition: max-width 0.2s, height 0.2s, width 0.2s;
				}

				/* MOBILE: lock to vertical, no scroll, no resize */
				@media (max-width: 600px) and (orientation: portrait) {
					html, body {
						max-width: 100vw;
						max-height: 100dvh;
						overflow: hidden;
						position: fixed;
						overscroll-behavior: none;
						touch-action: none;
					}
					.chat-skeleton {
						width: 100vw;
						max-width: 100vw;
						height: 100dvh;
						border-radius: 0;
						margin: 0;
						position: fixed;
						top: 0;
						left: 0;
						right: 0;
						bottom: 0;
					}
					body::before {
						display: none;
					}
				}

				/* MOBILE: landscape - block usage */
				@media (max-width: 600px) and (orientation: landscape) {
					.chat-skeleton {
						display: none !important;
					}
					body::before {
						content: 'Please rotate your device to portrait mode.';
						display: flex;
						align-items: center;
						justify-content: center;
						height: 100dvh;
						width: 100vw;
						position: fixed;
						top: 0;
						left: 0;
						background: #171717;
						color: #fff;
						font-size: 1.2rem;
						z-index: 10000;
					}
				}

				/* IPAD: both orientations, adaptive sizing */
				@media (min-width: 601px) and (max-width: 1024px) and (orientation: portrait) {
					.chat-skeleton {
						width: 100vw;
						max-width: clamp(380px, 80vw, 700px);
						height: 90dvh;
						border-radius: 1.2rem;
						margin: 2vw auto;
					}
				}
				@media (min-width: 601px) and (max-width: 1024px) and (orientation: landscape) {
					.chat-skeleton {
						width: 100vw;
						max-width: clamp(500px, 80vw, 1100px);
						height: 65dvh;
						border-radius: 1.2rem;
						margin: 2vw auto;
						min-width: 420px;
					}
					.chat-header, .chat-input-bar, .chat-bubble {
						font-size: 0.95rem;
					}
					.chat-avatar {
						width: 2rem;
						height: 2rem;
					}
				}

				/* PC: freely adjust, compact in horizontal */
				@media (min-width: 1025px) and (orientation: landscape) {
					.chat-skeleton {
						width: 100vw;
						max-width: clamp(500px, 60vw, 900px);
						height: 65vh;
						margin: 2vw auto;
						min-width: 420px;
					}
					.chat-header, .chat-input-bar, .chat-bubble {
						font-size: 1rem;
					}
					.chat-avatar {
						width: 2.2rem;
						height: 2.2rem;
					}
				}
				@media (min-width: 1025px) and (orientation: portrait) {
					.chat-skeleton {
						width: 100vw;
						max-width: clamp(380px, 60vw, 700px);
						height: 80vh;
						margin: 2vw auto;
					}
				}
	.chat-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1.5rem;
		background: #232323;
		border-bottom: 1px solid #222;
		color: #fff;
		font-weight: 600;
		font-size: 1.2rem;
		letter-spacing: 0.01em;
		z-index: 2;
	}
	.chat-header .actions {
		display: flex;
		gap: 0.5rem;
	}
	.chat-messages {
		flex: 1;
		overflow-y: auto;
		padding: 1.5rem 1rem 1rem 1rem;
		background: #131313;
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
	}
	.bubble-row {
		display: flex;
		align-items: flex-end;
		gap: 0.7rem;
	}
	.bubble-row.right {
		flex-direction: row-reverse;
	}
	.chat-avatar {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		border: 2px solid #34323f;
		object-fit: cover;
		background: #232323;
	}
	.chat-bubble {
		padding: 0.7rem 1.1rem;
		border-radius: 1.2rem;
		font-size: 1rem;
		max-width: 70%;
		background: #34323f;
		color: #fff;
		box-shadow: 0 2px 8px 0 #0001;
		transition: background 0.2s;
	}
	.bubble-row.right .chat-bubble {
		background: #2a5d9f;
		color: #fff;
		border-bottom-right-radius: 0.3rem;
		border-bottom-left-radius: 1.2rem;
	}
	.bubble-row.left .chat-bubble {
		background: #34323f;
		color: #fff;
		border-bottom-left-radius: 0.3rem;
		border-bottom-right-radius: 1.2rem;
	}
	.chat-input-bar {
		background: #232323;
		border-top: 1px solid #232323;
		padding: 1rem 1.2rem 1.2rem 1.2rem;
		display: flex;
		align-items: center;
		gap: 0.7rem;
		transition: box-shadow 0.2s, transform 0.2s;
		box-shadow: 0 -2px 12px 0 #0002;
		position: relative;
		z-index: 2;
	}
	.chat-input-bar.focused {
		box-shadow: 0 -4px 24px 0 #2a5d9f44;
		transform: translateY(-0.5rem) scale(1.01);
	}
	.chat-input-box {
		flex: 1;
		background: #171717;
		border: 1.5px solid #34323f;
		border-radius: 1.2rem;
		padding: 0.7rem 1.2rem;
		color: #fff;
		font-size: 1rem;
		outline: none;
		transition: border 0.2s, box-shadow 0.2s;
	}
	.chat-input-box:focus {
		border: 1.5px solid #2a5d9f;
		box-shadow: 0 0 0 2px #2a5d9f33;
	}
	.send-btn {
		background: #2a5d9f;
		color: #fff;
		border: none;
		border-radius: 50%;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.3rem;
		cursor: pointer;
		transition: background 0.2s, width 0.2s, border-radius 0.2s;
		box-shadow: 0 2px 8px 0 #0002;
	}
	.send-btn:disabled {
		background: #34323f;
		color: #888;
		cursor: not-allowed;
	}
	.send-btn.shrink {
		width: 2.2rem;
		height: 2.2rem;
		font-size: 1.1rem;
		border-radius: 50%;
	}
</style>

<div class="chat-skeleton">
	<div class="chat-header">
		<span>Chat Room</span>
		<div class="actions">
			<button class="btn btn-ghost btn-circle" aria-label="Info">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" /></svg>
			</button>
			<button class="btn btn-ghost btn-circle" aria-label="Call">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A2 2 0 0020 6.382V5a2 2 0 00-2-2h-1.382a2 2 0 00-1.342.553L13 5m2 5l-4.553 2.276A2 2 0 0112 17.618V19a2 2 0 002 2h1.382a2 2 0 001.342-.553L17 19m-2-5V5m0 0L7.447 7.276A2 2 0 006 9.618V11a2 2 0 002 2h1.382a2 2 0 001.342-.553L11 13" /></svg>
			</button>
		</div>
	</div>
	<div class="chat-messages" bind:this={chatBox}>
		{#each messages as msg}
			<div class="bubble-row {msg.side}">
				<img class="chat-avatar" src={msg.avatar} alt="avatar" />
				<div class="chat-bubble">{msg.text}</div>
			</div>
		{/each}
	</div>
	<form class="chat-input-bar {isFocused ? 'focused' : ''}" on:submit|preventDefault={sendMessage}>
		<input
			class="chat-input-box"
			type="text"
			placeholder="Type a message..."
			bind:value={input}
			on:keydown={handleKey}
			on:focus={() => isFocused = true}
			on:blur={() => isFocused = false}
			autocomplete="off"
		/>
		<button
			class="send-btn {isFocused && input.trim() ? 'shrink' : ''}"
			type="submit"
			aria-label="Send"
			disabled={!input.trim()}
		>
			{#if isFocused && input.trim()}
				<span>🚀</span>
			{:else}
				<span>Send</span>
			{/if}
		</button>
	</form>
</div>
