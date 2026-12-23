import { Link } from 'react-router-dom'
import { InnerPageHero } from '../../components/sections/InnerPageHero'
import { Container } from '../../components/ui/Container'
import { useLanguage } from '../../i18n/useLanguage'
import { usePageMeta } from '../../hooks/usePageMeta'
export default function NotFound() {
  const { t } = useLanguage()
  usePageMeta({ title: '404 — Page not found', description: 'The requested page is unavailable. Return to the Apex Matrimony homepage.' })
  return <><InnerPageHero title="404 — Page not found" eyebrow="Apex Matrimony" description="The requested page is unavailable. Return to the Apex Matrimony homepage." /><Container className="section-space"><Link className="button button-primary" to="/">{t('Return to homepage')}</Link></Container></>
}
