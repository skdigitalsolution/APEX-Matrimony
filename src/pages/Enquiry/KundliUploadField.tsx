import { useRef } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { kundliAccept, type KundliUpload } from '../../utils/kundli'

export function KundliUploadField({ upload, loading, error, onChoose, onRemove }: {
  upload: KundliUpload | null
  loading: boolean
  error: string
  onChoose: (file: File) => void
  onRemove: () => void
}) {
  const { t } = useLanguage()
  const input = useRef<HTMLInputElement>(null)
  return <div className="photo-selection kundli-selection" aria-busy={loading}>
    <label htmlFor="biodata-kundli">{t('Upload Kundli / Horoscope')} {t('(optional)')}</label>
    <p id="kundli-hint">{t('Single-page PDF, JPG, JPEG, PNG or WebP, up to 5 MB. Appended to your biodata PDF and emailed only after submission and consent.')}</p>
    <input ref={input} id="biodata-kundli" className="sr-only" tabIndex={-1} type="file" accept={kundliAccept} disabled={loading} aria-invalid={error ? true : undefined} aria-describedby="kundli-hint kundli-error" onChange={event => {
      const file = event.currentTarget.files?.[0]
      event.currentTarget.value = ''
      if (file) onChoose(file)
    }} />
    {upload && <div className="kundli-preview">
      {upload.preview && <img src={upload.preview} alt={t('Selected Kundli preview')} />}
      <p className="kundli-filename">{upload.name}</p>
    </div>}
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" className="button button-outline" disabled={loading} aria-describedby="kundli-hint kundli-error" onClick={() => input.current?.click()}>{t(upload ? 'Replace Kundli' : 'Choose Kundli file')}</button>
      {upload && <button type="button" className="button button-outline" onClick={onRemove}>{t('Remove Kundli')}</button>}
    </div>
    {loading && <p className="mt-3 text-sm" role="status">{t('Checking Kundli file…')}</p>}
    <p id="kundli-error" className="biodata-error" role={error ? 'alert' : undefined}>{t(error)}</p>
  </div>
}
