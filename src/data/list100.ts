export type List100Status = 'todo' | 'done' | 'ongoing'

export type List100ItemKey =
	| 'readBooks100'
	| 'readBooks1000'
	| 'teachUni'
	| 'reach10kSubs'
	| 'foundTechCompany'
	| 'giveTalk100'
	| 'establishMentorship'
	| 'foundFarm'
	| 'income100k'
	| 'getPhD'
	| 'getAussiePR'
	| 'seeAuroras'
	| 'conquerFansipan'
	| 'vipassanaRetreat'
	| 'familyHoliday'
	| 'norwayMountains'
	| 'nzMountains'
	| 'travel10Countries'
	| 'travel50VNCities'
	| 'islandVacation'
	| 'pyramidGiza'
	| 'travelAfrica'
	| 'skyDive'
	| 'campMilkyWay'
	| 'everestBaseCamp'
	| 'chessBoxing'
	| 'cuddleLions'
	| 'rideHorse'
	| 'buyHouseParents'
	| 'islandWedding'
	| 'driverLicense'
	| 'learnFly'
	| 'financialFreedom'
	| 'workBigFinance'
	| 'learnInstrument'
	| 'askStrangerOut'
	| 'fullMarathon'
	| 'muscular70kg'
	| 'masterVim'
	| 'connect10Founders'
	| 'walkMoon'
	| 'swimSpace'
	| 'swimWhales'
	| 'liveGreatLife'
	| 'doWhatYouLove'

export type List100Item = {
	key: List100ItemKey
	status: List100Status
	progress?: string
	noteKey?: 'masterVimNote'
}

export type WishListItemKey = 'greatTime' | 'watch' | 'giftcard' | 'crypto'

export const STATUS_SYMBOL: Record<List100Status, string> = {
	todo: '✗',
	done: '✅',
	ongoing: '~'
}

const READ_BOOK_COUNT = 30

export const list100Items: readonly List100Item[] = [
	// Legacy
	{ key: 'readBooks100', status: 'todo', progress: `(${READ_BOOK_COUNT}/100)` },
	{ key: 'readBooks1000', status: 'todo', progress: `(${READ_BOOK_COUNT}/1000)` },
	{ key: 'teachUni', status: 'done' },
	{ key: 'reach10kSubs', status: 'todo', progress: '(470/10000 subs)' },
	{ key: 'foundTechCompany', status: 'todo' },
	{ key: 'giveTalk100', status: 'todo' },
	{ key: 'establishMentorship', status: 'todo' },
	{ key: 'foundFarm', status: 'todo' },
	// Career
	{ key: 'income100k', status: 'done' },
	{ key: 'getPhD', status: 'todo' },
	{ key: 'getAussiePR', status: 'todo' },
	// Travelling & experiences
	{ key: 'seeAuroras', status: 'todo' },
	{ key: 'conquerFansipan', status: 'todo' },
	{ key: 'vipassanaRetreat', status: 'todo' },
	{ key: 'familyHoliday', status: 'todo' },
	{ key: 'norwayMountains', status: 'todo' },
	{ key: 'nzMountains', status: 'done' },
	{ key: 'travel10Countries', status: 'todo', progress: '(3/10)' },
	{ key: 'travel50VNCities', status: 'todo', progress: '(5/50)' }, // HCM, Danang, Hue, Phu Quoc, Kon Tum
	{ key: 'islandVacation', status: 'todo' },
	{ key: 'pyramidGiza', status: 'todo' },
	{ key: 'travelAfrica', status: 'todo' },
	{ key: 'skyDive', status: 'todo' },
	{ key: 'campMilkyWay', status: 'todo' },
	{ key: 'everestBaseCamp', status: 'todo' },
	{ key: 'chessBoxing', status: 'done' },
	{ key: 'cuddleLions', status: 'todo' },
	{ key: 'rideHorse', status: 'todo' },
	{ key: 'buyHouseParents', status: 'todo' },
	{ key: 'islandWedding', status: 'todo' },
	{ key: 'driverLicense', status: 'done' },
	{ key: 'learnFly', status: 'todo' },
	{ key: 'financialFreedom', status: 'todo' },
	{ key: 'workBigFinance', status: 'todo' },
	{ key: 'learnInstrument', status: 'todo' },
	{ key: 'askStrangerOut', status: 'todo' },
	{ key: 'fullMarathon', status: 'todo' },
	{ key: 'muscular70kg', status: 'todo' },
	{ key: 'masterVim', status: 'todo', noteKey: 'masterVimNote' },
	{ key: 'connect10Founders', status: 'todo' },
	{ key: 'walkMoon', status: 'todo' },
	{ key: 'swimSpace', status: 'todo' },
	{ key: 'swimWhales', status: 'todo' },
	{ key: 'liveGreatLife', status: 'ongoing' },
	{ key: 'doWhatYouLove', status: 'ongoing' }
]

export const wishListKeys: readonly WishListItemKey[] = ['greatTime', 'watch', 'giftcard', 'crypto']
