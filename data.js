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

/* Three genuinely distinct sets of 10 menu rows, reused across pages
   1/4/7, 2/5/8, and 3/6/9 (see menu.js) to create the appearance of 90
   unique benefits from 30 real ones. Each row now carries its own full
   overlay data (versions, history, packages, and either a real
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
const BENEFIT_SET_A = [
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

const BENEFIT_SET_B = [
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

const BENEFIT_SET_C = [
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

const BENEFIT_ROW_SETS = [BENEFIT_SET_A, BENEFIT_SET_B, BENEFIT_SET_C];

const PAGINATION_STATE = {
  itemsPerPage: 10,
  totalItems: 90,
  currentPage: 1
};
