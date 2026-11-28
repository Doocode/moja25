// Transform [à, é, è, etc.] to [a, e, e, etc.]
export function normalize(search: string) {
	return search
		.normalize('NFD') // Separate diacritics from letters
		.replace(/\p{Diacritic}/gu, '') // Remove diacritics
		.replace(/œ/g, 'oe')
		.replace(/æ/g, 'ae')
		.toLowerCase();
}
