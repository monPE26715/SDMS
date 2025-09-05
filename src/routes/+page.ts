import { getAllMatches } from "$lib/hopes-and-dreams";
import type { PageLoad } from "./$types";

export const load: PageLoad = async () => {
    const { rows } = await getAllMatches()

    const matches = rows

    return { matches }
}