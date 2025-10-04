import { searchForMemberData } from '$lib/utils';

export const searchMember = async (team: string, str: string) => {
	let classStr = '';
	let name = '';
	let classNumber = '';
	const parts = str.split(',').map((p) => p.trim());
	if (parts.length > 0) {
		for (const part of parts) {
			if (part.includes('/')) {
				classStr = part;
			} else if (!isNaN(Number(part)) && Number.isFinite(Number(part))) {
				classNumber = part;
			} else {
				name = part;
			}
		}
	} else {
		if (str.includes('/')) {
			classStr = str;
		} else if (!isNaN(Number(str)) && Number.isFinite(Number(str))) {
			classNumber = str;
		} else {
			name = str;
		}
	}
    let searchResult = await searchForMemberData(team, classStr, classNumber, name)
    console.log(typeof Object.values(searchResult))

	return searchResult;
};
