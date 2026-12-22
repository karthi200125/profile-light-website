export const siteConfig = {
  url: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://straightline.site").origin,

  name: process.env.NEXT_PUBLIC_BUSINESS_NAME!,
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME!,

  phone: process.env.NEXT_PUBLIC_PHONE!,
  email: process.env.NEXT_PUBLIC_EMAIL!,

  whatsapp: `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`,

  address: {
    streetAddress: process.env.NEXT_PUBLIC_STREET_ADDRESS ?? "",
    addressLocality: process.env.NEXT_PUBLIC_CITY ?? "",
    addressRegion: process.env.NEXT_PUBLIC_STATE ?? "",
    postalCode: process.env.NEXT_PUBLIC_POSTAL_CODE ?? "",
    addressCountry: process.env.NEXT_PUBLIC_COUNTRY ?? "IN",
  },

  foundedYear: 2022,
  serviceArea: "Tamilnadu , Bangalore",

  ogImage: process.env.NEXT_PUBLIC_OG_IMAGE!,

  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM ?? "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE ?? "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK ?? "",
  },

  googlePlaceId: process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID ?? "",

  priceRange: "₹₹–₹₹₹",

  description:
    "StraightLine creates premium profile lighting solutions tailored to modern homes, villas, offices and commercial spaces across Tamilnadu & Bangalore.",
} as const;