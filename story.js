// ============================================================
//  OUR LITTLE WORLD — Personalization & Story Config
//  Edit any text, names, coupons, or add photo paths below!
//  To use a real photo for a spot, drop it in a "photos" folder
//  next to index.html and set e.g. photo: "photos/nashik.jpg"
// ============================================================

window.WORLD_STORY = {
  title: "Our Little World",
  subtitle: "A tiny universe built for Meethudi — my Malkin",
  defaultP1Name: "Me",
  defaultP2Name: "Meethudi",
  p2Nickname: "Malkin",
  dedicationBadge: "For My Malkin",

  // Chronological journey — beginning with Shri Radha Krishna's blessings!
  memories: [
    {
      id: "radha_krishna_temple",
      order: 1,
      era: "First Blessings • Chapter 01",
      title: "Shri Radha Krishna Mandir",
      locationLabel: "Shri Radha Krishna Mandir",
      shortHint: "First, take blessings of Shri Radha Krishna together!",
      photo: "", // Optional: "photos/chapter1_mandir.jpg"
      accentColor: "#ffd166",
      badgeText: "Radhe Radhe 🙏",
      isTemple: true,
      story: [
        "Every beautiful journey should begin with blessings. Before walking through our memories, let's stand together before Shri Radha Krishna, ring the golden bell, and bow our hearts in gratitude.",
        "May their divine light always surround us with pure love, patience, joy, peace, and endless warmth.",
        "Radhe Radhe — with Shri Radha Krishna's blessings guiding us, let's walk forward together through every chapter of our story!"
      ],
      dialogue: [
        { speaker: "npc", name: "Temple Priest", text: "Radhavallabh Shri Harivansh, naam jap karte rehna vaani paath karte rehna isi se hi Shri Radhavallabh lal ji prassann hoyenge. Grahasth mai rehkar uttam bhajan karna. Shri Harivansh" },
        { speaker: "p1", text: "Let's take their blessings first before starting our little journey." },
        { speaker: "p2", text: "Shri Harivansh! Always blessed together — let's move forward!" }
      ],
      buttonText: "Take Blessings & Begin Our Journey 🙏"
    },
    {
      id: "home_tuition_7th",
      order: 2,
      era: "7th Std • Chapter 02",
      title: "Home Tuition — Where We First Met",
      locationLabel: "7th Std Home Tuition",
      shortHint: "Visit the cozy 7th Std Home Tuition",
      photo: "", // Optional: "photos/chapter2_7th.jpg"
      accentColor: "#f6b26b",
      badgeText: "First Hello",
      story: [
        "Every big story starts quietly. Ours started in 7th standard, in a cozy little home tuition.",
        "Neither of us knew back then that the person sitting in that same room would end up becoming my favourite person in the whole world.",
        "Funny how life sneaks its best blessings into ordinary afternoons with notebooks, chalk, and quiet smiles."
      ],
      dialogue: [
        { speaker: "p1", text: "Do you still remember our 7th std home tuition days?" },
        { speaker: "p2", text: "Haha, who knew that was the start of everything!?" },
        { speaker: "p1", text: "If I could go back to that room, I'd still smile at you first." }
      ]
    },
    {
      id: "traveller_bus_nashik",
      order: 3,
      era: "End of 8th Std • Chapter 03",
      title: "The Traveller Bus to Nashik",
      locationLabel: "Nashik Audition Bus",
      shortHint: "Find the Traveller Bus headed to Nashik",
      photo: "", // Optional: "photos/chapter3_nashik.jpg"
      accentColor: "#78c6f7",
      badgeText: "Melody on Wheels",
      story: [
        "At the end of 8th standard, fate gave us a second chapter — inside a noisy, joyful Traveller bus heading toward Nashik for a singing audition.",
        "Surrounded by so many friends, adults, laughter, and road-trip chaos, we met again... and somehow that whole crowded journey became a memory I still replay like a favourite song.",
        "Maybe the audition was about singing, but my heart definitely remembered the music of that ride."
      ],
      dialogue: [
        { speaker: "p1", text: "Remember how packed this Traveller was on the way to Nashik?" },
        { speaker: "p2", text: "So many friends, adults, songs, and nonstop chatter!" },
        { speaker: "p1", text: "Best road trip ever — because you were on that bus." }
      ]
    },
    {
      id: "vijay_sir_tuition_9th",
      order: 4,
      era: "9th Std • Chapter 04",
      title: "Vijay Sir's Tuition Classes",
      locationLabel: "Vijay Sir's Tuition",
      shortHint: "Head to Vijay Sir's 9th Std Tuition",
      photo: "", // Optional: "photos/chapter4_vijaysir.jpg"
      accentColor: "#7dd89b",
      badgeText: "Where It Really Began",
      story: [
        "9th standard. Vijay Sir's tuition. That's where our real journey officially started.",
        "Between lectures, homework, glances across the classroom, and walking out after class, you stopped being just someone I knew — and started becoming the best part of every single day.",
        "Forever grateful to that classroom (and to Vijay Sir!) for bringing our paths together properly."
      ],
      dialogue: [
        { speaker: "npc", name: "Vijay Sir", text: "Attention 9th std batch! No smiling across the benches — save it for after class!" },
        { speaker: "p2", text: "Oops... busted!" },
        { speaker: "p1", text: "Honestly? Worth it. Thank you, Vijay Sir, for the best seat in life." }
      ]
    },
    {
      id: "hindi_marathi_diwali",
      order: 5,
      era: "Hindi & Marathi Classes • Chapter 05",
      title: "Anjali Ma'am's Home Tuition",
      locationLabel: "Anjali Ma'am's Tuition",
      shortHint: "Visit Anjali Ma'am's Hindi & Marathi Tuition (south)",
      photo: "", // Optional: "photos/chapter5_anjalimam.jpg"
      accentColor: "#d99be6",
      badgeText: "Growing Closer",
      story: [
        "Our second home tuition — Hindi and Marathi classes with our sweet Anjali Ma'am, who was almost 60 and always so warm and kind — was where we quietly came closer than ever before.",
        "Between grammar notes, poems, little jokes across the desk, and walking out after class, every ordinary afternoon felt lighter just because we shared it.",
        "Forever grateful to Anjali Ma'am's cozy home classroom for bringing us even closer."
      ],
      dialogue: [
        { speaker: "npc", name: "Anjali Ma'am", text: "Shabhash bachchon! Always stay kind, curious, and keep smiling together." },
        { speaker: "p1", text: "Remember how close we became during Hindi & Marathi classes here?" },
        { speaker: "p2", text: "Best tuition memories — and the sweetest teacher ever!" }
      ],
      buttonText: "Keep in Our Heart ♥"
    },
    {
      id: "proposal_night",
      order: 6,
      era: "7:00 PM to 12:38 AM • Chapter 06",
      title: "Proposal",
      locationLabel: "Proposal",
      shortHint: "Walk north-east to the moonlit train stop: Proposal",
      photo: "", // Optional: "photos/chapter6_proposal.jpg"
      accentColor: "#fffc59",
      badgeText: "still confused... but yes ♥",
      isProposal: true,
      story: [
        "That unforgettable night happened online on Snapchat. I was sitting at home, and you were on a train heading to attend a wedding.",
        "At almost 7:00 PM, I finally gathered all my courage and sent you: \"I love you.\"",
        "You thought about it for hours as the train rolled through the night — and then at almost 12:38 AM, your two cutest messages arrived: \"still confused\" ... and \"but yes.\" My favourite midnight notification, forever."
      ],
      dialogue: [
        { speaker: "p1", text: "7:00 PM (at home on Snapchat): I love you ♥" },
        { speaker: "p2", text: "12:38 AM (on the wedding train): still confused" },
        { speaker: "p2", text: "12:38 AM: but yes ♥" }
      ],
      buttonText: "still confused... but YES! ♥"
    },
    {
      id: "chai_treat_stop",
      order: 7,
      era: "Everyday Magic • Chapter 07",
      title: "Our Little Chai & Treat Stop",
      locationLabel: "Chai & Treat Garden",
      shortHint: "Visit the cozy Chai & Treat Garden in the south-west",
      photo: "", // Optional: "photos/chapter7_chai.jpg"
      accentColor: "#ff9eb8",
      badgeText: "Malkin's Favourite",
      story: [
        "Between the big milestones live the moments I love just as much — random cravings, shared snacks, warm cups of chai, ice cream runs, and sitting together laughing over nothing at all.",
        "This little corner is for every ordinary evening that turned extraordinary simply because you were right beside me."
      ],
      dialogue: [
        { speaker: "p1", text: "What is Malkin ordering today? Chai, ice cream, or both?" },
        { speaker: "p2", text: "Obviously both — and you're sharing half!" },
        { speaker: "p1", text: "Deal. Best table in town is wherever you sit." }
      ],
      buttonText: "Cheers to Us ☕♥"
    }
  ],

  // Secret finale unlocked after visiting all 7 memory spots
  finale: {
    id: "lantern_pier",
    title: "Our Forever Lantern Pier",
    subtitle: "With Shri Radha Krishna's blessings — from 7th std to forever.",
    letterTitle: "To My Dearest Meethudi (Malkin)",
    letterParagraphs: [
      "Oohhhhkkkk!!! So Shriji ki kripa se humko 4 saal ho chuke hain!!! 🕺🕺🕺🕺🕺",
      "I know main late hoon... Main tab achhe se wish nahi kar paaya, naa hi kuch special kar paaya. Toh abhi aapne dekh hi liya mera tareeka!! 😋",
      "Bahot mehnat, pyaar aur jhagdon ke saath humne apne ye 4 saal bita diye, aur abhi toh aur bhi aage jaana hai!!",
      "Aise hi saath mein rehna, maze karna, masti karna aur aise hi aage badhte rehna!!",
      "Woh saari yaadein, ki kaise maine propose kiya tha, wagera-wagera, woh toh tune dekh hi liya hoga... Bas ab aage bhi aise hi saath dete rehna.",
      "Aur haan, meri Dadi ko galat saabit karke hi rehna!! Woh kehti hain ki \"Tujhse shaadi kaun karega?\" Toh tu unhe jawab de hi dena!! 😂😂",
      "Bas zyada kuch toh mujhe aata nahi hai, jo kar paaya woh kiya. Agar kuch kami reh gayi ho toh maaf kar dena.",
      "Aise hi lage rehna aur meri baatein maanti rehna!!! Bhale hi saari nahi, par main-main baatein toh meri maan hi lena, kyuki mujhe meri wife ko bhi toh aage ke liye ready karna hai!! Tune toh apna pati set kar liya, ab mujhe bhi toh apni patni ko poora-poora set karna hai!! Isliye baatein maanna... okayyy??! 😂❤️",
      "Chalo, isi ke saath ye note end karta hoon...",
      "Aise hi saath rehna meri Meethudiii!! 😋😋"
    ],
    letterSignoff: "I LOVE YOUUU SO MUCHHH!!! ❤️❤️",
    lanternWishes: [
      "Shri Harivansh ♥",
      "still confused... but yes!",
      "12:38 AM forever",
      "Forever my Malkin",
      "More road trips together",
      "Always holding your hand",
      "From 7th std to forever",
      "Meethudi = Home"
    ]
  },

  // Cute redeemable real-life coupons inside the Journal
  coupons: [
    { id: "icecream", icon: "🍦", title: "Late-Night Dessert Run", desc: "Your favourite ice cream or sweet treat — anytime you say!" },
    { id: "movie", icon: "🎬", title: "Movie Night: Malkin Picks", desc: "Full remote control rights, zero complaints, extra snacks." },
    { id: "drive", icon: "🚌", title: "Our Own Road Trip", desc: "Playlist curated by you — Nashik-bus energy, just way comfier." },
    { id: "hug", icon: "🤗", title: "Unlimited Warm Hugs", desc: "No expiry date. Redeemable instantly, forever." },
    { id: "food", icon: "🍜", title: "Treat Date On Me", desc: "Whatever Malkin is craving — no debate, straight to eating!" },
    { id: "sorry", icon: "👑", title: "Win Any Cute Argument", desc: "Flash this card and I'll smile and admit you were right." }
  ],

  // Secret Easter Eggs
  catMessages: [
    "Meow! Official ruling: Malkin is always right.",
    "Purr~ This cat ships you two since 7th std!",
    "Meow! Don't forget to hold hands (press H or tap the heart)!",
    "Purr~ Extra luck unlocked for both of you!"
  ]
};
