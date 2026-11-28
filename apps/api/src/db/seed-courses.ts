// Eight stars per constellation, in the order the lines are drawn (percent of the figure box).
export const CONSTELLATIONS: Record<string, [number, number][]> = {
  scorpius: [[88, 14], [76, 22], [66, 34], [58, 48], [52, 62], [40, 74], [24, 82], [12, 70]],
  libra: [[12, 62], [28, 40], [50, 24], [72, 40], [88, 62], [72, 78], [50, 84], [28, 78]],
  cassiopeia: [[8, 62], [24, 28], [46, 54], [66, 22], [90, 44], [78, 74], [50, 82], [30, 80]],
  'ursa-major': [[8, 34], [24, 44], [40, 50], [56, 40], [58, 62], [78, 70], [92, 44], [74, 24]],
  leo: [[20, 80], [14, 56], [26, 34], [44, 22], [58, 34], [52, 52], [74, 62], [90, 52]],
  lyra: [[50, 10], [38, 34], [62, 36], [34, 62], [66, 64], [42, 86], [58, 88], [50, 50]],
};

export interface SeedCourse {
  slug: string; title: string; subtitle: string; science: string; level: string; constellation: string; price: number; instructor: string;
  description: string; outcomes: string[]; lessons: { title: string; body: string }[]; quiz: { q: string; options: string[]; answer: number }[];
}

export const COURSES: SeedCourse[] = [
  {
    slug: 'vedic-astrology-foundations', title: 'Vedic Astrology Foundations', subtitle: 'Read your first birth chart with confidence.', science: 'astrology', level: 'beginner', constellation: 'scorpius', price: 79, instructor: 'Meera Iyer',
    description: 'A clear, practical introduction to Jyotish: the sidereal zodiac, the nine grahas, the twelve houses and the Vimshottari dasha timeline. You will finish able to read a real chart, including your own.',
    outcomes: ['Explain the sidereal zodiac and the Lahiri ayanamsa', 'Place the nine grahas in signs and houses', 'Find your lagna lord and its meaning', 'Read the current Vimshottari dasha'],
    lessons: [
      { title: 'What Jyotish is, and what it is not', body: 'Jyotish, the Vedic science of light, uses the real positions of the planets at the moment of birth as a mirror for tendencies and timing. It does not predict fixed outcomes: it describes weather, and you choose how to dress for it.\n\nIn this course we always separate what the chart shows from what we infer, and we never make medical, legal or financial claims.' },
      { title: 'The sidereal zodiac and the ayanamsa', body: 'The Vedic zodiac is anchored to the fixed stars. The tropical zodiac used in Western astrology drifts away from them by about one degree every seventy years. The gap today, about twenty-four degrees, is called the ayanamsa.\n\nThat is why your Vedic Sun sign is often the sign before the one you know. We use the Lahiri ayanamsa throughout.' },
      { title: 'The nine grahas', body: 'The grahas are the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and the two lunar nodes, Rahu and Ketu. Each has significations: the Sun is the self, the Moon the mind, Mars energy, Mercury intellect, Jupiter wisdom, Venus love, Saturn discipline.\n\nThe nodes are mathematical points where the Moon\'s path crosses the Sun\'s, and are treated as shadow planets.' },
      { title: 'The twelve houses', body: 'The chart is divided into twelve houses, each a field of life: self, wealth, courage, home, creativity, health, partnership, transformation, fortune, career, gains and loss.\n\nWe use whole-sign houses: the rising sign is the first house in full, and each following sign is the next house.' },
      { title: 'Finding the lagna and its lord', body: 'The lagna, or ascendant, is the sign rising on the eastern horizon at the moment of birth. It changes about every two hours, which is why an accurate birth time matters.\n\nThe planet that rules your lagna sign is your lagna lord, the most important planet in the chart. Its condition colours everything else.' },
      { title: 'Dignity: exalted, own and debilitated', body: 'A planet in its own sign or its sign of exaltation is strong and expresses its nature easily. A planet in its sign of debilitation struggles to deliver.\n\nDignity is a starting point, not a verdict: placement in a good house or aspects from friends can rescue a weak planet.' },
      { title: 'The Vimshottari dasha timeline', body: 'Vimshottari dasha divides a life into planetary periods totalling 120 years, starting from the Moon\'s nakshatra at birth. Each major period, or mahadasha, activates the themes of its planet.\n\nTo read the present, find the current mahadasha and antardasha, then ask where that planet sits and what it rules in your chart.' },
      { title: 'Quiz: foundations', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'What does the ayanamsa measure?', options: ['The Moon\'s speed', 'The gap between the tropical and sidereal zodiacs', 'The length of a dasha', 'The size of a house'], answer: 1 },
      { q: 'Which planet rules a Libra lagna?', options: ['Mars', 'Mercury', 'Venus', 'Saturn'], answer: 2 },
      { q: 'How many years is the full Vimshottari cycle?', options: ['90', '100', '108', '120'], answer: 3 },
    ],
  },
  {
    slug: 'numerology-essentials', title: 'Numerology Essentials', subtitle: 'The numbers hidden in your name and birth date.', science: 'numerology', level: 'beginner', constellation: 'libra', price: 39, instructor: 'Lucia Ferrante',
    description: 'Learn the Chaldean and Pythagorean systems, the Lo Shu grid and personal year cycles, and apply them to real names and dates.',
    outcomes: ['Calculate birth, life path and name numbers', 'Read a Lo Shu grid', 'Work out your personal year', 'Choose names and dates thoughtfully'],
    lessons: [
      { title: 'Why numbers? A short history', body: 'Number symbolism appears in many cultures, from Pythagorean schools in Greece to the Chaldean system of Babylon. Numerology treats numbers as patterns of character, not as magic.\n\nWe will use it as a language for reflection and not as proof of anything.' },
      { title: 'Reducing numbers to a single digit', body: 'Add the digits of a number until one digit remains. 1987 becomes 1 + 9 + 8 + 7 = 25, then 2 + 5 = 7. Some traditions keep 11 and 22 as master numbers.\n\nThis simple reduction is the engine behind every calculation in the course.' },
      { title: 'The birth number and the life path number', body: 'The birth number is the day of the month reduced to a single digit. The life path number reduces the whole date. Together they describe your innate temperament and the road you are travelling.\n\nA person born on the 14th has birth number 5, an energy of change and variety.' },
      { title: 'The name number', body: 'Each letter has a value. The Chaldean system uses one to eight, leaving nine as a sacred number. Add the letters of a name and reduce the total.\n\nThe name number shows how you present yourself to the world, which is why people sometimes adjust spelling.' },
      { title: 'The Lo Shu grid', body: 'The Lo Shu is a three-by-three magic square. Place each digit of your birth date in its cell. Missing digits show areas to consciously develop, and repeated digits show intensity.\n\nA grid with no 5 in the centre, for example, may suggest looking for steadiness.' },
      { title: 'Personal year cycles', body: 'Add your birth day and month to the current year and reduce. This gives your personal year, a nine-year cycle from beginnings to completions.\n\nYear one favours starting, year nine favours finishing and letting go.' },
      { title: 'Quiz: numerology', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'What is 1987 reduced to a single digit?', options: ['5', '7', '8', '9'], answer: 1 },
      { q: 'The Chaldean system leaves out which digit for letters?', options: ['1', '5', '8', '9'], answer: 3 },
      { q: 'A birth on the 14th has which birth number?', options: ['1', '4', '5', '14'], answer: 2 },
    ],
  },
  {
    slug: 'tarot-for-clarity', title: 'Tarot for Clarity', subtitle: 'A grounded, ethical way to read the cards.', science: 'tarot', level: 'beginner', constellation: 'cassiopeia', price: 49, instructor: 'Lucia Ferrante',
    description: 'Learn the structure of the 78-card deck, three reliable spreads and how to read with care for the person in front of you.',
    outcomes: ['Describe the major and minor arcana', 'Read one-, three- and five-card spreads', 'Interpret reversed cards without drama', 'Hold an ethical reading'],
    lessons: [
      { title: 'How the deck is built', body: 'The tarot has seventy-eight cards: twenty-two major arcana, which mark big themes of a life, and fifty-six minor arcana in four suits, which describe daily experience.\n\nThe suits map to fire (wands), water (cups), air (swords) and earth (pentacles).' },
      { title: 'The major arcana as a journey', body: 'From The Fool to The World, the majors can be read as one journey from innocence to wholeness. When a major appears, ask what larger chapter you are in.\n\nDo not hurry to the meaning in a book: first describe what you see on the card.' },
      { title: 'The four suits and the court cards', body: 'Wands are energy and ambition. Cups are feeling and relationship. Swords are thought and conflict. Pentacles are work and money.\n\nThe court cards (page, knight, queen, king) are best read as ways of acting: stages of maturity in the suit\'s element.' },
      { title: 'The one-card daily draw', body: 'Draw one card each morning, name three things you notice and ask what it invites you to pay attention to today. Review it in the evening.\n\nThis builds a personal vocabulary faster than any book.' },
      { title: 'Three-card spreads', body: 'A simple past, present and future spread is a good start, but try situation, challenge and advice instead. It keeps the reading practical.\n\nRead the cards together as a sentence, not one by one.' },
      { title: 'Reversed cards and ethics', body: 'A reversed card often means the energy is blocked, internal or delayed rather than bad. Read it as a question.\n\nNever predict death, illness or pregnancy, and never replace a doctor, lawyer or financial adviser.' },
      { title: 'Quiz: tarot', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'How many cards are in a tarot deck?', options: ['52', '72', '78', '88'], answer: 2 },
      { q: 'Which suit is linked to feeling and relationship?', options: ['Wands', 'Cups', 'Swords', 'Pentacles'], answer: 1 },
      { q: 'A reversed card most usefully means…', options: ['Bad luck', 'A blocked or inward energy', 'The reading is wrong', 'Nothing'], answer: 1 },
    ],
  },
  {
    slug: 'palmistry-reading-the-hand', title: 'Palmistry: Reading the Hand', subtitle: 'Lines, mounts and shapes, in plain language.', science: 'palmistry', level: 'beginner', constellation: 'ursa-major', price: 45, instructor: 'Daniel Okafor',
    description: 'A careful introduction to hand shapes, the major lines and the mounts, with advice on how to read without scaring anyone.',
    outcomes: ['Identify the four hand shapes', 'Locate the heart, head, life and fate lines', 'Read the mounts', 'Give a kind and honest reading'],
    lessons: [
      { title: 'How to look at a hand', body: 'Start with the dominant hand for the present and the other for what you were born with. Look at the whole hand first: its shape, colour, warmth and the flexibility of the fingers.\n\nBring good light and be gentle: the hand is intimate.' },
      { title: 'The four hand shapes', body: 'Earth hands are square with short fingers and speak of practicality. Air hands are square with long fingers and suggest thinkers. Fire hands have long palms and short fingers: energy and drive. Water hands are long with long fingers: sensitivity.\n\nShapes are tendencies, not boxes.' },
      { title: 'The heart line', body: 'The heart line sits highest across the palm and describes how you give and receive affection. A long curved line suggests warmth. A short straight one suggests reserve.\n\nAvoid pronouncing on relationships: describe the style, not the outcome.' },
      { title: 'The head line', body: 'The head line shows thinking style. A straight line points to pragmatism, a sloping one to imagination. A fork at the end, the writer\'s fork, is said to indicate two ways of seeing a problem.\n\nA broken line is not a bad sign: it is a change of mind.' },
      { title: 'The life line and the fate line', body: 'The life line curves around the base of the thumb and shows vitality and life changes, not length of life. Never read it as how long someone will live.\n\nThe fate line runs up the centre and relates to career and sense of direction.' },
      { title: 'The mounts', body: 'The fleshy pads under the fingers are the mounts: Jupiter (ambition), Saturn (seriousness), Apollo (creativity), Mercury (communication), Venus (love) and the Moon (imagination).\n\nA well-developed mount shows that quality is strong.' },
      { title: 'Quiz: palmistry', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'Which line describes thinking style?', options: ['Heart line', 'Head line', 'Life line', 'Fate line'], answer: 1 },
      { q: 'The life line shows…', options: ['How long you will live', 'Vitality and life changes', 'Wealth', 'Marriage'], answer: 1 },
      { q: 'Which mount is linked to creativity?', options: ['Jupiter', 'Saturn', 'Apollo', 'Venus'], answer: 2 },
    ],
  },
  {
    slug: 'vastu-for-modern-homes', title: 'Vastu for Modern Homes', subtitle: 'Orientation, light and flow, without superstition.', science: 'vastu', level: 'intermediate', constellation: 'leo', price: 59, instructor: 'Meera Iyer',
    description: 'The principles of Vastu Shastra applied to real apartments and houses: directions, the five elements and practical, low-cost adjustments.',
    outcomes: ['Find the eight directions and their elements', 'Read a floor plan for orientation', 'Apply gentle, low-cost corrections', 'Avoid fear-based advice'],
    lessons: [
      { title: 'What Vastu is', body: 'Vastu Shastra is the traditional Indian science of space. At its core it is about orientation, light, air and the balance of the five elements in a building.\n\nGood Vastu usually overlaps with good design: natural light, ventilation and clear circulation.' },
      { title: 'The eight directions and five elements', body: 'North-east is associated with water and clarity. South-east with fire. South-west with earth and stability. North-west with air.\n\nUse a real compass and not your phone\'s map orientation when checking a room.' },
      { title: 'The entrance and the living room', body: 'The entrance is where energy, and in practice people and light, come in. Keep it clear, well lit and welcoming.\n\nThe living room is best in the north or east, with heavier furniture in the south or west.' },
      { title: 'Kitchen and bedroom', body: 'The kitchen sits well in the south-east, the home of fire. The master bedroom is traditionally in the south-west for stability.\n\nIf your layout differs, a gentle correction is better than moving house.' },
      { title: 'Gentle corrections', body: 'Rearrange furniture, add light, colour and plants and clear clutter. Avoid expensive structural changes sold on fear.\n\nA good consultant explains the reasoning and offers a free, simple fix first.' },
      { title: 'Working with rented homes', body: 'You do not need to change a rented home. Focus on the bed, desk and entrance. Orient your desk to face north or east if possible.\n\nSmall habits matter more than large demolitions.' },
      { title: 'Quiz: Vastu', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'Which direction is linked to fire in Vastu?', options: ['North-east', 'South-east', 'South-west', 'North-west'], answer: 1 },
      { q: 'A good first response to a Vastu problem is…', options: ['Demolish a wall', 'A gentle, low-cost correction', 'Move house', 'Buy a remedy'], answer: 1 },
      { q: 'North-east is associated with…', options: ['Fire', 'Earth', 'Water and clarity', 'Metal'], answer: 2 },
    ],
  },
  {
    slug: 'gemology-for-buyers', title: 'Gemology for Buyers', subtitle: 'How to judge a stone and read a lab report.', science: 'gemology', level: 'beginner', constellation: 'lyra', price: 69, instructor: 'Daniel Okafor',
    description: 'A buyer\'s guide to coloured stones: the four Cs, treatments, origins, lab reports and how to ask the right questions.',
    outcomes: ['Judge colour, clarity, cut and carat', 'Recognise common treatments', 'Read a laboratory report', 'Spot unrealistic prices'],
    lessons: [
      { title: 'Why gemology matters for a buyer', body: 'Most people buy a stone once, and rely entirely on the seller. A little knowledge protects you and lets you appreciate what you are paying for.\n\nWe focus on the questions to ask and the documents to read.' },
      { title: 'Colour: hue, tone and saturation', body: 'Colour is judged by hue (the basic colour), tone (light to dark) and saturation (vividness). The best stones are vivid and neither too light nor too dark.\n\nView a stone in daylight and warm light: some change a great deal.' },
      { title: 'Clarity and inclusions', body: 'Nearly all coloured stones have inclusions. Eye-clean means none are visible at normal distance. Some inclusions are proof of natural origin, such as the silk in a sapphire.\n\nThe real question is whether an inclusion affects beauty or durability.' },
      { title: 'Cut and carat', body: 'A well-cut stone is lively, with no window (a see-through area) and no dark extinction zone. Carat is weight: stones of different gem types of the same carat weight have different sizes.\n\nAlways check the millimetre size too.' },
      { title: 'Treatments and disclosure', body: 'Heat treatment of sapphire and ruby is routine and accepted when disclosed. Oiling of emerald is also common. Fracture filling and diffusion are lower-value treatments and must be disclosed.\n\nThe price of an unheated stone is much higher: make sure you are paying for what you get.' },
      { title: 'Reading a lab report', body: 'A report from a reputable lab lists species, weight, dimensions, colour, treatment and sometimes origin. Check that the report number matches the stone and ask for the lab\'s online verification.\n\nBe wary of reports from unknown labs.' },
      { title: 'Quiz: gemology', body: 'Check what you have learned. You need 60 percent to pass.' },
    ],
    quiz: [
      { q: 'Which treatment is routine for sapphire and ruby?', options: ['Heating', 'Painting', 'Dyeing red', 'Coating'], answer: 0 },
      { q: 'Eye-clean means…', options: ['No inclusions exist', 'No inclusions are visible at normal distance', 'The stone is flawless', 'The stone is synthetic'], answer: 1 },
      { q: 'What should match the stone?', options: ['The sales slip', 'The lab report number', 'The box', 'The ring size'], answer: 1 },
    ],
  },
];
