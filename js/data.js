/* =========================================================
   All site content lives here — edit this file only
   ========================================================= */

const SITE = {
  name: "Moaz Genidy",
  role: "AI Video Creator",
  whatsapp: "201080453968",          // no + or spaces
  whatsappText: "Hi Moaz, I'd like to make an ad",
  email: "moazb4466@gmail.com",
  instagram: "m0_e_x",
  photo: "assets/profile.jpg",
  strapText: "AI VIDEO CREATOR"      // text printed on the lanyard (after @instagram)
};

const ABOUT = {
  text: "I'm Moaz Genidy, an AI video creator and prompt engineer from Egypt. I craft cinematic commercials, social ads and brand films with generative AI — from concept and script to storyboard, generation, editing, sound and final 4K delivery — for brands in retail, beauty, food, apps and more.",
  education: "B.Sc. Computer Science",
  school: "Nahda University (NUP) · Beni Suef · 2026 – 2030"
};

/* Technical Skills — icon = name of the file in assets/icons (embedded in js/icons.js) */
const TOOLS = [
  { name: "Kling AI",      icon: "kling" },
  { name: "Google Veo",    icon: "deepmind" },
  { name: "Midjourney",    icon: "midjourney" },
  { name: "Seedance",      icon: "bytedance" },
  { name: "Hailuo AI",     icon: "hailuo" },
  { name: "Higgsfield",    icon: "higgsfield" },
  { name: "Freepik",       icon: "freepik" },
  { name: "ChatGPT",       icon: "openai" },
  { name: "CapCut",        icon: "capcut" },
  { name: "Premiere Pro",  icon: "premiere" }
];

const CATEGORIES = [
  { key: "products",  name: "Products & Fashion" },
  { key: "beauty",    name: "Beauty & Care" },
  { key: "food",      name: "Food & Cafés" },
  { key: "furniture", name: "Furniture & Home" },
  { key: "services",  name: "Services & Events" },
  { key: "apps",      name: "Apps & Business" },
  { key: "films",     name: "AI Films" }
];

/* Works — id = YouTube video id (after /shorts/ or v=)
   wide: true => 16:9 video
   file: "assets/videos/name.mp4" => (optional) play your own mp4 instead of YouTube
   drive: "GOOGLE_DRIVE_FILE_ID" (instead of id) => Google Drive video, shared as "Anyone with the link"
   cover: "assets/covers/x.jpg" => (optional) custom card image */
/* Featured — the big cards that flip over before the deck, from top to bottom
   file: "assets/videos/x.mp4" => plays by itself, muted, inside the card
   drive: Google Drive file id (shared as "Anyone with the link"), or id: YouTube id
   wide: true => 16:9 video */
const FEATURED = [
  {
    drive: "18wokXU_VPNrMu4JDggkLsXfi8JXfqzC1",
    file: "assets/videos/press-enter.mp4",
    cover: "assets/videos/press-enter.jpg",
    title: "Press Enter",
    sub: "AI Video Workflow",
    wide: true,
    tag: "✦ Latest Release ✦"
  },
  {
    file: "assets/videos/reel.mp4",
    cover: "assets/videos/reel.jpg",
    title: "From Blender to Film",
    sub: "3D to AI Workflow",
    tag: "✦ Behind the Scenes ✦"
  }
];

const WORKS = [
  { drive: "1tSZfSoqktoQPLZ3x5Kdcyy9cpQ7WH4l4", cat: "films", title: "Adrenaline" },
  { drive: "1GXDPdZraN9qkVgs_0JaUoZxC72nCow08", cat: "products", title: "Al-Amin Store" },
  { id: "sMLEyQ3hRQk", cat: "products",  title: "Bagly Vibes" },
  { id: "Kib6Ua19zAg", cat: "products",  title: "Bayna Modest Wear" },
  { id: "3wP2qIMr5yM", cat: "food",      title: "Waffle — TV Commercial", wide: true },
  { id: "jv6Xx3T_4Dg", cat: "apps",      title: "Mersal App II" },
  { id: "bqW85iRyqio", cat: "apps",      title: "Mersal App III" },
  { id: "QB5nSW7Uhp4", cat: "apps",      title: "Mersal App" },
  { id: "mb3CO5LEKy4", cat: "beauty",    title: "Venus Clinics" },
  { id: "tpMHGYhOohY", cat: "products",  title: "IZON" },
  { id: "RWLyNs3p85w", cat: "food",      title: "Bagheet Toast" },
  { id: "3MpVYHhr3GQ", cat: "furniture", title: "Rana Home" },
  { id: "__FMNO6rTdI", cat: "services",  title: "Horse Sport" },
  { id: "zxnexDxuPqY", cat: "beauty",    title: "Yasmin Salons" },
  { id: "ZvPJqeWWXXk", cat: "apps",      title: "Car Showroom" },
  { id: "SbHXw6C3QRo", cat: "food",      title: "Coffee Shop" },
  { id: "Yjat3s1ei8w", cat: "furniture", title: "Bedding Shop" },
  { id: "HZHibIeGYGo", cat: "services",  title: "Event Planning" },
  { id: "OPWMxZr7AY4", cat: "services",  title: "Mama Nagham Nursery" },
  { id: "WPBlInKrhqE", cat: "furniture", title: "Wooden Cabinets" },
  { id: "7HL6Q5m2Wuo", cat: "food",      title: "Levantine Suhoor" },
  { id: "mnbU219obYM", cat: "products",  title: "Jamra Shop" },
  { id: "Gua8HjSospo", cat: "apps",      title: "Marketing Agency" },
  { id: "gj5E0OJDBOs", cat: "products",  title: "Electronics Store" },
  { id: "2VzJnNUv8Pw", cat: "products",  title: "Electronics Store II" },
  { id: "AS5zIgiIhtQ", cat: "products",  title: "Al-Amin Shop" },
  { id: "xjX_QLyKpkM", cat: "products",  title: "Vacuum Cleaner" },
  { id: "Hx0__u4bLeo", cat: "services",  title: "International School" },
  { id: "mkWLtbtKDOQ", cat: "products",  title: "Invo Fit" },
  { id: "ALhif3WzGBA", cat: "apps",      title: "Social Media Agency" },
  { id: "7AHRZfhwRUs", cat: "apps",      title: "SafeKids App" },
  { id: "31fyfpJVc-Y", cat: "products",  title: "Al-Amin Electronics II" },
  { id: "avNgMmu9QxE", cat: "services",  title: "Horse Sport II" },
  { id: "__gVaHt8jaI", cat: "services",  title: "Aws Jabareen Horse Farm" },
  { id: "Nfs5Z8LY12A", cat: "services",  title: "Kids Trips" }
];

const CV = {
  role: "AI Video Creator & Prompt Engineer",
  place: "Freelance · Fayoum, Egypt",
  date: "06/2024 — Present",
  bullets: [
    "AI-generated commercials, social ads and branded campaigns for clients across many industries.",
    "Prompt engineering for image & video with character consistency and product accuracy.",
    "Full pipeline: concept, script, storyboard, generation, editing, sound design and delivery.",
    "Content optimized for TikTok, Reels, YouTube Shorts and Facebook Ads."
  ],
  skills: ["AI Commercial Production", "Cinematic Storytelling", "Prompt Engineering", "Character Consistency", "AI Motion Design", "Creative Direction", "Social Media Video"]
};
