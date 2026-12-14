export const SERVICES_QUERY = `*[_type == "service"] | order(order asc) {
  _id,
  name,
  "slug": slug.current,
  shortDescription,
  description,
  whoFor,
  bestFor,
  included,
  duration,
  homeService,
  availableInStudio,
  priceFrom,
  icon,
  highlighted,
  image,
  "styles": styles[]->name,
  "occasions": occasions[]->name
}`;

export const SERVICE_BY_SLUG_QUERY = `*[_type == "service" && slug.current == $slug][0] {
  _id,
  name,
  "slug": slug.current,
  shortDescription,
  description,
  whoFor,
  bestFor,
  included,
  duration,
  homeService,
  availableInStudio,
  priceFrom,
  icon,
  highlighted,
  image,
  "styles": styles[]->name,
  "occasions": occasions[]->name
}`;

export const PORTFOLIO_QUERY = `*[_type == "portfolioItem"] | order(order asc) {
  _id,
  title,
  alt,
  category,
  aspect,
  image,
  "service": service->name,
  "style": style->name,
  "occasion": occasion->name,
  "weddingType": weddingType->name,
  "location": location->name,
  "artist": artist->name
}`;

export const TESTIMONIALS_QUERY = `*[_type == "testimonial" && audienceType != "student"] | order(order asc) {
  _id,
  name,
  event,
  text,
  rating,
  initials,
  avatar,
  audienceType,
  "service": service->name,
  "style": style->name,
  "occasion": occasion->name,
  "weddingType": weddingType->name,
  "location": location->name,
  "artist": artist->name
}`;

export const FAQ_QUERY = `*[_type == "faq"] | order(order asc) {
  _id,
  question,
  answer,
  "service": service->name,
  "occasion": occasion->name,
  "location": location->name
}`;

export const FAQ_BY_CATEGORY_QUERY = `*[_type == "faq" && $category in category] | order(order asc) {
  _id,
  question,
  answer,
  "service": service->name,
  "occasion": occasion->name,
  "location": location->name
}`;

export const FAQ_BY_SERVICE_QUERY = `*[_type == "faq" && service->slug.current == $slug] | order(order asc) {
  _id,
  question,
  answer,
  "service": service->name,
  "occasion": occasion->name,
  "location": location->name
}`;

// FAQs shown site-wide (root layout's FAQPage JSON-LD): only ones with no
// service/occasion/location reference — a FAQ tied to one service shouldn't
// be presented as sitewide structured data on every unrelated page. Ones
// that do carry a service reference get their own JSON-LD directly on that
// service's page instead (see services/[slug]/page.tsx).
export const FAQ_GENERAL_QUERY = `*[_type == "faq" && !defined(service) && !defined(occasion) && !defined(location)] | order(order asc) {
  _id,
  question,
  answer,
  "service": service->name,
  "occasion": occasion->name,
  "location": location->name
}`;

export const BOOKING_STEPS_QUERY = `*[_type == "bookingStep"] | order(step asc) {
  _id,
  step,
  title,
  description
}`;

export const WHY_CHOOSE_US_QUERY = `*[_type == "whyChooseUs"] | order(order asc) {
  "id": _id,
  title,
  description
}`;

export const ABOUT_VALUES_QUERY = `*[_type == "aboutValue"] | order(order asc) {
  _id,
  title,
  text,
  icon,
  order
}`;

export const TRANSFORMATIONS_QUERY = `*[_type == "transformation"] | order(order asc) {
  _id,
  title,
  beforeImage,
  beforeAlt,
  afterImage,
  afterAlt,
  "service": service->name,
  "style": style->name,
  "occasion": occasion->name,
  "weddingType": weddingType->name,
  "location": location->name,
  "artist": artist->name
}`;

export const BLOG_POSTS_QUERY = `*[_type == "blogPost"] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  category,
  coverImage,
  author,
  publishedAt,
  "primaryService": primaryService->name,
  "relatedStyle": relatedStyle->name,
  "relatedOccasion": relatedOccasion->name,
  "relatedWeddingType": relatedWeddingType->name,
  "relatedLocations": relatedLocations[]->slug.current
}`;

export const BLOCKED_DATES_QUERY = `*[_type == "blockedDate"] { _id, date, reason }`;

export const BLOG_POST_BY_SLUG_QUERY = `*[_type == "blogPost" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  body[]{
    ...,
    _type == "image" => {
      "url": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    },
    _type == "videoFile" => {
      "url": file.asset->url,
      "posterUrl": poster.asset->url
    }
  },
  category,
  coverImage,
  author,
  publishedAt,
  "primaryService": primaryService->name,
  "relatedStyle": relatedStyle->name,
  "relatedOccasion": relatedOccasion->name,
  "relatedWeddingType": relatedWeddingType->name,
  "relatedLocations": relatedLocations[]->slug.current
}`;

export const PAGE_COPY_QUERY = `*[_type == "pageCopy" && page == $page][0]{
  page,
  seoTitle, seoDescription,
  heroLabel, heroTitle, heroSubtitle, heroEyebrow, heroTrustLine,
  heroBadges, heroPrimaryCta, heroSecondaryCta,
  heroImage,
  sections
}`;

export const TRAINING_COURSES_QUERY = `*[_type == "trainingCourse"] | order(order asc) {
  _id,
  title,
  "slug": slug.current,
  level,
  description,
  duration,
  price,
  classSize,
  certification,
  curriculum,
  highlights,
  "imageUrl": image.asset->url
}`;

export const TRAVEL_ZONES_QUERY = `*[_type == "travelZone"] | order(order asc) {
  _id,
  label,
  areas,
  fee,
  note,
  order
}`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  heroImageMain,
  heroImageSecondary,
  heroImageDetail,
  aboutImage,
  extraFaceDiscountPercent
}`;

export const SHOP_LINKS_QUERY = `*[_type == "shopLink"] | order(sectionOrder asc, order asc) {
  _id, title, url, section, mediaType,
  "imageUrl": image.asset->url,
  "videoUrl": video.asset->url,
  "thumbnailUrl": thumbnail.asset->url,
  alt, layout, description, order, sectionOrder
}`;

export const SHOP_PAGE_SETTINGS_QUERY = `*[_type == "shopPageSettings"][0] {
  pageTitle, pageSubtitle, showSectionHeaders
}`;

export const BIO_LINKS_QUERY = `*[_type == "bioLink"] | order(order asc) {
  _id, title, url, mediaType,
  "imageUrl": image.asset->url,
  "videoUrl": video.asset->url,
  "thumbnailUrl": thumbnail.asset->url,
  icon, alt, layout, description, order
}`;

export const LINKS_PAGE_SETTINGS_QUERY = `*[_type == "linksPageSettings"][0] {
  showCheckAvailability, checkAvailabilityLabel, checkAvailabilityDescription
}`;

export const LOCATIONS_QUERY = `*[_type == "location" && status == "published"] | order(name asc) {
  _id,
  name,
  "slug": slug.current,
  "city": city->name,
  areas,
  "travelZone": travelZone->{label, fee, note},
  headline,
  subtitle,
  seoTitle,
  seoDescription,
  intro,
  keywords,
  localNotes
}`;

export const LOCATION_BY_SLUG_QUERY = `*[_type == "location" && slug.current == $slug && status == "published"][0] {
  _id,
  name,
  "slug": slug.current,
  "city": city->name,
  areas,
  "travelZone": travelZone->{label, fee, note},
  headline,
  subtitle,
  seoTitle,
  seoDescription,
  intro,
  keywords,
  localNotes
}`;

export const ARTISTS_QUERY = `*[_type == "artist"] | order(isPrimary desc) {
  _id,
  name,
  "slug": slug.current,
  role,
  bio,
  photo,
  "specialties": specialties[]->name,
  isPrimary,
  socialLinks
}`;

export const MAKEUP_STYLES_QUERY = `*[_type == "makeupStyle"] | order(order asc) {
  _id, name, "slug": slug.current, description, bestFor, image, order
}`;

export const OCCASIONS_QUERY = `*[_type == "occasion"] | order(order asc) {
  _id, name, "slug": slug.current, description, seoTitle, seoDescription, order
}`;

export const WEDDING_TYPES_QUERY = `*[_type == "weddingType"] | order(order asc) {
  _id, name, "slug": slug.current, description, culturalNotes, image, order
}`;

export const PORTFOLIO_BY_LOCATION_QUERY = `*[_type == "portfolioItem" && location->slug.current == $slug] | order(order asc) {
  _id, title, alt, category, aspect, image
}`;

export const TESTIMONIALS_BY_LOCATION_QUERY = `*[_type == "testimonial" && location->slug.current == $slug] | order(order asc) {
  _id, name, event, text, rating, initials, avatar
}`;

export const SOCIAL_POSTS_QUERY = `*[_type == "socialPost" && defined(url) && defined(cover)] | order(order asc) [0...12] {
  _id,
  url,
  caption,
  cover
}`;
