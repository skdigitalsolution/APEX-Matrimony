import { trackContact } from '../../utils/analytics'
import { useLanguage } from '../../i18n/useLanguage'
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { MatrimonyService } from '../../data/services';
import { ImageTextSection } from './ImageTextSection';
import { SectionNavigation } from '../common/SectionNavigation';
import { Container } from '../ui/Container';
export function ServiceListing({ items }: {
    items: MatrimonyService[];
}) {
    const { t } = useLanguage();
    if (items.length === 0)
        return null;
    return <><Container className="pt-8"><SectionNavigation label={t("Explore services")} items={items.map(item => ({ id: `service-${item.id}`, title: item.title }))}/></Container>{t(items.map((item, index) => <ImageTextSection id={`service-${item.id}`} key={item.id} title={t(item.title)} image={item.image} reverse={index % 2 === 1} eyebrow={`Service ${String(index + 1).padStart(2, '0')}`}>{""}<p>{t(item.description)}</p>{t(item.benefits.length > 0 && <ul className="service-benefits mt-6">{t(item.benefits.map(benefit => <li key={benefit}>{t(benefit)}</li>))}</ul>)}{""}<Link onClick={() => trackContact('service_enquiry_click', 'services')} to={`/enquiry?service=${encodeURIComponent(item.id)}`} className="text-link inline-flex min-h-12 items-center gap-3 mt-6">{t("Enquire about ")}{t(item.title)}<ArrowUpRight size={16} aria-hidden="true"/></Link>{""}</ImageTextSection>))}</>;
}

