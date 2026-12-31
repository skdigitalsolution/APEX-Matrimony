import { useLanguage } from '../../i18n/useLanguage'
import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { HomeImage } from '../../data/home';
import { uniqueApprovedImages } from '../../utils/publication';
import { assetUrl } from '../../utils/assetUrl';
import { lockPageScroll } from '../../utils/scrollPosition';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { fadeUp, motionTokens } from '../../config/motion';
import { HomePhoto } from '../common/HomePhoto';
import { StaggerReveal } from '../common/StaggerReveal';
import { IconButton } from './Buttons';
import { LightboxImage } from './LightboxImage';
export function WeddingGallery({ images: sourceImages }: {
    images: HomeImage[];
}) {
    const { t } = useLanguage();
    const images = uniqueApprovedImages(sourceImages);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [closing, setClosing] = useState(false);
    const [previousSrc, setPreviousSrc] = useState<string | null>(null);
    const loadedSrc = useRef<string | null>(null);
    const reduced = useReducedMotionPreference();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const titleId = useId();
    const captionId = useId();
    const selected = activeIndex === null ? undefined : images[activeIndex];
    const open = Boolean(selected);
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        if (!open) {
            if (dialog.open)
                dialog.close();
            return;
        }
        dialog.showModal();
        const unlock = lockPageScroll();
        return () => {
            unlock();
            if (dialog.open)
                dialog.close();
            triggerRef.current?.focus({ preventScroll: true });
        };
    }, [open]);
    const jump = (index: number) => {
        if (closing)
            return;
        setPreviousSrc(reduced ? null : loadedSrc.current);
        setActiveIndex(index);
    };
    const move = (offset: number) => jump(((activeIndex ?? 0) + offset + images.length) % images.length);
    const close = () => {
        if (reduced) {
            setActiveIndex(null);
            setClosing(false);
        }
        else
            setClosing(true);
    };
    if (!images.length)
        return null;
    return <>{""}<StaggerReveal className="wedding-gallery-grid">{""}{t(images.map((image, index) => <motion.figure key={image.src} variants={reduced ? undefined : fadeUp} className={image.width > image.height ? 'gallery-landscape' : 'gallery-portrait'}>{""}<button type="button" className="gallery-thumbnail" style={{ aspectRatio: `${image.width} / ${image.height}` }} aria-label={t(`View photograph: ${image.alt}`)} aria-haspopup="dialog" onClick={event => {
                triggerRef.current = event.currentTarget;
                setPreviousSrc(null);
                loadedSrc.current = null;
                setClosing(false);
                setActiveIndex(index);
            }}>{""}<HomePhoto image={image}/>{""}<span className="gallery-expand" aria-hidden="true"><Expand size={18}/></span>{""}</button>{""}{t(image.credit && <figcaption>{t(image.credit)}</figcaption>)}{""}</motion.figure>))}{""}</StaggerReveal>{""}<motion.dialog ref={dialogRef} className="gallery-dialog" aria-labelledby={titleId} aria-describedby={captionId} data-closing={closing} initial={false} animate={reduced ? { opacity: 1, scale: 1 } : closing ? { opacity: 0, scale: 0.995 } : { opacity: open ? 1 : 0.6, scale: open ? 1 : 0.995 }} transition={{ duration: reduced ? 0 : closing ? motionTokens.duration.fast : motionTokens.duration.control, ease: motionTokens.ease }} onAnimationComplete={() => { if (closing) {
        setActiveIndex(null);
        setClosing(false);
    } }} onCancel={event => { event.preventDefault(); close(); }} onClose={() => { if (!dialogRef.current?.open) {
        setActiveIndex(null);
        setClosing(false);
    } }} onClick={event => { if (event.target === event.currentTarget)
        close(); }} onKeyDown={event => {
            if (event.key === 'Tab') {
                const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
                const first = controls[0], last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last?.focus();
                }
                else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first?.focus();
                }
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                move(1);
            }
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                move(-1);
            }
            if (event.key === 'Home') {
                event.preventDefault();
                jump(0);
            }
            if (event.key === 'End') {
                event.preventDefault();
                jump(images.length - 1);
            }
        }}>{""}<header className="gallery-dialog-header"><h2 id={titleId}>{t("Wedding gallery")}</h2><IconButton label={t("Close gallery")} autoFocus onClick={close}><X size={20}/></IconButton></header>{""}{t(selected && <div className="gallery-dialog-image" style={previousSrc && !reduced ? { backgroundImage: `url(${JSON.stringify(assetUrl(previousSrc))})` } : undefined}>{""}<LightboxImage key={selected.src} image={selected} onLoaded={src => { loadedSrc.current = src; }} onRevealed={() => setPreviousSrc(null)}/>{""}</div>)}{""}<footer className="gallery-dialog-footer">{""}<div id={captionId} aria-live="polite" aria-atomic="true"><p>{t(selected?.alt)}</p>{t(selected?.credit && <p>{t(selected.credit)}</p>)}<p>{t((activeIndex ?? 0) + 1)}{t(" / ")}{t(images.length)}</p></div>{""}{t(images.length > 1 && <div className="flex gap-2"><IconButton label={t("Previous photograph")} onClick={() => move(-1)}><ChevronLeft size={20}/></IconButton><IconButton label={t("Next photograph")} onClick={() => move(1)}><ChevronRight size={20}/></IconButton></div>)}{""}</footer>{""}</motion.dialog>{""}</>;
}

