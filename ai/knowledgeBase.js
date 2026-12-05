const CRISIS_KEYWORDS = [
  "right now",
  "in danger",
  "attacking",
  "hitting me",
  "beating me",
  "bleeding",
  "kill me",
  "suicide",
  "hurt myself",
  "trap",
  "locked me",
  "emergency",
  "help now",
  "danger",
  "አሁን",
  "አደጋ",
  "ሊገድለኝ",
  "እየመታኝ",
  "ደም",
  "ራሴን",
  "ድረሱልኝ",
];

const TOPICS = [
  {
    id: "privacy_consent",
    keywords: [
      "privacy", "anonymous", "name", "phone", "share", "consent", "who sees",
      "police", "secret", "safe", "pin", "code", "delete", "coordinator",
      "ሚስጥር", "ስም", "ስልክ", "ፈቃድ", "ማን ያየዋል", "ፖሊስ", "ደህንነት", "መሰረዝ",
    ],
    actions: ["intake", "case"],
    en: [
      "Your privacy stays under your control on Dimts:",
      "• **No account or name needed:** You never enter your real name, email, or street address to ask for support.",
      "• **You choose per organization:** Only your requested service and general sub-city are checked first. Your written notes, photos, or situation type stay **Off** unless you switch them **On** for a specific organization.",
      "• **Metadata protection:** Location/device details are stripped from uploaded photos before sending, and contact info can wait until after an organization accepts.",
      "• **Withdraw anytime:** Using your Case Code and 6-digit PIN, you can stop sharing with any organization or permanently delete your entire case.",
    ].join("\n"),
    am: [
      "በድምፅ ውስጥ የእርስዎ ግላዊነት ሙሉ በሙሉ በእርስዎ ቁጥጥር ስር ነው፡",
      "• **ስም ወይም መለያ አያስፈልግም፡** እርዳታ ለመጠየቅ እውነተኛ ስምዎን፣ ኢሜይልዎን ወይም ትክክለኛ አድራሻዎን መስጠት አይጠበቅብዎትም።",
      "• **በየድርጅቱ እርስዎ ይመርጣሉ፡** የተጻፉ ማስታወሻዎች፣ ፎቶዎች እና የመገናኛ መረጃዎች እርስዎ ካላበሩ በስተቀር አይጋሩም።",
      "• **የፎቶ መረጃ ጥበቃ፡** ከሚጫኑ ፎቶዎች የቦታ እና የስልክ መረጃ (EXIF) በራስ-ሰር ይጸዳል።",
      "• **በማንኛውም ጊዜ ማቆም ይችላሉ፡** በጉዳይ ኮድዎ እና ባለ 6-አሃዝ PIN ተመልሰው ማጋራትን ማቆም ወይም ጉዳይዎን ሙሉ በሙሉ መሰረዝ ይችላሉ።",
    ].join("\n"),
  },
  {
    id: "medical_care",
    keywords: [
      "medical", "doctor", "clinic", "hospital", "injury", "injured", "pregnant",
      "hiv", "pep", "rape", "sexual", "assault", "pain", "checkup", "72",
      "ህክምና", "ዶክተር", "ክሊኒክ", "ሆስፒታል", "ጉዳት", "ጥቃት", "ወሲባዊ", "እርግዝና",
    ],
    actions: ["intake", "emergency"],
    en: [
      "Confidential medical support can focus purely on your health and comfort:",
      "• **Time-sensitive care (72-hour window):** If physical or sexual harm happened recently, clinics can provide confidential checkups, injury care, emergency contraception, and preventive HIV treatment (**PEP**, most effective within **72 hours**).",
      "• **You are in charge at the clinic:** You can ask for a female health worker where available and share only what feels comfortable.",
      "• **No forced police report:** Seeking medical care does not force you to file a police report. Medical records can also be documented privately in case you decide to use them later.",
      "• Tap **Browse Support Options** below and choose **Medical care** to see verified clinics in your area.",
    ].join("\n"),
    am: [
      "ሚስጥራዊ የህክምና ድጋፍ በጤናዎ እና በደህንነትዎ ላይ ብቻ ያተኩራል፡",
      "• **ፈጣን ህክምና (በ72 ሰዓት ውስጥ)፡** የአካል ወይም ወሲባዊ ጥቃት በቅርቡ ከደረሰ፣ ክሊኒኮች ሚስጥራዊ ምርመራ፣ የቁስል ህክምና፣ የድንገተኛ እርግዝና መከላከያ እና የኤችአይቪ መከላከያ መድሃኒት (**PEP** — በ**72 ሰዓት** ውስጥ በጣም ውጤታማ) መስጠት ይችላሉ።",
      "• **የግላዊነት ምርጫዎ ይከበራል፡** በሚመችዎት መጠን ብቻ መረጃ መስጠት እና ሴት የጤና ባለሙያ መጠየቅ ይችላሉ።",
      "• **የፖሊስ ሪፖርት ግዴታ የለም፡** ህክምና ማግኘት ወደ ፖሊስ እንዲሄዱ አያስገድድዎትም።",
      "• ከታች **እርዳታ ፈልግ** የሚለውን በመንካት **የህክምና እርዳታ** የሚሰጡ የተረጋገጡ ክሊኒኮችን ማየት ይችላሉ።",
    ].join("\n"),
  },
  {
    id: "legal_rights",
    keywords: [
      "legal", "law", "lawyer", "court", "police", "ewla", "protection order",
      "divorce", "custody", "money", "economic", "harassment", "threat", "online",
      "ህግ", "ጠበቃ", "ፍርድ ቤት", "EWLA", "ትዕዛዝ", "ፍቺ", "ገንዘብ", "ማስፈራሪያ",
    ],
    actions: ["intake", "emergency"],
    en: [
      "Legal support organizations can explain your options clearly without pushing you into court:",
      "• **Free consultation:** Providers like legal aid centers and **EWLA** (`+251 11 550 8394`) offer free, confidential guidance on Ethiopian family, criminal, and protection rights.",
      "• **Your decision:** Talking to a legal advisor does **not** automatically trigger a police case—you can ask questions first and decide what steps, if any, you want to take.",
      "• **Helpful documentation (if safe):** Keeping screenshots of online threats, dates, or clinic notes can help if you later choose legal action—never risk your safety to collect proof.",
      "• Choose **Legal help** or **Protection** in Dimts to connect privately with verified legal aid organizations.",
    ].join("\n"),
    am: [
      "የህግ ድጋፍ ሰጪ ድርጅቶች ወደ ፍርድ ቤት እንዲሄዱ ሳያስገድዱ መብትዎን እና አማራጮችዎን ያስረዱዎታል፡",
      "• **ነፃ የህግ ምክር፡** የህግ ድጋፍ ማዕከላት እና **EWLA** (`+251 11 550 8394`) ነፃ እና ሚስጥራዊ ምክር ይሰጣሉ።",
      "• **ውሳኔው የእርስዎ ነው፡** የህግ አማካሪን ማናገር ወዲያውኑ ክስ አይከፍትም፤ መጀመሪያ መረጃ አግኝተው የሚፈልጉትን እርምጃ መምረጥ ይችላሉ።",
      "• **ደህንነትዎ ይቀድማል፡** ማስረጃ ለመሰብሰብ ሲባል ደህንነትዎን አደጋ ላይ አይጣሉ።",
      "• በድምፅ ውስጥ **የህግ እርዳታ** ወይም **ጥበቃ እና ደህንነት** የሚለውን በመምረጥ ከተረጋገጡ ድርጅቶች ጋር መገናኘት ይችላሉ።",
    ].join("\n"),
  },
  {
    id: "shelter_safety",
    keywords: [
      "shelter", "stay", "house", "home", "leave", "escape", "safe place",
      "safety plan", "children", "kids", "sleep", "tonight",
      "መጠለያ", "ማረፊያ", "ቤት", "መውጣት", "ልጆች", "ደህንነቱ የተጠበቀ", "መሸሸጊያ",
    ],
    actions: ["intake", "emergency"],
    en: [
      "If staying where you are does not feel safe, you have options:",
      "• **Temporary safe housing:** Verified shelter partners offer confidential short-term housing, meals, counselling, and support with safety planning.",
      "• **Exact addresses stay private:** Shelter locations are never shown publicly—they are shared only privately with your consent.",
      "• **Practical safety tips (only if safe):** Keep a trusted contact's number memorized, keep essential documents or small cash accessible, and clear browser tabs or press `Escape` twice on desktop if someone comes near.",
      "• If you need help tonight, call **7711** (National Helpline) or **991** (Police), or select **A safe place to stay** in Dimts.",
    ].join("\n"),
    am: [
      "አሁን ያሉበት ቦታ ደህንነቱ የተጠበቀ ካልሆነ የሚከተሉትን አማራጮች ማየት ይችላሉ፡",
      "• **ጊዜያዊ ደህንነቱ የተጠበቀ መጠለያ፡** የተረጋገጡ የመጠለያ ድርጅቶች ጊዜያዊ ማረፊያ፣ ምግብ፣ ምክር እና የደህንነት እቅድ ድጋፍ ይሰጣሉ።",
      "• **ትክክለኛ አድራሻ በሚስጥር ይያዛል፡** የመጠለያ ቦታዎች በይፋ አይታዩም።",
      "• **የጥንቃቄ እቅድ (ከተቻለ)፡** የሚያምኑትን ሰው ስልክ በቃልዎ ይያዙ፣ እና ሌላ ሰው ስልክዎን ሊያይ ከተቃረበ መዝጊያውን ይጠቀሙ።",
      "• አስቸኳይ እርዳታ ከፈለጉ **7711** (ብሔራዊ የእርዳታ መስመር) ወይም **991** (ፖሊስ) ይደውሉ።",
    ].join("\n"),
  },
  {
    id: "emotional_support",
    keywords: [
      "scared", "afraid", "cry", "fault", "blame", "shame", "trauma", "stress",
      "sad", "counselling", "counseling", "emotional", "psychological", "talk", "friend", "someone else",
      "ፍርሃት", "ጭንቀት", "ሀዘን", "ጥፋተኛ", "ስነ-ልቦና", "ምክር", "ማውራት", "ጓደኛ",
    ],
    actions: ["intake"],
    en: [
      "What happened is **not your fault**. Feeling overwhelmed, scared, numb, or unsure is a completely understandable human reaction.",
      "• **You don't have to carry this alone:** Confidential psychosocial counsellors listen without judgment and move strictly at your pace.",
      "• **Start small if you are unsure:** You can pick **Counselling and emotional support** or **I am not sure** in Dimts—a trained coordinator can suggest options without reading your private notes.",
      "• **Supporting someone else?** Listen calmly without blaming, respect their own choices and timing, and help them look up verified contacts privately rather than taking control away from them.",
    ].join("\n"),
    am: [
      "የደረሰብዎት ነገር **በፍጹም የእርስዎ ጥፋት አይደለም**። መፍራት፣ መጨነቅ ወይም ግራ መጋባት ተፈጥሯዊ ስሜት ነው።",
      "• **ብቻዎን መሸከም የለብዎትም፡** ሚስጥራዊ የስነ-ልቦና አማካሪዎች ያለ ፍርድ ያዳምጡዎታል እና በእርስዎ ፍጥነት ይሄዳሉ።",
      "• **እርግጠኛ ካልሆኑ፡** በድምፅ ውስጥ **የምክር እና የስነ-ልቦና ድጋፍ** ወይም **እርግጠኛ አይደለሁም** የሚለውን መምረጥ ይችላሉ።",
      "• **ሌላ ሰው እየረዱ ከሆነ፡** ያለ ወቀሳ ያዳምጡ፣ የራሳቸውን ውሳኔ ያክብሩ፣ እና ደህንነቱ በተጠበቀ ሁኔታ አማራጮችን እንዲያዩ ያግዟቸው።",
    ].join("\n"),
  },
  {
    id: "how_dimts_works",
    keywords: [
      "how", "work", "start", "step", "case code", "what happens", "match", "report",
      "እንዴት", "ይሰራል", "ደረጃ", "ኮድ", "ምን ይሆናል",
    ],
    actions: ["intake", "case"],
    en: [
      "Here is how **Dimts** works in simple steps:",
      "1. **Pick help & area:** Choose support types (medical, legal, counselling, shelter, protection, or unsure) and your general area.",
      "2. **Optional notes & PIN:** Add details only if you want, then create a 6-digit PIN.",
      "3. **Match & consent:** See verified organizations near you. Toggle **On** only what each organization may see—or save their phone numbers without sending anything.",
      "4. **Track privately:** Use your **Case Code + PIN** anytime on **Check status** to view updates, share deferred contact, or delete your case.",
    ].join("\n"),
    am: [
      "**ድምፅ (Dimts)** በቀላል ደረጃዎች እንዴት እንደሚሰራ፡",
      "1. **ድጋፍ እና አካባቢ ይምረጡ፡** የሚፈልጉትን አገልግሎት እና አጠቃላይ አካባቢዎን (ትክክለኛ አድራሻ ሳይሰጡ) ይምረጡ።",
      "2. **ማስታወሻ (አማራጭ) እና PIN፡** ከፈለጉ ዝርዝር ይጻፉ እና ባለ 6-አሃዝ PIN ይፍጠሩ።",
      "3. **ድርጅቶች እና ፈቃድ፡** የተረጋገጡ ድርጅቶችን ይመልከቱ፤ ለእያንዳንዱ ድርጅት ምን እንዲታይ እንደሚፈልጉ ይምረጡ።",
      "4. **በሚስጥር ይከታተሉ፡** በ**ጉዳይ ኮድዎ እና PIN** በማንኛውም ጊዜ ገብተው ሁኔታውን ማየት ወይም ጉዳይዎን መሰረዝ ይችላሉ።",
    ].join("\n"),
  },
];

const FALLBACK = {
  actions: ["intake", "emergency"],
  en: [
    "I'm here to help answer questions confidentially about safety, medical care, legal options, emotional support, or how Dimts protects your privacy.",
    "• **Not sure where to start?** Tap **Browse Support Options** below to explore verified local clinics, shelters, legal aid, or counsellors—nothing is sent without your consent.",
    "• **Feel free to ask a specific question**, such as *\"How fast should I get medical care?\"*, *\"What gets shared with organizations?\"*, or *\"How do protection orders work?\"*.",
  ].join("\n"),
  am: [
    "ስለ ደህንነት፣ የህክምና እርዳታ፣ የህግ አማራጮች፣ የስነ-ልቦና ድጋፍ ወይም ድምፅ ግላዊነትዎን እንዴት እንደሚጠብቅ በሚስጥር ጥያቄዎችን መጠየቅ ይችላሉ።",
    "• **ከየት መጀመር እንዳለብዎ እርግጠኛ ካልሆኑ፡** ከታች **እርዳታ ፈልግ** የሚለውን ነክተው በአካባቢዎ ያሉ የተረጋገጡ ድርጅቶችን ያለምንም ግዴታ ማየት ይችላሉ።",
    "• **የሚፈልጉትን ጥያቄ በቀጥታ ይጠይቁ** — ለምሳሌ ስለ ህክምና፣ ስለ ህግ ድጋፍ፣ ስለ መጠለያ ወይም ስለ መረጃ ምስጢራዊነት።",
  ].join("\n"),
};

module.exports = { CRISIS_KEYWORDS, TOPICS, FALLBACK };
