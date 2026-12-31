import type { Language } from '../i18n/context'

export type CasteOption = {
  id: string
  en: string
  mr: string
}

export type SubCasteOption = {
  id: string
  caste_id: string
  en: string
  mr: string
}

export const CASTE_OPTIONS: CasteOption[] = [
  { id: 'maratha', en: 'Maratha', mr: 'मराठा' },
  { id: 'brahmin', en: 'Brahmin', mr: 'ब्राह्मण' },
  { id: 'kunbi', en: 'Kunbi', mr: 'कुणबी' },
  { id: 'mali', en: 'Mali', mr: 'माळी' },
  { id: 'lingayat', en: 'Lingayat', mr: 'लिंगायत' },
  { id: 'ckp', en: 'CKP (Chandraseniya Kayastha Prabhu)', mr: 'सीकेपी (चांद्रसेनीय कायस्थ प्रभू)' },
  { id: 'sonar', en: 'Sonar', mr: 'सोनार' },
  { id: 'teli', en: 'Teli', mr: 'तेली' },
  { id: 'dhangar', en: 'Dhangar', mr: 'धनगर' },
  { id: 'vanjari', en: 'Vanjari', mr: 'वंजारी' },
  { id: 'shimpi', en: 'Shimpi', mr: 'शिंपी' },
  { id: 'agri', en: 'Agri', mr: 'आगरी' },
  { id: 'koli', en: 'Koli', mr: 'कोळी' },
  { id: 'buddhist', en: 'Buddhist / Nav-Buddha', mr: 'बौद्ध / नवबौद्ध' },
  { id: 'chambhar', en: 'Chambhar', mr: 'चांभार' },
  { id: 'matang', en: 'Matang', mr: 'मातंग' },
  { id: 'jain', en: 'Jain', mr: 'जैन' },
  { id: 'marwari', en: 'Marwari', mr: 'मारवाडी' },
  { id: 'gujarati', en: 'Gujarati', mr: 'गुजराती' },
  { id: 'rajput', en: 'Rajput', mr: 'राजपूत' },
  { id: 'sutar-lohar', en: 'Sutar / Vishwakarma', mr: 'सुतार / विश्वकर्मा' },
  { id: 'nhavi', en: 'Nhavi', mr: 'न्हावी' },
  { id: 'parit', en: 'Parit', mr: 'परीट' },
  { id: 'other', en: 'Other', mr: 'इतर' },
]

export const SUB_CASTE_OPTIONS: SubCasteOption[] = [
  { id: '96-kuli-maratha', caste_id: 'maratha', en: '96 Kuli Maratha', mr: '९६ कुळी मराठा' },
  { id: 'deshmukh-maratha', caste_id: 'maratha', en: 'Deshmukh Maratha', mr: 'देशमुख मराठा' },
  { id: 'patil-maratha', caste_id: 'maratha', en: 'Patil Maratha', mr: 'पाटील मराठा' },
  { id: 'kunbi-maratha', caste_id: 'maratha', en: 'Kunbi Maratha', mr: 'कुणबी मराठा' },
  { id: 'kokani-maratha', caste_id: 'maratha', en: 'Kokani Maratha', mr: 'कोकणी मराठा' },

  { id: 'deshastha', caste_id: 'brahmin', en: 'Deshastha Brahmin', mr: 'देशस्थ ब्राह्मण' },
  { id: 'kokanastha-chitpavan', caste_id: 'brahmin', en: 'Kokanastha (Chitpavan)', mr: 'कोकणस्थ (चित्तपावन)' },
  { id: 'karhade', caste_id: 'brahmin', en: 'Karhade Brahmin', mr: 'कऱ्हाडे ब्राह्मण' },
  { id: 'saraswat', caste_id: 'brahmin', en: 'Saraswat', mr: 'सारस्वत' },
  { id: 'devrukhe', caste_id: 'brahmin', en: 'Devrukhe Brahmin', mr: 'देवरुखे ब्राह्मण' },
  { id: 'gaud-saraswat', caste_id: 'brahmin', en: 'Gaud Saraswat (GSB)', mr: 'गौड सारस्वत' },

  { id: 'tirale-kunbi', caste_id: 'kunbi', en: 'Tirale Kunbi', mr: 'तिरळे कुणबी' },
  { id: 'dhanoje-kunbi', caste_id: 'kunbi', en: 'Dhanoje Kunbi', mr: 'धानोजे कुणबी' },
  { id: 'khaire-kunbi', caste_id: 'kunbi', en: 'Khaire Kunbi', mr: 'खैरे कुणबी' },
  { id: 'zade-kunbi', caste_id: 'kunbi', en: 'Zade Kunbi', mr: 'झाडे कुणबी' },

  { id: 'phulmali', caste_id: 'mali', en: 'Phulmali', mr: 'फुलमाळी' },
  { id: 'sagar-mali', caste_id: 'mali', en: 'Sagar Mali', mr: 'सागर माळी' },
  { id: 'halde-mali', caste_id: 'mali', en: 'Halde Mali', mr: 'हळदे माळी' },
  { id: 'jire-mali', caste_id: 'mali', en: 'Jire Mali', mr: 'जिरे माळी' },

  { id: 'wani-lingayat', caste_id: 'lingayat', en: 'Lingayat Wani', mr: 'लिंगायत वाणी' },
  { id: 'panchamsali', caste_id: 'lingayat', en: 'Panchamsali', mr: 'पंचमसाळी' },
  { id: 'jangam', caste_id: 'lingayat', en: 'Jangam', mr: 'जंगम' },
  { id: 'dikshawant', caste_id: 'lingayat', en: 'Dikshawant', mr: 'दीक्षावंत' },

  { id: 'ckp-general', caste_id: 'ckp', en: 'Chandraseniya Kayastha Prabhu', mr: 'चांद्रसेनीय कायस्थ प्रभू' },

  { id: 'daivadnya-sonar', caste_id: 'sonar', en: 'Daivadnya Sonar', mr: 'दैवज्ञ सोनार' },
  { id: 'ahir-sonar', caste_id: 'sonar', en: 'Ahir Sonar', mr: 'अहिर सोनार' },
  { id: 'lad-sonar', caste_id: 'sonar', en: 'Lad Sonar', mr: 'लाड सोनार' },
  { id: 'malvi-sonar', caste_id: 'sonar', en: 'Malvi Sonar', mr: 'माळवी सोनार' },

  { id: 'tilvan-teli', caste_id: 'teli', en: 'Tilvan Teli', mr: 'तिळवण तेली' },
  { id: 'ekbaile-teli', caste_id: 'teli', en: 'Ekbaile Teli', mr: 'एकबैले तेली' },
  { id: 'dobaile-teli', caste_id: 'teli', en: 'Dobaile Teli', mr: 'दोबैले तेली' },

  { id: 'hatkar', caste_id: 'dhangar', en: 'Hatkar', mr: 'हटकर' },
  { id: 'khutekar', caste_id: 'dhangar', en: 'Khutekar', mr: 'खुटेकर' },
  { id: 'ahir-dhangar', caste_id: 'dhangar', en: 'Ahir Dhangar', mr: 'अहिर धनगर' },

  { id: 'ladjin-vanjari', caste_id: 'vanjari', en: 'Ladjin Vanjari', mr: 'लाडजिन वंजारी' },
  { id: 'bhusare-vanjari', caste_id: 'vanjari', en: 'Bhusare Vanjari', mr: 'भुसारे वंजारी' },

  { id: 'namdev-shimpi', caste_id: 'shimpi', en: 'Namdev Shimpi', mr: 'नामदेव शिंपी' },
  { id: 'bhavsar-shimpi', caste_id: 'shimpi', en: 'Bhavsar Shimpi', mr: 'भावसार शिंपी' },

  { id: 'shuddha-agri', caste_id: 'agri', en: 'Shuddha Agri', mr: 'शुद्ध आगरी' },
  { id: 'das-agri', caste_id: 'agri', en: 'Das Agri', mr: 'दास आगरी' },

  { id: 'son-koli', caste_id: 'koli', en: 'Son Koli', mr: 'सोन कोळी' },
  { id: 'mahadev-koli', caste_id: 'koli', en: 'Mahadev Koli', mr: 'महादेव कोळी' },
  { id: 'malhar-koli', caste_id: 'koli', en: 'Malhar Koli', mr: 'मल्हार कोळी' },

  { id: 'mahar-buddhist', caste_id: 'buddhist', en: 'Mahar / Buddhist', mr: 'महार / बौद्ध' },
  { id: 'nav-buddha', caste_id: 'buddhist', en: 'Nav-Buddha', mr: 'नवबौद्ध' },

  { id: 'harale-chambhar', caste_id: 'chambhar', en: 'Harale Chambhar', mr: 'हरळे चांभार' },
  { id: 'dhor-chambhar', caste_id: 'chambhar', en: 'Dhor', mr: 'ढोर' },

  { id: 'mang-matang', caste_id: 'matang', en: 'Mang / Matang', mr: 'मांग / मातंग' },

  { id: 'digambar-jain', caste_id: 'jain', en: 'Digambar Jain', mr: 'दिगंबर जैन' },
  { id: 'shwetambar-jain', caste_id: 'jain', en: 'Shwetambar Jain', mr: 'श्वेतांबर जैन' },
  { id: 'saitwal-jain', caste_id: 'jain', en: 'Saitwal Jain', mr: 'सैतवाळ जैन' },
  { id: 'chaturth-jain', caste_id: 'jain', en: 'Chaturth Jain', mr: 'चतुर्थ जैन' },

  { id: 'maheshwari', caste_id: 'marwari', en: 'Maheshwari', mr: 'माहेश्वरी' },
  { id: 'agarwal', caste_id: 'marwari', en: 'Agarwal', mr: 'अग्रवाल' },
  { id: 'khandelwal', caste_id: 'marwari', en: 'Khandelwal', mr: 'खंडेलवाल' },

  { id: 'patel', caste_id: 'gujarati', en: 'Patel', mr: 'पटेल' },
  { id: 'lohana', caste_id: 'gujarati', en: 'Lohana', mr: 'लोहाणा' },
  { id: 'vaishnav-bania', caste_id: 'gujarati', en: 'Vaishnav Bania', mr: 'वैष्णव वाणी' },

  { id: 'maharashtra-rajput', caste_id: 'rajput', en: 'Maharashtra Rajput', mr: 'महाराष्ट्र राजपूत' },
  { id: 'suryavanshi', caste_id: 'rajput', en: 'Suryavanshi', mr: 'सूर्यवंशी' },

  { id: 'panchal', caste_id: 'sutar-lohar', en: 'Panchal', mr: 'पांचाळ' },
  { id: 'sutar', caste_id: 'sutar-lohar', en: 'Sutar', mr: 'सुतार' },

  { id: 'maharashtra-nhavi', caste_id: 'nhavi', en: 'Maharashtra Nhavi', mr: 'महाराष्ट्र न्हावी' },
  { id: 'maharashtra-parit', caste_id: 'parit', en: 'Maharashtra Parit', mr: 'महाराष्ट्र परीट' },
]

const OTHER_SUB_CASTE: Omit<SubCasteOption, 'caste_id'> = { id: 'other', en: 'Other', mr: 'इतर' }

/** Returns sub-caste options belonging to the selected caste_id, always ending with Other. */
export function getSubCastesForCaste(casteId: string): SubCasteOption[] {
  if (!casteId || !CASTE_OPTIONS.some(item => item.id === casteId)) return []
  const matched = SUB_CASTE_OPTIONS.filter(item => item.caste_id === casteId)
  return [...matched, { ...OTHER_SUB_CASTE, caste_id: casteId }]
}

export function formatCasteLabel(casteId: string, customValue: string, language: Language, t: <T>(value: T) => T): string {
  if (!casteId) return t('Not provided')
  if (casteId === 'other') {
    const custom = customValue.trim()
    return custom ? `${t('Other')}: ${custom}` : t('Other')
  }
  const match = CASTE_OPTIONS.find(item => item.id === casteId)
  return match ? match[language] : t('Not provided')
}

export function formatSubCasteLabel(casteId: string, subCasteId: string, customValue: string, language: Language, t: <T>(value: T) => T): string {
  if (!subCasteId) return t('Not provided')
  if (subCasteId === 'other') {
    const custom = customValue.trim()
    return custom ? `${t('Other')}: ${custom}` : t('Other')
  }
  const match = getSubCastesForCaste(casteId).find(item => item.id === subCasteId)
  return match ? match[language] : t('Not provided')
}
