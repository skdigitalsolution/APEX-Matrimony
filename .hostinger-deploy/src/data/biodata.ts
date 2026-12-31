import { z } from 'zod'
import type { Language } from '../i18n/context'
import { indianMobile } from '../utils/enquiry'
import { CASTE_OPTIONS, formatCasteLabel, formatSubCasteLabel, getSubCastesForCaste } from './castes'

export type FieldDefinition = { name: string; label: string; type?: 'text' | 'tel' | 'email' | 'date' | 'time' | 'number' | 'textarea' | 'select' | 'caste' | 'subCaste'; required?: boolean; options?: string[]; when?: (values: Record<string, string | boolean>) => boolean; max?: number }
export const stepTitles = ['Basic information', 'Marital status', 'Personal information', 'Horoscope details', 'Occupation and residence', 'Family and expectations', 'Photo and declaration']
const optionalChoices = ['Unknown', 'Not applicable']
const hasPriorMarriage = (v: Record<string, string | boolean>) => ['Divorced', 'Widowed'].includes(String(v.maritalStatus))
export const biodataFields: FieldDefinition[][] = [
  [
    { name: 'fullName', label: 'Full Name', required: true },
    { name: 'applicant', label: 'Bride or Groom', type: 'select', options: ['Bride', 'Groom'], required: true },
    { name: 'casteId', label: 'Caste', type: 'caste', required: true },
    { name: 'casteOther', label: 'Specify Caste', required: true, when: v => v.casteId === 'other', max: 100 },
    { name: 'subCasteId', label: 'Sub-Caste', type: 'subCaste', required: true },
    { name: 'subCasteOther', label: 'Specify Sub-Caste', required: true, when: v => v.subCasteId === 'other', max: 100 },
    { name: 'location', label: 'Location', required: true },
    { name: 'mobile', label: 'Mobile Number', type: 'tel', required: true },
    { name: 'email', label: 'Email ID', type: 'email' },
  ],
  [
    { name: 'maritalStatus', label: 'Marital status', type: 'select', options: ['First Marriage', 'Divorced', 'Widowed'], required: true },
    { name: 'children', label: 'Children', type: 'select', options: ['Yes', 'No', 'Prefer not to say'], when: hasPriorMarriage },
    { name: 'childrenCount', label: 'Number of children', type: 'number', when: v => hasPriorMarriage(v) && v.children === 'Yes' },
    { name: 'custody', label: 'Child custody details', type: 'textarea', when: v => hasPriorMarriage(v) && v.children === 'Yes' },
    { name: 'divorceInformation', label: 'Relevant divorce information', type: 'textarea', when: v => v.maritalStatus === 'Divorced' },
    { name: 'deathYear', label: 'Spouse death year', type: 'number', when: v => v.maritalStatus === 'Widowed' },
    { name: 'deathCause', label: 'Spouse death cause', when: v => v.maritalStatus === 'Widowed' },
  ],
  [
    { name: 'dob', label: 'Date of Birth', type: 'date', required: true },
    { name: 'birthTime', label: 'Birth Time', type: 'time', when: v => !v.birthTimeUnknown },
    { name: 'birthPlace', label: 'Birth Place' },
    { name: 'complexion', label: 'Complexion' },
    { name: 'heightFeet', label: 'Height (Feet)', type: 'select', options: ['4 ft', '5 ft', '6 ft', '7 ft'] },
    { name: 'heightInches', label: 'Height (Inches)', type: 'select', options: ['0 in', '1 in', '2 in', '3 in', '4 in', '5 in', '6 in', '7 in', '8 in', '9 in', '10 in', '11 in'] },
    { name: 'disability', label: 'Physical Disability', type: 'select', options: ['No', 'Yes', 'Prefer not to say'] },
    { name: 'spectacles', label: 'Spectacles', type: 'select', options: ['Yes', 'No', ...optionalChoices] },
    { name: 'diet', label: 'Diet', type: 'select', options: ['Vegetarian', 'Non-Vegetarian', 'Other', ...optionalChoices] },
    { name: 'habits', label: 'Habits or addictions', type: 'textarea' },
  ],
  [
    { name: 'zodiac', label: 'Zodiac Sign', type: 'select', options: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces', ...optionalChoices] },
    { name: 'nakshatra', label: 'Nakshatra', type: 'select', options: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati', ...optionalChoices] },
    { name: 'charan', label: 'Charan', type: 'select', options: ['1', '2', '3', '4', 'Unknown'] },
    { name: 'karan', label: 'Karan', type: 'select', options: ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna', 'Unknown'] },
    { name: 'yoni', label: 'Yoni', type: 'select', options: ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion', 'Unknown'] },
    { name: 'nadi', label: 'Nadi', type: 'select', options: ['Aadi', 'Madhya', 'Antya', ...optionalChoices] },
    { name: 'gana', label: 'Gana', type: 'select', options: ['Dev', 'Manushya', 'Rakshasa', ...optionalChoices] },
    { name: 'varna', label: 'Varna', type: 'select', options: ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', ...optionalChoices] },
    { name: 'mangalDosha', label: 'Mangal Dosha', type: 'select', options: ['Yes', 'No', 'Partial (Saumya)', ...optionalChoices] },
    { name: 'gotra', label: 'Gotra' }, { name: 'kuldev', label: 'Kuldev' }, { name: 'kuldevi', label: 'Kuldevi' },
  ],
  [
    { name: 'education', label: 'Education', type: 'select', options: ['10th / SSC', '12th / HSC', 'Diploma / ITI', 'Graduate (BA / BCom / BSc)', 'Engineering / B.E. / B.Tech', 'Medical (MBBS / BDS / BAMS / BHMS)', 'Post Graduate (MA / MCom / MSc / MBA / MCA / M.Tech)', 'CA / CS / ICWA', 'LLB / LLM', 'PhD / Doctorate', 'Other'] },
    { name: 'occupation', label: 'Occupation type', type: 'select', options: ['Business', 'Employment', 'Other'], required: true },
    { name: 'businessNature', label: 'Nature of business', when: v => v.occupation === 'Business' },
    { name: 'employmentNature', label: 'Nature of employment', when: v => v.occupation === 'Employment' },
    { name: 'designation', label: 'Designation', when: v => v.occupation === 'Employment' },
    { name: 'monthlyIncome', label: 'Monthly Income (INR)', type: 'select', options: ['No income', 'Below ₹25,000', '₹25,000 – ₹50,000', '₹50,000 – ₹1,00,000', '₹1,00,000 – ₹2,00,000', 'Above ₹2,00,000', 'Prefer not to say'] },
    { name: 'occupationDescription', label: 'Occupation description (two lines)', type: 'textarea', max: 400 },
    { name: 'residence', label: 'Residence', type: 'select', options: ['Owned house', 'Rented house', 'Other', 'Prefer not to say'] },
    { name: 'residenceInformation', label: 'Additional residence information' },
    { name: 'residenceDescription', label: 'Residence description (two lines)', type: 'textarea', max: 400 },
  ],
  [
    { name: 'parentsOccupation', label: "Parents' occupation" },
    { name: 'familyInformation', label: 'Family information', type: 'textarea' },
    { name: 'childrenInformation', label: 'Information about children', type: 'textarea', when: v => hasPriorMarriage(v) && v.children === 'Yes' },
    { name: 'familyBackground', label: 'Family background', type: 'textarea' },
    { name: 'expectations', label: 'Partner expectations', type: 'textarea' },
  ],
  [
    { name: 'declarationDate', label: 'Date', type: 'date', required: true },
    { name: 'formFilledBy', label: 'Full Name of Person Filling the Form', required: true },
    { name: 'relationship', label: 'Relationship with Applicant', type: 'select', options: ['Self', 'Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Maternal Uncle', 'Aunt', 'Guardian', 'Relative', 'Other'], required: true },
    { name: 'relationshipOther', label: 'Specify Relationship', required: true, when: v => v.relationship === 'Other' },
  ],
]
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
export function adultDate(value: string) {
  if (!validDate(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const now = new Date()
  const age = now.getFullYear() - year - (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day) ? 1 : 0)
  return age >= 18 && age <= 120
}
const shape: Record<string, z.ZodString | z.ZodBoolean> = {}
for (const field of biodataFields.flat()) shape[field.name] = z.string().max(field.max ?? (field.type === 'textarea' ? 1200 : 200), 'Please shorten this entry.')
shape.birthTimeUnknown = z.boolean()
shape.declaration = z.boolean()
shape.sharingConsent = z.boolean()
export type BiodataValues = Record<string, string | boolean>
export const biodataDefaults: BiodataValues = Object.fromEntries([...biodataFields.flat().map(field => [field.name, '']), ['birthTimeUnknown', false], ['declaration', false], ['sharingConsent', false]])
export const biodataSchema = z.object(shape).superRefine((values, ctx) => {
  const error = (field: string, message: string) => ctx.addIssue({ code: 'custom', path: [field], message })
  for (const field of biodataFields.flat()) {
    if (field.when && !field.when(values)) continue
    const value = String(values[field.name]).trim()
    if (field.required && !value) error(field.name, 'This field is required.')
    if (value && field.options && !field.options.includes(value)) error(field.name, 'Choose an available option.')
  }
  const casteId = String(values.casteId).trim()
  if (casteId && !CASTE_OPTIONS.some(item => item.id === casteId)) error('casteId', 'Choose a caste.')
  if (casteId === 'other' && String(values.casteOther).trim() && String(values.casteOther).trim().length < 2) error('casteOther', 'Enter your caste.')
  const validSubCastes = getSubCastesForCaste(casteId)
  const subCasteId = String(values.subCasteId).trim()
  if (subCasteId && !validSubCastes.some(item => item.id === subCasteId)) error('subCasteId', 'Choose a sub-caste.')
  if (subCasteId === 'other' && String(values.subCasteOther).trim() && String(values.subCasteOther).trim().length < 2) error('subCasteOther', 'Enter your sub-caste.')

  if (String(values.fullName).trim() && String(values.fullName).trim().length < 2) error('fullName', 'Enter your full name, between 2 and 100 characters.')
  if (String(values.fullName).trim().length > 100) error('fullName', 'Enter your full name, between 2 and 100 characters.')
  if (String(values.mobile).trim() && !indianMobile(String(values.mobile))) error('mobile', 'Enter a valid 10-digit Indian mobile number starting with 6–9, optionally prefixed with +91.')
  if (String(values.email).trim() && !z.email().safeParse(String(values.email).trim()).success) error('email', 'Enter a valid email address or leave this field blank.')
  if (String(values.dob).trim() && !adultDate(String(values.dob))) error('dob', 'Applicants must be adults aged 18 or over. Enter a valid date of birth.')
  if (!values.birthTimeUnknown && values.birthTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(values.birthTime))) error('birthTime', 'Enter a valid time or choose Birth Time Unknown.')
  const hasFeet = Boolean(String(values.heightFeet).trim())
  const hasInches = Boolean(String(values.heightInches).trim())
  if (hasFeet && !hasInches) error('heightInches', 'Please select both feet and inches for height.')
  if (!hasFeet && hasInches) error('heightFeet', 'Please select both feet and inches for height.')
  if (hasPriorMarriage(values) && values.children === 'Yes' && values.childrenCount && (!/^\d+$/.test(String(values.childrenCount)) || Number(values.childrenCount) < 1 || Number(values.childrenCount) > 30)) error('childrenCount', 'Enter a whole number between 1 and 30.')
  if (values.maritalStatus === 'Widowed' && values.deathYear && (!/^\d{4}$/.test(String(values.deathYear)) || Number(values.deathYear) < 1900 || Number(values.deathYear) > new Date().getFullYear())) error('deathYear', 'Enter a valid past or current year.')
  if (!values.declaration) error('declaration', 'Please accept the declaration.')
  if (String(values.declarationDate).trim() && (!validDate(String(values.declarationDate)) || String(values.declarationDate) > today())) error('declarationDate', 'Enter a valid date that is not in the future.')
})

export function biodataSections(values: BiodataValues, t: <T>(value: T) => T, language?: Language) {
  const resolvedLanguage: Language = language ?? (String(t('Caste')) === 'जात' ? 'mr' : 'en')
  return biodataFields.map((fields, step) => {
    const rows: { label: string; value: string }[] = []
    for (const field of fields) {
      if (field.when && !field.when(values)) continue
      if (field.name === 'casteOther' || field.name === 'subCasteOther') continue
      if (field.name === 'casteId') {
        rows.push({
          label: t('Caste'),
          value: formatCasteLabel(String(values.casteId ?? '').trim(), String(values.casteOther ?? ''), resolvedLanguage, t),
        })
        continue
      }
      if (field.name === 'subCasteId') {
        rows.push({
          label: t('Sub-Caste'),
          value: formatSubCasteLabel(String(values.casteId ?? '').trim(), String(values.subCasteId ?? '').trim(), String(values.subCasteOther ?? ''), resolvedLanguage, t),
        })
        continue
      }
      if (field.name === 'relationshipOther') continue
      if (field.name === 'formFilledBy') {
        rows.push({ label: t('Form Filled By'), value: String(values.formFilledBy ?? '').trim() || t('Not provided') })
        continue
      }
      if (field.name === 'relationship') {
        const relationship = String(values.relationship ?? '').trim()
        rows.push({ label: t('Relationship'), value: relationship === 'Other' ? String(values.relationshipOther ?? '').trim() || t('Not provided') : relationship ? t(relationship) : t('Not provided') })
        continue
      }
      if (field.name === 'heightInches') continue
      if (field.name === 'heightFeet') {
        const feet = String(values.heightFeet ?? '').trim()
        const inches = String(values.heightInches ?? '').trim()
        rows.push({ label: t('Height'), value: feet && inches ? `${t(feet)} ${t(inches)}` : t('Not provided') })
        continue
      }
      const value = String(values[field.name] ?? '').trim()
      rows.push({ label: t(field.label), value: value ? field.options ? t(value) : value : t('Not provided') })
    }
    if (step === 2 && values.birthTimeUnknown) rows.push({ label: t('Birth Time'), value: t('Unknown') })
    return { title: t(stepTitles[step]), rows }
  })
}

export type BiodataDatabaseRecord = {
  caste_id: string
  sub_caste_id: string
  caste_custom: string | null
  sub_caste_custom: string | null
  values: BiodataValues
}

/** Shapes form state with explicit caste_id and sub_caste_id columns for database persistence. */
export function biodataDatabasePayload(values: BiodataValues): BiodataDatabaseRecord {
  const casteId = String(values.casteId ?? '').trim()
  const subCasteId = String(values.subCasteId ?? '').trim()
  return {
    caste_id: casteId,
    sub_caste_id: subCasteId,
    caste_custom: casteId === 'other' ? String(values.casteOther ?? '').trim() || null : null,
    sub_caste_custom: subCasteId === 'other' ? String(values.subCasteOther ?? '').trim() || null : null,
    values,
  }
}
