import { pageContent } from '../../data/pages'
import { usePageMeta } from '../../hooks/usePageMeta'
import { InnerPageHero } from '../../components/sections/InnerPageHero'
import { ImageTextSection } from '../../components/sections/ImageTextSection'
import { AboutOfferAndContact } from '../../components/sections/AboutApprovedContent'
import { Container } from '../../components/ui/Container'
import { useLanguage } from '../../i18n/useLanguage'
import './About.css'

export default function About() {
  const { t } = useLanguage()
  const content = pageContent.about
  usePageMeta(content.meta)
  return <><InnerPageHero signature title="About Us" eyebrow="Apex Bhagya" description="Building meaningful connections for a beautiful future." image={content.hero.image}/><ImageTextSection id="brand-introduction" title="Welcome to Apex Bhagya" image={content.image}><p className="editorial-lead">{t('Building meaningful connections for a beautiful future.')}</p><p className="mt-4 about-intro-paragraph">{t('Apex Bhagya is a matrimonial service dedicated to helping individuals and families find suitable life partners. We bring together profiles of Maharashtrian brides and grooms from Hindu communities, including GSB, Maratha, Brahmin and other Hindu castes.')}</p><p className="mt-4 about-intro-paragraph">{t('Our matrimonial services support brides and grooms seeking a first marriage, as well as widows, widowers and divorced individuals seeking remarriage, with or without children.')}</p><p className="mt-4 about-intro-paragraph">{t('With a focus on traditional values, family relationships and mutual compatibility, we aim to make your matrimonial journey simple and meaningful.')}</p></ImageTextSection><section className="section-space bg-beige/40"><Container><AboutOfferAndContact/></Container></section></>
}
