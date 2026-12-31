import { useLanguage } from '../../i18n/useLanguage'
import { useId, useState, type ReactNode } from 'react';
import { Plus, Minus } from 'lucide-react';
export function Accordion({ items }: {
    items: {
        title: string;
        content: ReactNode;
    }[];
}) {
    const { t } = useLanguage();
    const id = useId();
    const [open, setOpen] = useState<number | null>(null);
    return <div className="accordion">{t(items.map((item, index) => <div className="accordion-item" key={item.title}>{""}<h3><button className="accordion-trigger" id={`${id}-trigger-${index}`} aria-expanded={open === index} aria-controls={`${id}-panel-${index}`} onClick={() => setOpen(open === index ? null : index)}>{t(item.title)}{t(open === index ? <Minus aria-hidden="true" size={18}/> : <Plus aria-hidden="true" size={18}/>)}</button></h3>{""}<div id={`${id}-panel-${index}`} role="region" aria-labelledby={`${id}-trigger-${index}`} hidden={open !== index} className="accordion-panel">{t(item.content)}</div>{""}</div>))}</div>;
}

