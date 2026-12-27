/**
 * Approved Roman Urdu (ur-Latn-PK, LTR) translation catalog for R4-04.3.
 * Translated from approved English `enMessages.ts` using the reviewed
 * draft in `review/urr.json`. Latin script only; protected tokens,
 * placeholders and numeric values are preserved; financial amounts and
 * currency codes are unchanged.
 */
import type { Catalog } from '../enMessages';

export const urrMessages: Catalog = {
  nav: {
    ariaBanner: "Bunyadi menu",
    ariaPrimary: "Bunyadi",
    ariaMobile: "Mobile",
    openMenu: "Menu kholein",
    closeMenu: "Menu band karein"
  },
  footer: {
    description: "Online karobar aur freight ke liye. Jo raqam banti thi usay record mein darj raqam se milayein aur farq check karein.",
    ariaSite: "Website",
    siteHeading: "Website",
    ariaLegal: "Qanooni maloomat",
    legalHeading: "Qanooni maloomat",
    privacyPolicy: "Raazdari ki policy",
    termsOfService: "Service ki sharaait",
    contactHeading: "Rabita",
    requestAccess: "Rasai ki darkhwast dein",
    invitationOnly: "Naya account sirf dawat par khulta hai.",
    copyright: "Copyright 2026 Marginovia. Tamam huqooq mehfooz hain.",
    exampleFigures: "Yahan diye gaye aankray sirf misaal ke liye hain.",
    languageLabel: "Zaban",
    languageHelp: "Mazeed zabanein jald aa rahi hain.",
    languageComingSoon: " (jald aa rahi hai)",
    switchToDark: "Dark mode on karein",
    switchToLight: "Light mode on karein"
  },
  hero: {
    proofPoints: [
      {
        label: "Aap files dete hain",
        value: "Orders, shipments, adaigi ka hisaab ya job ki files"
      },
      {
        label: "Hum hisaab milate hain",
        value: "Jo raqam banti thi aur jo darj hui"
      },
      {
        label: "Aap ko milti hai",
        value: "Un entries ki list jinhein check karna hai"
      }
    ],
    sampleReport: "Sample report",
    reportAlt: "Marginovia ki sample report mein dekhein ke kitni raqam banti thi, kitni darj hui aur kaun si entries check karni hain.",
    summaryCard: {
      ariaLabel: "Hisaab milane ki misaal",
      runLine: "Namoonay ki jaanch · 1,486 len den",
      potentialDiscrepancies: "Adaigiyon ke hisaab mein mumkin farq",
      headlineAmount: "PKR 38,240",
      reviewNote: "47 record par nishan laga hai. Inhein check karein. Yeh ibtidai nateeja hai, nuqsan ki tasdeeq nahi hui.",
      recordsSuffix: " · {count} record",
      evidenceTitle: "Saboot saath lagay hain",
      evidenceBody: "Asal file mein mutaliqa rows dekhein",
      footerStats: [
        {
          label: "Fees aur katotiyan",
          value: "PKR 412,860"
        },
        {
          label: "Wapsi ki sharah",
          value: "19.2%"
        },
        {
          label: "Baqaya",
          value: "PKR 168,900"
        }
      ]
    }
  },
  capabilities: {
    eyebrow: "Aap kya dekh sakte hain",
    title: "Raqam bhi dekhein aur asal record bhi.",
    description: "Dekhein kitni raqam banti thi, kitni darj hui aur kya nahi mila. Saath hi asal file ki row dekhein.",
    figureAlt: "Farq ki misaal mein raqam, haalat aur asal row dekhein.",
    figureCaption: "Namoonay ki entry aur aankray.",
    items: [
      {
        id: "01",
        title: "Adaigi ki jaanch",
        status: "Online karobar ke liye dastiyab",
        description: "Jo raqam milni thi usay ada ki gayi raqam se milayein. Dekhein kahan hisaab milta hai, kahan payment ka record nahi aur kahan raqam mein farq hai."
      },
      {
        id: "02",
        title: "Check karne wali entries",
        status: "Online karobar ke liye dastiyab",
        description: "Dair se lagne walay, juzwi ya ghair mutawaqqa charges ke saath asal file ki row bhi dekhein aur raqam check karein."
      },
      {
        id: "03",
        title: "Job ke munafay ki jaanch",
        status: "Freight ki jhalak",
        description: "Har freight job ki mutawaqqa aur darj raqam milayein. Isi record se baqaya bhi dekhein."
      }
    ]
  },
  solutions: {
    eyebrow: "Kaam ke do tareeqay",
    title: "Aap ke kaam ke mutabiq.",
    description: "Online karobar aur freight ke record alag hote hain. Marginovia inhein alag rakhta hai taake nataij samajhna aasan ho.",
    items: [
      {
        label: "Online sellers",
        title: "Courier ki adaigiyan orders se milayein.",
        description: "Dekhein kaun si adaigiyan mileen, kaun si nahi mileen aur kaun se charges check karne hain.",
        status: "Dastiyab",
        linkLabel: "Online karobar ki tafseel dekhein"
      },
      {
        label: "Freight forwarders",
        title: "Har job ka munafa aur baqaya check karein.",
        description: "Har job ki mutawaqqa aur darj raqam milayein. Is jhalak mein namoonay ke aankray hain.",
        status: "Jhalak",
        linkLabel: "Freight ki tafseel dekhein"
      }
    ]
  },
  productDemo: {
    eyebrow: "Sample report",
    title: "Masla aur asal row dekhein.",
    findingIntro: "Har nateeje ke saath raqam, nishan lagane ki wajah aur asal record dekhein.",
    openFullReport: "Namoonay ki poori report kholein",
    qualification: "Aankray misaal hain. Koi qadam uthane se pehle nishan wali entries check karein.",
    exampleFindings: "Nataij ki misalein",
    table: {
      caption: "Namoonay ke hawalay aur raqmein jinhein check karna hai",
      findingAndSource: "Nateeja aur asal record",
      amount: "Raqam"
    }
  },
  leadForm: {
    eyebrow: "Rasai ki darkhwast dein",
    title: "Account ke liye dawat ki darkhwast dein.",
    description: "Naya account dawat par khulta hai. Aap pehle sample report dekh sakte hain.",
    privacyNotice: "Is form mein password ya customer ki files na dein.",
    receivedTitle: "Darkhwast mil gayi",
    receivedBody: "Darkhwast bhej di gayi hai. Aap ki di hui maloomat se hum kaam ke tareeqay aur aglay marhalon ki tasdeeq karein ge.",
    detailsTitle: "Karobar ki tafseel",
    detailsSubtitle: "Is se account nahi khulta.",
    closedTitle: "Online darkhwastein abhi qabool nahi ki ja raheen.",
    closedBeforeLink: "Aap abhi ",
    closedLink: "sample report",
    closedAfterLink: " dekh sakte hain. Jab dawat dena shuru karein ge to yeh form khul jaye ga.",
    fields: {
      email: "Karobari email",
      emailPlaceholder: "name@company.com",
      company: "Company",
      companyPlaceholder: "Company ka naam",
      workflow: "Kaam ka tareeqa",
      volume: "Mahana len den ki tadaad",
      plan: "Pasandeeda plan"
    },
    options: {
      workflowPlaceholder: "Kaam ka tareeqa chunein",
      ecommerce: "Online karobar ki adaigiyon ka hisaab milana",
      freight: "Freight forwarding (jhalak)",
      volumePlaceholder: "Tadaad ki range chunein",
      planOption: "{name} - {price} / mahina"
    },
    volumeOptions: [
      "500 se kam len den",
      "500 - 2,000 len den",
      "2,001 - 10,000 len den",
      "10,000 se zyada len den"
    ],
    validation: {
      emailRequired: "Apna karobari email likhein.",
      emailInvalid: "Sahi email address likhein.",
      companyRequired: "Company ka naam likhein.",
      workflowRequired: "Kaam ka tareeqa chunein.",
      volumeRequired: "Mahana len den ki tadaad chunein.",
      submitError: "Darkhwast nahi bheji ja saki. Kuch dair baad dobara koshish karein."
    },
    sending: "Darkhwast ja rahi hai...",
    submit: "Rasai ki darkhwast dein"
  },
  legal: {
    backToHome: "Pehle safhay par wapas",
    lastUpdated: "Aakhri tabdeeli {date}",
    notice: "Yeh taleemi project ka namoona hai. Is mein sirf mojooda demo ki tafseel hai. Yeh tijarati service ki policy nahi hai.",
    onThisPage: "Is safhay par",
    alsoSeeBefore: "Yeh bhi dekhein",
    documents: {
      privacy: {
        title: "Raazdari ki policy",
        lastUpdated: "25 October 2026",
        intro: "Yeh policy batati hai ke Marginovia ka namoona maloomat kaise istemal karta hai. Aam website par taaruf, namoonay ka dashboard aur browser mein freight ki jhalak hai. Online karobar ke alag hissay mein login aur files upload hoti hain. Freight ki jhalak mein dono nahi hote. Tijarati service shuru karne se pehle yeh policy badalna zaroori hai.",
        sections: [
          {
            id: "scope",
            heading: "Is namoonay ki had",
            paragraphs: [
              "Marginovia karobari (B2B) aur aam (B2C) gahakon ko bechnay walon ke liye hisaab milane ke tajweez shuda software ka demo hai. Aam safhay, namoonay ka dashboard aur freight ki jhalak dekhne aur parakhne ke liye hain. Online karobar ke hissay mein files upload hoti hain aur jaanch aap ke login walay account mein mehfooz hoti hai."
            ],
            bullets: [

            ]
          },
          {
            id: "information-we-collect",
            heading: "Hum kya maloomat lete hain",
            paragraphs: [
              "Online karobar ke liye login hota hai. Hisaab ki upload ki hui files aur un ki jaanch aap ke account mein mehfooz hoti hain. Freight ki jhalak browser tak rehti hai. Files upload nahi hotin."
            ],
            bullets: [
              "Online karobar mein upload ki hui CSVs aur jaanch mehfooz hoti hain taake aap dobara khol aur download kar sakein. Rasai sirf aap ke login walay karobari account tak hai.",
              "Freight ki jhalak mein namoonay ka data sirf browser mein khulta hai. Freight ki koi file upload, bheji ya mehfooz nahi ki jati.",
              "Demo form band hai kyun ke darkhwast bhejne ka pata tasdeeq shuda nahi hai. Form darkhwast bhejta hai na mehfooz karta hai aur na bhejne ki naqal karta hai. Form kholne ke liye maalik ka diya hua tasdeeq shuda pata zaroori hai.",
              "Website par istemal ka tajziya, nigrani ke pixels, ishtihari cookies ya aisi koi cheez istemal nahi hoti."
            ]
          },
          {
            id: "third-party",
            heading: "Doosri service ko darkhwast",
            paragraphs: [
              "Website Google Fonts se Inter font leti hai. Is se Google ko aap ka IP pata aur browser ki qisam jaisi aam maloomat mil sakti hain. Demo form ke liye koi aur bahari service istemal nahi hoti."
            ],
            bullets: [

            ]
          },
          {
            id: "how-we-use",
            heading: "Maloomat ka istemal",
            paragraphs: [
              "Abhi demo form ki maloomat bheji ya rakhi nahi jati. Online karobar ki files sirf aap ka hisaab milane aur report nikalne ke liye hain. Dono mein se kuch bhi kisi model ko sikhane ke liye istemal nahi hota."
            ],
            bullets: [

            ]
          },
          {
            id: "sample-data",
            heading: "Namoonay ka data",
            paragraphs: [
              "Aam safhon par dashboard ke aankray, nataij aur reports farzi hain. Freight ki jhalak ka data bhi farzi hai. In ka kisi asal tajir, forwarder, job, order, parcel, adaigi ya gahak se talluq nahi."
            ],
            bullets: [

            ]
          },
          {
            id: "retention",
            heading: "Data rakhna aur mitana",
            paragraphs: [
              "Demo form ki entries bheji nahi jatin. Server par rakhne ya mitane ko koi record nahi hota. Online karobar ki jaanch mehfooz rehti hai taake aap dobara khol aur download kar sakein. Asal data se pehle apne system mein data rakhne ki settings dekhein. Freight ki jhalak ka data sirf browser ki yaad mein rehta hai. Safha dobara kholne ya chhorne par mit jata hai."
            ],
            bullets: [

            ]
          },
          {
            id: "security",
            heading: "Hifazat",
            paragraphs: [
              "Yeh demo hai. Baqaida service ki hifazat ya mayar ke certificate ka dawa nahi hai. Online karobar mein rasai account tak hai. Apni jaanch ke baghair qanooni pabandi walay ya raaz ke data ke liye is par bharosa na karein. Aam form mein asal gahak ya adaigi ka data na dein."
            ],
            bullets: [

            ]
          },
          {
            id: "sharing",
            heading: "Maloomat dena",
            paragraphs: [
              "Demo form ki entries hum tak nahi aatin is liye hum inhein bechte, kiraye par dete ya baantte nahi. Online karobar ke account ka data doosray accounts ko nahi dete. Bahari rabton mein Google Fonts se font lena aur online karobar ki login service shamil hain."
            ],
            bullets: [

            ]
          },
          {
            id: "changes",
            heading: "Policy mein tabdeeli",
            paragraphs: [
              "Namoona badalne par ya baqaida service shuru hone se pehle policy badli jaye gi. Upar ki tareekh aakhri tabdeeli ki hai."
            ],
            bullets: [

            ]
          },
          {
            id: "contact",
            heading: "Sawal",
            paragraphs: [
              "Is taleemi demo ke liye madad ka koi email, phone number ya karobari pata jari nahi kiya gaya. Sawal poochne ke liye demo mein diye gaye tareeqay se project ke maalik ya idaray se rabita karein."
            ],
            bullets: [

            ]
          }
        ]
      },
      terms: {
        title: "Service ki sharaait",
        lastUpdated: "25 October 2026",
        intro: "Yeh sharaait Marginovia ki demo website ke istemal par lagu hain. Yeh sirf demo hai. Koi tijarati service ya sahulat nahi milti.",
        sections: [
          {
            id: "the-prototype",
            heading: "Namoona",
            paragraphs: [
              "Yeh karobari (B2B) aur aam (B2C) gahakon ko bechnay walon ke liye hisaab milane ke tajweez shuda software ka demo hai. Aam safhon par taaruf, namoonay ka dashboard aur browser mein freight ki jhalak hai. Online karobar ke liye login kar ke hisaab ki files upload kar sakte hain. Adaigi, courier claim ya raqam bhejne ki sahulat nahi hai."
            ],
            bullets: [

            ]
          },
          {
            id: "demo-form",
            heading: "Demo ki darkhwast ka form",
            paragraphs: [
              "Tasdeeq shuda pata na milne ki wajah se form band hai. Yeh darkhwast banata, bhejta ya rakhta nahi aur na is ki naqal karta hai. Jawab nahi aaye ga. Raaz ki baat ya kisi aur ki zaati maloomat na dein."
            ],
            bullets: [

            ]
          },
          {
            id: "findings",
            heading: "Namoonay ke nataij sirf misaal hain",
            paragraphs: [
              "Aam safhon aur freight ki jhalak mein har aankra, nateeja, chart aur table farzi hai. Namoonay ka farq asal nuqsan ka saboot nahi. Karobar, hisaab, tax ya qanoon ke kisi faislay ke liye is par bharosa na karein."
            ],
            bullets: [

            ]
          },
          {
            id: "not-advice",
            heading: "Maali ya qanooni mashwara nahi",
            paragraphs: [
              "Yeh sirf maloomat aur demo ke liye hai. Yeh hisaab, tax, qanoon ya paison ka mashwara nahi hai."
            ],
            bullets: [

            ]
          },
          {
            id: "pricing",
            heading: "Qeematein",
            paragraphs: [
              "Qeematein aur plan ki sahulatein tajweez hain aur sirf misaal ke liye hain. Is namoonay se khareedari, subscription ya adaigi nahi hoti."
            ],
            bullets: [

            ]
          },
          {
            id: "acceptable-use",
            heading: "Jaiz istemal",
            paragraphs: [
              "Aap maante hain ke yeh kaam nahi karein ge:"
            ],
            bullets: [
              "Demo form mein asal gahak, adaigi ya karobar ka raaz wala data dena.",
              "Namoonay ke dashboard ya freight ki jhalak ko kisi karobar ka asal tajziya batana.",
              "Website ya hosting mein rukawat dalne, had se zyada bojh dalne ya baghair ijazat rasai ki koshish karna.",
              "Website ko ghair qanooni kaam ke liye istemal karna."
            ]
          },
          {
            id: "intellectual-property",
            heading: "Mawaad aur us ke huqooq",
            paragraphs: [
              "Marginovia ka naam, tehreer, design aur namoonay ka dashboard is demo ke liye hain. Aap parakhne ke liye website dekh aur doosron ko dikha sakte hain. Isay chalti hui tijarati service ke taur par pesh nahi kar sakte."
            ],
            bullets: [

            ]
          },
          {
            id: "availability",
            heading: "Dastiyabi aur tabdeeli",
            paragraphs: [
              "Namoona mojooda haalat mein dekhne aur parakhne ke liye hai. Baghair bataye badal sakta hai, kharab ya band ho sakta hai. Dastiyabi ya durusti ki zamanat nahi hai."
            ],
            bullets: [

            ]
          },
          {
            id: "liability",
            heading: "Zimmedari ki had",
            paragraphs: [
              "Qanoon jitni ijazat deta hai us had tak project ka maalik namoonay ya is ke data ke istemal ya is par bharosay se hone walay nuqsan ka zimmedar nahi. Namoonay ki koi fees nahi."
            ],
            bullets: [

            ]
          },
          {
            id: "governing-law",
            heading: "Lagu qanoon",
            paragraphs: [
              "In sharaait par Pakistan ke qawaneen lagu hain."
            ],
            bullets: [

            ]
          },
          {
            id: "contact",
            heading: "Sawal",
            paragraphs: [
              "Is taleemi demo ke liye madad ka koi email, phone number ya karobari pata jari nahi kiya gaya. Sawal poochne ke liye demo mein diye gaye tareeqay se project ke maalik ya idaray se rabita karein."
            ],
            bullets: [

            ]
          }
        ]
      }
    }
  },
  demo: {
    eyebrow: "September 2026 · Farzi data",
    title: "Hisaab milane ki sample report",
    body: "September 2026 ke farzi data se online karobar ka hisaab dekhein. Mutawaqqa raqmein, tasdeeq shuda adaigiyan, baqaya aur ibtidai nataij saath hain. Har nishan wali entry ki asal row bhi dekhein.",
    notice: "Is safhay ke tamam aankray farzi hain. Nishan walay farq ibtidai nataij hain. Nuqsan ki tasdeeq nahi hui.",
    summaryTitle: "September 2026 · Namoonay ki adaigiyan",
    summaryLabels: [
      "Mutawaqqa",
      "Ada shuda raqam",
      "Baqaya"
    ],
    provisional: "Ibtidai farq",
    provisionalHint: "Yeh raqam baqaya mein shamil hai. Abhi jaanch baqi hai.",
    ariaDashboard: "Online karobar ka namoonay ka dashboard",
    chartUnavailable: "Chart dastiyab nahi. Table mein aankray dekh sakte hain.",
    chartLoading: "Chart khul raha hai...",
    traceHeading: "Nateeja kaise samjhein",
    traceBody: "Neeche har row mein ibtidai nateeja aur us ka farzi hawala hai. Kisi asal gahak, order ya adaigi ka record nahi hai.",
    traceFootnote: "Har hawala group ki ek misaal ka hai. Raqam pooray group ki hai aur abhi ibtidai hai.",
    freightHeading: "Freight ke aankray sirf jhalak ke liye hain",
    freightBody: "Freight ki namoonay ki jobs alag hain. Aankray tareeqay milane ke liye hain. Yeh upar online karobar ki adaigiyon mein shamil nahi.",
    freightLabels: [
      "Namoonay ka record",
      "Haalat",
      "Jin jobs ko mila sakte hain",
      "Khalis farq"
    ],
    comparableJobsValue: "{total} mein se {count}",
    returnHome: "Pehle safhay par jayein"
  },
  notFound: {
    eyebrow: "Safha nahi mila",
    title: "Humein yeh safha nahi mila",
    body: "Pata purana ho sakta hai ya safha kahin aur chala gaya hai. Pehle safhay par jayein ya Marginovia mein kaam ke hissay dekhein.",
    backHome: "Pehle safhay par wapas",
    seeWorkflows: "Dekhein Marginovia kya karta hai"
  },
  accessibility: {
    loadingPage: "Safha khul raha hai"
  },
  brand: {
    name: "Marginovia",
    descriptor: "Online karobar aur freight ka hisaab milane ka software",
    audience: "Online bechnay walay aur freight forwarders",
    heroEyebrow: "Online bechnay walon aur freight forwarders ke liye",
    heroHeading: "Dekhein kitni adaigi hui, kya nahi mila aur kyun.",
    heroBody: "Apne karobar ka record upload karein. Marginovia hisaab mila kar dikhata hai ke kahan raqam durust hai, kahan farq hai aur kya check karna hai.",
    heroSupporting: "Apni mojooda CSV files istemal karein. Naya account dawat par khulta hai.",
    ctaPrimary: "Sample report dekhein",
    ctaSecondary: "Rasai ki darkhwast dein",
    ctaSignIn: "Login karein",
    ctaWorkspace: "Workspace"
  },
  navigation: {
    primary: [
      {
        label: "Aap kya dekh sakte hain",
        href: "#capabilities"
      },
      {
        label: "Karobar ki qismein",
        href: "#industries"
      },
      {
        label: "Qeematein",
        href: "#pricing"
      }
    ],
    footer: [
      {
        label: "Kaise kaam karta hai",
        href: "#how-it-works"
      },
      {
        label: "Karobar ki qismein",
        href: "/industries"
      },
      {
        label: "Qeematein",
        href: "#pricing"
      },
      {
        label: "Sample report",
        href: "/demo"
      }
    ]
  },
  howItWorks: {
    eyebrow: "Kaise kaam karta hai",
    title: "Files upload karein. Dekhein kya check karna hai.",
    description: "Apni mojooda CSV files istemal karein. Portal ke password ki zaroorat nahi.",
    steps: [
      {
        title: "Apni files upload karein",
        description: "Apni mojooda CSV files dein. Marginovia kaam shuru karne se pehle inhein check karta hai.",
        detail: "Online karobar: orders, shipments aur adaigiyan. Freight: jobs aur len den."
      },
      {
        title: "Raqmein check karein",
        description: "Har baar inhi usoolon se mutawaqqa aur darj raqam milata hai.",
        detail: "Ghayab ya ghalat rows saaf dikhai deti hain."
      },
      {
        title: "Farq check karein",
        description: "Jahan hisaab nahi milta wahan entry, raqam aur asal row dekhein.",
        detail: "Nishan wali entry check karni zaroori hai. Nuqsan ki tasdeeq nahi hui."
      }
    ]
  },
  trust: {
    eyebrow: "Nateeja kaise istemal karein",
    title: "Nateeja batata hai ke kahan check karein.",
    description: "Qadam uthane se pehle mutawaqqa raqam, darj raqam aur asal row check karein.",
    principles: [
      {
        title: "Wohi files, wohi nateeja",
        description: "Har baar wohi usool hain. Wohi file dobara upload karein to wohi jawab milta hai."
      },
      {
        title: "Har farq ke saath asal row",
        description: "Raqam mein farq ho to aap asal row dekh sakte hain."
      },
      {
        title: "Nishan ka matlab hai jaanch zaroori hai",
        description: "Nishan ka matlab hai ke abhi hisaab nahi mila. Qadam uthane se pehle record check karein."
      }
    ]
  },
  pricing: {
    eyebrow: "Qeematein",
    title: "Online bechnay walon ke liye aasan plan",
    description: "Muft sample report se shuru karein. Account banane se pehle hum len den ki tadaad aur rasai ki tasdeeq karte hain.",
    currencyPeriod: "PKR / mahina",
    perMonth: "/ mahina",
    choosePlan: "{name} chunein",
    tiers: [
      {
        id: "free",
        name: "Muft",
        price: "PKR 0",
        description: "Record ki pehli jaanch ke liye.",
        features: [
          "Apni CSV files upload karein",
          "Mutawaqqa aur darj adaigiyan dekhein",
          "Jo raqmein ada nahi huin aur jo entries check karni hain woh dekhein"
        ]
      },
      {
        id: "growth",
        name: "Growth",
        price: "PKR 3,500",
        description: "Har mahine adaigiyan check karne wali team ke liye.",
        features: [
          "Muft plan ki tamam sahulatein",
          "Account banate waqt mahana len den ki tadaad ki tasdeeq",
          "Har mahine ki adaigiyan dekhein"
        ]
      },
      {
        id: "business",
        name: "Business",
        price: "PKR 7,500",
        description: "Zyada len den aur rasai ke wazeh plan ke liye.",
        features: [
          "Growth ki tamam sahulatein",
          "Dawat se pehle zyada len den ki jaanch",
          "Account banate waqt rasai aur madad tay hoti hain"
        ]
      }
    ],
    note: "Qeematein PKR mein hain. Naya account dawat par khulta hai. Account banane se pehle hum tadaad aur rasai ki tasdeeq karte hain."
  },
  faqs: {
    eyebrow: "Sawal",
    title: "Aam sawal",
    description: "Rasai ki darkhwast se pehle kuch mukhtasar jawab.",
    items: [
      {
        question: "Marginovia kin karobaron ke liye hai?",
        answer: "Courier ki adaigiyan check karne walay online sellers aur job ka munafa aur baqaya check karne walay freight forwarders ke liye."
      },
      {
        question: "Kaun si files chahiye?",
        answer: "Online karobar ke liye orders, shipments aur adaigiyon ki CSV files. Freight ki jhalak mein namoonay ka data hai. Upload ki zaroorat nahi."
      },
      {
        question: "Entry par nishan ka kya matlab hai?",
        answer: "Mutawaqqa aur darj raqam mein farq hai. Qadam uthane se pehle asal record check karein. Nuqsan ki tasdeeq nahi hui."
      },
      {
        question: "Rasai kaise milay gi?",
        answer: "Naya account dawat par khulta hai. Sample report dekhein. Phir rasai ki darkhwast dein taake hum len den ki tadaad ki tasdeeq kar sakein."
      }
    ]
  },
  industries: {
    intro: {
      eyebrow: "Kaam ke do tareeqay dastiyab hain",
      title: "Aap ke karobar ke liye",
      description: "Online karobar aur freight ke record alag hote hain. Marginovia inhein alag rakhta hai taake nataij samajhna aasan ho."
    },
    items: [
      {
        id: "ecommerce",
        name: "Online sellers",
        shortName: "Online karobar",
        statusLabel: "Dastiyab",
        summary: "Courier ki adaigi ki jaanch",
        description: "Orders aur shipments courier ki adaigiyon se milayein. Dekhein kya ada hua, kya nahi mila aur kaun se charges check karne hain.",
        examples: [
          "Orders ko adaigiyon se milayein",
          "Charges aur wapsi dekhein",
          "Jo adaigiyan nahi mileen ya dair se mileen woh dekhein"
        ],
        cta: "Sample report dekhein",
        href: "/demo"
      },
      {
        id: "freight",
        name: "Freight forwarders",
        shortName: "Freight forwarding",
        statusLabel: "Jhalak (namoonay ka data)",
        summary: "Job ke munafay aur baqaya ki jaanch",
        description: "Har job ki mutawaqqa aur darj raqam milayein. Gahak aur supplier ka baqaya dekhein. Jhalak mein namoonay ka data hai.",
        examples: [
          "Har job ke munafay ka farq",
          "Gahak aur supplier ka baqaya",
          "Har nateeje se asal row tak ja sakte hain"
        ],
        cta: "Freight ki jhalak kholein",
        href: "/app/freight"
      }
    ],
    limitsTitle: "Abhi sirf yehi tareeqay hain",
    limitsBody: "Marginovia mein abhi kaam ke yehi do tareeqay hain. Doosray karobar ke liye sahulat abhi nahi hai.",
    backHome: "Marginovia ke pehle safhay par wapas"
  },
  dashboard: {
    findings: [
      {
        title: "Adaigi ke liye tay shuda 7 din guzar gaye"
      },
      {
        title: "Katotiyon ke baad jitni raqam milni thi us se kam mili"
      },
      {
        title: "Deliver kiye gaye parcel par wapsi ki fees"
      },
      {
        title: "Wazan ke saboot ke baghair izafi charge"
      }
    ],
    kpis: [
      {
        label: "Mumkin farq",
        value: "PKR 38,240",
        detail: "Ibtidai andaza · 47 orders · nuqsan ki tasdeeq nahi hui"
      },
      {
        label: "Courier ke kharchay",
        value: "PKR 412,860",
        detail: "August ke muqablay mein +6.1%"
      },
      {
        label: "Wapsi ki sharah (RTO)",
        value: "19.2%",
        detail: "273 wapas aaye ÷ 1,425 parcel jo deliver ho gaye ya wapas aaye",
        note: "Raastay mein mojood 61 parcel delivery ya wapsi tak shamil nahi hain"
      },
      {
        label: "Har deliver kiye gaye parcel ka kharcha",
        value: "PKR 358",
        detail: "Bhejne aur wapsi ka kiraya"
      }
    ]
  },
  qualifications: {
    sampleData: "Misaal ka data",
    figuresAreExamples: "Asal screen. Aankray misaal hain. Nishan wali entries check karna zaroori hai.",
    flaggedNeedsReview: "Nishan wali entry check karni zaroori hai. Nuqsan ki tasdeeq nahi hui.",
    pricingAndAccess: "Qeematein PKR mein hain. Naya account dawat par khulta hai. Account banane se pehle hum tadaad aur rasai ki tasdeeq karte hain.",
    onlineRequestsClosed: "Online darkhwastein abhi qabool nahi ki ja raheen."
  },
  workspace: {
    brand: {
      wordmark: "marginovia",
      logoAria: "Marginovia ka nishan",
      eyebrow: "Marginovia · Online karobar ka hissa",
      orgLabel: "Online karobar ka hissa"
    },
    ui: {
      logoAria: "Marginovia ka nishan"
    },
    nav: {
      mainAria: "Markazi menu",
      navigationMenuAria: "Safhon ka menu",
      openNavigationMenu: "Safhon ka menu kholein",
      closeNavigation: "Menu band karein",
      dashboard: "Khulasa",
      upload: "Upload aur jaanch",
      exceptions: "Jaanch wali entries",
      settlements: "Adaigiyon ka hisaab",
      reports: "Reports",
      history: "Pichli jaanch",
      settings: "Settings",
      help: "Madad aur rabita",
      allIndustries: "Karobar ki tamam qismein"
    },
    signIn: {
      setupHeading: "Login ki settings zaroori hain",
      setupDescription: "Is demo ke liye login ki settings zaroori hain. Sirf dekhna hai to pehle safhay par wapas jayein.",
      setupDetails: "System ki settings ki tafseel",
      setupDetailsBody: "Is hissay ke liye login aur API ki settings kar ke app dobara chalayein.",
      backToHome: "Pehle safhay par wapas",
      heading: "Login kar ke paison ka hisaab dekhein",
      description: "Mutawaqqa raqmein, darj adaigiyan, baqaya aur khud check karne wali entries dekhein.",
      ariaSignIn: "Login karein",
      noTokenError: "Clerk ka login token nahi mila. Dobara login karein.",
      sessionExpired: "Login ka waqt khatam ho gaya. Dobara login karein.",
      signedInUser: "Login karne wala"
    },
    errors: {
      requestFailed: "Darkhwast nakaam hui ({status})",
      requestFailedGeneric: "Darkhwast nakaam hui"
    },
    header: {
      share: "Share karein",
      linkCopied: "Link copy ho gaya",
      copyFailed: "Copy nahi hua",
      shareTitle: "Marginovia ki jaanch",
      shareText: "Yeh jaanch Marginovia mein dekhein.",
      analysisDate: "Jaanch ki tareekh {date}",
      analysisDateUnavailable: "dastiyab nahi",
      analysisDetails: "Jaanch ki tafseel",
      accountPrefix: "Account: ",
      runPrefix: "Jaanch: ",
      exportSummaryCsvAria: "Khulasa CSV mein download karein",
      exportCsv: "CSV download karein",
      notificationsAria: "Ittilaat",
      notificationsHeading: "Ittilaat",
      analysisReady: "Jaanch tayyar hai",
      quality: "Mayar",
      exceptions: "Jaanch wali entries",
      validationErrors: "Data check karte waqt ghalatiyan",
      reviewExceptions: "Nishan wali entries check karein",
      noNotifications: "Abhi jaanch ki koi ittila nahi. Pehli jaanch ke liye CSV files upload karein."
    },
    dashboard: {
      title: "Hisaab milane ka khulasa",
      badge: {
        run: "Jaanch {run}",
        liveRun: "Asal jaanch",
        sampleData: "Tamam aankray namoonay ke hain"
      },
      descriptionLive: "Chuni hui jaanch ki tasdeeq shuda raqmein aur saboot wali entries. Qadam uthane se pehle ibtidai farq check karna zaroori hai.",
      descriptionSample: "Online karobar ka hisaab milane walay dashboard ki jhalak. Tamam aankray sirf misaal hain.",
      meta: {
        asOf: "{date} tak",
        account: "Account {seller}",
        businessAccount: "Karobari account",
        sampleCohort: "September 2026 ka group",
        allCouriers: "Tamam courier"
      },
      exportSummaryCsv: "Khulasa CSV mein download karein",
      exportReport: "Report download karein",
      signals: {
        dataQuality: "Data ka mayar",
        exceptions: "Jaanch wali entries",
        exceptionsValue: "Kul {total} · {loaded} nataij khul gaye",
        reconciliation: "Hisaab milana",
        evidenceBackedView: "Saboot ke saath",
        illustrativeSample: "Samajhne ke liye misaal"
      },
      qualityShort: {
        sampleCohort: "Namoonay ka group",
        complete: "Mukammal",
        partial: "Adhoora",
        evidenceGap: "Saboot ki kami",
        pending: "Baqi"
      },
      reconciliation: {
        previewOnly: "Sirf jhalak",
        evidenceGap: "Saboot ki kami",
        readyToReview: "Jaanch ke liye tayyar",
        reviewRequired: "Jaanch zaroori hai"
      },
      quality: {
        clean: "Jaanch mein masla nahi mila",
        partial: "Adhoora data",
        evidenceGap: "Saboot ki kami",
        noValidSettlements: "Adaigi ka koi sahi record nahi",
        pending: "Baqi",
        analysisStatus: "Jaanch ki haalat"
      },
      sections: {
        financialOverview: "Maali khulasa",
        financialOverviewDescription: "Pehle mutawaqqa, tasdeeq shuda aur baqaya raqmein hain. Ibtidai farq alag hain.",
        settlementHealth: "Adaigiyon ki haalat",
        settlementHealthDescription: "Chunay gaye group mein shipments ki tadaad aur adaigiyon ki raqmein.",
        operationalInsights: "Kaam ki tafseel",
        operationalInsightsDescription: "Chunay gaye group mein baar baar aane walay maslay aur courier ki karkardagi.",
        exceptions: "Jaanch wali entries",
        exceptionsDescription: "Claim se pehle saboot wali entries check karein. Sab se sangeen masla pehle dekhein."
      },
      metrics: {
        aria: "Aankron ka matlab",
        title: "Aankray kaise nikalte hain",
        rtoRate: "Wapsi ki sharah (RTO)",
        costPerDeliveredParcel: "Har deliver kiye gaye parcel ka kharcha"
      },
      sample: {
        rtoDefinition: "Wapsi ki sharah (RTO) = wapas aane walay parcel ÷ September 2026 mein bheje gaye woh parcel jo deliver ho gaye ya wapas aa gaye. Raastay mein mojood parcel alag dikhate hain. Delivery ya wapsi tak inhein kul tadaad mein shamil nahi karte. Bhejne se pehle cancel hone walay orders kabhi RTO mein shamil nahi hote.",
        costDefinition: "Har deliver kiye gaye parcel ka kharcha = is group ke tamam parcel bhejne aur wapas lane ka kiraya ÷ 1,152 deliver kiye gaye parcel.",
        monthlyExpensesLabel: "April – September 2026 · Hazaar PKR",
        courierComparisonLabel: "September 2026 ka group · RTO mein sirf woh parcel shamil hain jo deliver ho gaye ya wapas aaye",
        settlementLabel: "1,152 pohanchaye gaye orders ki raqam PKR 3,520,640",
        findingsLabel: "47 orders · tasdeeq tak ibtidai"
      },
      kpis: {
        provisional: "Ibtidai",
        reported: "Report mein darj",
        progressAria: "{label}: {progress}"
      },
      chart: {
        title: "Har mahine ke courier kharchay",
        sampleLabel: "namoona",
        sampleRange: "April – September 2026 · Hazaar PKR",
        forwardFreight: "Bhejne ka kiraya",
        returnFreight: "Wapsi ka kiraya",
        total: "Kul",
        columns: {
          month: "Mahina",
          forward: "Bhejne ka",
          return: "Wapsi"
        }
      },
      courierTable: {
        singleTitle: "Courier ki karkardagi",
        comparisonTitle: "Courier ka muqabla",
        sampleLabel: "September 2026 ka group · RTO mein sirf woh parcel shamil hain jo deliver ho gaye ya wapas aaye",
        noRows: "Is jaanch mein courier ke hisaab se koi row nahi mili.",
        tableAria: "Courier ke muqablay ka table",
        tableCaption: "Courier ki karkardagi ka muqabla. Shipments ki tadaad, wapsi ki sharah (RTO), har pohanchaye gaye parcel ka kharcha aur adaigi ka ausat waqt.",
        unavailable: "Dastiyab nahi",
        days: "{days} din",
        rtoBreakdown: "{returned} wapas aaye ÷ {resolved} deliver ya wapas hue",
        rtoTitle: "Deliver ya wapas hone walay {resolved} parcel mein se {returned} wapas aaye (RTO {rate}%)",
        rtoRateTitle: "Wapsi ki sharah (RTO) = wapas aane walay parcel ÷ deliver ya wapas hone walay tamam parcel",
        rtoSingleDetail: "Bhejne walay ko wapsi (RTO) · deliver ya wapas hone walay {resolved} parcel mein se {returned} wapas aaye ({rate}%)",
        rtoSingleNoReturn: "Bhejne walay ko wapsi (RTO) · {resolved} parcel deliver ya wapas ho chuke hain",
        columns: {
          courier: "Courier",
          shipped: "Bhej diye",
          inTransit: "Raastay mein",
          rtoRate: "Wapsi ki sharah (RTO)",
          costPerDelivered: "Kharcha / pohanchaya gaya parcel",
          avgSettlement: "Adaigi ka ausat waqt"
        }
      },
      settlement: {
        title: "Adaigi ki tafseel",
        valueTitle: "Adaigi ki raqam",
        verifiedPayments: "Tasdeeq shuda adaigiyan",
        outstandingReceivables: "Abhi kitni raqam leni hai",
        otherAdjustments: "Doosri adjustments",
        valueDistributionAria: "Adaigi ki raqam ki taqseem. {description}.",
        footnote: "Shipments ke liye record gine jate hain. Adaigi ke liye isi jaanch mein darj rupay dekhe jate hain. Adaigi mein dair tabhi dikhate hain jab sharaait maloom hon aur kaafi record mojood ho.",
        sampleSlices: [
          {
            label: "Ada shuda raqam"
          },
          {
            label: "Adaigi ki tareekh abhi nahi aayi"
          },
          {
            label: "Adaigi ki tareekh guzar gayi"
          },
          {
            label: "Raqam par ikhtilaf hai"
          },
          {
            label: "Mutaliqa record nahi mila"
          }
        ]
      },
      progress: {
        availableLiveOnly: "Shipments ki tadaad ke hisaab se adaigi ki tafseel sirf asal data ki jaanch mein milti hai.",
        noData: "Is jaanch mein shipments ki tadaad ke hisaab se adaigi ki tafseel darj nahi hui.",
        completenessTitle: "Shipments ke hisaab se adaigi ki haalat",
        shipmentCounts: "Shipments ki tadaad",
        shipments: "Shipments",
        completenessAria: "Shipments ki tadaad ke hisaab se adaigi ki haalat. {description}.",
        completenessCaption: "Shipments ki tadaad ke hisaab se adaigi ki haalat.",
        segments: [
          {
            label: "Poori adaigi ho gayi"
          },
          {
            label: "Kuch raqam ada hui"
          },
          {
            label: "Jitni raqam deni thi us se zyada ada hui"
          },
          {
            label: "Adaigi baqi hai"
          },
          {
            label: "Maloom nahi / lagu nahi"
          }
        ]
      },
      statuses: {
        provisional: "Ibtidai",
        needsReview: "Jaanch baqi hai",
        overdue: "Adaigi ki tareekh guzar gayi",
        title: "Haalat: {status}"
      },
      findings: {
        title: "Maslay aur nataij",
        defaultLabel: "47 orders · tasdeeq tak ibtidai",
        filterFindings: "Nataij filter karein",
        searchPlaceholder: "Nataij ya ID talash karein",
        filterByStatus: "Status ke hisaab se filter karein",
        allStatuses: "Tamam haalatein",
        noFindingsLoaded: "Koi nateeja nahi khula",
        matchLoaded: "Dikhaye gaye {total} nataij mein se {matched} mile · sangeen maslay pehle",
        match: "{total} nataij mein se {matched} mile · baray maslay pehle",
        clearFilters: "Filter hatayein",
        noExceptionsFlagged: "Kisi entry par nishan nahi laga",
        noMatchingFindings: "Koi aisa nateeja nahi mila",
        tryClearingFilters: "Talash ya haalat ka filter hata kar dekhein.",
        tableAria: "Maslon ke nataij ka table",
        tableCaption: "Nataij mein baray maslay pehle hain. Saath tafseel, raqam aur haalat hai.",
        columnFinding: "Nateeja",
        columnAmount: "Raqam",
        columnAmountMobile: " / haalat",
        columnStatus: "Haalat",
        referencesAria: "Nateeje ke hawalay",
        itemsSuffix: " · {count} entries",
        details: "Tafseel",
        detailsFor: " ({name} ke liye)",
        rulePrefix: "Usool ",
        evidenceAria: "{name} ka saboot",
        noEvidenceFields: "Saboot ka koi khana dastiyab nahi.",
        paginationAria: "Nataij ke safhay",
        previous: "Pichla",
        previousPageAria: "Nataij ka pichla safha",
        next: "Agla",
        nextPageAria: "Nataij ka agla safha",
        pageOf: "Safha {page} / {pages}",
        range: "{total} mein se {start}–{end}",
        provisionalTitle: "Ibtidai nataij.",
        provisionalBody: "Nishan wali entries saboot ki bunyaad par andazay hain. Maali nuqsan ki tasdeeq nahi hui. Claim se pehle courier ke statement aur adaigi ke record se tasdeeq karein."
      },
      references: {
        order: "Order",
        shipment: "Shipment",
        settlement: "Adaigi",
        tracking: "Tracking"
      },
      analytics: {
        title: "Maslon ki taqseem",
        basedOnAll: "Is jaanch ke tamam {total} maslon ki bunyaad par.",
        basedOnLoaded: "Chart mein sirf woh {loaded} nataij hain jo abhi dikhaye gaye hain. Poori jaanch mein {total} entries par nishan laga hai.",
        rulePrefix: "Usool ",
        noFindingsLoaded: "Is jaanch ka koi nateeja nahi khula.",
        noExceptionsFlagged: "Is jaanch mein koi masla samne nahi aaya.",
        bySeverity: "Maslay ki shiddat ke mutabiq",
        severityAria: "Dikhaye gaye {loaded} nataij mein maslon ki shiddat. {described}.",
        severitySegmentTitle: "{label} — dikhaye gaye {loaded} nataij mein se {count}",
        topRuleGroups: "Aham usoolon ke group",
        ofLoadedFindings: " / {loaded} dikhaye gaye nataij"
      },
      rules: {
        adjustmentPresent: {
          name: "Adaigi mein adjustment",
          description: "Naqad adaigi mein adjustment darj ki gayi."
        },
        ambiguousRelationship: {
          name: "Yeh wazeh nahi ke raqam kis shipment ki hai",
          description: "Raqam ka yeh hissa ek se zyada shipments ke record se milta hai."
        },
        codMismatch: {
          name: "COD mein farq",
          description: "Record mein darj COD ki raqmon mein farq hai."
        },
        dueDateUnknown: {
          name: "Adaigi ki muqarrara tareekh maloom nahi",
          description: "Mojooda maloomat se yeh tay nahi ho sakta ke adaigi ki muqarrara tareekh guzar chuki hai ya nahi."
        },
        expectedUnknown: {
          name: "Wasool hone wali raqam maloom nahi",
          description: "Mutawaqqa wasooli ke liye zaroori maloomat nahi mileen."
        },
        feeAttributionExceedsSettlement: {
          name: "Shipments ke naam zyada fees darj hui",
          description: "Shipments ki fees adaigi ki kul fees se zyada hai."
        },
        feeDiscrepancy: {
          name: "Delivery fees mein farq",
          description: "Lagayi gayi delivery fees tay shuda fees se zyada hai."
        },
        feeNotAttributable: {
          name: "Delivery fees kis shipment ki hai, maloom nahi",
          description: "Fees ki tafseel ke baghair is shipment ka hissa tay nahi ho sakta."
        },
        invalidRow: {
          name: "Ghalat asal row",
          description: "Check karne par ek row nikal di gayi."
        },
        overAllocatedSettlement: {
          name: "Adaigi se zyada raqam shipments ke naam darj hui",
          description: "Shipments ke naam darj raqam khalis adaigi se zyada hai."
        },
        overdueSettlement: {
          name: "Adaigi ka waqt guzar gaya",
          description: "Tareekh guzarne ke baad bhi wasooli baqi hai."
        },
        overpaid: {
          name: "Zyada adaigi",
          description: "Tasdeeq shuda adaigiyan mutawaqqa wasooli se zyada hain."
        },
        partialSettlement: {
          name: "Raqam ka kuch hissa ada hua",
          description: "Tasdeeq shuda adaigiyon se mutawaqqa wasooli ka sirf kuch hissa mila."
        },
        rtoCost: {
          name: "Wapsi ka kharcha",
          description: "Wapas aaye parcel ka kharcha darj hua."
        },
        rtoFeeDiscrepancy: {
          name: "Wapsi ki fees mein farq",
          description: "Lagayi gayi wapsi ki fees tay shuda fees se zyada hai."
        },
        settlementArithmeticMismatch: {
          name: "Kul adaigi mein farq",
          description: "Record mein darj khalis adaigi aur hisaab se nikli kul raqam mein farq hai."
        },
        unallocatedSettlement: {
          name: "Adaigi ko shipments se milana baqi hai",
          description: "Adaigi ka kuch hissa abhi kisi shipment ke naam darj nahi hua."
        },
        unexpectedPaymentOnNonDelivered: {
          name: "Jo parcel nahi pohancha us par adaigi",
          description: "Jo shipment nahi pohanchi us ke naam par sifar se zyada adaigi darj hui."
        },
        unknownStatus: {
          name: "Shipment ki haalat maloom nahi",
          description: "Courier ka diya hua status pehchana nahi ja saka."
        },
        unmatchedAllocation: {
          name: "Raqam ka hissa kisi shipment se nahi mila",
          description: "Baanti gayi raqam kisi shipment se nahi jur saki."
        },
        unmatchedOrder: {
          name: "Order ki shipment nahi mili",
          description: "Order se milti koi sahi shipment nahi mili."
        },
        unmatchedShipment: {
          name: "Shipment ka order nahi mila",
          description: "Shipment ka order sahi record mein nahi mila."
        },
        unsettledShipment: {
          name: "Shipment ki adaigi baqi",
          description: "Pohanchayi gayi shipment ki tasdeeq shuda adaigi nahi mili."
        },
        sd02: {
          name: "Adaigi mein dair"
        },
        pv07: {
          name: "Adaigi mein farq"
        },
        ch03: {
          name: "Ghair mutawaqqa wapsi ki fees"
        },
        ch05: {
          name: "Wazan ke saboot ke baghair izafi charge"
        },
        fallbackName: "Maslay par nishan laga"
      },
      adapter: {
        kpi: {
          outstandingReceivable: "Wasooli baqi",
          provisionalDiscrepancies: "Ibtidai farq",
          shipmentsAnalyzedOne: "{count} shipment ki jaanch hui",
          shipmentsAnalyzedMany: "{count} shipments ki jaanch hui",
          asOf: "{date} tak",
          analysisDate: "jaanch ki tareekh",
          runQuality: "Jaanch {quality}",
          exceptionsOne: "{count} masla · andaza hai, nuqsan ki tasdeeq nahi hui",
          exceptionsMany: "{count} maslay · andaza hai, nuqsan ki tasdeeq nahi hui",
          progressOfExpected: "Mutawaqqa raqam ka {share}%",
          progressOfExpectedProvisional: "Mutawaqqa raqam ka {share}% · ibtidai"
        },
        courierUnknown: "Maloom nahi",
        settlement: {
          verifiedPaid: "Adaigi ki tasdeeq hui",
          outstandingReceivables: "Abhi kitni raqam leni hai",
          overpaid: "Zyada ada hua",
          noAmounts: "Adaigi ki raqmein nahi hain",
          statusCounts: "Shipments ki tadaad · Poori adaigi {settled} · Kuch raqam ada hui {partial} · Zyada adaigi {oversettled} · Adaigi baqi {unsettled} · Tareekh guzar gayi {overdue} · Tareekh abhi nahi aayi {notDue} · Maloom nahi ya lagu nahi {unknown}"
        },
        findings: {
          fallbackTitle: "Maslay par nishan laga",
          none: "Is jaanch mein koi masla nahi mila",
          summaryOne: "{total} masla · {loaded} khula · ibtidai, qadam uthane se pehle tasdeeq karein",
          summaryMany: "{total} maslay · {loaded} khulay · ibtidai, qadam uthane se pehle tasdeeq karein"
        },
        monthlyTrendLive: "Ek asal jaanch se mahana rujhan nahi milta · namoonay ka rujhan dikhaya hai",
        courierComparisonLive: "Asal shipments ke nataij se",
        rtoDefinitionLive: "Asal data mein RTO ka hisaab isi jaanch ki shipments ke status se hota hai. Jahan record mojood ho, wapas aane walay parcel (RTO) un tamam parcel se milaye jate hain jo deliver ho gaye ya wapas aa gaye.",
        costDefinitionLive: "Asal kharchay is jaanch mein darj delivery charges aur fees se nikalte hain."
      }
    },
    views: {
      common: {
        noAnalysisSelected: "Koi jaanch nahi chuni"
      },
      dashboardView: {
        loading: "Jaanch khul rahi hai…",
        loadingResults: "Hisaab ke nataij khul rahe hain…",
        emptyDescription: "CSV files upload kar ke jaanch karein ya pichli jaanch kholein. Hisaab ke nataij, maslay aur adaigi ki tafseel dekhein.",
        uploadAndAnalyze: "Upload aur jaanch",
        viewRunHistory: "Pichli jaanch dekhein"
      },
      exceptionsView: {
        defaultType: "Masla",
        defaultDescription: "Maslay par nishan laga",
        defaultStatus: "Jaanch baqi hai",
        emptyDescription: "Maslay dekhne ke liye khulasay ya pichli jaanch se koi jaanch kholein.",
        summarySingular: "Jaanch {run} mein {count} entry par nishan · ibtidai, nuqsan ki tasdeeq nahi hui.",
        summaryPlural: "Jaanch {run} mein {count} entries par nishan · ibtidai, nuqsan ki tasdeeq nahi hui.",
        searchPlaceholder: "Maslay talash karein…",
        searchAria: "Maslay talash karein",
        filterStatusAria: "Haalat chunein",
        allStatuses: "Tamam haalatein",
        noExceptionsInRun: "Is jaanch mein koi masla nahi mila.",
        noMatchingExceptions: "Koi aisa masla nahi mila.",
        columns: {
          type: "Qisam",
          orderTracking: "Order / tracking",
          description: "Wazahat",
          amount: "Raqam",
          status: "Haalat"
        }
      },
      helpView: {
        intro: "Marginovia, hisaab milane aur workspace ke behtar istemal par aam sawalon ke jawab dekhein.",
        knowledgeBase: "Rehnumai",
        stillNeedHelp: "Ab bhi madad chahiye?",
        stillNeedHelpBody: "Namoonay ki raazdari aur sharaait dekhein ya upar CSV ki rehnumai kholein. Is taleemi namoonay mein seedhi madad ke liye rabita nahi diya gaya.",
        privacyTerms: "Raazdari aur sharaait",
        fileFormatGuide: "File ki banawat ki rehnumai",
        quickActions: "Fori kaam",
        quickUploadLabel: "Upload aur jaanch",
        quickUploadHint: "Hisaab ki nayi jaanch shuru karein",
        quickHistoryLabel: "Pichli jaanch dekhein",
        quickHistoryHint: "Purani jaanch dekhein",
        quickExportLabel: "Report download karein",
        quickExportHint: "Chuni hui jaanch CSV mein download karein",
        quickSettingsLabel: "Settings",
        quickSettingsHint: "Account aur API ki settings dekhein",
        platformStatus: "System ki haalat",
        prototypeWorkspace: "Workspace ka demo",
        platformStatusBody: "Har chuni hui jaanch mein system wohi usool laga kar asal nataij deta hai. Tay waqt par jaanch ya ittila ki service nahi chal rahi.",
        readArticleAria: "{title} parhein",
        closeArticleAria: "{title} band karein",
        articles: [
          {
            id: "getting-started",
            title: "Marginovia par shuru karein",
            description: "Online karobar ki files upload karna, hisaab milana aur nataij dekhna seekhein.",
            content: [
              "Upload aur jaanch kholein. Orders, Shipments aur Settlements ki CSVs chunein. Allocations zaroori nahi. Yeh sirf tab chahiye jab ikatthi adaigi mein har shipment ka hissa batana ho.",
              "Har row mein aap ke account ki ID aap ki company ki tasdeeq shuda ID se milni chahiye. Hisaab se pehle system rows ek jaisi bana kar check karta hai. Radd rows alag dikhata hai aur kul raqam mein shamil nahi karta.",
              "Khulasay ya pichli jaanch se nayi jaanch kholein. Kul raqmein milay hue saboot se hain. Maslay ibtidai nataij hain jin ki jaanch zaroori hai.",
              "Reports ya upar download ke button se khulasay, maslon ya adaigi ki CSVs download karein."
            ]
          },
          {
            id: "exceptions",
            title: "Maslay samjhein",
            description: "Nishan walay farq aur na milne wali entries samajh kar kya karein.",
            content: [
              "Usoolon se maslay samne aate hain jaise juzwi adaigi, taqseem se reh gayi raqam, fees ka farq ya adaigi ki anjaan tareekh. Har nateeje mein usool ka code, raqam aur saboot ke khanay rehte hain.",
              "Nateeja nuqsan ki tasdeeq nahi. Qadam uthane se pehle courier ke statement aur adaigi ke record se tasdeeq karein.",
              "Baqaya ka matlab yeh bhi ho sakta hai ke adaigi ka waqt abhi nahi aaya. Tareekh maloom na ho to sharaait ke saboot ke baghair dair nahi maante."
            ]
          },
          {
            id: "formats",
            title: "File ki zaroori banawat",
            description: "Orders, shipments aur adaigiyon ki CSV files ke column ki tarteeb.",
            content: [
              "Orders: seller_id, order_id, order_date, cod_amount_pkr aur order_status zaroori hain. customer_ref aur notes zaroori nahi.",
              "Shipments: seller_id, shipment_id, order_id, tracking_number, courier, booked_date aur status zaroori hain. Tareekhein, wasool shuda COD aur tay shuda fees maloom hon to dein.",
              "Settlements: seller_id, settlement_id, courier, settlement_date, entry_type, gross_cod_pkr, delivery_fees_pkr, rto_fees_pkr, other_deductions_pkr aur net_paid_pkr zaroori hain.",
              "Allocations: seller_id, allocation_id, settlement_id, tracking_number aur allocated_net_pkr zaroori hain. Settings mein diye gaye column ke aam doosray naam bhi qabool hain."
            ]
          },
          {
            id: "isolation",
            title: "Account ki alag pehchan aur hifazat",
            description: "Aap ka data doosray karobari accounts se kaise alag rehta hai.",
            content: [
              "Account ki pehchan tasdeeq shuda login token se hoti hai. Upload form ya bheji gayi ID se nahi.",
              "API aur database mein har jaanch, record dekhne aur download ki rasai isi pehchan tak hai. ID maloom ho tab bhi doosray account ki jaanch nahi mil sakti.",
              "Jaanch ke saboot ke liye rakhi gayi asal rows record dikhane wali API kabhi wapas nahi deti."
            ]
          },
          {
            id: "findings",
            title: "Ibtidai aur tasdeeq shuda nataij",
            description: "Saboot se tasdeeq tak farq ki raqmein andazay kyun hain.",
            content: [
              "System sirf poore milte hawalay aur saaf darj hissay leta hai. Jahan jor nahi milta ya baat saaf nahi wahan faisla baqi rehta hai. Andazay se raqam nahi baantta.",
              "Zyada adaigi alag dikhate hain. Is se doosri shipment ki kami nahi chhupti. Tabdeeli ki raqam jama ya manfi ke nishan ke saath jaisi mili waisi rehti hai.",
              "Tasdeeq ke liye kaafi saboot aur insaan ki jaanch zaroori hai. Download mein jaanch ki ID aur nateeje ka hash hai taake wohi nataij dobara nikal sakein."
            ]
          }
        ]
      },
      historyView: {
        title: "Pichli jaanch",
        description: "Hisaab ke nataij aur maslay dekhne ke liye jaanch chunein.",
        refreshing: "Dobara khul raha hai…",
        refresh: "Dobara dekhein",
        loadingRuns: "Pichli jaanch ke nataij khul rahe hain…",
        noRuns: "Abhi koi jaanch nahi",
        noRunsDescription: "Pehli jaanch ke liye CSV files upload karein.",
        asOf: "{seller} · {date} tak",
        selected: "Chun liya",
        view: "Dekhein",
        columns: {
          run: "Jaanch",
          expected: "Mutawaqqa",
          verifiedPaid: "Adaigi ki tasdeeq hui",
          outstanding: "Baqaya",
          quality: "Mayar",
          created: "Bani",
          action: "Kaam"
        }
      },
      reportsView: {
        emptyDescription: "Report dekhne ke liye khulasay ya pichli jaanch se koi jaanch kholein.",
        title: "Report",
        description: "Jaanch {run} ki hisaab milane ki report · {quality}.",
        exportButtons: {
          summary: "Khulasay ki CSV",
          exceptions: "Maslon ki CSV",
          settlements: "Adaigi ke saboot ki CSV"
        },
        runBadge: "Jaanch {run}",
        accountPrefix: "Account ",
        asOfPrefix: "Tareekh ",
        enginePrefix: "System ",
        created: "{created} ko bani",
        outputHashPrefix: "Nateeje ka hash ",
        schemaPrefix: "Data ki banawat ",
        mappingPrefix: "Column mapping "
      },
      settingsView: {
        accountTitle: "Account",
        accountDescription: "Pehchan Clerk ke tasdeeq shuda login se mili.",
        signedInAs: "Is naam se login hai",
        userId: "User ID",
        accountId: "Account ID",
        accountIdFallback: "Company ki tasdeeq se tay hoti hai aur nataij mein dikhti hai",
        accountManagement: "Account ki dekh bhaal",
        accountManagementValue: "Upar tasveer ka menu istemal karein",
        securityTitle: "Hifazat",
        securityDescription: "Workspace mein pehchan ki tasdeeq aur rasai ki ijazat.",
        authentication: "Pehchan ki tasdeeq",
        authenticationValue: "Clerk",
        accountAuthorization: "Account ki ijazat",
        accountAuthorizationValue: "Har darkhwast par login token se tasdeeq",
        dataAccess: "Data tak rasai",
        dataAccessValue: "Sirf aap ke karobari account tak",
        endSession: "Login khatam karein",
        endSessionDescription: "Is device par workspace se logout karein.",
        signOut: "Logout karein",
        workspaceTitle: "Workspace",
        workspaceDescription: "Is namoonay ki chalti service ki settings.",
        apiEndpoint: "API ka pata",
        exports: "Download",
        exportsValue: "CSV (khulasa, maslay, adaigi ka saboot)",
        needHelp: "Jaanch mein madad chahiye?",
        needHelpDescription: "Kaam ki rehnumai aur file ki zaroori banawat dekhein.",
        prototypeNotice: "Is taleemi namoonay mein profile, ittilaat ki pasand ya workspace ko dobara shuru karne ki setting nahi. API jaanch aur upload kiye hue saboot rakhti hai. Data rakhne aur mitane ki policy abhi tay nahi hui.",
        alertsNote: "Jaanch ki haalat upar ittilaat ke menu mein dikhti hai."
      },
      settlementsView: {
        emptyDescription: "Adaigi ki tafseel ke liye khulasay ya pichli jaanch se koi jaanch kholein.",
        description: "Jaanch {run} ki adaigi ki tafseel ({quality}).",
        runKpis: "Jaanch ke aham aankray",
        kpiLabels: {
          expectedReceivable: "Mutawaqqa wasooli",
          verifiedPayments: "Tasdeeq shuda adaigiyan",
          outstandingReceivables: "Abhi kitni raqam leni hai",
          provisionalDiscrepancyEstimate: "Farq ka ibtidai andaza",
          netAdjustments: "Khalis adjustment",
          allocatedAdjustments: "Shipments ke naam darj adjustments",
          unallocatedAdjustments: "Adjustments jo kisi shipment ke naam darj nahi huin",
          verifiedPaymentsUndelivered: "Jo shipments nahi pohancheen un par tasdeeq shuda adaigiyan",
          rtoOperationalCost: "Parcel ki wapsi ka kharcha",
          rtoFeeDiscrepancy: "Parcel ki wapsi ki fees mein farq"
        }
      },
      uploadView: {
        steps: {
          upload: "Upload karein",
          validate: "Check karein",
          analyze: "Jaanch karein"
        },
        heading: "Hisaab milane ke liye zaroori CSV files dein",
        requirementsTitle: "File ki sharaait",
        requirementsBeforeCode: "Upload ki gayi files mein ",
        requirementsAfterCode: " aap ke tasdeeq shuda account se milna chahiye. Baray ya chhotay harf se farq nahi parta. Orders, Shipments aur Settlements zaroori hain. Allocations zaroori nahi.",
        uploadErrorTitle: "Upload mein masla",
        invalidFileError: "Aisi file chunein jis ke aakhir mein .csv ho.",
        unsupportedFileError: "Jaanch se pehle ghalat file ki jagah CSV file dein.",
        missingFilesError: "Zaroori files chunein: {files}.",
        analysisFailed: "Jaanch nahi ho saki. Files check kar ke dobara koshish karein.",
        optional: "(zaroori nahi)",
        changeFile: "File badlein",
        chooseFile: "File chunein",
        remove: "Hatayein",
        analyzing: "Jaanch ho rahi hai…",
        validateAndAnalyze: "Check aur jaanch karein",
        reset: "Dobara shuru karein",
        howItWorks: "Kaise kaam karta hai",
        needSampleData: "Namoonay ka data chahiye?",
        sampleDataBefore: "Is jagah ki CSVs istemal karein: ",
        sampleDataAfter: " (asal jaisi jaanch ke liye orders, shipments, settlements aur allocations ki files upload karein).",
        guide: [
          {
            title: "1. Upload karein",
            description: "Ek hi karobari account ke orders, shipments aur adaigiyon ki CSV files dein."
          },
          {
            title: "2. Check karein",
            description: "System zaroori khanay, banawat aur data ka mayar check karta hai."
          },
          {
            title: "3. Jaanch karein",
            description: "Hisaab mila kar mutawaqqa aur tasdeeq shuda raqmein, baqaya aur ibtidai maslay nikalte hain."
          }
        ],
        slots: [
          {
            label: "Orders ki CSV",
            hint: "Har order ka record (seller_id aap ke account se milna chahiye)."
          },
          {
            label: "Shipments ki CSV",
            hint: "Isi karobari account ke courier ya shipment ke record."
          },
          {
            label: "Adaigiyon ki CSV",
            hint: "Courier ke hisaab aur adaigi ke record."
          },
          {
            label: "Allocations ki CSV (zaroori nahi)",
            hint: "Taqseem ka saboot agar ho to dein. Zaroori nahi."
          }
        ]
      }
    }
  },
  freight: {
    page: {
      eyebrow: "Marginovia freight ki jhalak",
      setupHeading: "Login ki settings zaroori hain",
      setupDescription: "Is mehfooz jhalak ke liye login ki settings zaroori hain. Sirf dekhna hai to pehle safhay par wapas jayein.",
      technicalSummary: "System ki settings ki tafseel",
      technicalBody: "Login ki settings chahiye hon to demo ke maalik se rabita karein.",
      returnHome: "Pehle safhay par wapas jayein",
      signInHeading: "Freight ki jhalak dekhne ke liye login karein",
      signInDescription: "Namoonay ki freight jobs mein munafay ka farq aur jaanch wali entries dekhein. Files isi browser mein rehti hain.",
      signInAria: "Login karein"
    },
    workspace: {
      brand: "marginovia",
      section: "Freight forwarding",
      backHome: "Pehle safhay par wapas"
    },
    nav: {
      ariaSections: "Freight ke hissay",
      items: [
        "Import",
        "Dashboard",
        "Jobs",
        "Nataij"
      ],
      allIndustries: "Karobar ki tamam qismein"
    },
    presentation: {
      prototypeLabel: "Jhalak · sirf namoonay ka data",
      fixChecksIntro: "Yeh maslay theek kar ke dobara jaanch karein:",
      moreChecks: "Mazeed {count} maslay dekhein.",
      fallbackChecks: "Teenon files ke column check kar ke dobara koshish karein.",
      partialDetail: "{rejected} record istemal nahi hue. {suppressed} dohraye gaye record ek baar gine. Jaanch ki tareekh ke baad ke {future} record nikal diye. Aankray ibtidai hain.",
      previousAria: "Pichli kamyab jaanch",
      previousBadge: "Pichli kamyab jaanch",
      previousAcross: "{total} mein se {comparable} jobs mein",
      previousNote: "Us jaanch mein manfi farq ka kul jor. Nuqsan ki tasdeeq nahi hui."
    },
    format: {
      unknown: "Maloom nahi",
      dash: "—",
      notApplicable: "N/A",
      bytes: "B",
      kilobytes: "KB",
      megabytes: "MB",
      gigabytes: "GB",
      findingLabels: {
        UNDERBILLING: "Kam raqam ka bill bana",
        EXCESS_SUPPLIER_COST: "Supplier ke izafi charges",
        OUTSTANDING_RECEIVABLE: "Gahak ke bill jin ki adaigi baqi hai",
        UNBILLED_REIMBURSEMENT: "Woh kharchay jo wapas lene hain magar bill mein shamil nahi hue",
        DUPLICATE_SUPPLIER_INVOICE: "Supplier ke bill ek se zyada baar darj hue",
        NEGATIVE_JOB_MARGIN: "Job ka manfi margin"
      },
      dueStatusLabels: {
        SETTLED: "Poori adaigi ho gayi",
        OVERDUE: "Adaigi ki tareekh guzar gayi",
        NOT_DUE: "Adaigi ki tareekh abhi nahi aayi",
        DUE_TODAY: "Aaj adaigi hai",
        UNKNOWN_DUE_DATE: "Adaigi ki muqarrara tareekh maloom nahi"
      },
      reliabilityLabels: {
        RELIABLE: "Mukammal",
        PARTIAL: "Kuch record nahi mile",
        UNKNOWN: "Maloom nahi"
      },
      jobStatusLabels: {
        OPEN: "Khuli hai",
        BILLABLE: "Bill ke liye tayyar",
        CLOSED: "Band"
      },
      severityLabels: {
        BLOCK: "Jaanch ruk jati hai",
        ERROR: "Durusti zaroori hai",
        WARNING: "Dhyan dein",
        INFO: "Maloomat ke liye"
      },
      diagnosticTitles: {
        FILE_MISSING: "Zaroori file nahi mili",
        FILE_LIMIT_EXCEEDED: "File bohat bari hai ya rows bohat zyada hain",
        INVALID_ENCODING: "File ki tehreer parhi nahi ja saki",
        INVALID_CSV: "File sahi CSV nahi hai",
        INVALID_HEADER: "File ke column ke naam mutawaqqa naam se alag hain",
        MISSING_PRIMARY_KEY: "Record ka hawala nahi hai",
        DUPLICATE_JOB_ID: "Job ek se zyada baar hai",
        REQUIRED_FIELD_MISSING: "Zaroori khana khaali hai",
        INVALID_DATE: "Tareekh sahi nahi",
        INVALID_AMOUNT: "Raqam sahi nahi",
        INVALID_ENUM: "Chuna hua jawab pehchana nahi gaya",
        INVALID_TEXT: "Tehreer sahi nahi",
        INVALID_CONDITIONAL_FIELD: "Juri hui maloomat nahi mili ya ghair mutawaqqa hai",
        INVALID_DUE_DATE: "Adaigi ki tareekh sahi nahi",
        UNKNOWN_JOB: "Record ki job is data mein nahi",
        CUSTOMER_MISMATCH: "Raseed kisi aur gahak ki hai",
        CONFLICTING_RECORD_ID: "Ek hawala alag tafseel ke liye istemal hua",
        AMBIGUOUS_INVOICE_ID: "Ek bill number kai charges ke liye istemal hua",
        AMBIGUOUS_PAYMENT_ID: "Ek adaigi number kai record ke liye istemal hua",
        AMBIGUOUS_CHARGE_REF: "Charge ka hawala kai jagah hai",
        UNMATCHED_PAYMENT: "Adaigi bill se nahi milti",
        PAYMENT_BEFORE_INVOICE: "Adaigi ki tareekh bill se pehle ki hai",
        DUPLICATE_IMPORT: "Ek hi row do baar di gayi",
        FUTURE_EXCLUDED: "Record ki tareekh jaanch ke baad ki hai",
        UNKNOWN_DUE_DATE: "Adaigi ki tareekh nahi di gayi",
        UNKNOWN_BASELINE: "Manzoor shuda andaza nahi mila",
        INCOMPLETE_COVERAGE: "Aamdani ya kharchay ke kuch record adhooray hain",
        UNLINKED_CHARGE_REF: "Charge ke hawalay se koi bill nahi jura",
        EXCESS_PAYMENT: "Adaigi bill se zyada hai"
      },
      runStatusLabels: {
        COMPLETE: "Data ki jaanch kamyab",
        PARTIAL_DATA: "Kuch record istemal nahi hue",
        BLOCKED: "Koi tajziya nahi hua"
      },
      statusBanners: {
        empty: "Abhi jaanch nahi hui",
        loading: "Files check ho rahi hain…",
        blocked: "Koi tajziya nahi hua",
        partial: "Kuch record istemal nahi hue",
        success: "Jaanch kamyab. Ab dashboard dekhein."
      }
    },
    filePicker: {
      ariaReplace: "{label}: {name} badlein",
      ariaChoose: "{label}: file chunein",
      replace: "File badlein",
      choose: "File chunein",
      remove: "Hatayein"
    },
    exports: {
      labels: {
        summary: "Khulasay ki CSV",
        jobs: "Jobs ki CSV",
        findings: "Jaanch wali entries ki CSV",
        diagnostics: "Data ki jaanch ki CSV",
        invoiceBalances: "Bill ke baqaya ki CSV"
      }
    },
    dashboard: {
      emptyTitle: "Abhi jaanch nahi hui",
      emptyDescription: "Dashboard dekhne ke liye freight ka sample data kholein ya apni CSV files import karein.",
      importCsv: "CSV files import karein",
      title: "Freight ka maali khulasa",
      subtitle: "Darj aankray · jaanch ki tareekh {date}",
      recordedNote: "Sirf qabool kiye gaye record ki raqmein dikhayi hain. Jahan likha hai wahan un jobs ka munafa alag hai jin ka muqabla ho sakta hai.",
      balancesHeading: "Tamam jobs ka baqaya",
      receivables: "Abhi kitni raqam leni hai",
      payables: "Abhi kitni raqam deni hai",
      balancesPartial: "Yeh ibtidai raqmein qabool kiye gaye record se nikali gayi hain. Adhooray data se baqaya badal sakta hai.",
      balancesComplete: "Kul raqmon mein jaanch ki tareekh tak ke qabool kiye gaye record shamil hain.",
      reviewJobs: "Jobs check karein",
      viewReviewItems: "Jaanch wali entries dekhein",
      kpi: {
        netVariance: "Munafay ka khalis farq",
        netVarianceContext: "{total} mein se {comparable} jobs ka muqabla",
        netVarianceNote: "Darj majmooi munafay mein se mutawaqqa majmooi munafa ghata dein.",
        grossAdverse: "Sirf manfi farq ka kul hisaab",
        grossAdverseContext: "Sirf kami walay farq",
        grossAdverseNote: "Munafay ke khalis farq se alag hai.",
        recordedGrossProfit: "Darj majmooi munafa",
        recordedGrossProfitContext: "Tamam qabool shuda jobs",
        reviewItems: "Jaanch wali entries",
        dataCheck: "Data ki {count} jaanch",
        dataChecks: "Data ki {count} jaanchein",
        reviewItemsNote: "Yeh entries abhi check karni hain. Nuqsan ki tasdeeq nahi hui."
      },
      completeness: {
        heading: "{total} mein se {complete} jobs ka record mukammal hai",
        footnote: "List mein jin jobs ka record adhoora hai un ke nataij ko ibtidai kaha gaya hai.",
        seeDataChecks: "Data ki jaanch dekhein",
        revenue: "Aamdani ke record",
        cost: "Kharchay ke record",
        baseline: "Manzoor shuda andazay",
        complete: "Mukammal",
        jobNeedsAttention: "{count} job par dhyan dein",
        jobsNeedAttention: "{count} jobs par dhyan dein"
      },
      comparison: {
        subtitle: "Mutawaqqa aur darj majmooi munafa · muqablay ke qabil {count} jobs",
        emptyTitle: "Is jaanch mein kisi job ka muqabla mumkin nahi.",
        emptyDescription: "Manzoor shuda andaza aur aamdani aur kharchay ke mukammal record zaroori hain.",
        reviewJobs: "Jobs check karein",
        expectedGrossProfit: "Mutawaqqa majmooi munafa",
        recordedGrossProfit: "Darj majmooi munafa",
        scaleNote: "Sirf muqablay ke qabil jobs · tamam pattiyon ka paimana ek hai aur sifar se shuru hota hai.",
        netVarianceTitle: "Darj majmooi munafa − mutawaqqa majmooi munafa",
        grossAdverse: "Sirf manfi farq ka kul hisaab",
        favourableVariance: "Faiday mein jane wala farq",
        portfolioRevenueCost: "Tamam jobs ke bill ki aamdani / seedha kharcha",
        noComparableTitle: "Is jaanch mein kisi job ka muqabla mumkin nahi.",
        belowTitle: "Darj munafa manzoor shuda andazay se {amount} kam tha",
        aboveTitle: "Darj munafa manzoor shuda andazay se {amount} zyada tha",
        matchedTitle: "Darj munafa manzoor shuda andazay ke barabar tha"
      },
      variance: {
        belowBaseline: "Andazay se kam",
        aboveBaseline: "Andazay se zyada",
        onBaseline: "Andazay ke barabar",
        headingPlural: "Muqablay ke qabil {total} jobs mein se {below} ka munafa manzoor shuda andazay se kam tha",
        headingSingular: "Muqablay ke qabil {total} job mein se {below} ka munafa manzoor shuda andazay se kam tha",
        subtitle: "Baray farq pehle · dono taraf ek paimana · beech mein sifar ki lakeer",
        emptyTitle: "Is jaanch mein kisi job ka muqabla mumkin nahi.",
        emptyDescription: "Manzoor shuda andaza aur aamdani aur kharchay ke mukammal record zaroori hain.",
        provisional: "Ibtidai aankray",
        seeAll: "Tamam {count} jobs dekhein"
      },
      findingMix: {
        emptyTitle: "Is jaanch mein koi entry check karni baqi nahi",
        topTitle: "Zyada tar jaanch wali entries {label} hain",
        subtitle: "Jaanch wali entries kholne ke liye qisam chunein.",
        emptyBody: "Is jaanch mein koi entry check ke liye nahi nikli.",
        showAria: "{label} ki jaanch wali entries dikhayein",
        footnote: "Tamam {count} qismein dikhai hain. Sirf tadaad hai. Ek entry kai jagah ho sakti hai. Yeh kul nuqsan nahi."
      }
    },
    import: {
      heading: "Freight ka data kholein",
      intro: "Demo ke liye yahan diya gaya sample dekhein ya neeche apni farzi CSV files import karein. Files isi browser mein rehti hain.",
      sampleEyebrow: "Namoona dekhein",
      sampleHeading: "Diya gaya namoona dekhein",
      sampleBody: "Demo ka data aur jaanch ki tareekh khud aa jayein ge. CSV file upload karne ki zaroorat nahi.",
      sampleButton: "Namoonay ka data dekhein",
      manualEyebrow: "Apni files chunein",
      manualHeading: "Farzi data wali CSV files import karein",
      manualBody: "Apni test files ke liye neeche teen CSV files chunein. Phir check karein.",
      analysisDateLabel: "Jaanch ki tareekh",
      analysisDateHint: "Is din ke baad ke record shamil nahi hote.",
      slots: [
        {
          label: "Freight jobs",
          hint: "Har freight job ke liye ek row."
        },
        {
          label: "Gahakon ke bill aur raseedein",
          hint: "Gahakon ka kitna bill bana aur kitni raqam mili."
        },
        {
          label: "Supplier ke bill aur adaigiyan",
          hint: "Supplier ne kitna bill banaya aur kitni raqam ada hui."
        }
      ],
      downloadTemplate: "File ka template download karein",
      expectedName: "Mutawaqqa naam: {name}",
      fileLimits: "Har file ki had 1 MB aur 1,000 record hai.",
      checkData: "Data check karein aur tajziya chalayein",
      startOver: "Naye siray se shuru karein",
      failHint: "Check nakaam ho to paigham bataye ga kya theek karna hai.",
      emptyWithFiles: "Files check ke liye tayyar",
      emptyNoFiles: "Abhi koi file nahi chuni",
      emptyWithFilesDescription: "Tayyar hon to “Data check karein aur tajziya chalayein” par click karein.",
      emptyNoFilesDescription: "Upar diya gaya sample dekhein ya “Apni files chunein” mein apni CSV files chunein.",
      notesHeading: "Shuru karne se pehle",
      note1: "Files isi browser mein rehti hain. Kuch upload nahi hota.",
      note2: "Nishan wali entries khud check karni baqi hain. Nuqsan ki tasdeeq nahi hui.",
      note3: "Bill ka baqaya woh raqam hai jo leni ya deni hai. Is se munafa badla nahi jata.",
      sourceDetails: "Asal record ki tafseel",
      noFileSelected: "Koi file nahi chuni"
    },
    jobs: {
      emptyTitle: "Abhi jaanch nahi hui",
      emptyDescription: "Jobs dekhne se pehle freight ka data la kar check karein.",
      goToImport: "Import par jayein",
      heading: "Jobs",
      intro: "Darj aankray, baqaya aur asal record dekhne ke liye job kholein.",
      ariaFilter: "Jobs filter karein",
      jobReferenceLabel: "Job ka hawala",
      searchPlaceholder: "Jobs talash karein",
      jobStatusLabel: "Job ki haalat",
      allStatuses: "Tamam haalatein",
      sortByLabel: "Tarteeb",
      sortReference: "Job ka hawala",
      sortVariance: "Sab se bara manfi farq",
      sortMargin: "Sab se kam margin",
      noMatchTitle: "In filter se koi job nahi mili.",
      noMatchDescription: "Doosra hawala dein ya filter hatayein.",
      clearFilters: "Filter hatayein",
      ariaJobs: "Jobs",
      table: {
        job: "Job",
        route: "Raasta",
        jobStatus: "Job ki haalat",
        financialSignal: "Maali ishara",
        recordedProfit: "Darj munafa",
        variance: "Farq",
        margin: "Margin",
        figureQuality: "Aankron ka mayar"
      },
      routeNotSupplied: "Raasta nahi diya",
      routeArrow: "{origin} → {destination}",
      detail: {
        varianceUnknown: "Manzoor shuda andaza maloom nahi ya record adhooray hain. Is liye farq nahi dikhaya.",
        varianceBelow: "Muqablay ke qabil record mein darj majmooi munafa manzoor shuda andazay se {amount} kam hai.",
        varianceAbove: "Muqablay ke qabil record mein darj majmooi munafa manzoor shuda andazay se {amount} zyada hai.",
        backToJobs: "Jobs par wapas",
        routeTo: "{origin} se {destination} tak",
        analysisDate: "Jaanch ki tareekh {date}",
        numbersHeading: "Is job ke aankray",
        expectedRevenue: "Mutawaqqa aamdani",
        recordedRevenue: "Darj aamdani",
        expectedCost: "Mutawaqqa kharcha",
        recordedDirectCost: "Darj seedha kharcha",
        expectedGrossProfit: "Mutawaqqa majmooi munafa",
        recordedGrossProfit: "Darj majmooi munafa",
        differenceFromBaseline: "Manzoor shuda andazay se farq",
        unknownBaseline: "Andaza maloom nahi",
        margin: "Margin",
        stillToCollect: "Wasooli baqi hai",
        stillToPay: "Ada karna baqi hai",
        completenessHeading: "Yeh aankray kitne mukammal hain?",
        revenueRecords: "Aamdani ke record: {status}.",
        costRecords: "Kharchay ke record: {status}.",
        customerBalances: "Gahakon ka baqaya: {status}.",
        supplierBalances: "Supplier ka baqaya: {status}.",
        approvedBaseline: "Manzoor shuda andaza: {status}.",
        balancesHeading: "Bill ka baqaya aur adaigi ki muddat",
        noAcceptedInvoices: "Is job se koi qabool shuda bill nahi jura.",
        ariaBalances: "Is job ke bill ka baqaya",
        document: "Dastavez",
        stillOutstanding: "Abhi baqaya",
        dueStatus: "Adaigi ke waqt ki haalat",
        dueDate: "Adaigi ki aakhri tareekh",
        balancesNote: "Baqaya raqam ko nuqsan na samjhein. Is se munafay mein radd-o-badal bhi nahi hota.",
        reviewItemsHeading: "Is job ki jaanch wali entries",
        noReviewItemsForJob: "Is job mein koi entry check ke liye nahi nikli.",
        openInReviewItems: "Jaanch wali entries mein kholein",
        sourceDetails: "Asal record ki tafseel",
        acceptedInvoiceRecords: "Bill ke qabool shuda record",
        noAcceptedInvoiceRecords: "Bill ka koi qabool shuda record nahi.",
        reviewItemEvidence: "Jaanch wali entry ka saboot",
        noReviewItemEvidence: "Jaanch wali entry ka koi saboot nahi.",
        sourceAmountsNote: "Upar ki raqmein seedha qabool shuda asal record se li gayi hain."
      },
      findingCard: {
        candidateForReview: "Check karne ke liye",
        provisional: "Ibtidai",
        viewEvidence: "Saboot aur tajweez shuda qadam dekhein",
        whyRaised: "Nishan kyun laga",
        suggestedAction: "Tajweez shuda qadam",
        supportingRecords: "Saboot ke record",
        noSupportingRecords: "Saboot ka koi record nahi diya gaya.",
        openTheJob: "Job kholein"
      }
    },
    findings: {
      heading: "Jaanch wali entries aur data ki jaanch",
      intro: "Nishan wali entries khud check karni baqi hain. Data ki jaanch diye gaye record ka mayar batati hai.",
      emptyTitle: "Abhi jaanch nahi hui",
      emptyDescription: "Entries dekhne se pehle freight ka data la kar check karein.",
      goToImport: "Import par jayein",
      ariaTablist: "Jaanch ke hissay",
      tabs: [
        "Jaanch wali entries",
        "Data ki jaanch"
      ],
      categoriesHeading: "Qisam ke hisaab se jaanch wali entries",
      showAria: "{label} ki jaanch wali entries dikhayein",
      countsNote: "Yeh entries ki tadaad hai. Har entry par mumkin asar ki raqam hai. Yeh kul nuqsan nahi.",
      ariaFilterReview: "Jaanch wali entries filter karein",
      jobOrReference: "Job ya hawala",
      searchPlaceholder: "Talash",
      typeLabel: "Qisam",
      allTypes: "Tamam qismein",
      statusLabel: "Haalat",
      allStatuses: "Tamam haalatein",
      candidateForReview: "Check karne ke liye",
      sortBy: "Tarteeb",
      largestExposure: "Sab se bara mumkin maali asar",
      jobReference: "Job ka hawala",
      mostNeedsAttention: "Sab se zyada dhyan talab",
      emptyFindingsTitle: "Is jaanch mein koi entry check karni baqi nahi.",
      emptyFilteredFindingsTitle: "In filter se jaanch wali koi entry nahi mili.",
      emptyFindingsDescription: "Jaanch mein aisi koi baat nahi mili jo khud check karni ho.",
      emptyFilteredDescription: "Doosri job, qisam ya haalat chunein.",
      clearFilters: "Filter hatayein",
      ariaFilterChecks: "Data ki jaanch ke nataij filter karein",
      resultLabel: "Nateeja",
      allResults: "Tamam nataij",
      checksShown: "Data ki {total} jaanchon mein se {shown} dikhai hain. Jaanch ki tareekh {date}.",
      emptyChecksTitle: "Is filter se data ki koi jaanch nahi mili.",
      emptyChecksDescription: "Mazeed jaanch dekhne ke liye doosra nateeja chunein.",
      sourceLocation: "Asal record ki jagah",
      sourceRow: " · row {row}",
      sourceJob: " · job {jobId}",
      exportsHeading: "Nataij download karein",
      exportsBody: "Download mein sirf upar wali kamyab jaanch hai."
    },
    viewModels: {
      sourceLabels: {
        INPUT: "Jaanch ki settings",
        jobsCsv: "Jobs ki file",
        customerTransactionsCsv: "Gahakon ke bill aur raseedein",
        supplierTransactionsCsv: "Supplier ke bill aur adaigiyan"
      },
      selection: {
        rowCountPending: "Check ke baad rows ki tadaad dikhti hai.",
        selectedFile: "Chuni hui file",
        rowCounts: "{accepted} istemal hue · {notUsed} istemal nahi hue"
      },
      signals: {
        positiveProfit: "Munafa hua",
        negativeProfit: "Hisaab mein munafa manfi hai",
        noProfit: "Munafa nahi",
        marginNotAvailable: "Margin dastiyab nahi",
        zeroMargin: "Margin sifar",
        negativeMargin: "Manfi margin",
        positiveMargin: "Musbat margin",
        belowBaseline: "Andazay se kam",
        aboveBaseline: "Andazay se zyada",
        onBaseline: "Andazay ke barabar",
        notComparable: "Muqabla mumkin nahi",
        provisionalFigures: "Ibtidai aankray",
        completeRecords: "Mukammal record"
      },
      findingSummary: {
        jobOnly: "Job {jobId}",
        jobWithRef: "Job {jobId} · hawala {reference}",
        outstandingBalance: "Baqaya raqam",
        potentialExposure: "Mumkin maali asar",
        amountNotCalculated: "Raqam nahi nikali gayi",
        outstandingNote: "Baqaya raqam · nuqsan ki tasdeeq nahi hui.",
        notConfirmedLoss: "Nuqsan ki tasdeeq nahi hui.",
        evidenceLine: "{source} · {reference} · {amount}"
      }
    },
    state: {
      notices: {
        cutoffChanged: "Jaanch ki tareekh badal gayi. Dobara check karein.",
        sampleLoaded: "Namoonay ka data khul gaya. Tayyar hon to check karein.",
        filesChanged: "Files badal gayi hain. Dobara check karein.",
        blockedNotice: "Tajziya nahi hua. Maslay dekh kar dobara koshish karein.",
        partialNotice: "Kuch record istemal nahi hue. Aankray ibtidai hain.",
        successNotice: "Jaanch kamyab. Ab dashboard dekhein."
      }
    }
  }
};
