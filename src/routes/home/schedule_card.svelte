<script lang="ts">
	export type SportType =
		| 'Football'
		| 'Basketball'
		| 'Volleyball'
		| 'Chairball'
		| 'Table_Tennis'
		| 'Petanque'
		| 'Running'
		| 'Esport'
		| 'Badminton'
		| 'Sepak_Takraw';

	const sportIcons: Record<SportType, string> = {
		Football: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>`,
		Basketball: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="10"/></svg>`,
		Volleyball: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/></svg>`,
		Chairball: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="6"/></svg>`,
		Table_Tennis: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>`,
		Petanque: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="8" ry="12"/></svg>`,
		Running: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><rect x="10" y="2" width="4" height="20"/></svg>`,
		Esport: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M4 20l16-16"/></svg>`,
		Badminton: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><circle cx="10" cy="18" r="2"/><path d="M10 18V4l8 4-8 4"/></svg>`,
		Sepak_Takraw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 30"><g data-name="Layer 39"><path d="M6.5 14.1A32 32 0 0 1 2.9 8a9.8 9.8 0 0 0 0 8l1-.4a16.4 16.4 0 0 0 2.6-1.4ZM7.8 15.6a18.6 18.6 0 0 1-3.2 1.8l-.8.3a9.9 9.9 0 0 0 1.3 1.5l1.7-.6a16 16 0 0 0 2.7-1.5l-1.7-1.5ZM13.1 13.8a18.4 18.4 0 0 1-1.6-1.5 18.8 18.8 0 0 1-2.1 2L11 16a16.7 16.7 0 0 0 2-2.1ZM12.7 17.1a28.6 28.6 0 0 0 5.1 3 10 10 0 0 0 2.5-2.5 20.3 20.3 0 0 1-5.6-2.6 18.6 18.6 0 0 1-2 2.1ZM18.9 5.2v.1a18.8 18.8 0 0 1-3 8 17.8 17.8 0 0 0 5.4 2.5 10 10 0 0 0-2.4-11ZM14.3 12.2A16.8 16.8 0 0 0 17 5V3.3a9.5 9.5 0 0 0-1.1-.5l-.1.8a19 19 0 0 1-3 7 16.4 16.4 0 0 0 1.6 1.6ZM11 18.4a18.3 18.3 0 0 1-3.5 2l-.5.2a9.9 9.9 0 0 0 5 1.4 10 10 0 0 0 3.7-.7 30.2 30.2 0 0 1-4.6-2.9ZM8 12.9a16.9 16.9 0 0 0 2.1-2.1 24.4 24.4 0 0 1-3.7-7 10 10 0 0 0-2.2 2 29 29 0 0 0 3.9 7ZM11.3 9a17 17 0 0 0 2.4-5.8l.2-1a10.2 10.2 0 0 0-5.8.6A22.3 22.3 0 0 0 11.3 9Z"/></g><text y="39" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">Created by Hai Studio</text><text y="44" font-family="'Helvetica Neue', Helvetica, Arial-Unicode, Arial, Sans-serif" font-size="5" font-weight="bold">from the Noun Project</text></svg>`
	};

	interface Props {
		sport_type: string;
		team1: string;
		team2: string;
		time: string;
	}

	let { sport_type, team1, team2, time }: Props = $props();
</script>

<div
	class="card-background mx-auto aspect-square h-full
         max-h-[250px] w-full rounded-[2rem]
         p-2 md:max-h-[300px]"
>
	<div class="bg-card-menu h-full w-full rounded-[var(--card-container-bg-rounded)]">
		<div class="card-container flex h-full w-full flex-col p-3">
			<!-- Time (25%) -->
			<div
				class="time-container flex flex-[1] flex-row items-center justify-center
                  text-center
                  text-[clamp(0.2rem,2cqw,1.25rem)]"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
					stroke-width="1.5"
					stroke="var(--card-time-display-icon-color)"
					class="mr-1 size-6"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M12 6v6h4.5m4.5 0a9 9 0 
                   1 1-18 0 9 9 0 0 1 18 0Z"
					/>
				</svg>
				<div class="card-time-text text-[var(--card-time-display-text-color)]">{time}</div>
			</div>

			<!-- Team (50%) -->
			<div
				class="sport-container flex w-full flex-[2] flex-row items-center justify-center
                  p-10 text-center
                  text-[clamp(0.2rem,2cqw,1.25rem)]"
			>
				<div
					class="sport_name-container flex flex-[1] flex-row items-center justify-center
                  text-center
                  text-[clamp(0.2rem,2cqw,1.25rem)]"
				>
					{@html sportIcons[sport_type as SportType]}
					<div class="card-time-text text-[var(--card-time-display-text-color)]">{time}</div>
				</div>
				<div class="team-container">
					<div class="team1"></div>
					<div class="dash"></div>
					<div class="team2"></div>
				</div>
			</div>

			<!-- Status (25%) -->
			<div class="status-container flex-[1] p-2"></div>
		</div>
	</div>
</div>
