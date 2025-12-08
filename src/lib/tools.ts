export function getThaiFormattedToday() {
	const now = new Date();
	const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
	const months = [
		'ม.ค.',
		'ก.พ.',
		'มี.ค.',
		'เม.ย.',
		'พ.ค.',
		'มิ.ย.',
		'ก.ค.',
		'ส.ค.',
		'ก.ย.',
		'ต.ค.',
		'พ.ย.',
		'ธ.ค.'
	];

	const dayName = days[now.getDay()];
	const date = now.getDate();
	const monthName = months[now.getMonth()];
	const buddhistYear = now.getFullYear() + 543;
	const shortYear = buddhistYear.toString().slice(-2);

	return `${dayName} ${date} ${monthName} ${shortYear}`;
}
