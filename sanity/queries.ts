const PUBLISHED_FILTER = '!(_id in path("drafts.**"))';

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings" && _id == "siteSettings" && ${PUBLISHED_FILTER}][0]{
  siteTitle,
  siteDescription,
  artistName,
  managementLabel,
  bio,
  profileImage,
  heroTitle,
  heroSubtitle,
  heroVideoUrl,
  "heroVideoFileUrl": heroVideoFile.asset->url,
  heroPosterImage,
  heroPosterUrl,
  listenNowLabel,
  tourDatesLabel,
  musicHeadingPrimary,
  musicHeadingAccent,
  tourHeadingPrimary,
  tourHeadingAccent,
  merchHeadingPrimary,
  merchHeadingAccent,
  whatsappNumber,
  bookingEmail,
  bookingPhone,
  instagramUrl,
  youtubeUrl,
  spotifyUrl,
  copyrightName
}`;

export const TRACKS_QUERY = `*[_type == "track" && ${PUBLISHED_FILTER}] | order(coalesce(sortOrder, 999999) asc, _createdAt desc){
  _id,
  title,
  artist,
  type,
  storageUrl,
  "mediaFileUrl": mediaFile.asset->url,
  videoId,
  thumbnail,
  thumbnailUrl
}`;

export const EVENTS_QUERY = `*[_type == "event" && ${PUBLISHED_FILTER}] | order(startDate asc, _createdAt desc){
  _id,
  title,
  venueName,
  location,
  startDate,
  status,
  ticketLink,
  image,
  imageUrl,
  locationLongitude,
  locationLatitude
}`;

export const MERCHANDISE_QUERY = `*[_type == "merchandise" && ${PUBLISHED_FILTER}] | order(coalesce(sortOrder, 999999) asc, _createdAt desc){
  _id,
  merchandiseName,
  merchandisePrice,
  image,
  merchandiseImg,
  merchandiseDetail
}`;

export const PUBLIC_SITE_DATA_QUERY = `{
  "settings": ${SITE_SETTINGS_QUERY},
  "tracks": ${TRACKS_QUERY},
  "events": ${EVENTS_QUERY},
  "merchandise": ${MERCHANDISE_QUERY}
}`;
