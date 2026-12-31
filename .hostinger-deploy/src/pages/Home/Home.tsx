import { usePageMeta } from '../../hooks/usePageMeta'
import { homeContent } from '../../data/home'
import { HomeHero } from '../../components/sections/HomeHero'
import { HomeIntroduction } from '../../components/sections/HomeIntroduction'
import { HomeServices, HomeProcess, HomeDifferentiators, HomeGallery, HomeStories, HomeFaq } from '../../components/sections/HomeApprovedSections'
import { HomeFinalCta } from '../../components/sections/HomeFinalCta'

export default function Home() {
  usePageMeta(homeContent.meta)
  return <><HomeHero /><HomeIntroduction /><HomeServices /><HomeProcess /><HomeDifferentiators /><HomeGallery /><HomeStories /><HomeFaq /><HomeFinalCta /></>
}


