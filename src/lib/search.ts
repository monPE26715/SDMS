import { searchForMemberData } from '$lib/utils';

export const sliceQuery = async(str: string) => {
	if (str.length < 2) return;
	let classStr = '';
	let name = '';
	let student_id = '';
	if (str == 'นาย' || str == 'นา' || str == 'น') name = '';
	if (str == 'น' || str == 'น.' || str == 'น.ส' || str == 'น.ส.') name = '';
	const parts = str.split(',').map((p) => p.trim());
	if (parts.length > 0) {
		for (const part of parts) {
			if (part.includes('/')) {
				classStr = part;
			} else if (!isNaN(Number(part)) && Number.isFinite(Number(part))) {
				student_id = part;
			} else {
				name = part;
			}
		}
	} else {
		if (str.includes('/')) {
			classStr = str;
		} else if (!isNaN(Number(str)) && Number.isFinite(Number(str))) {
			student_id = str;
		} else {
			name = str;
		}
	}
	return {classStr, name, student_id}
}

/* export const searchMember = async (team: string, str: string) => {
    console.log([classStr, student_id, name])
    let searchResult = await searchForMemberData(team, classStr, student_id, name)
    console.log(typeof Object.values(searchResult))

	return searchResult;
};
 */