export interface DailyArtwork {
  url: string;
  title: string;
  credit: string;
}

export interface DailyPromptTemplate {
  id: string;
  prompt: string;
}

/**
 * Curated CC0 public-domain Impressionist and pastoral landscapes bundled
 * locally under `public/art/` so the Today hero loads fast and never depends
 * on third-party image CDNs or rate-limited APIs.
 */
export const DAILY_ARTWORKS: readonly DailyArtwork[] = [
  {
    url: "/art/monet-bennecourt.png",
    title: "On the Bank of the Seine, Bennecourt",
    credit:
      "Claude Monet, 1868. The Art Institute of Chicago, Potter Palmer Collection (CC0).",
  },
  {
    url: "/art/monet-antibes.jpg",
    title: "Gardener's House at Antibes",
    credit:
      "Claude Monet, 1888. The Cleveland Museum of Art, Gift of Mr. and Mrs. J. H. Wade (CC0).",
  },
  {
    url: "/art/sisley-loing-canal.jpg",
    title: "Saint-Mammès, Loing Canal",
    credit:
      "Alfred Sisley, 1885. The Cleveland Museum of Art, The Blair Trust (CC0).",
  },
  {
    url: "/art/pissarro-pontoise-woods.jpg",
    title: "Edge of the Woods Near L'Hermitage, Pontoise",
    credit:
      "Camille Pissarro, 1879. The Cleveland Museum of Art, Gift of the Hanna Fund (CC0).",
  },
  {
    url: "/art/monet-pourville.jpg",
    title: "Low Tide at Pourville, near Dieppe",
    credit:
      "Claude Monet, 1882. The Cleveland Museum of Art, Gift of Mrs. Henry White Cannon (CC0).",
  },
  {
    url: "/art/morisot-reading.jpg",
    title: "Reading",
    credit:
      "Berthe Morisot, 1873. The Cleveland Museum of Art, Gift of the Hanna Fund (CC0).",
  },
  {
    url: "/art/cezanne-sainte-victoire.jpg",
    title: "Mount Sainte-Victoire",
    credit:
      "Paul Cézanne, c. 1904. The Cleveland Museum of Art, Bequest of Leonard C. Hanna Jr. (CC0).",
  },
  {
    url: "/art/vangogh-plane-trees.jpg",
    title: "The Large Plane Trees (Road Menders at Saint-Rémy)",
    credit:
      "Vincent van Gogh, 1889. The Cleveland Museum of Art, Gift of the Hanna Fund (CC0).",
  },
  {
    url: "/art/pissarro-lock-pontoise.jpg",
    title: "The Lock at Pontoise",
    credit:
      "Camille Pissarro, 1872. The Cleveland Museum of Art, Leonard C. Hanna Jr. Fund (CC0).",
  },
  {
    url: "/art/corot-ville-davray.jpg",
    title: "Pond at Ville-d'Avray",
    credit:
      "Jean Baptiste Camille Corot, late 1860s. The Cleveland Museum of Art, Elisabeth Severance Prentiss Collection (CC0).",
  },
  {
    url: "/art/boudin-bordeaux.jpg",
    title: "View of Bordeaux, from the Quai des Chartrons",
    credit:
      "Eugène Boudin, 1874. The Cleveland Museum of Art, John L. Severance Fund (CC0).",
  },
  {
    url: "/art/cezanne-pigeon-tower.jpg",
    title: "The Pigeon Tower at Bellevue",
    credit:
      "Paul Cézanne, 1890. The Cleveland Museum of Art, The James W. Corrigan Memorial (CC0).",
  },
  {
    url: "/art/daubigny-villerville.jpg",
    title: "Villerville Seen from Le Ratier",
    credit:
      "Charles François Daubigny, 1855. The Cleveland Museum of Art, Bequest of William G. Mather (CC0).",
  },
  {
    url: "/art/boudin-trouville.jpg",
    title: "The Coast at Trouville",
    credit:
      "Eugène Boudin, c. 1865–1900. The Cleveland Museum of Art, Gift of Mrs. Abraham Strauss (CC0).",
  },
] as const;

/**
 * 100 curated daily prompts written for small private friend circles.
 * The first five preserve the original seed IDs so existing answers remain linked.
 */
export const DAILY_PROMPTS: readonly DailyPromptTemplate[] = [
  {
    id: "q_sunday_ideal",
    prompt: "What does your ideal Sunday look like?",
  },
  {
    id: "q_small_ritual",
    prompt: "Which small daily habit quietly makes your week better?",
  },
  {
    id: "q_place_to_revisit",
    prompt: "What place would you revisit for an afternoon if you could?",
  },
  {
    id: "q_song_memory",
    prompt: "What song immediately brings back a specific memory for you?",
  },
  {
    id: "q_good_advice",
    prompt: "What piece of advice actually stuck with you this year?",
  },
  {
    id: "q_daily_006",
    prompt: "What meal always feels like home no matter where you are?",
  },
  {
    id: "q_daily_007",
    prompt: "When did you last laugh so hard you couldn't finish a sentence?",
  },
  {
    id: "q_daily_008",
    prompt: "What is one thing you are quietly looking forward to this month?",
  },
  {
    id: "q_daily_009",
    prompt: "If you had a completely free afternoon tomorrow, how would you spend it?",
  },
  {
    id: "q_daily_010",
    prompt: "Which movie or show do you recommend to almost everyone you know?",
  },
  {
    id: "q_daily_011",
    prompt: "What sound instantly makes you feel calmer?",
  },
  {
    id: "q_daily_012",
    prompt: "What is a small purchase under 20 KM that improved your everyday life?",
  },
  {
    id: "q_daily_013",
    prompt: "Which neighborhood walk or street view never gets old for you?",
  },
  {
    id: "q_daily_014",
    prompt: "What skill would you love to learn just for the joy of it?",
  },
  {
    id: "q_daily_015",
    prompt: "What is your honest favorite time of day?",
  },
  {
    id: "q_daily_016",
    prompt: "What book, article, or video changed how you think about something?",
  },
  {
    id: "q_daily_017",
    prompt: "Who in your life gives the best recommendations?",
  },
  {
    id: "q_daily_018",
    prompt: "What is a simple snack you never get tired of?",
  },
  {
    id: "q_daily_019",
    prompt: "What childhood game or hobby do you still miss a little?",
  },
  {
    id: "q_daily_020",
    prompt: "What kind of weather puts you in the best mood?",
  },
  {
    id: "q_daily_021",
    prompt: "What is something you changed your mind about over the last few years?",
  },
  {
    id: "q_daily_022",
    prompt: "If our friend group took a weekend trip, where should we go?",
  },
  {
    id: "q_daily_023",
    prompt: "What is the best cup of coffee or tea you remember having?",
  },
  {
    id: "q_daily_024",
    prompt: "What is one small win from this week you haven't told anyone about?",
  },
  {
    id: "q_daily_025",
    prompt: "Which season feels the most like you, and why?",
  },
  {
    id: "q_daily_026",
    prompt: "What album can you still listen to from start to finish?",
  },
  {
    id: "q_daily_027",
    prompt: "What everyday chore do you secretly not mind doing?",
  },
  {
    id: "q_daily_028",
    prompt: "What is a compliment you received years ago that you still remember?",
  },
  {
    id: "q_daily_029",
    prompt: "What smells instantly remind you of summer?",
  },
  {
    id: "q_daily_030",
    prompt: "What is one thing you wish people asked you about more often?",
  },
  {
    id: "q_daily_031",
    prompt: "Which city have you never visited yet that keeps calling your name?",
  },
  {
    id: "q_daily_032",
    prompt: "What is your go-to way to reset after a long, tiring day?",
  },
  {
    id: "q_daily_033",
    prompt: "What is a family tradition or habit you want to keep forever?",
  },
  {
    id: "q_daily_034",
    prompt: "What is the most memorable conversation you've had over coffee?",
  },
  {
    id: "q_daily_035",
    prompt: "What is one thing you are better at now than you were a year ago?",
  },
  {
    id: "q_daily_036",
    prompt: "If you could relive one ordinary day from the past, which would it be?",
  },
  {
    id: "q_daily_037",
    prompt: "What kind of table or room makes you want to stay and talk for hours?",
  },
  {
    id: "q_daily_038",
    prompt: "What is a tiny detail you always notice about other people?",
  },
  {
    id: "q_daily_039",
    prompt: "What dish can you cook with your eyes closed?",
  },
  {
    id: "q_daily_040",
    prompt: "What is something you used to rush through that you now enjoy slowly?",
  },
  {
    id: "q_daily_041",
    prompt: "Which friend or teacher shaped your taste in music, books, or films?",
  },
  {
    id: "q_daily_042",
    prompt: "What is your favorite view from a window you've ever had?",
  },
  {
    id: "q_daily_043",
    prompt: "What makes a Friday evening feel genuinely great to you?",
  },
  {
    id: "q_daily_044",
    prompt: "What is a habit you dropped that made life noticeably lighter?",
  },
  {
    id: "q_daily_045",
    prompt: "What is the best gift you've ever given someone?",
  },
  {
    id: "q_daily_046",
    prompt: "Which fictional world would you spend a quiet week in?",
  },
  {
    id: "q_daily_047",
    prompt: "What is one question you love asking people when getting to know them?",
  },
  {
    id: "q_daily_048",
    prompt: "What keeps you up late when you're actually enjoying yourself?",
  },
  {
    id: "q_daily_049",
    prompt: "What is a photo on your phone that always makes you smile?",
  },
  {
    id: "q_daily_050",
    prompt: "What kind of morning gets your whole day off on the right foot?",
  },
  {
    id: "q_daily_051",
    prompt: "What is a local spot in your town that everyone should visit once?",
  },
  {
    id: "q_daily_052",
    prompt: "What is something you're curious about learning this year?",
  },
  {
    id: "q_daily_053",
    prompt: "When do you feel the most focused and unbothered?",
  },
  {
    id: "q_daily_054",
    prompt: "What is a smell from winter that you genuinely love?",
  },
  {
    id: "q_daily_055",
    prompt: "What is the funniest misunderstanding you've ever been part of?",
  },
  {
    id: "q_daily_056",
    prompt: "What makes someone easy for you to trust?",
  },
  {
    id: "q_daily_057",
    prompt: "What is a hobby you tried once and immediately knew wasn't for you?",
  },
  {
    id: "q_daily_058",
    prompt: "What would your ideal slow vacation look like?",
  },
  {
    id: "q_daily_059",
    prompt: "What is a line from a film or book that still pops into your head?",
  },
  {
    id: "q_daily_060",
    prompt: "What small kindness from a stranger has stayed with you?",
  },
  {
    id: "q_daily_061",
    prompt: "What is your favorite way to move your body when you have energy?",
  },
  {
    id: "q_daily_062",
    prompt: "What meal would you order if you could have dinner anywhere tonight?",
  },
  {
    id: "q_daily_063",
    prompt: "What is a project or goal you're proud of sticking with?",
  },
  {
    id: "q_daily_064",
    prompt: "What makes a house immediately feel warm and lived-in?",
  },
  {
    id: "q_daily_065",
    prompt: "What is something you enjoyed as a kid that you still enjoy today?",
  },
  {
    id: "q_daily_066",
    prompt: "Who always knows how to make you laugh when you're stressed?",
  },
  {
    id: "q_daily_067",
    prompt: "What is a small boundary that protects your peace?",
  },
  {
    id: "q_daily_068",
    prompt: "What is the best live match, concert, or event you've attended?",
  },
  {
    id: "q_daily_069",
    prompt: "What is one object on your desk that says a lot about you?",
  },
  {
    id: "q_daily_070",
    prompt: "If you could wake up fluent in one extra language, which would it be?",
  },
  {
    id: "q_daily_071",
    prompt: "What is your favorite kind of long drive or train ride?",
  },
  {
    id: "q_daily_072",
    prompt: "What is something ordinary that feels luxurious to you?",
  },
  {
    id: "q_daily_073",
    prompt: "What is a memory with friends that still feels like yesterday?",
  },
  {
    id: "q_daily_074",
    prompt: "What song do you put on when you need a quick boost of energy?",
  },
  {
    id: "q_daily_075",
    prompt: "What is one thing you'd tell your younger self from three years ago?",
  },
  {
    id: "q_daily_076",
    prompt: "What dessert is impossible for you to turn down?",
  },
  {
    id: "q_daily_077",
    prompt: "What makes a weekend feel longer in the best way?",
  },
  {
    id: "q_daily_078",
    prompt: "What is a tiny routine you always do before going to sleep?",
  },
  {
    id: "q_daily_079",
    prompt: "What kind of work makes time fly without you noticing?",
  },
  {
    id: "q_daily_080",
    prompt: "What is the best view of water — sea, lake, or river — you've seen?",
  },
  {
    id: "q_daily_081",
    prompt: "What is a rule of thumb you actually live by?",
  },
  {
    id: "q_daily_082",
    prompt: "What is the most peaceful hour you've had in the last week?",
  },
  {
    id: "q_daily_083",
    prompt: "What is a topic you could talk about for an hour with zero prep?",
  },
  {
    id: "q_daily_084",
    prompt: "What kind of surprise do you genuinely enjoy?",
  },
  {
    id: "q_daily_085",
    prompt: "What is one thing in your routine you want to simplify?",
  },
  {
    id: "q_daily_086",
    prompt: "Which game — board, card, or video — always brings out your competitive side?",
  },
  {
    id: "q_daily_087",
    prompt: "What is a place where you always think more clearly?",
  },
  {
    id: "q_daily_088",
    prompt: "What is something good that happened to you by pure coincidence?",
  },
  {
    id: "q_daily_089",
    prompt: "What is a breakfast worth waking up early for?",
  },
  {
    id: "q_daily_090",
    prompt: "What makes a friendship feel effortless to you?",
  },
  {
    id: "q_daily_091",
    prompt: "What is one thing you recently noticed in your neighborhood for the first time?",
  },
  {
    id: "q_daily_092",
    prompt: "What is a piece of music you only listen to late at night?",
  },
  {
    id: "q_daily_093",
    prompt: "What is a small promise to yourself you're proud of keeping?",
  },
  {
    id: "q_daily_094",
    prompt: "If you could host a casual dinner for five people, what would you serve?",
  },
  {
    id: "q_daily_095",
    prompt: "What is something you've been meaning to thank someone for?",
  },
  {
    id: "q_daily_096",
    prompt: "What is your favorite way to spend a rainy Sunday indoors?",
  },
  {
    id: "q_daily_097",
    prompt: "What is a habit you admire in other people?",
  },
  {
    id: "q_daily_098",
    prompt: "What is one place from this past year you're glad you went?",
  },
  {
    id: "q_daily_099",
    prompt: "What always makes an ordinary weekday feel a little special?",
  },
  {
    id: "q_daily_100",
    prompt: "What is one thing you hope stays the same a year from now?",
  },
] as const;

export function getArtworkForPromptIndex(index: number): DailyArtwork {
  const artwork = DAILY_ARTWORKS[Math.abs(index) % DAILY_ARTWORKS.length];
  if (!artwork) {
    return DAILY_ARTWORKS[0]!;
  }
  return artwork;
}
