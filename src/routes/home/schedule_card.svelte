<script lang="ts">
    interface Props {
        sport_type: string;
        team1: string;
        team2: string;
        time: string;
    }
    let {sport_type, team1, team2, time }: Props = $props();
</script>

<div
  class="card-background p-3 w-full 
         h-auto max-h-[250px] md:max-h-[300px] 
         bg-[var(--menu-background)] rounded-[3.5rem] mx-auto">
  <div class="relative w-full h-full bg-card-menu rounded-[3.5rem] p-4">
    <div>Sport: {sport_type}</div>
    <div>Team 1: {team1}</div>
    <div>Team 2: {team2}</div>
    <div>Time: {time}</div>
  </div>
</div>

