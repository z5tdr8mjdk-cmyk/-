import { GrantAllocation, LevelConfig } from '../types/game';

export const ASSETS = {
  signposts: '/src/assets/images/stage_trail_signposts_1797687141451.jpg',
  ridge: '/src/assets/images/stage_mountain_ridge_1797687141674.jpg',
  basecamp: '/src/assets/images/stage_basecamp_gear_1797687142268.jpg',
  founder: '/assets/aistudio/Gemini_Generated_Image_918c8e20caa00e89_becaaff1.jpeg',
  hero: '/src/assets/images/landing_hero_caucasus_1797687142567.jpg',
  promo: '/src/assets/images/promo_gtm_community_1797690627999.jpg',
} as const;

export const GRANT_TIMEFRAME = '6 თვეში';
export const GRANT_OUTCOME = '1 000 მომხმარებელი';

export const TOTAL_GAME_SECONDS = 125; // 2m 05s total (20+15+25+15+15+15+20)

export const GRANT_TOTAL_GEL = 15000;
export const GRANT_TARGET: GrantAllocation = {
  app: 7000,
  marketing: 5000,
  partners: 3000,
};

export const LEVEL_6_COSTS_GEL = 10000;

export const REVENUE_STREAMS = [
  { id: 'premium', label: 'Premium Maps', amount: 5000, note: 'Offline packs' },
  { id: 'rental', label: 'Rental Fees', amount: 4000, note: 'Gear commission' },
  { id: 'sponsor', label: 'Energy Sponsor', amount: 4500, note: 'Brand partner' },
] as const;

export const CLUE_ITEMS = [
  { id: 'map', label: 'Offline Map', note: 'Verified trail' },
  { id: 'equipment', label: 'Equipment', note: 'Trailhead gear' },
  { id: 'guide', label: 'Local Guide', note: 'Rated expert' },
] as const;

export const SOLUTION_STEPS = [
  { id: 'offline-map', label: 'Activate Offline Map', points: 40 },
  { id: 'rent-gear', label: 'Rent Trail Gear', points: 40 },
  { id: 'overcome', label: 'Pass Summit Obstacle', points: 60 },
] as const;

export const MARKET_OPTIONS = [
  { id: 'blogs', label: 'Scattered Blogs', share: 28, isHaikide: false },
  { id: 'haikide', label: 'Haikide', share: 92, isHaikide: true },
  { id: 'pdfs', label: 'Static PDF Maps', share: 35, isHaikide: false },
] as const;

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    shortTitle: 'პრობლემა',
    label: 'Level 1/7 — პრობლემა',
    durationSec: 20,
    text: 'მარშრუტი არ იცი და რუკაც არაზუსტია — გზას კარგავ!',
    bg: ASSETS.signposts,
    bgAlt: 'Georgian Caucasus mountain trail with wooden signposts at sunset',
    bgFallback: 'from-[#E76F51]/35 via-[#1B4332]/25 to-[#1B4332]/50',
  },
  {
    id: 2,
    shortTitle: 'იდეა',
    label: 'Level 2/7 — იდეა',
    durationSec: 15,
    text: 'შევამჩნიეთ: საქართველოში აკლიათ ზუსტი, ავთენტური ოფლაინ ბილიკები.',
    bg: ASSETS.ridge,
    bgAlt: 'Georgian highland ridge trail overlooking misty valleys and stone watchtower',
    bgFallback: 'from-[#689F99]/30 via-[#1B4332]/20 to-[#E76F51]/25',
  },
  {
    id: 3,
    shortTitle: 'გადაწყვეტა',
    label: 'Level 3/7 — გადაწყვეტა',
    durationSec: 25,
    text: 'ჰაიკიდეს ოფლაინ რუკა, აღჭურვილობის ქირაობა და რეიტინგიანი გიდები.',
    bg: ASSETS.basecamp,
    bgAlt: 'Georgian mountain basecamp clearing with sunset orange tent and shelter hut',
    bgFallback: 'from-[#1F2937]/30 via-[#1B4332]/30 to-[#E76F51]/30',
  },
  {
    id: 4,
    shortTitle: 'ბაზარი',
    label: 'Level 4/7 — ბაზარი',
    durationSec: 15,
    text: 'ჩვენთან ყველა ქართული ნიშური ბილიკი ერთ სივრცეშია.',
    bg: ASSETS.ridge,
    bgAlt: 'Georgian highland ridge trail overlooking misty valleys and stone watchtower',
    bgFallback: 'from-[#689F99]/30 via-[#1B4332]/20 to-[#E76F51]/25',
  },
  {
    id: 5,
    shortTitle: 'Go-to-Market',
    label: 'Level 5/7 — Go-to-Market',
    durationSec: 15,
    text: 'პირველ 100 მოლაშქრეს ვპოულობთ ტურ-კლუბებში და სოციალურ ქსელებში.',
    bg: ASSETS.hero,
    bgAlt: 'Panoramic Georgian Caucasus mountain landscape with winding trail at sunrise',
    bgFallback: 'from-[#E76F51]/30 via-[#1B4332]/25 to-[#1F2937]/40',
  },
  {
    id: 6,
    shortTitle: 'ბიზნესი',
    label: 'Level 6/7 — ბიზნესი',
    durationSec: 15,
    text: 'შემოსავალი: პრემიუმ ოფლაინ რუკები, ქირაობის საკომისიო და სპონსორები.',
    bg: ASSETS.basecamp,
    bgAlt: 'Georgian mountain basecamp clearing with sunset orange tent and shelter hut',
    bgFallback: 'from-[#1F2937]/30 via-[#1B4332]/30 to-[#E76F51]/30',
  },
  {
    id: 7,
    shortTitle: 'გრანტი',
    label: 'Level 7/7 — გრანტი',
    durationSec: 20,
    text: '15,000₾: აპი 7k, მარკეტინგი 5k, პარტნიორები 3k — 6 თვეში 1,000 მოლაშქრე.',
    bg: ASSETS.signposts,
    bgAlt: 'Georgian Caucasus mountain trail with wooden signposts at sunset',
    bgFallback: 'from-[#E76F51]/35 via-[#1B4332]/25 to-[#1B4332]/50',
  },
];

export const PITCH_SLIDES = [
  {
    id: 1,
    tag: '01 / 04 · იდეა',
    durationSec: 10,
    title: 'ჰაიკიდე — ყველა ქართული ბილიკი ერთ აპში',
    body: 'ქართველი მოლაშქრეებისთვის: ოფლაინ რუკები, ქირაობა და გიდები.',
    image: ASSETS.hero,
    imageAlt: 'კავკასიონის მთების პანორამული ილუსტრაცია',
  },
  {
    id: 2,
    tag: '02 / 04 · კვლევა',
    durationSec: 10,
    title: '3/3 ინტერვიუმ დაადასტურა მთავარი პრობლემა',
    body: 'არაზუსტი რუკების გამო მოლაშქრეები გზას კარგავენ.',
    image: ASSETS.ridge,
    imageAlt: 'საქართველოს მთის ბილიკი და კოშკი',
  },
  {
    id: 3,
    tag: '03 / 04 · პროცესი',
    durationSec: 10,
    title: 'ერთიანი სტილი: Stitch, Gemini, Google AI Studio',
    body: 'პერსონაჟი, ფონები, საიტი და 7-ტურიანი 2D თამაში.',
    image: ASSETS.promo,
    imageAlt: 'ჰაიკიდეს ბრენდის პრომო ვიზუალი',
  },
  {
    id: 4,
    tag: '04 / 04 · გაუმჯობესება',
    durationSec: 10,
    title: '3 მთავარი გაუმჯობესება',
    body: 'პირველ ვერსიასთან შედარებით, აპი გავხადეთ უფრო ინტერაქციული და გასაგები.',
    image: ASSETS.basecamp,
    imageAlt: 'მთის ბანაკი და აღჭურვილობა',
    improvements: [
      { before: 'მხოლოდ დასაკლიკებელი ბარათები', after: 'ცოცხალი 2D თამაში კლავიატურით და მაუსით' },
      { before: 'თეთრ ჩარჩოში ჩასმული პერსონაჟი', after: 'ბილიკზე გამჭვირვალედ მოძრავი პერსონაჟი' },
      { before: 'შერეული ენა და ვადის გარეშე გრანტი', after: 'სრული ქართული და 6-თვიანი გეგმა' },
    ],
  },
] as const;

export const PRODUCT_PILLARS = [
  {
    id: 'maps',
    title: 'ოფლაინ რუკები',
    subtitle: 'პრემიუმ ფუნქცია',
    description: 'გადამოწმებული ქართული მარშრუტები, რომლებიც ინტერნეტის გარეშეც მუშაობს.',
  },
  {
    id: 'gear',
    title: 'აღჭურვილობის ქირაობა',
    subtitle: 'ბილიკის დასაწყისთან',
    description: 'კარვების, ზურგჩანთების და ჯოხების ქირაობა პირდაპირ მარშრუტთან.',
  },
  {
    id: 'guides',
    title: 'რეიტინგიანი გიდები',
    subtitle: 'გადამოწმებული ადგილობრივები',
    description: 'დაჯავშნეთ სანდო, შეფასებული მთის გიდები უსაფრთხო ლაშქრობისთვის.',
  },
] as const;

export const SPONSORS = [
  { id: 'sponsor1', name: 'სპონსორი 1', tagline: 'ენერგეტიკული სასმელის სლოტი' },
  { id: 'sponsor2', name: 'სპონსორი 2', tagline: 'ჰიდრატაციის პარტნიორი' },
  { id: 'sponsor3', name: 'სპონსორი 3', tagline: 'ბრენდის სარეკლამო სლოტი' },
] as const;
