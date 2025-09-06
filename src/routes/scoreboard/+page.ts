import { getAllScores } from "$lib/hopes-and-dreams";
import type { PageLoad } from "./$types";

export const load: PageLoad = async () => {
    const scores = await getAllScores()
    console.log(scores)
    return { scores }
}