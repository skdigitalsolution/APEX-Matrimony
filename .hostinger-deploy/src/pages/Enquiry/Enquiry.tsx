import { enquiryPageContent } from '../../data/pages'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { biodataDefaults, biodataFields, biodataSchema, biodataSections, stepTitles, today, type BiodataValues } from '../../data/biodata'
import { CASTE_OPTIONS, getSubCastesForCaste } from '../../data/castes'
import { clientConfig } from '../../config/client'
import { usePageMeta } from '../../hooks/usePageMeta'
import { Container } from '../../components/ui/Container'
import { SearchableSelect } from '../../components/ui/SearchableSelect'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { entranceTransition } from '../../config/motion'
import { submitBiodata } from '../../utils/submitBiodata'
import { prepareKundli, kundliErrors, type KundliUpload } from '../../utils/kundli'
import { KundliUploadField } from './KundliUploadField'
import './enquiry.css'

type ValidationIssue = { field: string; message: string }

function uniqueValidationIssues(issues: { path: PropertyKey[]; message: string }[]): ValidationIssue[] {
  const byField = new Map<string, ValidationIssue>()
  for (const issue of issues) {
    const field = issue.path.map(String).join('.')
    if (!field) continue
    const current = byField.get(field)
    if (!current || issue.message === 'This field is required.') byField.set(field, { field, message: issue.message })
  }
  return [...byField.values()]
}

export default function Enquiry() {
  const { language, t } = useLanguage()
  const navigate = useNavigate()
  const reduced = useReducedMotionPreference()
  const [step, setStep] = useState(0)
  const [review, setReview] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [kundli, setKundli] = useState<KundliUpload | null>(null)
  const [kundliLoading, setKundliLoading] = useState(false)
  const [kundliError, setKundliError] = useState('')
  const kundliGeneration = useRef(0)
  const [exportError, setExportError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submittedSignature, setSubmittedSignature] = useState('')
  const submissionLock = useRef(false)
  const submissionAttempt = useRef<{ signature: string; id: string; pdf: { blob: Blob; filename: string } } | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const resetDialog = useRef<HTMLDialogElement>(null)
  const resetTrigger = useRef<HTMLButtonElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const photoGeneration = useRef(0)
  const { register, control, trigger, handleSubmit, reset, getValues, setValue, setError, clearErrors, formState: { errors } } = useForm<BiodataValues>({ resolver: zodResolver(biodataSchema), defaultValues: biodataDefaults, shouldUnregister: false, mode: 'onTouched', reValidateMode: 'onChange' })
  const values = { ...biodataDefaults, ...useWatch({ control }) } as BiodataValues
  const signature = JSON.stringify([values, photo, language, kundli?.id ?? null])
  const emailReady = submittedSignature === signature
  usePageMeta(enquiryPageContent.meta)
  const focusHeading = () => requestAnimationFrame(() => titleRef.current?.focus())
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([])
  function focusInvalid(field: string) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const input = document.querySelector<HTMLElement>(`[name="${field}"], #biodata-${field}`)
      input?.focus({ preventScroll: true })
      input?.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
    }))
  }
  async function next() {
    if (kundliLoading) return
    setValidationIssues([])
    if (step === 6) {
      const result = biodataSchema.safeParse(getValues())
      if (!result.success) {
        clearErrors()
        const issues = uniqueValidationIssues(result.error.issues)
        issues.forEach(issue => setError(issue.field, { type: 'validation', message: issue.message }))
        setValidationIssues(issues)
        const first = issues[0].field
        const invalidStep = biodataFields.findIndex(fields => fields.some(field => field.name === first))
        setStep(invalidStep < 0 ? 6 : invalidStep)
        focusInvalid(first)
        return
      }
      clearErrors()
      setReview(true)
      focusHeading()
      return
    }
    const names = biodataFields[step].filter(field => !field.when || field.when(values)).map(field => field.name)
    if (!await trigger(names, { shouldFocus: true })) {
      const result = biodataSchema.safeParse(getValues())
      if (!result.success) {
        const issues = uniqueValidationIssues(result.error.issues.filter(issue => names.includes(String(issue.path[0]))))
        setValidationIssues(issues)
        if (issues[0]) focusInvalid(issues[0].field)
      }
      return
    }
    setStep(step + 1)
    focusHeading()
  }
  async function choosePhoto(file?: File) {
    const generation = ++photoGeneration.current
    setPhotoError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setPhotoError('Choose a JPEG, PNG or WebP image.'); return }
    if (file.size > 3 * 1024 * 1024 || file.size === 0) { setPhotoError('Choose an image smaller than 3 MB.'); return }
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      if (image.width > 6000 || image.height > 6000 || !image.width || !image.height) throw Error('dimensions')
      const scale = Math.min(1, 1200 / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale)
      const context = canvas.getContext('2d')
      if (!context) throw Error('canvas')
      context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      if (generation === photoGeneration.current) setPhoto(canvas.toDataURL('image/jpeg', 0.88))
    } catch { if (generation === photoGeneration.current) setPhotoError('This image could not be read. Choose a valid image up to 6000 pixels per side.') }
    finally { URL.revokeObjectURL(url); if (photoInput.current) photoInput.current.value = '' }
  }
  async function chooseKundli(file: File) {
    const generation = ++kundliGeneration.current
    setKundliLoading(true); setKundliError('')
    try {
      const upload = await prepareKundli(file)
      if (generation === kundliGeneration.current) {
        submissionAttempt.current = null
        setKundli(upload)
      }
    } catch (error) {
      if (generation === kundliGeneration.current) setKundliError(error instanceof Error ? error.message : kundliErrors.invalid)
    } finally {
      if (generation === kundliGeneration.current) setKundliLoading(false)
    }
  }
  function removeKundli() {
    kundliGeneration.current++
    submissionAttempt.current = null
    setKundli(null); setKundliError(''); setKundliLoading(false)
  }
  async function submitEmail() {
    if (submissionLock.current || busy || kundliLoading || emailReady || !getValues('sharingConsent') || !clientConfig.email) return
    submissionLock.current = true
    setBusy(true); setExportError('')
    try {
      await handleSubmit(async data => {
        const { createBiodataPdf, saveBiodataPdf } = await import('../../utils/biodataPdf')
        const currentSignature = JSON.stringify([data, photo, language, kundli?.id ?? null])
        if (submissionAttempt.current?.signature !== currentSignature) {
          submissionAttempt.current = { signature: currentSignature, id: crypto.randomUUID(), pdf: await createBiodataPdf(data, photo, language, t, kundli) }
        }
        const attempt = submissionAttempt.current
        await submitBiodata(data, attempt.pdf.blob, language, attempt.id, t)
        setSubmittedSignature(currentSignature)
        try { saveBiodataPdf(attempt.pdf) } catch { /* Email was accepted even if the local download fails. */ }
        clear()
        navigate('/thank-you', { replace: true, state: { submissionAccepted: true } })
      }, invalid => {
        const firstStep = biodataFields.findIndex(fields => fields.some(field => invalid[field.name]))
        setReview(false); setStep(firstStep < 0 ? 6 : firstStep); focusHeading()
      })()
    } catch (error) {
      setExportError(error instanceof Error && error.message === 'The combined PDF is too large. Please choose a smaller Kundli file.' ? error.message : 'Your enquiry could not be submitted. Please try again. Your information is still available in this form.')
    }
    finally { submissionLock.current = false; setBusy(false) }
  }
  const sections = review ? biodataSections(values, t, language) : []
  const enquiryEmail = clientConfig.email
  function clear() {
    photoGeneration.current++
    removeKundli()
    submissionAttempt.current = null
    setSubmittedSignature(''); setValidationIssues([]); reset(biodataDefaults); setPhoto(null); setPhotoError(''); setExportError(''); setReview(false); setStep(0); setResetOpen(false)
    if (photoInput.current) photoInput.current.value = ''
    resetDialog.current?.close(); focusHeading()
  }
  const visibleValidationIssues = validationIssues.filter(issue => errors[issue.field])
  return <>
    <header className="enquiry-banner"><h1>{t('Matrimonial Enquiry')}</h1></header>
    <section className="enquiry-editorial"><Container><div className="enquiry-layout"><aside className="enquiry-sidebar" aria-label={t('Enquiry progress')}><div className="enquiry-sidebar-photo" aria-hidden="true" /><ol>{stepTitles.map((title, index) => <li key={title} className={index < step ? 'complete' : ''} aria-current={step === index ? 'step' : undefined}><span className="enquiry-step-number">{index < step ? <Check size={17} aria-hidden="true" /> : index + 1}</span><span>{t(title)}</span></li>)}</ol></aside><motion.div className="biodata-shell" initial={reduced ? false : { opacity: .9, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={entranceTransition}>
      <p className="biodata-privacy">{t('Prepare your biodata on this device. On submission, your PDF and enquiry details are sent by email to Apex Bhagya. Optional sensitive details may be left blank.')}</p>
      <ol className="biodata-progress" aria-label={t('Enquiry progress')}>
        {stepTitles.map((title, index) => <li key={title} className={index < step ? 'complete' : ''} aria-current={step === index ? 'step' : undefined}><span aria-hidden="true">{index + 1}</span><span>{t(title)}</span></li>)}
      </ol>
      <div className="enquiry-mobile-progress" role="progressbar" aria-label={t('Enquiry progress')} aria-valuemin={1} aria-valuemax={7} aria-valuenow={step + 1}><span style={{ width: `${(step + 1) / 7 * 100}%` }} /></div>
      <form className="biodata-form" noValidate onSubmit={event => { event.preventDefault(); void next() }} aria-label={t('Matrimonial biodata form')}>
        <div className="biodata-step-heading"><p className="eyebrow">{t('Step')} {step + 1} / 7</p><h2 ref={titleRef} tabIndex={-1}>{t(review ? 'Complete biodata preview' : stepTitles[step])}</h2></div>
        {!review && validationIssues.length > 0 && <ul className="biodata-validation-summary" aria-live="polite" aria-hidden={visibleValidationIssues.length === 0} style={{ visibility: visibleValidationIssues.length ? 'visible' : 'hidden' }}>{validationIssues.map(issue => <li key={issue.field} aria-hidden={!errors[issue.field]} style={{ visibility: errors[issue.field] ? 'visible' : 'hidden' }}>{t(biodataFields.flat().find(field => field.name === issue.field)?.label ?? 'Photo and declaration')}: {t(String(errors[issue.field]?.message ?? issue.message))}</li>)}</ul>}
        {!review ? <motion.div key={step} initial={reduced ? false : { opacity: 0.9, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
          {step === 3 && <p className="mb-6 text-secondary">{t('Enter only details you already know. This website does not calculate horoscope information. You may write Unknown or Not applicable in optional text fields.')}</p>}
          {step === 6 && <div className="photo-selection"><label htmlFor="biodata-photo">{t('Photograph')} {t('(optional)')}</label><p id="photo-hint">{t('JPEG, PNG or WebP, up to 3 MB. Included in your preview and submitted PDF. Maximum 6000 pixels per side.')}</p><input ref={photoInput} id="biodata-photo" className="sr-only" tabIndex={-1} type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-hint photo-error" onChange={event => void choosePhoto(event.target.files?.[0])} />{!photo && <button type="button" className="button button-outline mt-4" aria-describedby="photo-hint photo-error" onClick={() => photoInput.current?.click()}>{t('Choose photograph')}</button>}{photo && <><img className="applicant-photo" src={photo} alt={t('Selected applicant photograph')} /><div className="flex flex-wrap gap-3"><button type="button" className="button button-outline" onClick={() => photoInput.current?.click()}>{t('Replace photograph')}</button><button type="button" className="button button-outline" onClick={() => { photoGeneration.current++; setPhoto(null); setPhotoError(''); if (photoInput.current) photoInput.current.value = '' }}>{t('Remove photograph')}</button></div></>}<p id="photo-error" role={photoError ? 'alert' : undefined}>{t(photoError)}</p></div>}
          {step === 6 && <KundliUploadField upload={kundli} loading={kundliLoading} error={kundliError} onChoose={file => void chooseKundli(file)} onRemove={removeKundli} />}
          <div className="biodata-field-grid">
            {step === 2 && <label className="biodata-checkbox full"><input type="checkbox" {...register('birthTimeUnknown')} />{t('Birth Time Unknown')}</label>}
            {biodataFields[step].filter(field => !field.when || field.when(values)).map(field => {
              if (field.name === 'heightInches') return null
              if (field.name === 'casteId') {
                const previousIssue = validationIssues.find(issue => issue.field === 'casteId')
                return <div key="casteId" className="form-field">
                  <label htmlFor="biodata-casteId">{t('Caste')} <span>{t('(required)')}</span></label>
                  <SearchableSelect
                    id="biodata-casteId"
                    name="casteId"
                    value={String(values.casteId ?? '')}
                    options={CASTE_OPTIONS}
                    language={language}
                    placeholder={t('Select Caste')}
                    searchPlaceholder={t('Search caste…')}
                    emptyLabel={t('No matching options')}
                    invalid={Boolean(errors.casteId)}
                    describedBy={errors.casteId ? 'biodata-casteId-error' : undefined}
                    onChange={nextCasteId => {
                      const prevCasteId = String(getValues('casteId') ?? '')
                      setValue('casteId', nextCasteId, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
                      if (nextCasteId !== 'other') {
                        setValue('casteOther', '', { shouldValidate: false, shouldDirty: true })
                      }
                      if (prevCasteId !== nextCasteId) {
                        setValue('subCasteId', nextCasteId === 'other' ? 'other' : '', { shouldValidate: nextCasteId === 'other', shouldDirty: true })
                        setValue('subCasteOther', '', { shouldValidate: false, shouldDirty: true })
                        clearErrors(['subCasteId', 'subCasteOther'])
                      }
                    }}
                    onBlur={() => { void trigger('casteId') }}
                  />
                  {(errors.casteId || previousIssue) && <p id="biodata-casteId-error" role={errors.casteId ? 'alert' : undefined} aria-hidden={!errors.casteId} style={{ visibility: errors.casteId ? 'visible' : 'hidden' }} className="biodata-error">{t(String(errors.casteId?.message ?? previousIssue?.message ?? 'Please check this field.'))}</p>}
                </div>
              }
              if (field.name === 'subCasteId') {
                const casteId = String(values.casteId ?? '').trim()
                const subCastes = getSubCastesForCaste(casteId)
                const previousIssue = validationIssues.find(issue => issue.field === 'subCasteId')
                return <div key="subCasteId" className="form-field">
                  <label htmlFor="biodata-subCasteId">{t('Sub-Caste')} <span>{t('(required)')}</span></label>
                  <SearchableSelect
                    id="biodata-subCasteId"
                    name="subCasteId"
                    value={String(values.subCasteId ?? '')}
                    options={subCastes}
                    language={language}
                    disabled={!casteId}
                    disabledPlaceholder={t('Select Caste first')}
                    placeholder={t('Select Sub-Caste')}
                    searchPlaceholder={t('Search sub-caste…')}
                    emptyLabel={t('No matching options')}
                    invalid={Boolean(errors.subCasteId)}
                    describedBy={errors.subCasteId ? 'biodata-subCasteId-error' : undefined}
                    onChange={nextSubCasteId => {
                      setValue('subCasteId', nextSubCasteId, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
                      if (nextSubCasteId !== 'other') {
                        setValue('subCasteOther', '', { shouldValidate: false, shouldDirty: true })
                      }
                    }}
                    onBlur={() => { if (casteId) void trigger('subCasteId') }}
                  />
                  {(errors.subCasteId || previousIssue) && <p id="biodata-subCasteId-error" role={errors.subCasteId ? 'alert' : undefined} aria-hidden={!errors.subCasteId} style={{ visibility: errors.subCasteId ? 'visible' : 'hidden' }} className="biodata-error">{t(String(errors.subCasteId?.message ?? previousIssue?.message ?? 'Please check this field.'))}</p>}
                </div>
              }
              if (field.name === 'heightFeet') {
                const inchesField = biodataFields[step].find(item => item.name === 'heightInches')
                const heightError = errors.heightFeet ?? errors.heightInches
                const previousHeightIssue = validationIssues.find(issue => issue.field === 'heightFeet' || issue.field === 'heightInches')
                return <div key="height" className="form-field">
                  <label htmlFor="biodata-heightFeet">{t('Height')} <span>{t('(optional)')}</span></label>
                  <div className="grid grid-cols-2 gap-3">
                    <select {...register('heightFeet')} id="biodata-heightFeet" aria-label={t('Height (Feet)')} aria-invalid={errors.heightFeet ? true : undefined} aria-describedby={heightError ? 'biodata-height-error' : undefined} className="form-control">
                      <option value="">{t('Feet')}</option>
                      {field.options?.map(option => <option key={option} value={option}>{t(option)}</option>)}
                    </select>
                    <select {...register('heightInches')} id="biodata-heightInches" aria-label={t('Height (Inches)')} aria-invalid={errors.heightInches ? true : undefined} aria-describedby={heightError ? 'biodata-height-error' : undefined} className="form-control">
                      <option value="">{t('Inches')}</option>
                      {inchesField?.options?.map(option => <option key={option} value={option}>{t(option)}</option>)}
                    </select>
                  </div>
                  {(heightError || previousHeightIssue) && <p id="biodata-height-error" role={heightError ? 'alert' : undefined} aria-hidden={!heightError} style={{ visibility: heightError ? 'visible' : 'hidden' }} className="biodata-error">{t(String(heightError?.message ?? previousHeightIssue?.message ?? 'Please check this field.'))}</p>}
                </div>
              }
              const id = `biodata-${field.name}`
              const previousIssue = validationIssues.find(issue => issue.field === field.name)
              const shared = { ...register(field.name), id, required: field.required, 'aria-invalid': errors[field.name] ? true as const : undefined, 'aria-describedby': [errors[field.name] ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined }
              return <div key={field.name} className={`form-field ${field.type === 'textarea' ? 'full' : ''}`}>
                <label htmlFor={id}>{t(field.label)} <span>{t(field.required ? '(required)' : '(optional)')}</span></label>
                {field.type === 'select' ? <select {...shared} className="form-control"><option value="">{t('Select an option')}</option>{field.options?.map(option => <option key={option} value={option}>{t(option)}</option>)}</select>
                  : field.type === 'textarea' ? <textarea {...shared} className="form-control" rows={field.max === 400 ? 2 : 3} maxLength={field.max ?? 1200} />
                  : <input {...shared} className="form-control" type={field.type ?? 'text'} maxLength={field.type === 'tel' ? 30 : 200} max={field.name === 'dob' || field.name === 'declarationDate' ? today() : undefined} autoComplete={field.name === 'fullName' ? 'name' : field.name === 'mobile' ? 'tel' : field.name === 'email' ? 'email' : 'off'} />}
                {(errors[field.name] || previousIssue) && <p id={`${id}-error`} role={errors[field.name] ? 'alert' : undefined} aria-hidden={!errors[field.name]} style={{ visibility: errors[field.name] ? 'visible' : 'hidden' }} className="biodata-error">{t(String(errors[field.name]?.message ?? previousIssue?.message ?? 'Please check this field.'))}</p>}
              </div>
            })}
          </div>
          {step === 6 && <div className="mt-8"><label className="biodata-checkbox"><input type="checkbox" {...register('declaration')} aria-invalid={errors.declaration ? true : undefined} aria-describedby="declaration-error" />{t('I declare that the information provided is true and accurate to the best of my knowledge.')} {t('(required)')}</label>{errors.declaration && <p id="declaration-error" role="alert" className="biodata-error">{t('Please accept the declaration.')}</p>}</div>}
        </motion.div> : <div className="biodata-preview">
          {kundli && <section className="kundli-review"><h3>{t('Upload Kundli / Horoscope')}</h3>{kundli.preview && <img className="kundli-review-image" src={kundli.preview} alt={t('Selected Kundli preview')} />}<p className="kundli-filename">{kundli.name}</p><p>{t('Your Kundli will be appended after the biodata pages.')}</p></section>}
          {photo && <img className="applicant-photo" src={photo} alt={t('Selected applicant photograph')} />}
          {sections.map((section, index) => <section key={index}><div className="biodata-preview-title"><h3>{section.title}</h3><button type="button" className="text-link" disabled={busy} onClick={() => { setReview(false); setStep(index); focusHeading() }}>{t('Edit')}<span className="sr-only"> {section.title}</span></button></div><dl>{section.rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></section>)}
          <p className="mt-6">{t('I declare that the information provided is true and accurate to the best of my knowledge.')}</p>
          <p className="mt-6 text-secondary">{t('Submit emails your biodata PDF automatically to Apex Bhagya and downloads a copy for you.')}</p>
          <label className="biodata-checkbox mt-6"><input type="checkbox" {...register('sharingConsent')} disabled={busy} />{language === 'mr' ? 'तपासणीनंतर माझी सर्व नोंदवलेली माहिती आणि माहितीपत्रकाची पीडीएफ ईमेलद्वारे एपेक्स भाग्यला पाठवण्यास मी संमती देत आहे.' : 'I consent to emailing all my entered details and my biodata PDF to Apex Bhagya after reviewing them.'}</label>
          <div className="mt-6 flex flex-wrap gap-4"><button type="button" className="button button-primary" disabled={busy || emailReady || !values.sharingConsent || !enquiryEmail} onClick={() => void submitEmail()}>{t(busy ? 'Submitting…' : 'Submit')}</button></div>
          {enquiryEmail && <p className="mt-3 text-sm">{t('Enquiry email')}: <a className="text-link" href={`mailto:${enquiryEmail}`}>{enquiryEmail}</a></p>}
          {emailReady && <p className="mt-3 text-sm" role="status">{t('Enquiry submitted. Your PDF has been downloaded and accepted for email delivery.')}</p>}
          <p role={exportError ? 'alert' : undefined} className="biodata-error mt-4">{t(exportError)}</p>
        </div>}
        <div className="biodata-actions"><button type="button" className="button button-outline" disabled={step === 0 && !review || busy} onClick={() => { setValidationIssues([]); if (review) setReview(false); else setStep(step - 1); focusHeading() }}><ArrowLeft size={18} aria-hidden="true" />{t('Previous')}</button>{!review && <button className="button button-primary" type="submit" disabled={kundliLoading} onPointerDown={event => event.preventDefault()}>{t(step === 6 ? 'Review biodata' : 'Next')}<ArrowRight size={18} aria-hidden="true" /></button>}<button ref={resetTrigger} type="button" className="text-link reset-action" disabled={busy} onClick={() => { setResetOpen(true); resetDialog.current?.showModal() }}>{t('Reset form')}</button></div>
      </form>
      <dialog ref={resetDialog} className="reset-dialog" aria-labelledby="reset-title" onCancel={() => setResetOpen(false)} onClose={() => { setResetOpen(false); resetTrigger.current?.focus() }}>
        {resetOpen && <><h2 id="reset-title">{t('Clear this biodata?')}</h2><p>{t('All entered information and the temporary photograph will be removed. This cannot be undone.')}</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" className="button button-outline" autoFocus onClick={() => resetDialog.current?.close()}>{t('Keep editing')}</button><button type="button" className="button button-primary" onClick={clear}>{t('Clear all information')}</button></div></>}
      </dialog>
    </motion.div></div></Container></section>
  </>
}
