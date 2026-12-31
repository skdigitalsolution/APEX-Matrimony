export function biodataFilename(applicantName: string): string {
  const name = applicantName.normalize('NFC').trim().replace(/[<>:"/\\|?*\p{Cc}]/gu, '').replace(/[. ]+$/g, '')
  return `${name || 'Applicant'}_Matrimonial_Enquiry.pdf`
}
