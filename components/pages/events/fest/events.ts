export type Motion = "swirl" | "up" | "down" | "drift" | "twinkle";

export type SubEvent = {
  n: string;
  t: string;
  k: string;
  d: string;
  dt?: string;
  v?: string;
  ct?: string;
  /** Team size as per the rulebook, e.g. "Solo" or "5-40 members". */
  sz?: string;
};

export type MainEvent = {
  slug: string;
  n: string;
  c: string;
  t: string;
  h: number;
  g: string;
  mo: Motion;
  bg: string;
  rangoli: string;
  r: number;
  fx: number;
  dt?: string;
  v?: string;
  ct?: string;
  s: SubEvent[];
};

const TY = { I: "Individual Event", T: "Team Event", D: "Duo Event" } as const;

export const DEF = {
  dt: "Coming soon",
  v: "Upcoming",
  ct: "",
};

const ev = (
  slug: string,
  n: string,
  c: string,
  t: string,
  h: number,
  g: string,
  mo: Motion,
  r: number,
  fx: number,
  s: string[],
  ct?: string
): MainEvent => ({
  slug,
  n,
  c,
  t,
  h,
  g,
  mo,
  r,
  fx,
  ct,
  bg: `/events/bg/${slug}.webp`,
  rangoli: `/events/rangoli/${slug}.webp`,
  s: s.map((x) => {
    const [n, y, k, d, sz] = x.split("|");
    return { n, t: TY[y as keyof typeof TY], k, d, sz };
  }),
});

export const EVENTS: MainEvent[] = [
  ev(
    "abhinay",
    "Abhinay",
    "Theatre",
    "The world is a stage",
    4,
    "❖",
    "down",
    1.5144,
    0.5,
    [
      "Rangmanch|T|Stage Play|The grand stage awaits: sets, costumes and a full cast for theatrical excellence.|No limit (2-50 members) + lights, sound, spot & 3 backstage",
      "Asmita|I|Monoact|One actor, many characters, infinite emotion. Solo theatre at its finest.|Solo (up to 4 backstage helpers)",
      "Hullad|T|Street Play|Raw, powerful street theatre that speaks to society and moves the masses.|10-30 members (incl. musicians)",
      "Chestha|T|Mime|Express without words. The art of silent storytelling through movement.|3-12 members (incl. crew)",
    ],
    "Anand Manmora: +91 93524 45131, Shubham: 7877126672"
  ),
  ev(
    "bandish",
    "Bandish",
    "Indian Classical",
    "Classical notes, timeless beauty",
    36,
    "✦",
    "twinkle",
    2.2745,
    0.4767,
    [
      "Sur|I|Classical Solo Singing|Immerse yourself in the depth of Indian classical vocals and ragas.|Solo",
      "Sanlayan|I|Solo Percussion Instrumentals|From the tabla to the drums, let the rhythm speak through percussion mastery.|Solo",
      "Kriti|I|Original Composition|Perform a song you wrote and composed yourself, and win hearts with your own creation.|Solo (1 accompanying instrument allowed)",
      "Swar Sangati|T|Choir & Acapella|Voices unite in perfect harmony.|4-20 members (one team per college)",
      "Raagsamar|T|Unplugged Band|Acoustic fusion of classical and contemporary. Raw talent, pure music.|3-10 members",
      "Ragascape|T|Music Production|Where raw musical soul meets pure imagination. Step into the studio of the mind.|Up to 3 members (solo allowed)",
    ],
    "Anand Manmora: +91 93524 45131, Rudra: 9737011173"
  ),
  ev(
    "crosswindz",
    "Crosswindz",
    "Music",
    "Where melodies meet the soul",
    222,
    "♪",
    "up",
    1.5078,
    0.5,
    [
      "Auralis|I|Solo Singing|One voice, one stage, infinite possibilities. Let your vocals shine.|Solo (1 accompanist allowed)",
      "Strumento|I|Solo Instrumentals|Master your instrument and captivate with your musical prowess.|Solo",
      "Spitfire|I|Rap Battle|Bars, flow and wordplay. Battle it out in the ultimate rap showdown.|Solo",
      "Box-Blitz|I|Beat Boxing|Create beats with just your voice. The human beatbox competition.|Solo",
      "Battle of Bands|T|Band Competition|Assemble your crew and rock the stage for ultimate glory.|3-15 members",
    ],
    "Shyam Swarnkar: +91 99297 15288, Aditya: 9891558077"
  ),
  ev(
    "enquizta",
    "Enquizta",
    "Quiz",
    "Knowledge is the ultimate power",
    285,
    "?",
    "up",
    1.4945,
    0.5,
    [
      "India Quiz|T|India Knowledge Quiz|Test your knowledge of Indian history, culture, politics and more.|Up to 3 members (solo allowed)",
      "MELA Quiz|T|Movies, Entertainment, Literature & Arts|Bollywood, books, art and everything entertainment.|Up to 3 members (solo allowed)",
      "General Quiz|T|The Ultimate Knowledge Test|Test your knowledge across all domains and topics.|Up to 3 members (solo allowed)",
      "Sports Quiz|T|Sports Knowledge Quiz|From cricket to Olympics, test your sporting knowledge.|Up to 3 members (solo allowed)",
      "Sci-Biz-Tech Quiz|T|Science, Business & Technology|Innovation, markets and scientific discoveries.|Up to 3 members (solo allowed)",
      "Food Quiz|T|Culinary Knowledge Quiz|Cuisines, ingredients, cooking techniques and food culture.|Up to 3 members (solo allowed)",
    ],
    "Adhiraj: +91 99505 76406, Mohit: 7742098076"
  ),
  ev(
    "mirage",
    "Mirage",
    "Fashion",
    "Where fashion meets fantasy",
    258,
    "◆",
    "drift",
    1.5011,
    0.5,
    [
      "Design Elegante|T|Designer Show|Design, create and present a stunning fashion collection on the ramp.|At least 8 models + designers",
      "Mr. KY|I|Mr. Kashiyatra|Confidence, style and personality. The hunt for Mr. Kashiyatra 2027.|Solo",
      "Miss KY|I|Miss Kashiyatra|Grace, elegance and charisma. The search for Miss Kashiyatra 2027.|Solo",
      "Costume Design|T|Costume Creation|Transform fabrics into art. Creative costume design competition.|2-7 members (1 model + helpers)",
    ],
    "Sumit: +91 89493 28424, Shubham: 7877126672"
  ),
  ev(
    "natraj",
    "Natraj",
    "Dance",
    "Dance like the cosmos is watching",
    325,
    "✿",
    "swirl",
    2.3563,
    0.5064,
    [
      "Bliss|T|Western Group Dance|Synchronised moves, electrifying energy. Western group dance at its best.|5-40 members (3-30 on stage)",
      "Razzmatazz|T|Folk Dance|Celebrate India's rich folk traditions through vibrant regional dances.|5-15 members",
      "Cut a Rug|I|Western Solo Dance|Unleash your inner dancer and let the rhythm take over the stage.|Solo",
      "Ecstasy|D|Duet Dance|Two dancers, one rhythm. Harmony and chemistry take centre stage.|2 members",
      "Glitz|I|Solo Folk & Classical Dance|Grace meets tradition. Showcase classical and folk solo excellence.|Solo",
      "Cypher of Mobs|T|Street Battle|Crews battle with power, passion and raw street energy.|5-10 members",
    ],
    "JSC: +91 83097 23081, Zaid: 9479412241"
  ),
  ev(
    "samwaad",
    "Samwaad",
    "Literary",
    "The power of words",
    205,
    "❝",
    "drift",
    1.4814,
    0.5,
    [
      "Scripturesque|I|Creative Writing|Write poetry or prose in English or Hindi on a topic given on the spot.|Solo",
      "What's The Word?|T|Word Games|Vocabulary, wordplay and linguistic challenges for the word nerds.|2 members",
      "An Indian HELM Quiz|T|History, Entertainment, Literature & Mythology|Deep dive into Indian culture and stories.|2-3 members",
      "The Legend of Sir Speak-A-Lot|I|English Elocution & Poetry Slam|Eloquence and spoken word poetry in English.|Solo",
      "Madhurima|I|Hindi Poetry Slam|Hindi kavita with passion. Perform your original Hindi verses.|Solo",
      "Battlefront|I|English Debate|Argue both sides in a Turncoat round, then go head to head in one-on-one debates.|Solo",
      "Just A Minute!|I|JAM|Think on your feet. Speak for a minute without hesitation or repetition.|Solo",
      "Tark Sangat|T|Hindi Debate|हिंदी वाद-विवाद: पहले टर्नकोट चरण, फिर एक-बनाम-एक मुकाबला।|2 members",
      "Qissagoi|I|Hindi Storytelling|The art of storytelling in Hindi. Weave tales that captivate.|Solo",
      "Improv Comedy|T|Improvisational Comedy|Quick wit, spontaneous humour. Comedy without a script.|3-5 members",
      "A Jester's Court|I|Stand-Up Comedy|Take the mic and make them laugh. Original stand-up sets.|Solo",
      "Ashubhashan|I|Impromptu Speaking|Think on your feet and speak eloquently with no preparation.|Solo",
    ],
    "Mourya: 9356774728, Onkar: 8149353809"
  ),
  ev(
    "toolika",
    "Toolika",
    "Art",
    "Art speaks where words fail",
    95,
    "●",
    "down",
    2.1918,
    0.6312,
    [
      "Fusion Frames|T|Group Art Battle|Blend techniques and mediums to create unique artistic expressions.|3 members (age 18-26)",
      "Spoil The Tees!|T|T-Shirt Painting|Transform plain tees into wearable art with your creative designs.|Up to 3 members (solo allowed)",
      "Skin Canvas|T|Face & Body Art|The human body as your canvas. Face painting and body art.|Up to 2 members (solo allowed)",
      "Vastra Shilp|T|Paper Costume Designing|Craft stunning costumes using only paper. Sustainable fashion art.|Up to 4 members (solo allowed)",
      "Soap Carving|T|Soap Sculpture|Sculpt intricate designs from bars of soap. Delicate precision art.|Up to 2 members (solo allowed)",
      "Live Sketching|I|On-the-Spot Sketching|Capture the moment. Quick sketching competition under time pressure.|Solo",
      "Rangriti|T|Rangoli Making|Traditional floor art. Create stunning rangoli designs with colours.|1-3 members",
    ],
    "Akash: +91 91663 43505, Aditya Sharma: 9084075482"
  ),
];
