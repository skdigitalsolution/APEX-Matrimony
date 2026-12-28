// null means required client information has not yet been supplied.
export const clientConfig = {
  businessName: 'Apex Bhagya',
  siteUrl: null as string | null, // Verified deployment origin for absolute social-sharing URLs.
  logo: {
    src: 'images/brand/apex-bhagya-logo.webp',
    lightSrc: 'images/brand/apex-bhagya-logo-light.webp',
    alt: 'Apex Bhagya logo',
    width: 1806,
    height: 554,
  } as { src: string; lightSrc?: string; alt: string; width: number; height: number } | null,
  phone: '9969324544' as string | null,
  whatsapp: null as string | null, // International digits only, without + or spaces.
  email: 'wakadevinash94@gmail.com' as string | null,
  officeAddress: null as string | null,
  openingHours: [] as { days: string; hours: string }[],
  googleMapsUrl: null as string | null, // Client-verified Google Maps directions/place link.
  googleMapsEmbedUrl: null as string | null, // Verified Google Maps embed URL only.
  socialLinks: [] as { label: string; url: string }[],
  navigation: [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: 'How It Works', to: '/how-it-works' },
  ],
}


