import { useTranslation } from 'react-i18next'
import { LeetcodeSvg } from '../assets/icons'
import { list100Items, STATUS_SYMBOL, wishListKeys } from '../data/list100'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { Hyperlink } from '../utils/utils'

const CHESS_PROFILE_HREF = 'https://www.chess.com/member/rodobolo'
const LEETCODE_PROFILE_HREF = 'https://leetcode.com/rodonguyen/'

const List100 = () => {
	const { t } = useTranslation()
	usePageTitle('/list100')

	return (
		<div className="container mt-8 text-left">
			<h1 className="h1 text-center">{t('list100.pageTitle')}</h1>
			<p className="mb-4">{t('list100.intro')}</p>
			<ol>
				{list100Items.map((item) => (
					<li key={item.key}>
						{STATUS_SYMBOL[item.status]} {t(`list100.items.${item.key}`)}
						{item.progress ? ` ${item.progress}` : null}
						{item.noteKey ? ` ${t(`list100.items.${item.noteKey}`)}` : null}
					</li>
				))}
			</ol>

			<h1 className="h1 text-center">{t('list100.wishListTitle')}</h1>
			<p>{t('list100.wishListIntro')}</p>
			<ul className="list-disc list-inside">
				{wishListKeys.map((key) => (
					<li key={key}>{t(`list100.wishListItems.${key}`)}</li>
				))}
			</ul>

			<h1 className="h1 text-center">{t('list100.hobbiesTitle')}</h1>
			<ul className="list-disc list-inside">
				<li>
					{t('list100.hobbiesItems.main')}{' '}
					<Hyperlink className="link" href={CHESS_PROFILE_HREF}>
						{t('list100.hobbiesItems.chess')}
					</Hyperlink>
					♟️ {t('list100.hobbiesItems.chessElo')}
				</li>
				<li>{t('list100.hobbiesItems.proud')}</li>
				<li>{t('list100.hobbiesItems.wantToTry')}</li>
				<li>
					<Hyperlink className="link" href={LEETCODE_PROFILE_HREF}>
						{t('list100.hobbiesItems.leetcode')}
					</Hyperlink>{' '}
					<LeetcodeSvg /> {t('list100.hobbiesItems.leetcodeRank')}
				</li>
			</ul>
		</div>
	)
}

export default List100
