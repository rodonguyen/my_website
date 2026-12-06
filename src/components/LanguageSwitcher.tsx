import { useTranslation } from 'react-i18next'
import posthog from '../posthog'

const LanguageSwitcher = ({ className }: { className?: string }) => {
	const { i18n } = useTranslation()

	const isEnglish = i18n.language.startsWith('en')

	const toggleLanguage = () => {
		const newLang = isEnglish ? 'vi' : 'en'
		posthog.capture('language_changed', { language: newLang })
		i18n.changeLanguage(newLang)
	}

	return (
		<button
			type="button"
			onClick={toggleLanguage}
			className={className}
			aria-label={isEnglish ? 'Đổi sang tiếng Việt' : 'Switch to English'}
			lang={isEnglish ? 'vi' : 'en'}
		>
			{isEnglish ? 'VI' : 'EN'}
		</button>
	)
}

export default LanguageSwitcher
