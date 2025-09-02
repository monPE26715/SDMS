<script lang="ts">
    interface Props {
        sport_type: string;
        team1: string;
        team2: string;
        time: string;
    }
    let {sport_type, team1, team2, time }: Props = $props();
</script>

<div class="p-4 rounded-lg w-[30vh] h-[30vh] bg-gray-300">
    <div class="s">Name:{sport_type}</div>
    <div class="s">Name:{team1}</div>
    <div class="s">Name:{team2}</div>
</div>