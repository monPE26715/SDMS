import type { PageServerLoad } from './$types';
import { tablesDB, Query, DATABASE_ID } from '#lib/appwrite.ts';
import sports_id from '#lib/databases/sports_id.ts';

function toDateKey(value: unknown): string | null {
	if (typeof value !== 'string' || !value.trim()) return null;

	const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

	const match = value.match(/(\d{1,2})\s+([^\s]+)\s+(\d{2,4})/);
	if (!match) return null;

	const thaiMonths: Record<string, number> = {
		มกราคม: 1,
		กุมภาพันธ์: 2,
		มีนาคม: 3,
		เมษายน: 4,
		พฤษภาคม: 5,
		มิถุนายน: 6,
		กรกฎาคม: 7,
		สิงหาคม: 8,
		กันยายน: 9,
		ตุลาคม: 10,
		พฤศจิกายน: 11,
		ธันวาคม: 12,
		'ม.ค.': 1,
		'ก.พ.': 2,
		'มี.ค.': 3,
		'เม.ย.': 4,
		'พ.ค.': 5,
		'มิ.ย.': 6,
		'ก.ค.': 7,
		'ส.ค.': 8,
		'ก.ย.': 9,
		'ต.ค.': 10,
		'พ.ย.': 11,
		'ธ.ค.': 12
	};
	const month = thaiMonths[match[2]];
	if (!month) return null;

	let year = Number(match[3]);
	if (year < 100) year += 2500;
	if (year > 2400) year -= 543;

	return `${year}-${String(month).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`;
}

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({
		'cache-control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60'
	});

	const liveEvents: Record<string, unknown[]> = {};

	try {
		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'event',
			queries: [Query.limit(500)]
		});
		for (const row of rows) {
			const dateKey = toDateKey(row.date);
			if (!dateKey) continue;
			(liveEvents[dateKey] ||= []).push({
				id: row.$id,
				type: 'other',
				title: row.topic || row.name || 'กิจกรรม',
				data: {
					id: row.$id,
					topic: row.topic || row.name || '',
					date: row.date || dateKey,
					location: row.location || '',
					time: row.time || row.startTime || '',
					hostedBy: row.hostedBy || row.hosted_by || ''
				}
			});
		}
	} catch (error) {
		console.error('Failed to load live events:', error);
	}

	try {
		const { rows } = await tablesDB.listRows({
			databaseId: DATABASE_ID,
			tableId: 'upcoming_match',
			queries: [Query.limit(500)]
		});
		for (const row of rows) {
			const dateKey = toDateKey(row.date);
			if (!dateKey) continue;

			const sportKey = String(row.sport || row.name || '');
			const match = {
				id: row.$id,
				sport: sports_id.has(sportKey) ? sportKey : sportKey || 'กีฬา',
				time: String(row.time || ''),
				matchNo: String(row.number || row.matchNo || ''),
				status: row.is_started ? (row.is_ended ? 'completed' : 'live') : 'upcoming'
			};
			const eventId = `sports-${dateKey}-${sportKey}`;
			const existing = (liveEvents[dateKey] ||= []).find(
				(event) => (event as { id?: string }).id === eventId
			) as { id: string; type: 'sports'; title: string; data: (typeof match)[] } | undefined;

			if (existing) {
				existing.data.push(match);
			} else {
				(liveEvents[dateKey] ||= []).push({
					id: eventId,
					type: 'sports',
					title: 'การแข่งขันกีฬา',
					data: [match]
				});
			}
		}
	} catch (error) {
		console.error('Failed to load live upcoming matches:', error);
	}

	return { liveEvents };
};
