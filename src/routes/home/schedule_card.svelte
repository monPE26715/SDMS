<script lang="ts">

	import { type ColorName, type SportName } from "$lib/types/types";



	const sportData: Record<SportName, { name: string; icon: string }> = {

		Football: {
			name: 'Football',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="M50 3a47 47 0 1 0 0 94 47 47 0 0 0 0-94zm34 69-7-7c2-6 1-12 1-16 5-3 7-8 8-10 3 1 6 4 8 7a43 43 0 0 1-2 17c-2 5-6 8-8 9zM15 53l-6-2-2-12c2-8 6-14 11-20 4 1 7 4 8 5v14c-3 2-8 7-11 15zm45-31-1 16-13 8-18-8V25c6-6 14-9 17-10l15 7zM28 82v-9c2 0 9-1 16-5l12 8 2 12c-4 3-11 5-14 6-6-2-14-10-16-12zm29-7-12-8 2-19 13-8 16 9c0 4 1 10-1 17-5 5-14 8-18 9zm36-33-7-6c-2-8-8-15-10-17v-5c9 7 15 17 17 28zM74 13v5c-5-1-11 1-13 2l-15-7 1-7h3c9 0 17 2 24 7zM7 58c0-3 1-4 2-5l6 2c1 3 5 11 11 17l-1 10h-5C13 76 9 68 7 58zm43 36 10-5 9 1c-6 2-12 4-19 4zm30-12 4-7 5-4-9 11z"/></svg>`
		},
		Basketball: {
			name: 'Basketball',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"/><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"/></svg>`
		},
		'Basketball 3x3': {
			name: 'Basketball 3x3',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m73 54-2-2H26a2 2 0 1 0 0 5h45c1 0 2-1 2-3zM29 62l-2-3h-3c6 11 9 20 9 30l1 1h1l6-5 6 5h2l6-5 6 5h2v-1c0-10 3-19 9-30h-3l-1 3-4 3-6-4 3-2h-9l3 2-7 4-6-4 2-2h-9l3 2-5 4-4-3zm2 5-1-1h1v1zm8 17-4 3v-7l4 4zm2-2-6-5 5-3 6 4-5 4zm7 5-5-3 5-4 5 4-5 3zm7-5-5-4 6-4 5 3-6 5zm7-2-1 7-4-3 5-4zm4-14v1l-1-1h1zm-1 3-2 7-5-4 6-4zm-8-7 5 4-6 5-6-4zm-9 6 6 4-6 5-6-5zm-8-6 6 5-6 4-5-5zm-2 10-4 4-3-7 2-1zM53 19l5-9c-4 0-7 2-10 4l5 5zM60 10l-5 11 5 4 11-11c-3-2-7-4-11-4zM43 25c3 0 6-2 8-5l-4-4c-3 3-4 6-4 9zM72 16 61 27l5 5c3-3 7-5 11-6-1-3-2-7-5-10zM48 40c3 3 7 4 11 4l5-10-5-5-11 11zM66 35l-5 9c4 0 7-2 10-4l-5-5zM68 34l4 4c3-3 4-6 4-9-3 0-6 2-8 5zM42 28c1 3 2 7 5 10l11-11-5-5c-3 3-7 5-11 6z"/><path d="M28 28v22h41v-6a19 19 0 0 1-23-3c-4-4-6-10-6-15H30l-2 2z"/></svg>`
		},
		Volleyball: {
			name: 'Volleyball',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path fill-rule="evenodd" d="M76 65H16v-4h6v-7h-6v-4h6v-7h-6v-4h6v-7h-6v-2l-1-1h42v3l1 7 2 4h-2v7h7v-2a20 20 0 0 0 11 4v2h-7v7h7v4zM65 54h-7v7h7zM44 32h-7v7h7zm-11 0h-7v7h7zm11 11h-7v7h7zM33 54h-7v7h7zm11 0h-7v7h7zm10-22h-6v7h6zm0 22h-6v7h6zm0-11h-6v7h6zm-21 0h-7v7h7zM11 29l1 1v53l-1 1H7l-1-1V30l1-1zm74 22v32l-1 1h-3l-1-1V52l5-1zm-8-35 1 3-12 3-3 2c3-5 8-8 14-8zm8 2c2 3 3 7 3 10s-1 7-4 10c-2-1-3-3-4-6a17 17 0 0 0 1-16l4 2zM61 33l7-8c3-2 7-2 11-2 0 3-1 5-3 7a17 17 0 0 0-14 7l-1-4zm2 8 3-3a20 20 0 0 0 11 11c-6 0-11-3-14-8zm23 5-10-2c-3-2-5-5-7-9l7-1a17 17 0 0 0 13 10l-3 2zm6-6-4-1a20 20 0 0 0 4-15 16 16 0 0 1 0 16z"/></svg>`
		},
		Chairball: {
			name: 'Chairball',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="M11.7 4.2a5.8 5.8 0 0 0 0 11.7h76.6a5.9 5.9 0 0 0 0-11.7zm2.4 13.4 6 73c.2 3 2.7 5.2 5.6 5.2h48.6c3 0 5.4-2.2 5.6-5.2l6-73zM24.4 27h9a2.6 2.6 0 1 1 0 5.2h-9a2.6 2.6 0 1 1 0-5.2zm21 0h9.2a2.6 2.6 0 1 1 0 5.2h-9.2a2.6 2.6 0 1 1 0-5.2zm21.1 0h9.1a2.6 2.6 0 1 1 0 5.2h-9a2.6 2.6 0 1 1 0-5.2zM25.3 38h9a2.6 2.6 0 0 1 0 5.2h-9a2.6 2.6 0 0 1 0-5.2zm20.1 0h9.1a2.6 2.6 0 0 1 0 5.2h-9a2.6 2.6 0 0 1 0-5.2zm20.2 0h9.1a2.6 2.6 0 0 1 0 5.2h-9a2.6 2.6 0 0 1 0-5.2zM26 48.8h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.2-5zm19.3 0h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.2-5zm19.4 0h9a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.1-5zM26.9 59.6h9.2a2.6 2.6 0 0 1 0 5H27a2.6 2.6 0 0 1-.1-5zm18.4 0h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.2-5zm18.5 0h9a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.1-5zm-36 10.8h9a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.1-5zm17.5 0h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.2-5zm17.6 0h9.2a2.6 2.6 0 0 1 0 5H63a2.6 2.6 0 0 1-.1-5zM28.7 81.2h9.1a2.6 2.6 0 0 1 0 5h-9.1a2.6 2.6 0 0 1 0-5zm16.7 0h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1-.2-5zm16.7 0h9.1a2.6 2.6 0 0 1 0 5h-9a2.6 2.6 0 0 1 0-5z"/></svg>`
		},
		'Table Tennis': {
			name: 'Table Tennis',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="M72 52a16 16 0 0 1 18-16c-1-8-4-15-10-21C66 1 41 2 26 18c-4 4-8 9-10 14l47 47a44 44 0 0 0 17-13 16 16 0 0 1-8-14zM59 80 15 36c-3 10-2 20 2 29L2 79a6 6 0 0 0 0 8l6 6a6 6 0 0 0 8 0l14-16c9 5 19 6 29 3z"/><path d="M100 52a12 12 0 1 1-24 0 12 12 0 0 1 24 0"/></svg>`
		},
		'Petanque Duo': {
			name: 'Petanque Duo',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" xml:space="preserve" viewBox="0 0 100 125"><path d="M50 16.4c-6.4 0-12.3 1.8-17.4 4.9a32.8 32.8 0 0 0 50 36.3A33.5 33.5 0 0 0 50 16.4z"/><path d="M63.8 65.4a34.4 34.4 0 0 1-33.4-42.6 33.4 33.4 0 0 0 3.5 56.7A33.5 33.5 0 0 0 82 60.3a35 35 0 0 1-18.2 5.1z"/></svg>`
		},
		'Petanque Triple': {
			name: 'Petanque Triple',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" xml:space="preserve" viewBox="0 0 100 125"><path d="M50 16.4c-6.4 0-12.3 1.8-17.4 4.9a32.8 32.8 0 0 0 50 36.3A33.5 33.5 0 0 0 50 16.4z"/><path d="M63.8 65.4a34.4 34.4 0 0 1-33.4-42.6 33.4 33.4 0 0 0 3.5 56.7A33.5 33.5 0 0 0 82 60.3a35 35 0 0 1-18.2 5.1z"/></svg>`
		},
		'Running 100m': {
			name: 'Running 100m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'Running 200m': {
			name: 'Running 200m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'Running 400m': {
			name: 'Running 400m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'Running 800m': {
			name: 'Running 800m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'Running 1500m': {
			name: 'Running 1500m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'Running 4x100m': {
			name: 'Running 4x100m',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		'E-Sport': {
			name: 'E-Sport',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m.2 72.8-.2 4a14 14 0 0 0 20.8 12c1.7-1 3.1-2.3 4.3-3.9C20 84.1 9.3 81.4.2 73zM86 45.3c0 3.1-4.7 3.1-4.7 0s4.6-3.1 4.6 0M26.6 41.4V36h-4.7v5.5c0 .9-.7 1.6-1.6 1.6h-5.5v4.7h5.5c.9 0 1.6.7 1.6 1.5v5.5h4.7v-5.5c0-.8.7-1.5 1.5-1.5h5.5V43H28c-.8 0-1.5-.7-1.5-1.6zM75.8 35.2c0 3-4.7 3-4.7 0s4.7-3.2 4.7 0M65.6 45.3c0 3.1-4.7 3.1-4.7 0s4.7-3.1 4.7 0M75.8 55.5c0 3-4.7 3-4.7 0s4.7-3.2 4.7 0"/><path d="m99.3 69-4.6-30.5a19.5 19.5 0 0 0-19.3-16.6A16 16 0 0 0 64 26.6c-1.5 1.5-3.6 2.6-5.8 3.4s-7.7 1.3-9.9 1.3-4.5-.5-6.7-1.3-4.3-2-5.8-3.4-3.2-2.7-5.1-3.5c-2-.8-4-1.2-6.2-1.2A19.5 19.5 0 0 0 5.3 38.5L.7 68.9A45.6 45.6 0 0 0 26.9 82l6-10.1h34.3l6 10.1c4-.5 16.5-3 26.1-13zM83.6 39.7a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM73.4 29.7a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM36.7 49.2c0 .9-.7 1.6-1.5 1.6h-5.5v5.5c0 .8-.7 1.5-1.6 1.5h-7.8c-.9 0-1.5-.7-1.5-1.5v-5.5h-5.5c-.9 0-1.6-.7-1.6-1.6v-7.8c0-.9.7-1.6 1.6-1.6h5.5v-5.4c0-.9.6-1.6 1.5-1.6h7.8c.9 0 1.6.7 1.6 1.6v5.4h5.5c.8 0 1.5.7 1.5 1.6zm19.5 16.4H43.8a1.6 1.6 0 1 1 0-3.1h12.5a1.6 1.6 0 1 1 0 3.1zm3.2-6.2H40.6a1.6 1.6 0 1 1 0-3.1h18.8a1.6 1.6 0 1 1 0 3zm3.9-8.6a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11zm10.1-.8a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM75 85a13.9 13.9 0 0 0 25-8.3c0-1.3 0-2.6-.2-3.9A48.4 48.4 0 0 1 74.9 85z"/></svg>`
		},
		Badminton: {
			name: 'Badminton',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" xml:space="preserve" style="enable-background:new 0 0 64 64" viewBox="0 0 64 80"><path d="m16.9 39.1-4.7-4.7 10.1-26a8.3 8.3 0 0 1 2-3.2 8.8 8.8 0 0 1 14.9 7.5L16.9 39.1zm6.6 6.5 26.8-22.7c.3-4.8-3.4-9-8.2-9.3H41L18.4 40.5l5.1 5.1zm35.3-18.4c-2-2-4.7-2.9-7.5-2.5L24.9 47.1l4.7 4.7 25.9-10.1a8.8 8.8 0 0 0 3.3-14.5zm-46.6 9.9c-.2-.2-.6-.3-.9-.3-.2 0-.3.1-.5.3L9 38.9l16 16.2 1.8-1.8.3-.5c.1-.3 0-.7-.3-.9L12.2 37.1zM6 41.9A11.4 11.4 0 1 0 22.1 58l1.5-1.5L7.5 40.4 6 41.9z"/></svg>`
		},
		Sepaktakraw: {
			name: 'Sepaktakraw',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)"  viewBox="0 0 24 30"><g data-name="Layer 39"><path d="M6.5 14.1A32 32 0 0 1 2.9 8a9.8 9.8 0 0 0 0 8l1-.4a16.4 16.4 0 0 0 2.6-1.4ZM7.8 15.6a18.6 18.6 0 0 1-3.2 1.8l-.8.3a9.9 9.9 0 0 0 1.3 1.5l1.7-.6a16 16 0 0 0 2.7-1.5l-1.7-1.5ZM13.1 13.8a18.4 18.4 0 0 1-1.6-1.5 18.8 18.8 0 0 1-2.1 2L11 16a16.7 16.7 0 0 0 2-2.1ZM12.7 17.1a28.6 28.6 0 0 0 5.1 3 10 10 0 0 0 2.5-2.5 20.3 20.3 0 0 1-5.6-2.6 18.6 18.6 0 0 1-2 2.1ZM18.9 5.2v.1a18.8 18.8 0 0 1-3 8 17.8 17.8 0 0 0 5.4 2.5 10 10 0 0 0-2.4-11ZM14.3 12.2A16.8 16.8 0 0 0 17 5V3.3a9.5 9.5 0 0 0-1.1-.5l-.1.8a19 19 0 0 1-3 7 16.4 16.4 0 0 0 1.6 1.6ZM11 18.4a18.3 18.3 0 0 1-3.5 2l-.5.2a9.9 9.9 0 0 0 5 1.4 10 10 0 0 0 3.7-.7 30.2 30.2 0 0 1-4.6-2.9ZM8 12.9a16.9 16.9 0 0 0 2.1-2.1 24.4 24.4 0 0 1-3.7-7 10 10 0 0 0-2.2 2 29 29 0 0 0 3.9 7ZM11.3 9a17 17 0 0 0 2.4-5.8l.2-1a10.2 10.2 0 0 0-5.8.6A22.3 22.3 0 0 0 11.3 9Z"/></g><text y="39" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">Created by Hai Studio</text><text y="44" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">from the Noun Project</text></svg>`
		}
	};


	/* const sportData: Record<SportType, { name: string; icon: string }> = {
		Football: {
			name: 'Football',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="M50 3a47 47 0 1 0 0 94 47 47 0 0 0 0-94zm34 69-7-7c2-6 1-12 1-16 5-3 7-8 8-10 3 1 6 4 8 7a43 43 0 0 1-2 17c-2 5-6 8-8 9zM15 53l-6-2-2-12c2-8 6-14 11-20 4 1 7 4 8 5v14c-3 2-8 7-11 15zm45-31-1 16-13 8-18-8V25c6-6 14-9 17-10l15 7zM28 82v-9c2 0 9-1 16-5l12 8 2 12c-4 3-11 5-14 6-6-2-14-10-16-12zm29-7-12-8 2-19 13-8 16 9c0 4 1 10-1 17-5 5-14 8-18 9zm36-33-7-6c-2-8-8-15-10-17v-5c9 7 15 17 17 28zM74 13v5c-5-1-11 1-13 2l-15-7 1-7h3c9 0 17 2 24 7zM7 58c0-3 1-4 2-5l6 2c1 3 5 11 11 17l-1 10h-5C13 76 9 68 7 58zm43 36 10-5 9 1c-6 2-12 4-19 4zm30-12 4-7 5-4-9 11z"/></svg>`
		},
		Basketball: {
			name: 'BasketBall',
			icon: 
		},
		Volleyball: {
			name: 'Volleyball',
			icon: 
		},
		Chairball: {
			name: 'Chairball',
			icon: 
		},
		Table_Tennis: {
			name: 'Table_Tennis',
			icon: 
		},
		Petanque: {
			name: 'Petanque',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" xml:space="preserve" viewBox="0 0 100 125"><path d="M50 16.4c-6.4 0-12.3 1.8-17.4 4.9a32.8 32.8 0 0 0 50 36.3A33.5 33.5 0 0 0 50 16.4z"/><path d="M63.8 65.4a34.4 34.4 0 0 1-33.4-42.6 33.4 33.4 0 0 0 3.5 56.7A33.5 33.5 0 0 0 82 60.3a35 35 0 0 1-18.2 5.1z"/></svg>`
		},
		Running: {
			name: 'Running',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m67.2 54.8 6.3-6.2h-2.3a13 13 0 0 1-6.5-1.7L57.5 52a1.6 1.6 0 0 1-2.2-.3c-.5-.7-.3-1.7.4-2.2l6.4-4.7-1.1-1.2-.5-.6-7.5 5.5c-.3.2-.6.3-1 .3s-1-.2-1.2-.7c-.5-.6-.4-1.6.3-2.1l7.5-5.4-4.7-6-5.5 5-8.3-5c-1.4-.8-2.1-2.2-2-3.8v-.1c0-1.7-1-3.2-2.4-4L30 24l-9.3 8.3-2.2 6L56 56.6c3.7 1.8 8.2 1 11.2-1.8zM53.8 71.1 14 51.1a6 6 0 0 0 3.2 7l15.3 7.3H12a1.6 1.6 0 1 0 0 3.2h26.8l8.9 4.3H23a1.6 1.6 0 1 0 0 3.1h61.4a5 5 0 0 0 5-4.7H54.6c-.2 0-.5 0-.7-.2z"/><path d="m77.6 49-8.2 8a13 13 0 0 1-14.8 2.4l-37-18.1-2.5 6.8 39.8 20h34.6v-4.5a15 15 0 0 0-11.9-14.7z"/></svg>`
		},
		Esport: {
			name: 'Esport',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" viewBox="-5 -10 110 135"><path d="m.2 72.8-.2 4a14 14 0 0 0 20.8 12c1.7-1 3.1-2.3 4.3-3.9C20 84.1 9.3 81.4.2 73zM86 45.3c0 3.1-4.7 3.1-4.7 0s4.6-3.1 4.6 0M26.6 41.4V36h-4.7v5.5c0 .9-.7 1.6-1.6 1.6h-5.5v4.7h5.5c.9 0 1.6.7 1.6 1.5v5.5h4.7v-5.5c0-.8.7-1.5 1.5-1.5h5.5V43H28c-.8 0-1.5-.7-1.5-1.6zM75.8 35.2c0 3-4.7 3-4.7 0s4.7-3.2 4.7 0M65.6 45.3c0 3.1-4.7 3.1-4.7 0s4.7-3.1 4.7 0M75.8 55.5c0 3-4.7 3-4.7 0s4.7-3.2 4.7 0"/><path d="m99.3 69-4.6-30.5a19.5 19.5 0 0 0-19.3-16.6A16 16 0 0 0 64 26.6c-1.5 1.5-3.6 2.6-5.8 3.4s-7.7 1.3-9.9 1.3-4.5-.5-6.7-1.3-4.3-2-5.8-3.4-3.2-2.7-5.1-3.5c-2-.8-4-1.2-6.2-1.2A19.5 19.5 0 0 0 5.3 38.5L.7 68.9A45.6 45.6 0 0 0 26.9 82l6-10.1h34.3l6 10.1c4-.5 16.5-3 26.1-13zM83.6 39.7a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM73.4 29.7a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM36.7 49.2c0 .9-.7 1.6-1.5 1.6h-5.5v5.5c0 .8-.7 1.5-1.6 1.5h-7.8c-.9 0-1.5-.7-1.5-1.5v-5.5h-5.5c-.9 0-1.6-.7-1.6-1.6v-7.8c0-.9.7-1.6 1.6-1.6h5.5v-5.4c0-.9.6-1.6 1.5-1.6h7.8c.9 0 1.6.7 1.6 1.6v5.4h5.5c.8 0 1.5.7 1.5 1.6zm19.5 16.4H43.8a1.6 1.6 0 1 1 0-3.1h12.5a1.6 1.6 0 1 1 0 3.1zm3.2-6.2H40.6a1.6 1.6 0 1 1 0-3.1h18.8a1.6 1.6 0 1 1 0 3zm3.9-8.6a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11zm10.1-.8a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM75 85a13.9 13.9 0 0 0 25-8.3c0-1.3 0-2.6-.2-3.9A48.4 48.4 0 0 1 74.9 85z"/></svg>`
		},
		Badminton: {
			name: 'Badminton',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)" xml:space="preserve" style="enable-background:new 0 0 64 64" viewBox="0 0 64 80"><path d="m16.9 39.1-4.7-4.7 10.1-26a8.3 8.3 0 0 1 2-3.2 8.8 8.8 0 0 1 14.9 7.5L16.9 39.1zm6.6 6.5 26.8-22.7c.3-4.8-3.4-9-8.2-9.3H41L18.4 40.5l5.1 5.1zm35.3-18.4c-2-2-4.7-2.9-7.5-2.5L24.9 47.1l4.7 4.7 25.9-10.1a8.8 8.8 0 0 0 3.3-14.5zm-46.6 9.9c-.2-.2-.6-.3-.9-.3-.2 0-.3.1-.5.3L9 38.9l16 16.2 1.8-1.8.3-.5c.1-.3 0-.7-.3-.9L12.2 37.1zM6 41.9A11.4 11.4 0 1 0 22.1 58l1.5-1.5L7.5 40.4 6 41.9z"/></svg>`
		},
		Sepak_Takraw: {
			name: 'Sepak_Takraw',
			icon: `<svg xmlns="http://www.w3.org/2000/svg" class="size-[clamp(0.2rem,5cqw,1.3rem)]" fill="var(--card-sport-icon-color)"  viewBox="0 0 24 30"><g data-name="Layer 39"><path d="M6.5 14.1A32 32 0 0 1 2.9 8a9.8 9.8 0 0 0 0 8l1-.4a16.4 16.4 0 0 0 2.6-1.4ZM7.8 15.6a18.6 18.6 0 0 1-3.2 1.8l-.8.3a9.9 9.9 0 0 0 1.3 1.5l1.7-.6a16 16 0 0 0 2.7-1.5l-1.7-1.5ZM13.1 13.8a18.4 18.4 0 0 1-1.6-1.5 18.8 18.8 0 0 1-2.1 2L11 16a16.7 16.7 0 0 0 2-2.1ZM12.7 17.1a28.6 28.6 0 0 0 5.1 3 10 10 0 0 0 2.5-2.5 20.3 20.3 0 0 1-5.6-2.6 18.6 18.6 0 0 1-2 2.1ZM18.9 5.2v.1a18.8 18.8 0 0 1-3 8 17.8 17.8 0 0 0 5.4 2.5 10 10 0 0 0-2.4-11ZM14.3 12.2A16.8 16.8 0 0 0 17 5V3.3a9.5 9.5 0 0 0-1.1-.5l-.1.8a19 19 0 0 1-3 7 16.4 16.4 0 0 0 1.6 1.6ZM11 18.4a18.3 18.3 0 0 1-3.5 2l-.5.2a9.9 9.9 0 0 0 5 1.4 10 10 0 0 0 3.7-.7 30.2 30.2 0 0 1-4.6-2.9ZM8 12.9a16.9 16.9 0 0 0 2.1-2.1 24.4 24.4 0 0 1-3.7-7 10 10 0 0 0-2.2 2 29 29 0 0 0 3.9 7ZM11.3 9a17 17 0 0 0 2.4-5.8l.2-1a10.2 10.2 0 0 0-5.8.6A22.3 22.3 0 0 0 11.3 9Z"/></g><text y="39" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">Created by Hai Studio</text><text y="44" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">from the Noun Project</text></svg>`
		}
	};
 */

	export type Status = 'not_started' | 'starting' | 'started' | 'end';

	const teamData: Record<ColorName, { name: string; gradient: string }> = {
		Purple: {
			name: 'Purple',
			gradient: 'purple-gradient'
		},
		Red: {
			name: 'Red',
			gradient: 'red-gradient'
		},
		Green: {
			name: 'Green',
			gradient: 'green-gradient'
		},
		Yellow: {
			name: 'Yellow',
			gradient: 'yellow-gradient'
		},
		Pink: {
			name: 'Pink',
			gradient: 'pink-gradient'
		},
		Blue: {
			name: 'Blue',
			gradient: 'blue-gradient'
		},
		TBD: {
			name: 'TBD',
			gradient: 'tbd-gradient'
		}
	};
	const statusData: Record<Status, { html: string }> = {
		not_started: {
			html: `<div class="time-container center rounded-full h-3/4 w-3/4 "><div class="not_started w-full rounded-full h-full flex bg-[var(--card-status-not_start)] justify-center items-center"><div class="text text-[var(--card-status-not_start-text)]">ยังไม่เริ่ม</div></div></div>`
		},
		starting: {
			html: `<div class="time-container center rounded-full h-3/4 w-3/4 "><div class="not_started w-full rounded-full h-full flex bg-[var(--card-status-starting)] justify-center items-center"><div class="text text-[var(--card-status-starting-text)]">กำลังเริ่ม</div></div></div>`
		},
		started: {
			html: `<div class="time-container center rounded-full h-3/4 w-3/4 "><div class="not_started w-full rounded-full h-full flex flex-row gap-2 bg-[var(--card-status-starting)] justify-center items-center"><div class="text text-[var(--card-status-starting-text)] text-[clamp(0.4rem,80%,3rem)]">เริ่มแล้ว</div><div class="time-text flex flex-col justify-center items-center gap-1"><div class="minute relative top-[0.5vh] text-[clamp(0.1rem,70%,3.5rem)] text-[var(--card-status-starting-text)]">12:00</div><div class="minute-text relative -top-[0.5vh] text-[clamp(0.1rem,70%,3.5rem)] text-[var(--card-status-starting-text)]">นาที</div></div></div></div>`
		},
		end: {
			html: `<div class="time-container center rounded-full h-3/4 w-3/4 "><div class="not_started w-full rounded-full h-full flex bg-[var(--card-status-end)] justify-center items-center"><div class="text text-[var(--card-status-end-text)]">จบแล้ว</div></div></div>`
		}
	};

	interface Props {
		sport_type: SportName;
		team1: ColorName;
		team2: ColorName;
		time: string;
		card_status: string;
	}
	let { sport_type, team1, team2, time, card_status }: Props = $props();
</script>

<div
	class="card-background mx-auto aspect-square h-full
         max-h-[250px] w-full rounded-[2rem]
         p-2 md:max-h-[300px]"
>
	<div class="bg-card-menu w-ful h-full rounded-[var(--card-container-bg-rounded)] p-2">
		<div class="card-container flex h-full w-full flex-col">
			<div class="header-container flex h-1/4 w-full flex-col">
				<div
					class="time-container flex h-1/2 flex-row items-center justify-center text-center text-[clamp(0.75rem,3vw,1.125rem)]"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="1.5"
						stroke="var(--card-time-display-icon-color)"
						class="mr-1 size-[clamp(0.2rem,5cqw,1.25rem)]"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
						/>
					</svg>
					<div
						class="card-time-text text-[clamp(0.875rem,3vw,0.8rem)] text-[var(--card-time-display-text-color)]"
					>
						{time}
					</div>
				</div>
				<div
					class="sport_name-container w-fulll flex h-1/2 flex-row items-center justify-center text-center text-[clamp(0.875rem,3.5vw,1.25rem)]"
				>
					
					{@html sportData[sport_type].icon}
					<div
						class="card-time-text text-[clamp(0.875rem,3vw,0.8rem)] text-[var(--card-sport-text-color)]"
					>
						{sportData[sport_type].name}
					</div>
				</div>
			</div>
			<div class="team-container flex h-2/4 w-full flex-row items-center justify-evenly">
				<div class="team1-container flex h-full w-2/5 flex-col items-center justify-center">
					<div
						class={`team1-color aspect-square w-[40%] rounded-full ${teamData[team1].gradient}`}
					></div>
					<div class="team1-text m-2 text-[clamp(0.65rem,2vw,0.8rem)]">
						{teamData[team1].name}
					</div>
				</div>
				<div class="dash flex h-10 w-10 items-center justify-center text-center text-gray-400">
					/
				</div>
				<div class="team2-container flex h-full w-2/5 flex-col items-center justify-center">
					<div
						class={`team2-color aspect-square w-[40%] rounded-full ${teamData[team2].gradient}`}
					></div>
					<div class="team2-text m-2 text-[clamp(0.65rem,2vw,0.8rem)]">
						{teamData[team2].name}
					</div>
				</div>
			</div>
			<div class="footer-container flex h-1/4 w-full items-center justify-center">
				{@html statusData[card_status as Status].html}
			</div>
		</div>
	</div>
</div>
