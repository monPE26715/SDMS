<script lang="ts">
	import { t } from '$lib/i18n';
	import { exportFootballExcel } from './download';
	import type { PageData } from './$types';
	import { getAllMemberSportFromAllTeamAndSportId } from '$lib/utils';
	const { data }: { data: PageData } = $props(); // Page data prop
	let currentSport = $state('')
    // --- 1. SVELTE 5 RUNE ---
    // The reactive state variable that will hold our final, transformed player list.
    let players = $state<Player[]>([]);

    // --- 2. TYPE DEFINITIONS ---
    // These interfaces ensure our code is type-safe and predictable.
    interface InputRow {
        sport_id: string;
        type_id: string;
        name: string;
        student_id: string;
        class: string;
        number: string;
        // Allows for metadata fields like $id, $createdAt, etc.
        [key: string]: any; 
    }

    interface InputTeam {
        rows: InputRow[];
    }
    
    interface InputData {
        [teamColor: string]: InputTeam;
    }
    
    // The desired structure for each player object in our final array.
    interface Player {
        team: string;
        sport_id: string;
        type_id: string;
        name: string;
        class: string;
        student_id: string;
        number: string;
    }

    // --- 3. RAW INPUT DATA ---
    // This is the initial data object you want to transform.
    let initialData: InputData = $state({});

    // --- 4. TRANSFORMATION LOGIC ---
    
    // A simple map to translate English color names to Thai.
    const teamColorMap: { [key: string]: string } = {
        Red: "สีแดง",
        Purple: "สีม่วง",
        Blue: "สีน้ำเงิน",
        Green: "สีเขียว",
    };
    
    /**
     * Transforms the nested data structure into a flat array of Player objects.
     * @param data The initial data grouped by team color.
     * @returns A flattened array of players.
     */
    function flattenAndMapData(data: InputData): Player[] {
        // Use Object.entries and flatMap for a concise, functional approach.
        return Object.entries(data).flatMap(([teamColor, teamData]) => {
            // Get the Thai team name from our map, or use the English name as a fallback.
            const thaiTeamName = teamColorMap[teamColor] || teamColor;
            
            // Map over each player in the team's 'rows' array.
            return teamData.rows.map(row => ({
                team: thaiTeamName,
                sport_id: row.sport_id,
                // NOTE: Your input `type_id` is "all", but your example output has "senior"/"junior".
                // We'll use the data from the input directly. You can add logic here to change it.
                // For example: type_id: row.class.startsWith('6') ? 'senior' : 'junior',
                type_id: row.type_id,
                name: row.name,
                class: row.class,
                student_id: row.student_id,
                number: row.number,
            }));
        });
    }

    // --- 5. INITIALIZE THE STATE ---
    // Run the transformation and assign the result to our reactive 'players' variable.
    // This only needs to run once when the component is created.
    players = flattenAndMapData(initialData);

	/* const players: Player[] = $state([
		{
			team: 'สีม่วง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายพงษ์ฐิกร ทองอาจ',
			class: '6/5',
			student_id: '49764',
			number: '27'
		},
		{
			team: 'สีม่วง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายสมชาย ใจดี',
			class: '6/1',
			student_id: '49712',
			number: '12'
		},
		{
			team: 'สีแดง',
			sport_id: 'football',
			type_id: 'senior',
			name: 'นายธนกฤต รักเรียน',
			class: '6/3',
			student_id: '49788',
			number: '7'
		},
		{
			team: 'สีแดง',
			sport_id: 'football',
			type_id: 'junior',
			name: 'นายธนกฤต รักเรียน',
			class: '6/3',
			student_id: '49788',
			number: '7'
		}
	]) */
</script>

<div class="bg-base-100 min-h-screen py-8">
	<div class="mx-auto max-w-7xl px-4">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="text-base-content mb-2 text-4xl font-bold">ดาวน์โหลด</h1>
			<p class="text-base-content/60">จัดการและดาวน์โหลดข้อมูล</p>
		</div>

		<!-- Content Area -->
		<div class="card bg-base-100 mb-2 shadow-xl">
			<div class="card-body">
				<h2 class="card-title">เนื้อหาจะมาที่นี่</h2>
				<p>หน้านี้พร้อมสำหรับการพัฒนาเพิ่มเติม</p>
			</div>
		</div>
		<div class="flex flex-row gap-1.5 w-1/2">

			<select bind:value={currentSport} class="select select-bordered w-full">
				{#each Object.keys(data.sportType) as name}
					<option value={name}>{data.allSport[name]}</option>
				{/each}
			</select>
			<button class="btn btn-success" onclick={async () => {
				initialData = await getAllMemberSportFromAllTeamAndSportId(currentSport)
				console.log(initialData)
				console.log(flattenAndMapData(initialData))
				exportFootballExcel(flattenAndMapData(initialData))
			}}>
				ดาวน์โหลดไฟล์ Excel
			</button>
		</div>
	</div>
</div>
