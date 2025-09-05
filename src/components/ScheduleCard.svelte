<script lang="ts">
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
	<div class="bg-card-menu relative h-full w-full rounded-[2rem] p-4">
		<div>Sport: {sport_type}</div>
		<div>Team 1: {team1}</div>
		<div>Team 2: {team2}</div>
		<div>Time: {time}</div>
	</div>
</div>
