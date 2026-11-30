export enum LocalStorageKey {
	GINKO_KEEP_SCREEN_AWAKE = 'ginko-keep-screen-awake',
	GINKO_REFRESH_INTERVAL = 'ginko-refresh-interval',
	GINKO_VEHICULE_DETAILS = 'ginko-vehicule-details:', // Key prefix to avoid storing multiple vehicles under the same key and reduce conflicts between tabs

	VELOCITE_REFRESH_INTERVAL = 'velocite-refresh-interval',
	VELOCITE_SORT_FIELD = 'velocite-sort-field',
	VELOCITE_SORT_ORDER = 'velocite-sort-order',
	VELOCITE_KEEP_SCREEN_AWAKE = 'velocite-keep-screen-awake',
	VELOCITE_DISPLAY_SORTING_PANE = 'velocite-display-sorting-pane'
}
