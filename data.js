const STATUS_CONFIG = {
  "unsaved-draft": { label: "Unsaved Draft", badgeClass: "badge--draft", wizardState: "draft", icon: "assets/icon-document.svg" },
  "saved-draft": { label: "Saved Draft", badgeClass: "badge--draft", wizardState: "draft", icon: "assets/icon-document.svg" },
  "pending-approval": { label: "Pending Approval", badgeClass: "badge--pending", wizardState: "pending-approval", icon: "assets/icon-arrow.svg" },
  "rejected": { label: "Rejected", badgeClass: "badge--rejected", wizardState: "pending-approval", icon: "assets/icon-warning.svg" },
  "expired": { label: "Expired", badgeClass: "badge--expired", wizardState: "published", icon: "assets/icon-calendar.svg" },
  "published": { label: "Published", badgeClass: "badge--published", wizardState: "published", icon: "assets/icon-check.svg" }
};

const WIZARD_STEPS = [
  { key: "draft", label: "Draft" },
  { key: "pending-approval", label: "Pending Approval" },
  { key: "published", label: "Published" }
];

/* Dropdown option lists (real, CLAUDE.md-sourced data). */
const CURRENCY_OPTIONS = ["ARS", "BRL", "KYD", "GTQ", "MXN"];
const COST_TYPE_OPTIONS = ["Activation Based", "Cost to Visa", "Price to Cardholder", "Price to Issuer", "Market Value", "On-going fixed cost", "Optional One time cost"];
const COVERAGE_TYPE_OPTIONS = ["Spend-based", "Percentage", "Count"];
const CORE_OPTIONAL_OPTIONS = ["Core", "Optional"];
const CARD_TYPE_OPTIONS = ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite", "Visa Business", "Visa Business Gold", "Visa Business Platinum"];
const COUNTRY_OPTIONS = ["Argentina", "Brazil", "Cayman Islands", "Guatemala", "Mexico"];
const BENEFIT_CATEGORY_OPTIONS = ["Travel & Transportation", "Hotels & Lodging", "Dining & Restaurants", "Shopping & Retail", "Groceries & Delivery", "Entertainment & Leisure", "Health & Wellness", "Financial Protection & Insurance", "Digital Services & Subscriptions", "Fuel & Automotive", "Rewards & Loyalty"];

/* Funded By, Billed To, and Entity to Bill are the same underlying set of
   who-pays-for-it entities, so they share one list rather than three
   near-duplicates. */
const FUNDING_ENTITY_OPTIONS = ["Visa", "Issuer", "Merchant", "Co-Funded", "Third Party"];
/* Shared by Cost row Billing Options and Non-Effective Dated Changes
   Billing Options -- same concept, same list. */
const BILLING_OPTIONS_OPTIONS = ["Daily", "Weekly", "Monthly", "Quarterly", "Annual"];
const STATUS_CODE_OPTIONS = ["Success", "Pending", "Settled", "Authorized", "Reversal", "Void", "Declined", "Expired"];
/* Member listed first so it's also the sensible default on a new redemption-cost row. */
const USER_TYPE_OPTIONS = ["Member", "Supplementary", "Guest", "Dependent", "Corporate"];

/* Session 7 lookup tables -- deriveFullBenefitPage() in shared.js uses
   these to synthesize each menu benefit's full-page-only content (Basics,
   Card Types & Budget, Attachments) from what it already has, rather than
   hand-authoring another full dataset per benefit. */
const BENEFIT_TYPE_CATEGORY = {
  "Airport Lounge Access": "Travel & Transportation",
  "Travel Insurance": "Financial Protection & Insurance",
  "Rental Car Insurance": "Financial Protection & Insurance",
  "Hotel Check-In Priority": "Hotels & Lodging",
  "Concierge Services": "Entertainment & Leisure",
  "Extended Warranty": "Financial Protection & Insurance",
  "Grocery Rewards": "Groceries & Delivery",
  "Food Delivery Rewards": "Groceries & Delivery",
  "Streaming Subscription": "Digital Services & Subscriptions",
  "Dining Discount": "Dining & Restaurants",
  "Retail Cashback": "Shopping & Retail",
  "Retail Discount": "Shopping & Retail",
  "Digital Subscription": "Digital Services & Subscriptions",
  "Wellness Discount": "Health & Wellness",
  "Telehealth Access": "Health & Wellness",
  "Fuel Rewards": "Fuel & Automotive",
  "Cashback Program": "Rewards & Loyalty",
  "Travel Rewards": "Travel & Transportation",
  "Loyalty Rewards": "Rewards & Loyalty",
  "Rewards Program": "Rewards & Loyalty"
};
const CURRENCY_COUNTRY = { BRL: "Brazil", ARS: "Argentina", KYD: "Cayman Islands", GTQ: "Guatemala", MXN: "Mexico" };
const COUNTRY_CURRENCY = { Brazil: "BRL", Argentina: "ARS", "Cayman Islands": "KYD", Guatemala: "GTQ", Mexico: "MXN" };
const SUPPLIER_POOL = ["Bradesco Partner Network", "LatAm Benefits Group", "Collinson Group", "Assist Card International"];
const BROKER_POOL = ["Bradesco Seguros", "Bradesco Corretora"];
const SERVICE_PROVIDER_POOL = ["Collinson Group", "Assist Card International", "Bradesco Digital Services"];
/* Only two additional languages are ever possible -- Base is always English. */
const ADDITIONAL_LANGUAGE_OPTIONS = ["Português", "Español"];

const PLACEHOLDER_BENEFIT = {
  benefitName: "LatAm Airport Lounge Access: Base",
  isCore: true,
  benefitType: "Airport Lounge Access",
  benefitId: "8099791",
  cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"],
  effectiveStart: "01/01/2024",
  effectiveEnd: "12/31/2027",
  hierarchyLevel: "Base",
  status: "published",
  startDate: "01/01/2024",
  endDate: "12/31/2027",
  coverageUntilDate: "12/31/2027",
  fundedBy: "Visa",
  coreOptional: "Core",
  internalName: "LatAm Airport Lounge Access: Base",
  displayName: "LatAm Airport Lounge Access: Base",
  shortDescription: "Airport lounge access for premium cardholders across LatAm.",
  longDescription: "Provides complimentary access to participating airport lounges across Latin America for eligible cardholders, including guest access options and tiered coverage by card type.",
  region: "LatAm",
  countries: ["Argentina", "Brazil", "Cayman Islands", "Guatemala", "Mexico"],
  issuerBank: "Bradesco Bank",
  benefitCategory: "Travel & Transportation",
  supplier: "LoungeKey Latin America",
  broker: "Bradesco Seguros",
  serviceProvider: "Collinson Group",
  servicedByVCES: true,
  issuerSourced: false,
  insuranceBenefit: false,
  redemptionLinks: [
    { description: "Lounge Access Program Details", url: "https://www.visa.com/lounge-access" }
  ],
  cardBudgetGroups: [
    {
      cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"],
      totalBudgetValue: "2,400.000",
      currency: "BRL",
      costs: [
        { costType: "Cost to Visa", amount: "2,400.000", currency: "BRL", billedTo: "Issuer", billingOptions: "Annual" }
      ],
      qualification: {
        counts: { global: 0, hurdle: 3, mcg: 0 },
        tiers: [
          { tierId: "946", description: "Lounge Tier 1", country: "Brazil", spendFrom: "BRL 0.00", spendTo: "BRL 2,500.00", startDate: "01/01/2024", endDate: "12/31/2027" },
          { tierId: "947", description: "Lounge Tier 2", country: "Brazil", spendFrom: "BRL 2,500.01", spendTo: "BRL 3,500.00", startDate: "01/01/2024", endDate: "12/31/2027" },
          { tierId: "948", description: "Lounge Tier 3", country: "Brazil", spendFrom: "BRL 3,500.01", spendTo: "-", startDate: "01/01/2024", endDate: "12/31/2027" }
        ],
        coverage: [
          {
            tierLabel: "Lounge Tier 1", coverageType: "Spend-based", currency: "BRL", redemptionBasedCost: true,
            isPooled: false, statusCode: "Success", userType: "Member", restrictionsPerVisit: "2", userQuantity: "2", entityToBill: "Visa"
          },
          {
            tierLabel: "Lounge Tier 2", coverageType: "Spend-based", currency: "BRL", redemptionBasedCost: true,
            isPooled: false, statusCode: "Success", userType: "Member", restrictionsPerVisit: "4", userQuantity: "6", entityToBill: "Visa"
          },
          {
            tierLabel: "Lounge Tier 3", coverageType: "Spend-based", currency: "BRL", redemptionBasedCost: true,
            isPooled: false, statusCode: "Success", userType: "Member", restrictionsPerVisit: "6", userQuantity: "8", entityToBill: "Visa"
          }
        ]
      }
    }
  ],
  asOfDate: "01/01/2024",
  nonEffectiveDatedChanges: {
    issuerBenefitReference: "BRADESCO-LAT-LOUNGE-2024",
    billingOptions: "Monthly",
    supplierBenefitName: "LoungeKey LatAm Access Program",
    supplierBenefitId: "LK-LATAM-VIS-001",
    cardholderNotes: "Present your eligible Visa card at the lounge reception for access verification.",
    csrNotes: "Tier access determined by prior month spend. Resets on first of each month."
  },
  videoUrl: "https://www.visa.com/lounge-access-guide",
  attachments: [
    { category: "Terms and Conditions", filename: "Bradesco_LatAm_Lounge_Terms_2024.pdf" },
    { category: "Insurance Certificate", filename: "Bradesco_Lounge_Coverage_Certificate.docx" },
    { category: "FAQs", filename: "" },
    { category: "Product Brochure / Flyer", filename: "" },
    { category: "Other", filename: "Bradesco_Other_Documents.docx" }
  ],
  additionalLanguages: [
    {
      language: "Português",
      benefitName: "Acesso a Sala VIP em Aeroportos",
      shortDescription: "Acesso gratuito a salas VIP em aeroportos participantes na América Latina.",
      longDescription: "Os titulares de cartões elegíveis recebem acesso gratuito às salas VIP participantes em aeroportos de toda a América Latina. O acesso está sujeito à disponibilidade da sala e…",
      benefitCategory: "Viagens e Transporte",
      documents: [
        { category: "Terms and Conditions", filename: "Bradesco_LatAm_Lounge_Termos_2024.pdf" },
        { category: "Insurance Certificate", filename: "Bradesco_Cobertura_Lounge_Certificado.docx" },
        { category: "Other", filename: "Bradesco_Outros_Documentos.docx" }
      ]
    }
  ],
  versions: [
    { version: 4, start: "01/01/2024", end: "12/31/2027", current: true },
    { version: 3, start: "01/01/2023", end: "12/31/2026", current: false },
    { version: 2, start: "01/01/2022", end: "12/31/2025", current: false },
    { version: 1, start: "01/01/2021", end: "12/31/2024", current: false }
  ],
  relatedBenefits: [
    {
      name: "LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1",
      children: [
        { name: "LatAm Airport Lounge Access – Visa Infinite Cardholders, Brazil: Ext. Lvl 2", children: [] }
      ]
    }
  ],
  history: [
    { date: "07/12/2024", text: "Viewed by Visa Admin UI" },
    {
      date: "07/11/2024", text: "Approved by Ricardo Costa",
      comment: {
        label: "07/11/2024 Ricardo Costa:",
        text: "Aprovado. Ainda precisamos adicionar os benefícios do Cartão Empresarial para todas as regiões, e os benefícios do cartão padrão para países específicos, para incluir nos pacotes."
      }
    },
    { date: "07/11/2024", text: "Viewed by Carolina Silva" },
    { date: "07/11/2024", text: "Viewed by Ricardo Costa" },
    { date: "07/08/2024", text: "Submitted for approval by Carolina Silva" },
    {
      date: "05/22/2024", text: "Comment added by Carolina Silva",
      comment: {
        label: "05/22/2024 Carolina Silva:",
        text: "Benefício base a ser utilizado como modelo para outros produtos, regiões e grupos de Acesso a Sala VIP em Aeroportos."
      }
    },
    { date: "04/21/2024", text: "Edited by Carolina Silva" },
    { date: "04/12/2023", text: "Saved as draft by Carolina Silva" }
  ],
  includedInPackages: ["LatAm Regional 1", "LatAm Travel Base", "LatAm Luxury Base"],
  productGroups: [
    { cardType: "Visa Classic", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" },
    { cardType: "Visa Gold", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" },
    { cardType: "Visa Platinum", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" },
    { cardType: "Visa Signature", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" },
    { cardType: "Visa Signature Preferred", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" },
    { cardType: "Visa Infinite", spendTierIds: "946, 947, 948", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,400.00 BRL" }
  ]
};

/* Template for "New Benefit" -- same shape as PLACEHOLDER_BENEFIT (every
   render function reads specific keys off the benefit object, so a missing
   key would throw), every value emptied. buildBlankBenefit() (shared.js)
   deep-clones this and fills in only what's system-assigned: a fresh ID,
   status, hierarchy level, version, and history entry. benefitName is the
   one exception -- it's what the page title reads, so it gets a neutral
   placeholder rather than sitting blank; the actual Basics fields
   (Internal Name, Display Name, etc.) stay genuinely empty for the user
   to fill in. */
const BLANK_BENEFIT = {
  benefitName: "New Benefit",
  isCore: false,
  benefitType: "",
  benefitId: "",
  cardTypes: [],
  effectiveStart: "",
  effectiveEnd: "",
  hierarchyLevel: "Base",
  status: "unsaved-draft",
  startDate: "",
  endDate: "",
  coverageUntilDate: "",
  fundedBy: "",
  coreOptional: "",
  internalName: "",
  displayName: "",
  shortDescription: "",
  longDescription: "",
  region: "",
  countries: [],
  issuerBank: "",
  benefitCategory: "",
  supplier: "",
  broker: "",
  serviceProvider: "",
  servicedByVCES: false,
  issuerSourced: false,
  insuranceBenefit: false,
  redemptionLinks: [],
  /* One blank group present from the start, matching exactly what the
     "+ Add New Card Type & Budget" button itself produces (see the
     "add-card-group" handler in benefit.js) -- not an empty section the
     user has to click into existence first. */
  cardBudgetGroups: [
    {
      cardTypes: [],
      totalBudgetValue: "",
      currency: "",
      costs: [],
      qualification: { counts: { global: 0, hurdle: 0, mcg: 0 }, tiers: [], coverage: [] }
    }
  ],
  asOfDate: "",
  nonEffectiveDatedChanges: {
    issuerBenefitReference: "",
    billingOptions: "",
    supplierBenefitName: "",
    supplierBenefitId: "",
    cardholderNotes: "",
    csrNotes: ""
  },
  videoUrl: "",
  attachments: [
    { category: "Terms and Conditions", filename: "" },
    { category: "Insurance Certificate", filename: "" },
    { category: "FAQs", filename: "" },
    { category: "Product Brochure / Flyer", filename: "" },
    { category: "Other", filename: "" }
  ],
  additionalLanguages: [{ language: "", benefitName: "", shortDescription: "", longDescription: "", benefitCategory: "", documents: [] }],
  versions: [],
  relatedBenefits: [],
  history: [],
  includedInPackages: [],
  productGroups: []
};

/* Bradesco-context package names referenced from includedInPackages below.
   Packages themselves are out of scope (see CLAUDE.md) -- these are
   referential text only, matching real product logic where one package
   bundles many benefits, so reuse across benefits here is intentional. */
const BENEFIT_PACKAGE_POOL = [
  "Bradesco Visa Infinite Elite Package", "Bradesco Signature Travel Package", "Bradesco Business Elite Package",
  "Bradesco Classic Everyday Package", "Bradesco Gold Lifestyle Package", "Bradesco Platinum Rewards Package",
  "Bradesco Digital Essentials Package", "Bradesco Regional LatAm Package"
];

/* Nine genuinely distinct sets of 10 menu rows -- one per page (see
   BENEFIT_ROW_SETS below and menu.js) -- for 90 real, unique benefits.
   Sets A2/A3, B2/B3, and C2/C3 are each a distinct sibling product of
   their _1 counterpart (own name, own 7-digit ID, own dates/status/
   history), not a reuse of the same row: e.g. "Caribbean Airport Lounge
   Access" (A2) and "Regional Airport Lounge Access" (A3) are independent
   products alongside "LatAm Airport Lounge Access" (A1), sharing only
   card types, benefit type, and hierarchy shape. Each row carries its own
   full overlay data (versions, history, packages, and either a real
   relatedBenefits tree for a Base with descendants, or parent/base linkage
   for an Ext Lvl 1 / Ext Lvl 2 row) -- spreading over PLACEHOLDER_BENEFIT
   in menu.js only backfills the handful of full-page-only fields (Card
   Types & Budget, attachments, etc.) that Session 7 still owes each row.
   Only unapproved statuses (Saved Draft, Pending Approval, Rejected) carry
   an empty includedInPackages -- a benefit isn't in a live package until
   it's actually been live. Comments are always present on a Rejected
   entry (a rejection needs a stated reason) and occasional on an
   approval; most history lines carry none. Unsaved Draft is deliberately
   never used here: it's destroyed on navigation in this app, so it could
   never actually appear in a menu. */
const BENEFIT_SET_A1 = [
  { benefitName: "LatAm Airport Lounge Access: Base", benefitType: "Airport Lounge Access", benefitId: "8099791", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/01/2024", effectiveEnd: "12/31/2027", hierarchyLevel: "Base", status: "published", isCore: true },
  {
    benefitName: "Global Travel Insurance", benefitType: "Travel Insurance", benefitId: "7558745", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "03/15/2023", effectiveEnd: "03/14/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [
      { name: "Global Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Global Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    versions: [
      { version: 2, start: "03/15/2023", end: "03/14/2027", current: true },
      { version: 1, start: "03/15/2021", end: "03/14/2023", current: false }
    ],
    history: [
      { date: "03/10/2023", text: "Created by Carolina Silva" },
      { date: "03/12/2023", text: "Submitted for approval by Carolina Silva" },
      { date: "03/14/2023", text: "Approved by Ricardo Costa", comment: { label: "03/14/2023 Ricardo Costa:", text: "Approved. This will serve as the base template for our regional and cardholder-segment travel insurance variants going forward." } },
      { date: "01/15/2026", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Signature Travel Package", "Bradesco Visa Infinite Elite Package", "Bradesco Regional LatAm Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "625, 556, 155", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,800.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "625, 556, 155", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,800.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "625, 556, 155", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,800.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "625, 556, 155", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,800.00 BRL" }
    ]
  },
  {
    benefitName: "Rental Car Collision Waiver", benefitType: "Rental Car Insurance", benefitId: "6425493", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite", "Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "06/01/2024", effectiveEnd: "05/31/2028", hierarchyLevel: "Base", status: "published", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "06/01/2024", end: "05/31/2028", current: true }],
    history: [
      { date: "05/20/2024", text: "Created by Fernanda Lima" },
      { date: "05/24/2024", text: "Submitted for approval by Fernanda Lima" },
      { date: "05/30/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Business Elite Package"],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" },
      { cardType: "Visa Business", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "227, 889", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "950.00 BRL" }
    ]
  },
  {
    benefitName: "Priority Hotel Check-In", benefitType: "Hotel Check-In Priority", benefitId: "6855724", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2028", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2028", current: true }],
    history: [
      { date: "06/02/2026", text: "Created by Fernanda Lima" },
      { date: "06/10/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/28/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "916", coverage: "Hotel Check-In Priority Tier 1", cost: "300.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "916", coverage: "Hotel Check-In Priority Tier 1", cost: "300.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "916", coverage: "Hotel Check-In Priority Tier 1", cost: "300.00 BRL" }
    ]
  },
  {
    benefitName: "Concierge Service", benefitType: "Concierge Services", benefitId: "8842045", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "02/01/2025", effectiveEnd: "01/31/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2025", end: "01/31/2028", current: true }],
    history: [
      { date: "06/15/2026", text: "Created by Carolina Silva" },
      { date: "06/20/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "595, 933", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,200.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "595, 933", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,200.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "595, 933", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,200.00 BRL" }
    ]
  },
  {
    benefitName: "Extended Warranty Protection", benefitType: "Extended Warranty", benefitId: "6280804", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/10/2023", effectiveEnd: "01/09/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [],
    versions: [
      { version: 2, start: "01/10/2023", end: "01/09/2027", current: true },
      { version: 1, start: "01/10/2021", end: "01/09/2023", current: false }
    ],
    history: [
      { date: "01/02/2023", text: "Created by Marcos Andrade" },
      { date: "01/05/2023", text: "Submitted for approval by Marcos Andrade" },
      { date: "01/09/2023", text: "Approved by Ricardo Costa" },
      { date: "11/03/2025", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Gold Lifestyle Package", "Bradesco Platinum Rewards Package"],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "371, 394", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "750.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "371, 394", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "750.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "371, 394", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "750.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "371, 394", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "750.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "371, 394", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "750.00 BRL" }
    ]
  },
  {
    benefitName: "LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", benefitType: "Airport Lounge Access", benefitId: "7318602", cardTypes: ["Visa Infinite"], effectiveStart: "06/01/2024", effectiveEnd: "12/31/2027", hierarchyLevel: "Ext Lvl 1", status: "published", isCore: true,
    parentBenefitId: "8099791", parentBenefitName: "LatAm Airport Lounge Access: Base",
    baseBenefitId: "8099791", baseBenefitName: "LatAm Airport Lounge Access: Base",
    /* Prototype demo: an approved change to the parent that this extension
       hasn't reviewed yet. Copy at creation means nothing flows down on its
       own; the owner decides per field (see benefit.js renderParentChange). */
    parentChange: {
      date: "12/09/2026",
      fields: [
        { path: "shortDescription", label: "Benefit Short Description", value: "Airport lounge access for eligible Bradesco cardholders, including one guest per visit." },
        { path: "longDescription", label: "Benefit Long Description", value: "Provides airport lounge access, including one guest per visit, to eligible Bradesco cardholders, subject to the card type and tier qualifications configured for this benefit." }
      ]
    },
    baseRelatedBenefits: [
      { name: "LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "LatAm Airport Lounge Access – Visa Infinite Cardholders, Brazil: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "06/01/2024", end: "12/31/2027", current: true }],
    history: [
      { date: "05/20/2024", text: "Created from LatAm Airport Lounge Access: Base (Base) by Carolina Silva" },
      { date: "05/24/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "05/30/2024", text: "Approved by Ricardo Costa", comment: { label: "05/30/2024 Ricardo Costa:", text: "Approved. Visa Infinite cardholders get unlimited visits instead of the standard per-visit cap." } }
    ],
    includedInPackages: ["Bradesco Visa Infinite Elite Package"],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "490", coverage: "Airport Lounge Access Tier 1", cost: "3,200.00 BRL" }
    ]
  },
  {
    benefitName: "LatAm Airport Lounge Access – Visa Infinite Cardholders, Brazil: Ext. Lvl 2", benefitType: "Airport Lounge Access", benefitId: "7962689", cardTypes: ["Visa Infinite"], effectiveStart: "09/01/2024", effectiveEnd: "08/31/2025", hierarchyLevel: "Ext Lvl 2", status: "expired", isCore: false,
    parentBenefitId: "7318602", parentBenefitName: "LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1",
    baseBenefitId: "8099791", baseBenefitName: "LatAm Airport Lounge Access: Base",
    baseRelatedBenefits: [
      { name: "LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "LatAm Airport Lounge Access – Visa Infinite Cardholders, Brazil: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2024", end: "08/31/2025", current: true }],
    history: [
      { date: "08/15/2024", text: "Created from LatAm Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "08/20/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "08/28/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Visa Infinite Elite Package"],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "164", coverage: "Airport Lounge Access Tier 1", cost: "3,500.00 BRL" }
    ]
  },
  {
    benefitName: "Global Travel Insurance – Business Cardholders: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "8850609", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2029", hierarchyLevel: "Ext Lvl 1", status: "saved-draft", isCore: false,
    parentBenefitId: "7558745", parentBenefitName: "Global Travel Insurance",
    baseBenefitId: "7558745", baseBenefitName: "Global Travel Insurance",
    baseRelatedBenefits: [
      { name: "Global Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Global Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2029", current: true }],
    history: [
      { date: "06/18/2026", text: "Created from Global Travel Insurance (Base) by Fernanda Lima" },
      { date: "06/25/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "370, 729", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,100.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "370, 729", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,100.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "370, 729", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,100.00 BRL" }
    ]
  },
  {
    benefitName: "Global Travel Insurance – Cayman Islands Region: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "7040744", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2029", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "7558745", parentBenefitName: "Global Travel Insurance",
    baseBenefitId: "7558745", baseBenefitName: "Global Travel Insurance",
    baseRelatedBenefits: [
      { name: "Global Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Global Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2029", current: true }],
    history: [
      { date: "06/05/2026", text: "Created from Global Travel Insurance (Base) by Fernanda Lima" },
      { date: "06/12/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/20/2026", text: "Rejected by Marcos Andrade", comment: { label: "06/20/2026 Marcos Andrade:", text: "Rejected. Missing required local underwriting documentation for the Cayman Islands market -- please resubmit once Compliance signs off." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "762, 634", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "145.00 KYD" },
      { cardType: "Visa Signature", spendTierIds: "762, 634", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "145.00 KYD" },
      { cardType: "Visa Signature Preferred", spendTierIds: "762, 634", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "145.00 KYD" },
      { cardType: "Visa Infinite", spendTierIds: "762, 634", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "145.00 KYD" }
    ]
  }
];

const BENEFIT_SET_A2 = [
  {
    benefitName: "Caribbean Airport Lounge Access: Base", benefitType: "Airport Lounge Access", benefitId: "5100001", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [
      { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2030", current: true }],
    history: [
      { date: "06/03/2026", text: "Created by Fernanda Lima" },
      { date: "06/12/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/26/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1046, 1047, 1048", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,760.00 BRL" }
    ]
  },
  {
    benefitName: "Worldwide Travel Insurance", benefitType: "Travel Insurance", benefitId: "5100002", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "11/01/2026", effectiveEnd: "10/31/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [
      { name: "Worldwide Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Worldwide Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "11/01/2026", end: "10/31/2030", current: true }],
    history: [
      { date: "06/05/2026", text: "Created by Carolina Silva" },
      { date: "06/16/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/29/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "725, 656, 255", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "2,070.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "725, 656, 255", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "2,070.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "725, 656, 255", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "2,070.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "725, 656, 255", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "2,070.00 BRL" }
    ]
  },
  {
    benefitName: "Rental Car Damage Waiver", benefitType: "Rental Car Insurance", benefitId: "5100003", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite", "Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "06/08/2026", text: "Created by Marcos Andrade" },
      { date: "06/18/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/27/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" },
      { cardType: "Visa Business", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "327, 989", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "1,092.50 BRL" }
    ]
  },
  {
    benefitName: "Express Hotel Check-In", benefitType: "Hotel Check-In Priority", benefitId: "5100004", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "12/01/2026", effectiveEnd: "11/30/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "12/01/2026", end: "11/30/2028", current: true }],
    history: [
      { date: "06/14/2026", text: "Created by Fernanda Lima" },
      { date: "06/22/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "1016", coverage: "Hotel Check-In Priority Tier 1", cost: "345.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1016", coverage: "Hotel Check-In Priority Tier 1", cost: "345.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "1016", coverage: "Hotel Check-In Priority Tier 1", cost: "345.00 BRL" }
    ]
  },
  {
    benefitName: "Personal Concierge Service", benefitType: "Concierge Services", benefitId: "5100005", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2029", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2029", current: true }],
    history: [
      { date: "06/06/2026", text: "Created by Carolina Silva" },
      { date: "06/16/2026", text: "Submitted for approval by Carolina Silva" },
      { date: "06/25/2026", text: "Rejected by Marcos Andrade", comment: { label: "06/25/2026 Marcos Andrade:", text: "Rejected. The proposed 24/7 availability model needs a staffing plan and cost breakdown before this can move forward." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "695, 1033", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,380.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "695, 1033", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,380.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "695, 1033", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,380.00 BRL" }
    ]
  },
  {
    benefitName: "Purchase Protection Plan", benefitType: "Extended Warranty", benefitId: "5100006", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "02/01/2027", effectiveEnd: "01/31/2031", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2027", end: "01/31/2031", current: true }],
    history: [
      { date: "06/09/2026", text: "Created by Marcos Andrade" },
      { date: "06/19/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/30/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "471, 494", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "862.50 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "471, 494", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "862.50 BRL" },
      { cardType: "Visa Signature", spendTierIds: "471, 494", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "862.50 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "471, 494", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "862.50 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "471, 494", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "862.50 BRL" }
    ]
  },
  {
    benefitName: "Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", benefitType: "Airport Lounge Access", benefitId: "5100007", cardTypes: ["Visa Infinite"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Ext Lvl 1", status: "pending-approval", isCore: true,
    parentBenefitId: "5100001", parentBenefitName: "Caribbean Airport Lounge Access: Base",
    baseBenefitId: "5100001", baseBenefitName: "Caribbean Airport Lounge Access: Base",
    baseRelatedBenefits: [
      { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "06/10/2026", text: "Created from Caribbean Airport Lounge Access: Base (Base) by Carolina Silva" },
      { date: "06/17/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/28/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "590", coverage: "Airport Lounge Access Tier 1", cost: "3,680.00 BRL" }
    ]
  },
  {
    benefitName: "Caribbean Airport Lounge Access – Visa Infinite Cardholders, Mexico: Ext. Lvl 2", benefitType: "Airport Lounge Access", benefitId: "5100008", cardTypes: ["Visa Infinite"], effectiveStart: "01/01/2025", effectiveEnd: "12/31/2026", hierarchyLevel: "Ext Lvl 2", status: "published", isCore: false,
    parentBenefitId: "5100007", parentBenefitName: "Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1",
    baseBenefitId: "5100001", baseBenefitName: "Caribbean Airport Lounge Access: Base",
    baseRelatedBenefits: [
      { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Caribbean Airport Lounge Access – Visa Infinite Cardholders, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2025", end: "12/31/2026", current: true }],
    history: [
      { date: "12/15/2024", text: "Created from Caribbean Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "12/20/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "12/28/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Visa Infinite Elite Package"],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "264", coverage: "Airport Lounge Access Tier 1", cost: "4,025.00 BRL" }
    ]
  },
  {
    benefitName: "Worldwide Travel Insurance – Business Cardholders: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "5100009", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "11/01/2026", effectiveEnd: "10/31/2029", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "5100002", parentBenefitName: "Worldwide Travel Insurance",
    baseBenefitId: "5100002", baseBenefitName: "Worldwide Travel Insurance",
    baseRelatedBenefits: [
      { name: "Worldwide Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Worldwide Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/01/2026", end: "10/31/2029", current: true }],
    history: [
      { date: "06/11/2026", text: "Created from Worldwide Travel Insurance (Base) by Fernanda Lima" },
      { date: "06/19/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/29/2026", text: "Rejected by Carolina Silva", comment: { label: "06/29/2026 Carolina Silva:", text: "Rejected. Coverage limits for business travel need Legal review before this can be resubmitted." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "470, 829", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,415.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "470, 829", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,415.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "470, 829", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "2,415.00 BRL" }
    ]
  },
  {
    benefitName: "Worldwide Travel Insurance – Cayman Islands Region: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "5100010", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "07/01/2024", effectiveEnd: "06/30/2026", hierarchyLevel: "Ext Lvl 1", status: "expired", isCore: false,
    parentBenefitId: "5100002", parentBenefitName: "Worldwide Travel Insurance",
    baseBenefitId: "5100002", baseBenefitName: "Worldwide Travel Insurance",
    baseRelatedBenefits: [
      { name: "Worldwide Travel Insurance – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "Worldwide Travel Insurance – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2024", end: "06/30/2026", current: true }],
    history: [
      { date: "06/15/2024", text: "Created from Worldwide Travel Insurance (Base) by Fernanda Lima" },
      { date: "06/22/2024", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/29/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Regional LatAm Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "862, 734", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "166.75 KYD" },
      { cardType: "Visa Signature", spendTierIds: "862, 734", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "166.75 KYD" },
      { cardType: "Visa Signature Preferred", spendTierIds: "862, 734", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "166.75 KYD" },
      { cardType: "Visa Infinite", spendTierIds: "862, 734", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "166.75 KYD" }
    ]
  }
];

const BENEFIT_SET_A3 = [
  {
    benefitName: "Regional Airport Lounge Access: Base", benefitType: "Airport Lounge Access", benefitId: "9100001", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/01/2027", effectiveEnd: "12/31/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [
      { name: "Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Regional Airport Lounge Access – Visa Infinite Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    versions: [{ version: 1, start: "01/01/2027", end: "12/31/2030", current: true }],
    history: [
      { date: "06/07/2026", text: "Created by Marcos Andrade" },
      { date: "06/21/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1146, 1147, 1148", coverage: "Lounge Tier 1, Lounge Tier 2, Lounge Tier 3", cost: "2,160.00 BRL" }
    ]
  },
  {
    benefitName: "International Travel Protection", benefitType: "Travel Insurance", benefitId: "9100002", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "12/01/2026", effectiveEnd: "11/30/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [
      { name: "International Travel Protection – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "International Travel Protection – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "12/01/2026", end: "11/30/2030", current: true }],
    history: [
      { date: "06/13/2026", text: "Created by Carolina Silva" },
      { date: "06/24/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "825, 756, 355", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,620.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "825, 756, 355", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,620.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "825, 756, 355", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,620.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "825, 756, 355", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2, Travel Insurance Tier 3", cost: "1,620.00 BRL" }
    ]
  },
  {
    benefitName: "Rental Car Theft Protection", benefitType: "Rental Car Insurance", benefitId: "9100003", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite", "Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "01/01/2027", effectiveEnd: "12/31/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2027", end: "12/31/2030", current: true }],
    history: [
      { date: "06/16/2026", text: "Created by Fernanda Lima" },
      { date: "06/26/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" },
      { cardType: "Visa Business", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "427, 1089", coverage: "Rental Car Insurance Tier 1, Rental Car Insurance Tier 2", cost: "855.00 BRL" }
    ]
  },
  {
    benefitName: "VIP Hotel Check-In", benefitType: "Hotel Check-In Priority", benefitId: "9100004", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2028", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2028", current: true }],
    history: [
      { date: "06/04/2026", text: "Created by Fernanda Lima" },
      { date: "06/13/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/23/2026", text: "Rejected by Ricardo Costa", comment: { label: "06/23/2026 Ricardo Costa:", text: "Rejected. Front-desk partner coverage doesn't yet extend to all listed properties -- resubmit once the hotel partner list is finalized." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "1116", coverage: "Hotel Check-In Priority Tier 1", cost: "270.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1116", coverage: "Hotel Check-In Priority Tier 1", cost: "270.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "1116", coverage: "Hotel Check-In Priority Tier 1", cost: "270.00 BRL" }
    ]
  },
  {
    benefitName: "24/7 Concierge Assistance", benefitType: "Concierge Services", benefitId: "9100005", cardTypes: ["Visa Signature Preferred", "Visa Infinite", "Visa Business Platinum"], effectiveStart: "03/01/2023", effectiveEnd: "02/28/2026", hierarchyLevel: "Base", status: "expired", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "03/01/2023", end: "02/28/2026", current: true }],
    history: [
      { date: "02/15/2023", text: "Created by Carolina Silva" },
      { date: "02/20/2023", text: "Submitted for approval by Carolina Silva" },
      { date: "02/27/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Gold Lifestyle Package"],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "795, 1133", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,080.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "795, 1133", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,080.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "795, 1133", coverage: "Concierge Services Tier 1, Concierge Services Tier 2", cost: "1,080.00 BRL" }
    ]
  },
  {
    benefitName: "Extended Product Warranty", benefitType: "Extended Warranty", benefitId: "9100006", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "02/01/2027", effectiveEnd: "01/31/2031", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2027", end: "01/31/2031", current: true }],
    history: [
      { date: "06/17/2026", text: "Created by Marcos Andrade" },
      { date: "06/27/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "571, 594", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "675.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "571, 594", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "675.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "571, 594", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "675.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "571, 594", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "675.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "571, 594", coverage: "Extended Warranty Tier 1, Extended Warranty Tier 2", cost: "675.00 BRL" }
    ]
  },
  {
    benefitName: "Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", benefitType: "Airport Lounge Access", benefitId: "9100007", cardTypes: ["Visa Infinite"], effectiveStart: "02/01/2027", effectiveEnd: "01/31/2031", hierarchyLevel: "Ext Lvl 1", status: "saved-draft", isCore: true,
    parentBenefitId: "9100001", parentBenefitName: "Regional Airport Lounge Access: Base",
    baseBenefitId: "9100001", baseBenefitName: "Regional Airport Lounge Access: Base",
    baseRelatedBenefits: [
      { name: "Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Regional Airport Lounge Access – Visa Infinite Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2027", end: "01/31/2031", current: true }],
    history: [
      { date: "06/18/2026", text: "Created from Regional Airport Lounge Access: Base (Base) by Marcos Andrade" },
      { date: "06/28/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "690", coverage: "Airport Lounge Access Tier 1", cost: "2,880.00 BRL" }
    ]
  },
  {
    benefitName: "Regional Airport Lounge Access – Visa Infinite Cardholders, Argentina: Ext. Lvl 2", benefitType: "Airport Lounge Access", benefitId: "9100008", cardTypes: ["Visa Infinite"], effectiveStart: "12/01/2026", effectiveEnd: "11/30/2028", hierarchyLevel: "Ext Lvl 2", status: "pending-approval", isCore: false,
    parentBenefitId: "9100007", parentBenefitName: "Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1",
    baseBenefitId: "9100001", baseBenefitName: "Regional Airport Lounge Access: Base",
    baseRelatedBenefits: [
      { name: "Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1", children: [
        { name: "Regional Airport Lounge Access – Visa Infinite Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "12/01/2026", end: "11/30/2028", current: true }],
    history: [
      { date: "06/20/2026", text: "Created from Regional Airport Lounge Access – Visa Infinite Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Marcos Andrade" },
      { date: "06/29/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Infinite", spendTierIds: "364", coverage: "Airport Lounge Access Tier 1", cost: "3,150.00 BRL" }
    ]
  },
  {
    benefitName: "International Travel Protection – Business Cardholders: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "9100009", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "08/01/2024", effectiveEnd: "07/31/2026", hierarchyLevel: "Ext Lvl 1", status: "expired", isCore: false,
    parentBenefitId: "9100002", parentBenefitName: "International Travel Protection",
    baseBenefitId: "9100002", baseBenefitName: "International Travel Protection",
    baseRelatedBenefits: [
      { name: "International Travel Protection – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "International Travel Protection – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "08/01/2024", end: "07/31/2026", current: true }],
    history: [
      { date: "07/15/2024", text: "Created from International Travel Protection (Base) by Fernanda Lima" },
      { date: "07/22/2024", text: "Submitted for approval by Fernanda Lima" },
      { date: "07/29/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Business Elite Package"],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "570, 929", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "1,890.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "570, 929", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "1,890.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "570, 929", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "1,890.00 BRL" }
    ]
  },
  {
    benefitName: "International Travel Protection – Cayman Islands Region: Ext. Lvl 1", benefitType: "Travel Insurance", benefitId: "9100010", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/01/2025", effectiveEnd: "12/31/2028", hierarchyLevel: "Ext Lvl 1", status: "published", isCore: false,
    parentBenefitId: "9100002", parentBenefitName: "International Travel Protection",
    baseBenefitId: "9100002", baseBenefitName: "International Travel Protection",
    baseRelatedBenefits: [
      { name: "International Travel Protection – Business Cardholders: Ext. Lvl 1", children: [] },
      { name: "International Travel Protection – Cayman Islands Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2025", end: "12/31/2028", current: true }],
    history: [
      { date: "12/15/2024", text: "Created from International Travel Protection (Base) by Fernanda Lima" },
      { date: "12/20/2024", text: "Submitted for approval by Fernanda Lima" },
      { date: "12/28/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Regional LatAm Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "962, 834", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "130.50 KYD" },
      { cardType: "Visa Signature", spendTierIds: "962, 834", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "130.50 KYD" },
      { cardType: "Visa Signature Preferred", spendTierIds: "962, 834", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "130.50 KYD" },
      { cardType: "Visa Infinite", spendTierIds: "962, 834", coverage: "Travel Insurance Tier 1, Travel Insurance Tier 2", cost: "130.50 KYD" }
    ]
  }
];

const BENEFIT_SET_B1 = [
  {
    benefitName: "Grocery Cashback", benefitType: "Grocery Rewards", benefitId: "8528109", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "01/15/2024", effectiveEnd: "01/14/2028", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [
      { name: "Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Cashback – Visa Platinum & Above, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    versions: [
      { version: 2, start: "01/15/2024", end: "01/14/2028", current: true },
      { version: 1, start: "01/15/2022", end: "01/14/2024", current: false }
    ],
    history: [
      { date: "01/08/2024", text: "Created by Carolina Silva" },
      { date: "01/10/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "01/14/2024", text: "Approved by Ricardo Costa", comment: { label: "01/14/2024 Ricardo Costa:", text: "Approved. Let's use this as the template for a higher-tier variant for our Platinum and above cardholders." } },
      { date: "02/20/2026", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package", "Bradesco Digital Essentials Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "371, 723, 590", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "680.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "371, 723, 590", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "680.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "371, 723, 590", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "680.00 BRL" }
    ]
  },
  {
    benefitName: "Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1", benefitType: "Grocery Rewards", benefitId: "8456719", cardTypes: ["Visa Platinum"], effectiveStart: "05/01/2024", effectiveEnd: "01/14/2028", hierarchyLevel: "Ext Lvl 1", status: "saved-draft", isCore: false,
    parentBenefitId: "8528109", parentBenefitName: "Grocery Cashback",
    baseBenefitId: "8528109", baseBenefitName: "Grocery Cashback",
    baseRelatedBenefits: [
      { name: "Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Cashback – Visa Platinum & Above, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "05/01/2024", end: "01/14/2028", current: true }],
    history: [
      { date: "04/20/2024", text: "Created from Grocery Cashback (Base) by Carolina Silva" },
      { date: "04/25/2024", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "529", coverage: "Grocery Rewards Tier 1", cost: "950.00 BRL" }
    ]
  },
  {
    benefitName: "Food Delivery Credit", benefitType: "Food Delivery Rewards", benefitId: "7342838", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "08/01/2026", effectiveEnd: "07/31/2028", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "08/01/2026", end: "07/31/2028", current: true }],
    history: [
      { date: "05/28/2026", text: "Created by Fernanda Lima" },
      { date: "06/10/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/25/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "895", coverage: "Food Delivery Rewards Tier 1", cost: "420.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "895", coverage: "Food Delivery Rewards Tier 1", cost: "420.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "895", coverage: "Food Delivery Rewards Tier 1", cost: "420.00 BRL" }
    ]
  },
  {
    benefitName: "Grocery Cashback – Visa Platinum & Above, Mexico: Ext. Lvl 2", benefitType: "Grocery Rewards", benefitId: "8892402", cardTypes: ["Visa Platinum"], effectiveStart: "07/01/2024", effectiveEnd: "06/30/2025", hierarchyLevel: "Ext Lvl 2", status: "expired", isCore: false,
    parentBenefitId: "8456719", parentBenefitName: "Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1",
    baseBenefitId: "8528109", baseBenefitName: "Grocery Cashback",
    baseRelatedBenefits: [
      { name: "Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Cashback – Visa Platinum & Above, Mexico: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2024", end: "06/30/2025", current: true }],
    history: [
      { date: "06/15/2024", text: "Created from Grocery Cashback – Visa Platinum & Above: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "06/20/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "06/28/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "685", coverage: "Grocery Rewards Tier 1", cost: "3,800.00 MXN" }
    ]
  },
  {
    benefitName: "Streaming Services Bundle", benefitType: "Streaming Subscription", benefitId: "7564546", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "07/01/2024", effectiveEnd: "06/30/2028", hierarchyLevel: "Base", status: "published", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2024", end: "06/30/2028", current: true }],
    history: [
      { date: "06/18/2024", text: "Created by Marcos Andrade" },
      { date: "06/22/2024", text: "Submitted for approval by Marcos Andrade" },
      { date: "06/29/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Digital Essentials Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "459, 177", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "180.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "459, 177", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "180.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "459, 177", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "180.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "459, 177", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "180.00 BRL" }
    ]
  },
  {
    benefitName: "Restaurant Discount Program", benefitType: "Dining Discount", benefitId: "8682469", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "05/01/2023", effectiveEnd: "04/30/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [],
    versions: [
      { version: 2, start: "05/01/2023", end: "04/30/2027", current: true },
      { version: 1, start: "05/01/2021", end: "04/30/2023", current: false }
    ],
    history: [
      { date: "04/20/2023", text: "Created by Carolina Silva" },
      { date: "04/24/2023", text: "Submitted for approval by Carolina Silva" },
      { date: "04/29/2023", text: "Approved by Ricardo Costa" },
      { date: "03/11/2026", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package", "Bradesco Gold Lifestyle Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "146, 434", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "350.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "146, 434", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "350.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "146, 434", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "350.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "146, 434", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "350.00 BRL" }
    ]
  },
  {
    benefitName: "Fashion Retailer Cashback", benefitType: "Retail Cashback", benefitId: "8068657", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "11/20/2026", effectiveEnd: "11/19/2028", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/20/2026", end: "11/19/2028", current: true }],
    history: [
      { date: "06/01/2026", text: "Created by Fernanda Lima" },
      { date: "06/14/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/30/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "239, 627", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "600.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "239, 627", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "600.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "239, 627", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "600.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "239, 627", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "600.00 BRL" }
    ]
  },
  {
    benefitName: "Retail Partner Discounts", benefitType: "Retail Discount", benefitId: "6405639", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "03/01/2023", effectiveEnd: "02/28/2027", hierarchyLevel: "Base", status: "published", isCore: false,
    relatedBenefits: [
      { name: "Retail Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    versions: [
      { version: 2, start: "03/01/2023", end: "02/28/2027", current: true },
      { version: 1, start: "03/01/2021", end: "02/28/2023", current: false }
    ],
    history: [
      { date: "02/18/2023", text: "Created by Marcos Andrade" },
      { date: "02/22/2023", text: "Submitted for approval by Marcos Andrade" },
      { date: "02/27/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "350, 199", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "500.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "350, 199", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "500.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "350, 199", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "500.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "350, 199", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "500.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "350, 199", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "500.00 BRL" }
    ]
  },
  {
    benefitName: "Retail Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", benefitType: "Retail Discount", benefitId: "7121683", cardTypes: ["Visa Signature Preferred", "Visa Infinite"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2029", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "6405639", parentBenefitName: "Retail Partner Discounts",
    baseBenefitId: "6405639", baseBenefitName: "Retail Partner Discounts",
    baseRelatedBenefits: [
      { name: "Retail Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2029", current: true }],
    history: [
      { date: "06/08/2026", text: "Created from Retail Partner Discounts (Base) by Marcos Andrade" },
      { date: "06/14/2026", text: "Submitted for approval by Marcos Andrade" },
      { date: "06/22/2026", text: "Rejected by Carolina Silva", comment: { label: "06/22/2026 Carolina Silva:", text: "Rejected. The proposed retailer list overlaps entirely with the base benefit -- please identify partners exclusive to Signature Preferred and Infinite cardholders before resubmitting." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "980", coverage: "Retail Discount Tier 1", cost: "900.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "980", coverage: "Retail Discount Tier 1", cost: "900.00 BRL" }
    ]
  },
  {
    benefitName: "Cloud Storage Subscription", benefitType: "Digital Subscription", benefitId: "7165411", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "06/15/2025", effectiveEnd: "06/14/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "06/15/2025", end: "06/14/2028", current: true }],
    history: [
      { date: "06/10/2026", text: "Created by Fernanda Lima" },
      { date: "06/16/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "902", coverage: "Digital Subscription Tier 1", cost: "150.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "902", coverage: "Digital Subscription Tier 1", cost: "150.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "902", coverage: "Digital Subscription Tier 1", cost: "150.00 BRL" }
    ]
  }
];

const BENEFIT_SET_B2 = [
  {
    benefitName: "Supermarket Cashback", benefitType: "Grocery Rewards", benefitId: "5200001", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "07/01/2026", effectiveEnd: "06/30/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [
      { name: "Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Supermarket Cashback – Visa Platinum & Above, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    versions: [{ version: 1, start: "07/01/2026", end: "06/30/2030", current: true }],
    history: [
      { date: "05/20/2026", text: "Created by Carolina Silva" },
      { date: "06/02/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/18/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "471, 823, 690", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "782.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "471, 823, 690", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "782.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "471, 823, 690", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "782.00 BRL" }
    ]
  },
  {
    benefitName: "Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1", benefitType: "Grocery Rewards", benefitId: "5200002", cardTypes: ["Visa Platinum"], effectiveStart: "08/01/2026", effectiveEnd: "06/30/2030", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "5200001", parentBenefitName: "Supermarket Cashback",
    baseBenefitId: "5200001", baseBenefitName: "Supermarket Cashback",
    baseRelatedBenefits: [
      { name: "Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Supermarket Cashback – Visa Platinum & Above, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "08/01/2026", end: "06/30/2030", current: true }],
    history: [
      { date: "06/01/2026", text: "Created from Supermarket Cashback (Base) by Carolina Silva" },
      { date: "06/09/2026", text: "Submitted for approval by Carolina Silva" },
      { date: "06/19/2026", text: "Rejected by Ricardo Costa", comment: { label: "06/19/2026 Ricardo Costa:", text: "Rejected. The higher cashback rate for this tier isn't yet funded in the current budget cycle -- resubmit next quarter." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "629", coverage: "Grocery Rewards Tier 1", cost: "1,092.50 BRL" }
    ]
  },
  {
    benefitName: "Meal Delivery Credit", benefitType: "Food Delivery Rewards", benefitId: "5200003", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2028", current: true }],
    history: [
      { date: "06/12/2026", text: "Created by Fernanda Lima" },
      { date: "06/22/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "995", coverage: "Food Delivery Rewards Tier 1", cost: "483.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "995", coverage: "Food Delivery Rewards Tier 1", cost: "483.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "995", coverage: "Food Delivery Rewards Tier 1", cost: "483.00 BRL" }
    ]
  },
  {
    benefitName: "Supermarket Cashback – Visa Platinum & Above, Argentina: Ext. Lvl 2", benefitType: "Grocery Rewards", benefitId: "5200004", cardTypes: ["Visa Platinum"], effectiveStart: "01/01/2025", effectiveEnd: "12/31/2026", hierarchyLevel: "Ext Lvl 2", status: "published", isCore: false,
    parentBenefitId: "5200002", parentBenefitName: "Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1",
    baseBenefitId: "5200001", baseBenefitName: "Supermarket Cashback",
    baseRelatedBenefits: [
      { name: "Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Supermarket Cashback – Visa Platinum & Above, Argentina: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2025", end: "12/31/2026", current: true }],
    history: [
      { date: "12/15/2024", text: "Created from Supermarket Cashback – Visa Platinum & Above: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "12/20/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "12/28/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "785", coverage: "Grocery Rewards Tier 1", cost: "4,370.00 MXN" }
    ]
  },
  {
    benefitName: "Entertainment Streaming Bundle", benefitType: "Streaming Subscription", benefitId: "5200005", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2030", current: true }],
    history: [
      { date: "05/25/2026", text: "Created by Marcos Andrade" },
      { date: "06/05/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/20/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "559, 277", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "207.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "559, 277", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "207.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "559, 277", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "207.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "559, 277", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "207.00 BRL" }
    ]
  },
  {
    benefitName: "Dining Rewards Program", benefitType: "Dining Discount", benefitId: "5200006", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "05/28/2026", text: "Created by Carolina Silva" },
      { date: "06/08/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/23/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "246, 534", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "402.50 BRL" },
      { cardType: "Visa Gold", spendTierIds: "246, 534", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "402.50 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "246, 534", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "402.50 BRL" },
      { cardType: "Visa Signature", spendTierIds: "246, 534", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "402.50 BRL" }
    ]
  },
  {
    benefitName: "Apparel Retailer Cashback", benefitType: "Retail Cashback", benefitId: "5200007", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "12/20/2026", effectiveEnd: "12/19/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "12/20/2026", end: "12/19/2028", current: true }],
    history: [
      { date: "06/13/2026", text: "Created by Fernanda Lima" },
      { date: "06/24/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "339, 727", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "690.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "339, 727", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "690.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "339, 727", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "690.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "339, 727", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "690.00 BRL" }
    ]
  },
  {
    benefitName: "Retail Alliance Discounts", benefitType: "Retail Discount", benefitId: "5200008", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [
      { name: "Retail Alliance Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "06/02/2026", text: "Created by Marcos Andrade" },
      { date: "06/14/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/26/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "450, 299", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "575.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "450, 299", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "575.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "450, 299", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "575.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "450, 299", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "575.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "450, 299", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "575.00 BRL" }
    ]
  },
  {
    benefitName: "Retail Alliance Discounts – Premium Tier Cardholders: Ext. Lvl 1", benefitType: "Retail Discount", benefitId: "5200009", cardTypes: ["Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/01/2024", effectiveEnd: "12/31/2025", hierarchyLevel: "Ext Lvl 1", status: "expired", isCore: false,
    parentBenefitId: "5200008", parentBenefitName: "Retail Alliance Discounts",
    baseBenefitId: "5200008", baseBenefitName: "Retail Alliance Discounts",
    baseRelatedBenefits: [
      { name: "Retail Alliance Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2024", end: "12/31/2025", current: true }],
    history: [
      { date: "12/15/2023", text: "Created from Retail Alliance Discounts (Base) by Marcos Andrade" },
      { date: "12/20/2023", text: "Submitted for approval by Marcos Andrade" },
      { date: "12/28/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Gold Lifestyle Package"],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "1080", coverage: "Retail Discount Tier 1", cost: "1,035.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1080", coverage: "Retail Discount Tier 1", cost: "1,035.00 BRL" }
    ]
  },
  {
    benefitName: "Online Backup Subscription", benefitType: "Digital Subscription", benefitId: "5200010", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "09/15/2026", effectiveEnd: "09/14/2029", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/15/2026", end: "09/14/2029", current: true }],
    history: [
      { date: "06/09/2026", text: "Created by Fernanda Lima" },
      { date: "06/17/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/27/2026", text: "Rejected by Carolina Silva", comment: { label: "06/27/2026 Carolina Silva:", text: "Rejected. Supplier contract for cloud storage capacity hasn't been finalized -- resubmit once terms are signed." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "1002", coverage: "Digital Subscription Tier 1", cost: "172.50 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1002", coverage: "Digital Subscription Tier 1", cost: "172.50 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1002", coverage: "Digital Subscription Tier 1", cost: "172.50 BRL" }
    ]
  }
];

const BENEFIT_SET_B3 = [
  {
    benefitName: "Grocery Rewards Plus", benefitType: "Grocery Rewards", benefitId: "9200001", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "08/01/2027", effectiveEnd: "07/31/2031", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [
      { name: "Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Rewards Plus – Visa Platinum & Above, Guatemala: Ext. Lvl 2", children: [] }
      ] }
    ],
    versions: [{ version: 1, start: "08/01/2027", end: "07/31/2031", current: true }],
    history: [
      { date: "06/11/2026", text: "Created by Carolina Silva" },
      { date: "06/25/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "571, 923, 790", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "612.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "571, 923, 790", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "612.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "571, 923, 790", coverage: "Grocery Rewards Tier 1, Grocery Rewards Tier 2, Grocery Rewards Tier 3", cost: "612.00 BRL" }
    ]
  },
  {
    benefitName: "Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1", benefitType: "Grocery Rewards", benefitId: "9200002", cardTypes: ["Visa Platinum"], effectiveStart: "02/01/2024", effectiveEnd: "01/31/2026", hierarchyLevel: "Ext Lvl 1", status: "expired", isCore: false,
    parentBenefitId: "9200001", parentBenefitName: "Grocery Rewards Plus",
    baseBenefitId: "9200001", baseBenefitName: "Grocery Rewards Plus",
    baseRelatedBenefits: [
      { name: "Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Rewards Plus – Visa Platinum & Above, Guatemala: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2024", end: "01/31/2026", current: true }],
    history: [
      { date: "01/15/2024", text: "Created from Grocery Rewards Plus (Base) by Carolina Silva" },
      { date: "01/22/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "01/30/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "729", coverage: "Grocery Rewards Tier 1", cost: "855.00 BRL" }
    ]
  },
  {
    benefitName: "Food Delivery Rewards", benefitType: "Food Delivery Rewards", benefitId: "9200003", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2028", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2028", current: true }],
    history: [
      { date: "06/06/2026", text: "Created by Fernanda Lima" },
      { date: "06/15/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/25/2026", text: "Rejected by Marcos Andrade", comment: { label: "06/25/2026 Marcos Andrade:", text: "Rejected. Delivery partner list needs to include at least one provider per country before this can launch region-wide." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "1095", coverage: "Food Delivery Rewards Tier 1", cost: "378.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "1095", coverage: "Food Delivery Rewards Tier 1", cost: "378.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1095", coverage: "Food Delivery Rewards Tier 1", cost: "378.00 BRL" }
    ]
  },
  {
    benefitName: "Grocery Rewards Plus – Visa Platinum & Above, Guatemala: Ext. Lvl 2", benefitType: "Grocery Rewards", benefitId: "9200004", cardTypes: ["Visa Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2027", hierarchyLevel: "Ext Lvl 2", status: "pending-approval", isCore: false,
    parentBenefitId: "9200002", parentBenefitName: "Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1",
    baseBenefitId: "9200001", baseBenefitName: "Grocery Rewards Plus",
    baseRelatedBenefits: [
      { name: "Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1", children: [
        { name: "Grocery Rewards Plus – Visa Platinum & Above, Guatemala: Ext. Lvl 2", children: [] }
      ] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2027", current: true }],
    history: [
      { date: "06/09/2026", text: "Created from Grocery Rewards Plus – Visa Platinum & Above: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "06/19/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/28/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "885", coverage: "Grocery Rewards Tier 1", cost: "3,420.00 MXN" }
    ]
  },
  {
    benefitName: "Streaming Subscription Credit", benefitType: "Streaming Subscription", benefitId: "9200005", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "11/01/2026", effectiveEnd: "10/31/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/01/2026", end: "10/31/2030", current: true }],
    history: [
      { date: "06/14/2026", text: "Created by Marcos Andrade" },
      { date: "06/24/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "659, 377", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "162.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "659, 377", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "162.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "659, 377", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "162.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "659, 377", coverage: "Streaming Subscription Tier 1, Streaming Subscription Tier 2", cost: "162.00 BRL" }
    ]
  },
  {
    benefitName: "Fine Dining Discount Program", benefitType: "Dining Discount", benefitId: "9200006", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "12/01/2026", effectiveEnd: "11/30/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "12/01/2026", end: "11/30/2030", current: true }],
    history: [
      { date: "06/16/2026", text: "Created by Carolina Silva" },
      { date: "06/27/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "346, 634", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "315.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "346, 634", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "315.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "346, 634", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "315.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "346, 634", coverage: "Dining Discount Tier 1, Dining Discount Tier 2", cost: "315.00 BRL" }
    ]
  },
  {
    benefitName: "Fashion & Accessories Cashback", benefitType: "Retail Cashback", benefitId: "9200007", cardTypes: ["Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "10/15/2026", effectiveEnd: "10/14/2028", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/15/2026", end: "10/14/2028", current: true }],
    history: [
      { date: "06/08/2026", text: "Created by Fernanda Lima" },
      { date: "06/17/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/26/2026", text: "Rejected by Ricardo Costa", comment: { label: "06/26/2026 Ricardo Costa:", text: "Rejected. Overlaps too closely with the existing retail cashback benefit -- please differentiate the merchant list before resubmitting." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Platinum", spendTierIds: "439, 827", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "540.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "439, 827", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "540.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "439, 827", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "540.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "439, 827", coverage: "Retail Cashback Tier 1, Retail Cashback Tier 2", cost: "540.00 BRL" }
    ]
  },
  {
    benefitName: "Merchant Partner Discounts", benefitType: "Retail Discount", benefitId: "9200008", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "11/01/2026", effectiveEnd: "10/31/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [
      { name: "Merchant Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "11/01/2026", end: "10/31/2030", current: true }],
    history: [
      { date: "06/15/2026", text: "Created by Marcos Andrade" },
      { date: "06/25/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "550, 399", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "450.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "550, 399", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "450.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "550, 399", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "450.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "550, 399", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "450.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "550, 399", coverage: "Retail Discount Tier 1, Retail Discount Tier 2", cost: "450.00 BRL" }
    ]
  },
  {
    benefitName: "Merchant Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", benefitType: "Retail Discount", benefitId: "9200009", cardTypes: ["Visa Signature Preferred", "Visa Infinite"], effectiveStart: "03/01/2025", effectiveEnd: "02/28/2029", hierarchyLevel: "Ext Lvl 1", status: "published", isCore: false,
    parentBenefitId: "9200008", parentBenefitName: "Merchant Partner Discounts",
    baseBenefitId: "9200008", baseBenefitName: "Merchant Partner Discounts",
    baseRelatedBenefits: [
      { name: "Merchant Partner Discounts – Premium Tier Cardholders: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "03/01/2025", end: "02/28/2029", current: true }],
    history: [
      { date: "02/15/2025", text: "Created from Merchant Partner Discounts (Base) by Marcos Andrade" },
      { date: "02/20/2025", text: "Submitted for approval by Marcos Andrade" },
      { date: "02/27/2025", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Gold Lifestyle Package"],
    productGroups: [
      { cardType: "Visa Signature Preferred", spendTierIds: "1180", coverage: "Retail Discount Tier 1", cost: "810.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1180", coverage: "Retail Discount Tier 1", cost: "810.00 BRL" }
    ]
  },
  {
    benefitName: "Cloud Storage Credit", benefitType: "Digital Subscription", benefitId: "9200010", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "07/01/2023", effectiveEnd: "06/30/2026", hierarchyLevel: "Base", status: "expired", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2023", end: "06/30/2026", current: true }],
    history: [
      { date: "06/15/2023", text: "Created by Fernanda Lima" },
      { date: "06/20/2023", text: "Submitted for approval by Fernanda Lima" },
      { date: "06/28/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Digital Essentials Package"],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "1102", coverage: "Digital Subscription Tier 1", cost: "135.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1102", coverage: "Digital Subscription Tier 1", cost: "135.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1102", coverage: "Digital Subscription Tier 1", cost: "135.00 BRL" }
    ]
  }
];

const BENEFIT_SET_C1 = [
  {
    benefitName: "Gym Membership Discount", benefitType: "Wellness Discount", benefitId: "8065358", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "02/01/2024", effectiveEnd: "01/31/2028", hierarchyLevel: "Base", status: "published", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2024", end: "01/31/2028", current: true }],
    history: [
      { date: "01/20/2024", text: "Created by Fernanda Lima" },
      { date: "01/24/2024", text: "Submitted for approval by Fernanda Lima" },
      { date: "01/30/2024", text: "Approved by Marcos Andrade" }
    ],
    includedInPackages: ["Bradesco Gold Lifestyle Package"],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "853, 621", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "320.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "853, 621", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "320.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "853, 621", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "320.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "853, 621", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "320.00 BRL" }
    ]
  },
  {
    benefitName: "Telemedicine Access", benefitType: "Telehealth Access", benefitId: "8413760", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2028", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2028", current: true }],
    history: [
      { date: "06/12/2026", text: "Created by Carolina Silva" },
      { date: "06/20/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/29/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "919", coverage: "Telehealth Access Tier 1", cost: "280.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "919", coverage: "Telehealth Access Tier 1", cost: "280.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "919", coverage: "Telehealth Access Tier 1", cost: "280.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "919", coverage: "Telehealth Access Tier 1", cost: "280.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Discount Program", benefitType: "Fuel Rewards", benefitId: "7053660", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Business"], effectiveStart: "04/01/2023", effectiveEnd: "03/31/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [
      { name: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Discount Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Discount Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    versions: [
      { version: 2, start: "04/01/2023", end: "03/31/2027", current: true },
      { version: 1, start: "04/01/2021", end: "03/31/2023", current: false }
    ],
    history: [
      { date: "03/20/2023", text: "Created by Marcos Andrade" },
      { date: "03/24/2023", text: "Submitted for approval by Marcos Andrade" },
      { date: "03/30/2023", text: "Approved by Ricardo Costa", comment: { label: "03/30/2023 Ricardo Costa:", text: "Approved. Let's plan a business fleet variant and a Guatemala-specific variant as follow-ups." } },
      { date: "02/14/2026", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Business Elite Package", "Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "733, 246, 236", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "540.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "733, 246, 236", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "540.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "733, 246, 236", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "540.00 BRL" },
      { cardType: "Visa Business", spendTierIds: "733, 246, 236", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "540.00 BRL" }
    ]
  },
  {
    benefitName: "Corporate Card Cashback", benefitType: "Cashback Program", benefitId: "7025405", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "07/15/2025", effectiveEnd: "07/14/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/15/2025", end: "07/14/2028", current: true }],
    history: [
      { date: "06/22/2026", text: "Created by Marcos Andrade" },
      { date: "06/28/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "147, 549", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,100.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "147, 549", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,100.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "147, 549", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,100.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "7692131", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "10/15/2026", effectiveEnd: "03/31/2029", hierarchyLevel: "Ext Lvl 1", status: "pending-approval", isCore: false,
    parentBenefitId: "7053660", parentBenefitName: "Fuel Discount Program",
    baseBenefitId: "7053660", baseBenefitName: "Fuel Discount Program",
    baseRelatedBenefits: [
      { name: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Discount Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Discount Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/15/2026", end: "03/31/2029", current: true }],
    history: [
      { date: "06/10/2026", text: "Created from Fuel Discount Program (Base) by Carolina Silva" },
      { date: "06/18/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/27/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "649, 808", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,450.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "649, 808", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,450.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "649, 808", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,450.00 BRL" }
    ]
  },
  {
    benefitName: "Business Travel Rewards", benefitType: "Travel Rewards", benefitId: "8269805", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "08/01/2023", effectiveEnd: "07/31/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "08/01/2023", end: "07/31/2027", current: true }],
    history: [
      { date: "07/18/2023", text: "Created by Fernanda Lima" },
      { date: "07/22/2023", text: "Submitted for approval by Fernanda Lima" },
      { date: "07/30/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Business Elite Package"],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "655, 654", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,600.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "655, 654", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,600.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "655, 654", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,600.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Discount Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", benefitType: "Fuel Rewards", benefitId: "6601837", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "01/01/2027", effectiveEnd: "03/31/2029", hierarchyLevel: "Ext Lvl 2", status: "saved-draft", isCore: false,
    parentBenefitId: "7692131", parentBenefitName: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1",
    baseBenefitId: "7053660", baseBenefitName: "Fuel Discount Program",
    baseRelatedBenefits: [
      { name: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Discount Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Discount Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "01/01/2027", end: "03/31/2029", current: true }],
    history: [
      { date: "06/20/2026", text: "Created from Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "06/26/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "133", coverage: "Fuel Rewards Tier 1", cost: "182,500.00 ARS" },
      { cardType: "Visa Business Gold", spendTierIds: "133", coverage: "Fuel Rewards Tier 1", cost: "182,500.00 ARS" },
      { cardType: "Visa Business Platinum", spendTierIds: "133", coverage: "Fuel Rewards Tier 1", cost: "182,500.00 ARS" }
    ]
  },
  {
    benefitName: "Anniversary Bonus Points", benefitType: "Loyalty Rewards", benefitId: "7888467", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "06/01/2022", effectiveEnd: "05/31/2025", hierarchyLevel: "Base", status: "expired", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "06/01/2022", end: "05/31/2025", current: true }],
    history: [
      { date: "05/20/2022", text: "Created by Marcos Andrade" },
      { date: "05/24/2022", text: "Submitted for approval by Marcos Andrade" },
      { date: "05/30/2022", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Platinum Rewards Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "509, 682", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "430.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Discount Program – Guatemala Region: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "7547927", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "11/01/2026", effectiveEnd: "10/31/2029", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "7053660", parentBenefitName: "Fuel Discount Program",
    baseBenefitId: "7053660", baseBenefitName: "Fuel Discount Program",
    baseRelatedBenefits: [
      { name: "Fuel Discount Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Discount Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Discount Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/01/2026", end: "10/31/2029", current: true }],
    history: [
      { date: "06/16/2026", text: "Created from Fuel Discount Program (Base) by Fernanda Lima" },
      { date: "06/24/2026", text: "Submitted for approval by Fernanda Lima" },
      { date: "07/01/2026", text: "Rejected by Ricardo Costa", comment: { label: "07/01/2026 Ricardo Costa:", text: "Rejected. Fuel partner network in Guatemala isn't finalized yet -- resubmit once the merchant agreements are signed." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "645", coverage: "Fuel Rewards Tier 1", cost: "850.00 GTQ" },
      { cardType: "Visa Gold", spendTierIds: "645", coverage: "Fuel Rewards Tier 1", cost: "850.00 GTQ" },
      { cardType: "Visa Platinum", spendTierIds: "645", coverage: "Fuel Rewards Tier 1", cost: "850.00 GTQ" }
    ]
  },
  {
    benefitName: "Points Multiplier Program", benefitType: "Rewards Program", benefitId: "8655331", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "01/01/2024", effectiveEnd: "06/30/2027", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [],
    versions: [
      { version: 2, start: "01/01/2024", end: "06/30/2027", current: true },
      { version: 1, start: "01/01/2022", end: "12/31/2023", current: false }
    ],
    history: [
      { date: "12/18/2023", text: "Created by Carolina Silva" },
      { date: "12/22/2023", text: "Submitted for approval by Carolina Silva" },
      { date: "12/30/2023", text: "Approved by Ricardo Costa" },
      { date: "04/09/2026", text: "Viewed by Visa Admin UI" }
    ],
    includedInPackages: ["Bradesco Platinum Rewards Package", "Bradesco Signature Travel Package"],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "885, 456, 795", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,200.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "885, 456, 795", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,200.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "885, 456, 795", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,200.00 BRL" }
    ]
  }
];

const BENEFIT_SET_C2 = [
  {
    benefitName: "Fitness Membership Discount", benefitType: "Wellness Discount", benefitId: "5300001", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2030", current: true }],
    history: [
      { date: "05/22/2026", text: "Created by Fernanda Lima" },
      { date: "06/03/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/17/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "953, 721", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "368.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "953, 721", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "368.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "953, 721", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "368.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "953, 721", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "368.00 BRL" }
    ]
  },
  {
    benefitName: "Virtual Doctor Access", benefitType: "Telehealth Access", benefitId: "5300002", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2028", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2028", current: true }],
    history: [
      { date: "06/10/2026", text: "Created by Carolina Silva" },
      { date: "06/21/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "1019", coverage: "Telehealth Access Tier 1", cost: "322.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "1019", coverage: "Telehealth Access Tier 1", cost: "322.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1019", coverage: "Telehealth Access Tier 1", cost: "322.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1019", coverage: "Telehealth Access Tier 1", cost: "322.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Savings Program", benefitType: "Fuel Rewards", benefitId: "5300003", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Business"], effectiveStart: "07/15/2026", effectiveEnd: "06/30/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [
      { name: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Savings Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Savings Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "07/15/2026", end: "06/30/2030", current: true }],
    history: [
      { date: "05/26/2026", text: "Created by Marcos Andrade" },
      { date: "06/06/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/22/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "833, 346, 336", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "621.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "833, 346, 336", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "621.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "833, 346, 336", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "621.00 BRL" },
      { cardType: "Visa Business", spendTierIds: "833, 346, 336", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "621.00 BRL" }
    ]
  },
  {
    benefitName: "Business Card Cashback", benefitType: "Cashback Program", benefitId: "5300004", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "09/15/2026", effectiveEnd: "09/14/2029", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/15/2026", end: "09/14/2029", current: true }],
    history: [
      { date: "06/03/2026", text: "Created by Marcos Andrade" },
      { date: "06/12/2026", text: "Submitted for approval by Marcos Andrade" },
      { date: "06/22/2026", text: "Rejected by Carolina Silva", comment: { label: "06/22/2026 Carolina Silva:", text: "Rejected. Cashback rate exceeds the approved budget for the Business card portfolio -- resubmit with a revised rate." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "247, 649", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,265.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "247, 649", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,265.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "247, 649", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "1,265.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "5300005", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "11/15/2026", effectiveEnd: "04/30/2030", hierarchyLevel: "Ext Lvl 1", status: "saved-draft", isCore: false,
    parentBenefitId: "5300003", parentBenefitName: "Fuel Savings Program",
    baseBenefitId: "5300003", baseBenefitName: "Fuel Savings Program",
    baseRelatedBenefits: [
      { name: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Savings Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Savings Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/15/2026", end: "04/30/2030", current: true }],
    history: [
      { date: "06/12/2026", text: "Created from Fuel Savings Program (Base) by Carolina Silva" },
      { date: "06/23/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "749, 908", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,667.50 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "749, 908", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,667.50 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "749, 908", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,667.50 BRL" }
    ]
  },
  {
    benefitName: "Corporate Travel Rewards", benefitType: "Travel Rewards", benefitId: "5300006", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2030", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2030", current: true }],
    history: [
      { date: "05/24/2026", text: "Created by Fernanda Lima" },
      { date: "06/04/2026", text: "Saved as draft by Fernanda Lima" },
      { date: "06/19/2026", text: "Submitted for approval by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "755, 754", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,840.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "755, 754", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,840.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "755, 754", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,840.00 BRL" }
    ]
  },
  {
    benefitName: "Fuel Savings Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", benefitType: "Fuel Rewards", benefitId: "5300007", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "02/01/2027", effectiveEnd: "04/30/2030", hierarchyLevel: "Ext Lvl 2", status: "rejected", isCore: false,
    parentBenefitId: "5300005", parentBenefitName: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1",
    baseBenefitId: "5300003", baseBenefitName: "Fuel Savings Program",
    baseRelatedBenefits: [
      { name: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Savings Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Savings Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2027", end: "04/30/2030", current: true }],
    history: [
      { date: "06/18/2026", text: "Created from Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "06/26/2026", text: "Submitted for approval by Carolina Silva" },
      { date: "07/02/2026", text: "Rejected by Marcos Andrade", comment: { label: "07/02/2026 Marcos Andrade:", text: "Rejected. Argentina fuel partner pricing hasn't been locked in ARS yet -- resubmit once the supplier contract is signed." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "233", coverage: "Fuel Rewards Tier 1", cost: "209,875.00 ARS" },
      { cardType: "Visa Business Gold", spendTierIds: "233", coverage: "Fuel Rewards Tier 1", cost: "209,875.00 ARS" },
      { cardType: "Visa Business Platinum", spendTierIds: "233", coverage: "Fuel Rewards Tier 1", cost: "209,875.00 ARS" }
    ]
  },
  {
    benefitName: "Cardholder Anniversary Bonus", benefitType: "Loyalty Rewards", benefitId: "5300008", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "07/01/2025", effectiveEnd: "06/30/2028", hierarchyLevel: "Base", status: "published", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2025", end: "06/30/2028", current: true }],
    history: [
      { date: "06/15/2025", text: "Created by Marcos Andrade" },
      { date: "06/20/2025", text: "Submitted for approval by Marcos Andrade" },
      { date: "06/28/2025", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Platinum Rewards Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" },
      { cardType: "Visa Gold", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" },
      { cardType: "Visa Signature", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "609, 782", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "494.50 BRL" }
    ]
  },
  {
    benefitName: "Fuel Savings Program – Guatemala Region: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "5300009", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "12/01/2023", effectiveEnd: "11/30/2025", hierarchyLevel: "Ext Lvl 1", status: "expired", isCore: false,
    parentBenefitId: "5300003", parentBenefitName: "Fuel Savings Program",
    baseBenefitId: "5300003", baseBenefitName: "Fuel Savings Program",
    baseRelatedBenefits: [
      { name: "Fuel Savings Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Fuel Savings Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Fuel Savings Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "12/01/2023", end: "11/30/2025", current: true }],
    history: [
      { date: "11/15/2023", text: "Created from Fuel Savings Program (Base) by Fernanda Lima" },
      { date: "11/22/2023", text: "Submitted for approval by Fernanda Lima" },
      { date: "11/29/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "745", coverage: "Fuel Rewards Tier 1", cost: "977.50 GTQ" },
      { cardType: "Visa Gold", spendTierIds: "745", coverage: "Fuel Rewards Tier 1", cost: "977.50 GTQ" },
      { cardType: "Visa Platinum", spendTierIds: "745", coverage: "Fuel Rewards Tier 1", cost: "977.50 GTQ" }
    ]
  },
  {
    benefitName: "Bonus Points Multiplier", benefitType: "Rewards Program", benefitId: "5300010", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "08/01/2026", effectiveEnd: "01/31/2031", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "08/01/2026", end: "01/31/2031", current: true }],
    history: [
      { date: "05/30/2026", text: "Created by Carolina Silva" },
      { date: "06/10/2026", text: "Saved as draft by Carolina Silva" },
      { date: "06/24/2026", text: "Submitted for approval by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "985, 556, 895", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,530.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "985, 556, 895", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,530.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "985, 556, 895", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "2,530.00 BRL" }
    ]
  }
];

const BENEFIT_SET_C3 = [
  {
    benefitName: "Health Club Membership Discount", benefitType: "Wellness Discount", benefitId: "9300001", cardTypes: ["Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "06/13/2026", text: "Created by Fernanda Lima" },
      { date: "06/24/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Gold", spendTierIds: "1053, 821", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "288.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1053, 821", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "288.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1053, 821", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "288.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "1053, 821", coverage: "Wellness Discount Tier 1, Wellness Discount Tier 2", cost: "288.00 BRL" }
    ]
  },
  {
    benefitName: "Telehealth Consultation Access", benefitType: "Telehealth Access", benefitId: "9300002", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature"], effectiveStart: "09/01/2026", effectiveEnd: "08/31/2028", hierarchyLevel: "Base", status: "rejected", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "08/31/2028", current: true }],
    history: [
      { date: "06/05/2026", text: "Created by Carolina Silva" },
      { date: "06/14/2026", text: "Submitted for approval by Carolina Silva" },
      { date: "06/24/2026", text: "Rejected by Ricardo Costa", comment: { label: "06/24/2026 Ricardo Costa:", text: "Rejected. Telehealth provider network doesn't yet cover Guatemala or the Cayman Islands -- resubmit once regional coverage is confirmed." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "1119", coverage: "Telehealth Access Tier 1", cost: "252.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "1119", coverage: "Telehealth Access Tier 1", cost: "252.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "1119", coverage: "Telehealth Access Tier 1", cost: "252.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "1119", coverage: "Telehealth Access Tier 1", cost: "252.00 BRL" }
    ]
  },
  {
    benefitName: "Gas Station Rewards Program", benefitType: "Fuel Rewards", benefitId: "9300003", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Business"], effectiveStart: "08/01/2026", effectiveEnd: "07/31/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [
      { name: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Gas Station Rewards Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Gas Station Rewards Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    versions: [{ version: 1, start: "08/01/2026", end: "07/31/2030", current: true }],
    history: [
      { date: "06/07/2026", text: "Created by Marcos Andrade" },
      { date: "06/19/2026", text: "Saved as draft by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "933, 446, 436", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "486.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "933, 446, 436", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "486.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "933, 446, 436", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "486.00 BRL" },
      { cardType: "Visa Business", spendTierIds: "933, 446, 436", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2, Fuel Rewards Tier 3", cost: "486.00 BRL" }
    ]
  },
  {
    benefitName: "Corporate Spend Cashback", benefitType: "Cashback Program", benefitId: "9300004", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "07/01/2023", effectiveEnd: "06/30/2026", hierarchyLevel: "Base", status: "expired", isCore: false,
    relatedBenefits: [],
    versions: [{ version: 1, start: "07/01/2023", end: "06/30/2026", current: true }],
    history: [
      { date: "06/18/2023", text: "Created by Marcos Andrade" },
      { date: "06/22/2023", text: "Submitted for approval by Marcos Andrade" },
      { date: "06/29/2023", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Business Elite Package"],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "347, 749", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "990.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "347, 749", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "990.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "347, 749", coverage: "Cashback Program Tier 1, Cashback Program Tier 2", cost: "990.00 BRL" }
    ]
  },
  {
    benefitName: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "9300005", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "11/01/2026", effectiveEnd: "04/30/2030", hierarchyLevel: "Ext Lvl 1", status: "rejected", isCore: false,
    parentBenefitId: "9300003", parentBenefitName: "Gas Station Rewards Program",
    baseBenefitId: "9300003", baseBenefitName: "Gas Station Rewards Program",
    baseRelatedBenefits: [
      { name: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Gas Station Rewards Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Gas Station Rewards Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "11/01/2026", end: "04/30/2030", current: true }],
    history: [
      { date: "06/14/2026", text: "Created from Gas Station Rewards Program (Base) by Carolina Silva" },
      { date: "06/22/2026", text: "Submitted for approval by Carolina Silva" },
      { date: "07/01/2026", text: "Rejected by Ricardo Costa", comment: { label: "07/01/2026 Ricardo Costa:", text: "Rejected. Fleet card fuel discount rate needs Finance sign-off before this can proceed." } }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "849, 1008", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,305.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "849, 1008", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,305.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "849, 1008", coverage: "Fuel Rewards Tier 1, Fuel Rewards Tier 2", cost: "1,305.00 BRL" }
    ]
  },
  {
    benefitName: "Business Trip Rewards", benefitType: "Travel Rewards", benefitId: "9300006", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2030", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2030", current: true }],
    history: [
      { date: "06/16/2026", text: "Created by Fernanda Lima" },
      { date: "06/26/2026", text: "Saved as draft by Fernanda Lima" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "855, 854", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,440.00 BRL" },
      { cardType: "Visa Business Gold", spendTierIds: "855, 854", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,440.00 BRL" },
      { cardType: "Visa Business Platinum", spendTierIds: "855, 854", coverage: "Travel Rewards Tier 1, Travel Rewards Tier 2", cost: "1,440.00 BRL" }
    ]
  },
  {
    benefitName: "Gas Station Rewards Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", benefitType: "Fuel Rewards", benefitId: "9300007", cardTypes: ["Visa Business", "Visa Business Gold", "Visa Business Platinum"], effectiveStart: "02/01/2024", effectiveEnd: "01/31/2026", hierarchyLevel: "Ext Lvl 2", status: "expired", isCore: false,
    parentBenefitId: "9300005", parentBenefitName: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1",
    baseBenefitId: "9300003", baseBenefitName: "Gas Station Rewards Program",
    baseRelatedBenefits: [
      { name: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Gas Station Rewards Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Gas Station Rewards Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "02/01/2024", end: "01/31/2026", current: true }],
    history: [
      { date: "01/15/2024", text: "Created from Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1 (Ext. Lvl 1) by Carolina Silva" },
      { date: "01/22/2024", text: "Submitted for approval by Carolina Silva" },
      { date: "01/29/2024", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Business Elite Package"],
    productGroups: [
      { cardType: "Visa Business", spendTierIds: "333", coverage: "Fuel Rewards Tier 1", cost: "164,250.00 ARS" },
      { cardType: "Visa Business Gold", spendTierIds: "333", coverage: "Fuel Rewards Tier 1", cost: "164,250.00 ARS" },
      { cardType: "Visa Business Platinum", spendTierIds: "333", coverage: "Fuel Rewards Tier 1", cost: "164,250.00 ARS" }
    ]
  },
  {
    benefitName: "Loyalty Anniversary Reward", benefitType: "Loyalty Rewards", benefitId: "9300008", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum", "Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "10/01/2026", effectiveEnd: "09/30/2029", hierarchyLevel: "Base", status: "pending-approval", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "10/01/2026", end: "09/30/2029", current: true }],
    history: [
      { date: "05/29/2026", text: "Created by Marcos Andrade" },
      { date: "06/09/2026", text: "Saved as draft by Marcos Andrade" },
      { date: "06/23/2026", text: "Submitted for approval by Marcos Andrade" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" },
      { cardType: "Visa Gold", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" },
      { cardType: "Visa Platinum", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" },
      { cardType: "Visa Signature", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "709, 882", coverage: "Loyalty Rewards Tier 1, Loyalty Rewards Tier 2", cost: "387.00 BRL" }
    ]
  },
  {
    benefitName: "Gas Station Rewards Program – Guatemala Region: Ext. Lvl 1", benefitType: "Fuel Rewards", benefitId: "9300009", cardTypes: ["Visa Classic", "Visa Gold", "Visa Platinum"], effectiveStart: "03/01/2025", effectiveEnd: "02/28/2028", hierarchyLevel: "Ext Lvl 1", status: "published", isCore: false,
    parentBenefitId: "9300003", parentBenefitName: "Gas Station Rewards Program",
    baseBenefitId: "9300003", baseBenefitName: "Gas Station Rewards Program",
    baseRelatedBenefits: [
      { name: "Gas Station Rewards Program – Business Fleet Cardholders: Ext. Lvl 1", children: [
        { name: "Gas Station Rewards Program – Business Fleet Cardholders, Argentina: Ext. Lvl 2", children: [] }
      ] },
      { name: "Gas Station Rewards Program – Guatemala Region: Ext. Lvl 1", children: [] }
    ],
    relatedBenefits: [],
    versions: [{ version: 1, start: "03/01/2025", end: "02/28/2028", current: true }],
    history: [
      { date: "02/15/2025", text: "Created from Gas Station Rewards Program (Base) by Fernanda Lima" },
      { date: "02/20/2025", text: "Submitted for approval by Fernanda Lima" },
      { date: "02/27/2025", text: "Approved by Ricardo Costa" }
    ],
    includedInPackages: ["Bradesco Classic Everyday Package"],
    productGroups: [
      { cardType: "Visa Classic", spendTierIds: "845", coverage: "Fuel Rewards Tier 1", cost: "765.00 GTQ" },
      { cardType: "Visa Gold", spendTierIds: "845", coverage: "Fuel Rewards Tier 1", cost: "765.00 GTQ" },
      { cardType: "Visa Platinum", spendTierIds: "845", coverage: "Fuel Rewards Tier 1", cost: "765.00 GTQ" }
    ]
  },
  {
    benefitName: "Rewards Points Accelerator", benefitType: "Rewards Program", benefitId: "9300010", cardTypes: ["Visa Signature", "Visa Signature Preferred", "Visa Infinite"], effectiveStart: "09/01/2026", effectiveEnd: "02/28/2031", hierarchyLevel: "Base", status: "saved-draft", isCore: true,
    relatedBenefits: [],
    versions: [{ version: 1, start: "09/01/2026", end: "02/28/2031", current: true }],
    history: [
      { date: "06/17/2026", text: "Created by Carolina Silva" },
      { date: "06/27/2026", text: "Saved as draft by Carolina Silva" }
    ],
    includedInPackages: [],
    productGroups: [
      { cardType: "Visa Signature", spendTierIds: "1085, 656, 995", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "1,980.00 BRL" },
      { cardType: "Visa Signature Preferred", spendTierIds: "1085, 656, 995", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "1,980.00 BRL" },
      { cardType: "Visa Infinite", spendTierIds: "1085, 656, 995", coverage: "Rewards Program Tier 1, Rewards Program Tier 2, Rewards Program Tier 3", cost: "1,980.00 BRL" }
    ]
  }
];

const BENEFIT_ROW_SETS = [
  BENEFIT_SET_A1, BENEFIT_SET_B1, BENEFIT_SET_C1,
  BENEFIT_SET_A2, BENEFIT_SET_B2, BENEFIT_SET_C2,
  BENEFIT_SET_A3, BENEFIT_SET_B3, BENEFIT_SET_C3
];

const PAGINATION_STATE = {
  itemsPerPage: 10,
  totalItems: 90,
  currentPage: 1,
  /* null = unsorted (menu's original 9-chunk order). Set/toggled by the
     column header click handlers in menu.js. */
  sortColumn: null,
  sortDirection: "asc"
};

/* Rank lookups for the two Menu columns whose sort order is meaningful
   rather than alphabetical -- Hierarchy Level by lifecycle depth, Status by
   the approval lifecycle the user specified (unsaved-draft never appears
   on a menu row, per the comment above BENEFIT_SET_A1, so it isn't ranked
   here). */
const HIERARCHY_SORT_ORDER = ["Base", "Ext Lvl 1", "Ext Lvl 2"];
const STATUS_SORT_ORDER = ["saved-draft", "pending-approval", "rejected", "published", "expired"];
