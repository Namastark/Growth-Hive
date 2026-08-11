import { Project, ServicePillar, Article, CommercialModelInfo } from '../types';

export const COMMERCIAL_MODELS: CommercialModelInfo[] = [
  {
    id: 'studio',
    name: 'Studio',
    tagline: 'Fixed Fee for Execution',
    upfrontFee: 'Fixed Monthly Retainer',
    executionModel: 'Milestone-based execution sprint',
    upsideShare: '0% Equity / Profit Share',
    bestFor: 'Established SMEs needing immediate operational capacity without equity dilution.',
    riskProfile: 'Low equity risk. High clarity on deliverables.',
    keyRequirements: [
      'Established business generating over R300,000 monthly revenue',
      'Client funds direct third-party media and software costs',
      'Min 3-month execution commitment'
    ]
  },
  {
    id: 'shared-hustle',
    name: 'Shared Hustle',
    tagline: 'Sweat Equity & Profit Share',
    upfrontFee: 'R0 Upfront Strategy Fee',
    executionModel: 'Direct cost reimbursement + performance execution',
    upsideShare: 'Agreed % Share of Growth Above Baseline',
    bestFor: 'High-margin operators with proven capacity who need an engine to scale revenue.',
    riskProfile: 'Shared risk. Aligned upside.',
    keyRequirements: [
      'Proven gross margins exceeding 40%',
      'Owner must operate business full-time',
      'Client covers direct third-party costs (ad spend, materials, tooling)'
    ]
  },
  {
    id: 'hybrid',
    name: 'Hybrid',
    tagline: 'Reduced Retainer + Scaled Revenue Share',
    upfrontFee: 'Reduced Retainer to Cover Core Ops',
    executionModel: 'Joint growth steering + deep integration',
    upsideShare: 'Lower % revenue/profit share or equity warrant',
    bestFor: 'Growing businesses entering new product lines or geographic expansion.',
    riskProfile: 'Balanced risk and long-term partnership.',
    keyRequirements: [
      'Scaling business looking for long-term strategic co-operator',
      'Clear unit economics and predictable delivery fulfillment',
      'Min 6-month commitment'
    ]
  }
];

export const PROJECTS: Project[] = [
  {
    id: 'apex-solar',
    title: 'Commercial Solar & Electrical Dispatch Engine',
    clientName: 'Apex Solar & Electrical',
    location: 'Cape Town & Winelands, Western Cape',
    industry: 'Trades',
    modelUsed: 'Shared Hustle',
    headline: 'Tripled monthly installation capacity by digitizing quotation workflows and B2B pipeline.',
    summary: 'Apex possessed skilled master electricians but relied on manual word-of-mouth quotes and delayed site assessments. Growth Hive built an integrated quote calculator, local B2B pipeline, and automated technician dispatch system.',
    initialBottleneck: 'Owner spent 25 hours weekly manually calculating site installation quotes and chasing invoices.',
    growthHiveExecution: [
      'Engineered dynamic commercial solar ROI quote engine for property managers.',
      'Configured automated WhatsApp & SMS lead qualification and dispatch alerts.',
      'Deployed outbound account-based marketing to wine farms and industrial parks.',
      'Implemented automated invoice milestone billing system.'
    ],
    metrics: {
      revenueGrowth: 'R380k/mo to R1.35M/mo',
      marginImprovement: '+14% Net Profit',
      timeframe: '6 Months',
      keyMetricLabel: 'Quoting Speed',
      keyMetricValue: 'From 48hrs to 8 mins'
    },
    quote: {
      text: 'Growth Hive did not give us a fancy PowerPoint deck. They installed our sales pipeline, fixed our dispatch flow, and took their cut from the new revenue generated.',
      author: 'Francois du Plessis',
      role: 'Managing Director, Apex Solar'
    }
  },
  {
    id: 'highveld-leather',
    title: 'Direct-to-Consumer & B2B Export Scale',
    clientName: 'Highveld Leatherworks',
    location: 'Pretoria, Gauteng',
    industry: 'Manufacturing',
    modelUsed: 'Hybrid',
    headline: 'Expanded boutique leather manufacturing gross margin by 28% while opening European wholesale distribution.',
    summary: 'Highveld produced world-class artisan leather goods but suffered from erratic direct-to-consumer sales and thin local retail margins. Growth Hive built their e-commerce conversion stack, custom corporate gifting catalog, and export logistics engine.',
    initialBottleneck: 'High product quality hampered by stagnant domestic e-commerce traffic and unorganized corporate buyer outreach.',
    growthHiveExecution: [
      'Rebuilt e-commerce storefront focusing on material craftsmanship and bespoke monogramming.',
      'Created automated corporate B2B gifting portal with instant order tiers.',
      'Implemented performance Google Shopping & search capture targeting high-intent buyers.',
      'Streamlined international DHL/FedEx API shipping integrations.'
    ],
    metrics: {
      revenueGrowth: 'R210k/mo to R820k/mo',
      marginImprovement: '+28% Gross Margin',
      timeframe: '9 Months',
      keyMetricLabel: 'Export Share',
      keyMetricValue: '34% Total Revenue'
    },
    quote: {
      text: 'They operate like co-founders. They built our e-commerce logistics and corporate sales process from scratch.',
      author: 'Thabo Mokoena',
      role: 'Founder & Head Artisan'
    }
  },
  {
    id: 'kasi-cold-storage',
    title: 'Fleet Logistics & Client Acquisition Infrastructure',
    clientName: 'Kasi Cold Storage & Distribution',
    location: 'City Deep, Johannesburg',
    industry: 'Logistics & Distribution',
    modelUsed: 'Studio',
    headline: 'Optimized refrigerated vehicle utilization from 42% to 91% through targeted SME food producer acquisition.',
    summary: 'Cold storage provider with 6 refrigerated trucks operating under-capacity during mid-week periods. Growth Hive targeted independent meat, dairy, and produce distributors in Gauteng with recurring logistics SLAs.',
    initialBottleneck: 'Trucks sat idle Monday through Wednesday while fixed vehicle lease costs persisted.',
    growthHiveExecution: [
      'Mapped and scraped 450+ independent food manufacturers and cold-chain suppliers in Gauteng.',
      'Launched cold email & LinkedIn outbound campaign with fixed-rate route packages.',
      'Built client booking portal with live driver tracking notifications.',
      'Standardized driver SLA contracts and automated proof-of-delivery processing.'
    ],
    metrics: {
      revenueGrowth: 'R550k/mo to R1.60M/mo',
      marginImprovement: '+18% Operating Margin',
      timeframe: '5 Months',
      keyMetricLabel: 'Fleet Utilization',
      keyMetricValue: '91% Capacity'
    },
    quote: {
      text: 'Growth Hive filled our trucks. They built the sales process and trained our operations manager to execute it daily.',
      author: 'Sipho Ndlovu',
      role: 'Owner & Operations Lead'
    }
  },
  {
    id: 'natal-precision',
    title: 'High-Ticket B2B Contract Acquisition Engine',
    clientName: 'Natal Precision Tooling & CNC',
    location: 'Pinetown, KwaZulu-Natal',
    industry: 'Manufacturing',
    modelUsed: 'Shared Hustle',
    headline: 'Secured R4.8M in enterprise automotive and marine manufacturing contracts in 8 months.',
    summary: 'Precision CNC machining facility with heavy machinery investment but zero active digital presence or systematic sales outbound process.',
    initialBottleneck: 'Reliance on two legacy corporate clients creating dangerous revenue concentration risk.',
    growthHiveExecution: [
      'Created industrial capability statement and technical video showcases.',
      'Executed hyper-targeted B2B outreach to procurement heads in automotive and marine assembly.',
      'Developed technical RFQ response system reducing tender submission times by 70%.',
      'Configured CRM tracking for 18-month contract pipelines.'
    ],
    metrics: {
      revenueGrowth: 'R1.1M/mo to R2.8M/mo',
      marginImprovement: '+22% Net Operating Profit',
      timeframe: '8 Months',
      keyMetricLabel: 'New Contract Value',
      keyMetricValue: 'R4.8M Closed'
    },
    quote: {
      text: 'We are engineers, not salespeople. Growth Hive gave us an enterprise sales department without the massive fixed overhead.',
      author: 'Gareth Vance',
      role: 'Technical Director'
    }
  }
];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'bizdev',
    title: 'Business Development Systems',
    subtitle: 'Outbound Pipelines, B2B Acquisition & Offer Engineering',
    description: 'We build systemic sales infrastructure. We engineer high-ticket offers, map target decision-makers, and construct automated lead routing systems.',
    iconName: 'TrendingUp',
    deliverables: [
      'B2B Outbound Cold Prospecting Engines (Email, Phone, LinkedIn)',
      'High-Ticket Offer Structuring & Pricing Optimization',
      'Sales SLA Scripts, Objection Workflows & Follow-up Sequences',
      'CRM Setup, Pipeline Management & Deal Stage Automation',
      'Account-Based Marketing (ABM) for Industrial & Commercial Buyers'
    ],
    caseStudyHighlight: 'Closed R4.8M in enterprise contracts for Natal Precision Tooling within 8 months.',
    keyMetricImpact: 'Average 3.4x increase in qualified pipeline value within 90 days.',
    systemsBuilt: [
      {
        name: 'Target Account Scraper & Enriched Prospect List',
        purpose: 'Identify every qualified commercial buyer in your geographic target zone.',
        techOrMethod: 'Enriched B2B Databases & Verification APIs'
      },
      {
        name: 'Automated RFQ & Proposal Builder',
        purpose: 'Generate professional technical proposals in minutes instead of days.',
        techOrMethod: 'Dynamic Document Generation Systems'
      },
      {
        name: 'Deal Stage SLA Enforcement',
        purpose: 'Ensure no lead goes 24 hours without structured follow-up.',
        techOrMethod: 'CRM Webhooks & WhatsApp API Alerts'
      }
    ]
  },
  {
    id: 'marketing',
    title: 'Marketing Infrastructure',
    subtitle: 'High-Conversion Web Assets, Local Search & Performance Capture',
    description: 'We do not build brochure websites or run vanity social media campaigns. We construct digital infrastructure engineered to capture high-intent buyers at the exact moment of need.',
    iconName: 'Target',
    deliverables: [
      'High-Speed, Conversion-Engineered Web Applications',
      'Local Search Domination & Google Business Profile Engineering',
      'High-Intent Paid Search & Shopping Campaigns (Google Ads)',
      'Lead Nurture Automation & Instant WhatsApp Response Systems',
      'Customer Acquisition Cost (CAC) & Lifetime Value (LTV) Tracking'
    ],
    caseStudyHighlight: 'Expanded Highveld Leatherworks gross margin by 28% via direct e-commerce capture.',
    keyMetricImpact: 'Average 4.1x reduction in response time to inbound lead inquiries.',
    systemsBuilt: [
      {
        name: 'Conversion-Optimized Web Engine',
        purpose: 'Turn anonymous traffic into qualified quote requests and applications.',
        techOrMethod: 'React, Tailwind & Fast Server Infrastructure'
      },
      {
        name: 'Google Intent Capture Funnel',
        purpose: 'Intercept local buyers actively searching for immediate trade or service execution.',
        techOrMethod: 'Search Ads, Local Schema & Geofenced Bidding'
      },
      {
        name: 'Instant WhatsApp Auto-Response',
        purpose: 'Engage leads within 60 seconds of form submission.',
        techOrMethod: 'WhatsApp Business API & Flow Automation'
      }
    ]
  },
  {
    id: 'operations',
    title: 'Operational Support & Systems',
    subtitle: 'SOP Standardization, Dispatch, Cost Controls & Margins',
    description: 'Marketing is useless if operational bottlenecks ruin customer delivery. We build systems to digitize field dispatch, monitor gross margins, and eliminate administrative waste.',
    iconName: 'Cpu',
    deliverables: [
      'Standard Operating Procedure (SOP) Digitization & Video Manuals',
      'Field Team Dispatch & Job Scheduling Workflows',
      'Real-Time Job Costing & Gross Margin Tracking Dashboards',
      'Automated Invoicing, Payment Reminders & Debt Collection SLAs',
      'Inventory Tracking & Vendor Supply Chain Optimization'
    ],
    caseStudyHighlight: 'Increased Apex Solar quoting speed from 48 hours to 8 minutes.',
    keyMetricImpact: 'Average 22% reduction in administrative overhead hours per job.',
    systemsBuilt: [
      {
        name: 'Dynamic Job Costing Matrix',
        purpose: 'Ensure every job quoted generates guaranteed minimum target margins.',
        techOrMethod: 'Custom Financial & Margin Calculators'
      },
      {
        name: 'Dispatch & Team Scheduling Hub',
        purpose: 'Track technician location, status, and job completion photos in real-time.',
        techOrMethod: 'Mobile Operations Web App'
      },
      {
        name: 'Automated Debt Collection Workflow',
        purpose: 'Dramatically reduce debtor days with automated SMS and email payment reminders.',
        techOrMethod: 'Accounting API Integrations'
      }
    ]
  }
];

export const ARTICLES: Article[] = [
  {
    id: 'why-sa-marketing-agencies-fail-smes',
    slug: 'why-sa-marketing-agencies-fail-smes',
    title: 'Why 90% of South African Marketing Agencies Fail Small Businesses',
    excerpt: 'Most agencies charge R15,000 monthly retainers to post generic social media graphics. Here is why vanity metrics destroy SME cashflow and how to demand execution accountability.',
    category: 'Growth Mechanics',
    readTime: '6 min read',
    publishedDate: '2026-07-10',
    author: 'Growth Hive Studio Team',
    content: [
      'If you run a trade business, manufacturing plant, or logistics company in South Africa, you have likely been burned by a digital agency.',
      'They promised leads. They delivered impressions. They showed you Instagram likes while your sales queue remained empty.',
      'The core problem is structural: traditional marketing agencies operate on retainer pricing disconnected from your revenue reality. They win when you keep paying monthly fees regardless of sales results.',
      'At Growth Hive, we believe marketing without operational integration is financial waste. If your quoting process takes three days, getting 50 extra web leads only increases customer frustration.',
      'To build a scalable South African business, you must link lead generation directly to job costing, rapid response, and operational capacity.'
    ],
    keyTakeaways: [
      'Discontinue retainers that measure impressions instead of qualified sales appointments.',
      'Solve operational bottlenecks before spending money on paid traffic.',
      'Implement instant 60-second lead contact workflows via WhatsApp.'
    ]
  },
  {
    id: 'unit-economics-trade-business',
    slug: 'unit-economics-trade-business',
    title: 'The Real Unit Economics of a R10M/Year South African Trade Business',
    excerpt: 'An unvarnished breakdown of gross margins, vehicle lease overhead, labor utilization, and the hidden cost of unpaid quotes in solar, electrical, and plumbing operations.',
    category: 'Unit Economics',
    readTime: '8 min read',
    publishedDate: '2026-06-28',
    author: 'Growth Hive Studio Team',
    content: [
      'A R10,000,000 turnover trade business sounds impressive until you look at the bank account on the 25th of the month.',
      'After vehicle fuel, skilled artisan wages, material price inflation, and load-shedding generator backup costs, net profit frequently hovers under 8%.',
      'The primary leak is unbilled diagnostic and quoting time. When master technicians spend 3 hours driving to site to deliver a free R15,000 quote that never closes, your effective hourly rate drops below zero.',
      'We analyze the exact mathematical formula needed to lock in minimum 35% gross margins across all trade service jobs.'
    ],
    keyTakeaways: [
      'Charge for comprehensive site diagnostics or build quote fees into upfront deposits.',
      'Measure billable hour utilization rate per technician weekly.',
      'Standardize material markups with live vendor price feeds.'
    ]
  },
  {
    id: 'profit-share-without-losing-control',
    slug: 'profit-share-without-losing-control',
    title: 'How to Structure a Profit-Share Agreement Without Giving Up Equity',
    excerpt: 'How sweat equity and revenue-share models work in practice. Protect your voting shares while aligning operational partners with clear growth targets.',
    category: 'Commercial Models',
    readTime: '7 min read',
    publishedDate: '2026-06-15',
    author: 'Growth Hive Studio Team',
    content: [
      'Founders are rightly protective of company equity. Giving away 20% of your cap table to a strategic partner before they deliver results is a recipe for dispute.',
      'Sweat equity studio agreements solve this through contractual revenue or profit participation above a established baseline.',
      'For example: If your current monthly gross profit is R200,000, Growth Hive earns zero profit share on that first R200,000. We only take an agreed percentage (e.g., 25%) on net profit generated ABOVE R200,000.',
      'This guarantees alignment: we only make money when you make significantly more money.'
    ],
    keyTakeaways: [
      'Set a verified historical revenue or profit baseline before signing.',
      'Tie profit share strictly to cash collected, not uncollected invoices.',
      'Include clear exit and buy-out clauses to maintain full founder independence.'
    ]
  }
];

export const QUALIFICATION_MATRIX = {
  attracts: [
    {
      title: 'Active Operating Businesses',
      description: 'You have existing operations, real customers, and proven delivery capability.'
    },
    {
      title: 'Clear Gross Margins',
      description: 'Your product or service has healthy gross margins (30%+) to support scaling.'
    },
    {
      title: 'Committed Owner-Operators',
      description: 'You work full-time in the business and take full responsibility for delivery.'
    },
    {
      title: 'Skin in the Game',
      description: 'You are ready to fund direct third-party business costs (e.g. ad spend, software licenses).'
    },
    {
      title: 'Growth-Minded Execution',
      description: 'You want systems, structure, and accountability rather than silver bullets.'
    }
  ],
  repels: [
    {
      title: 'Window Shoppers & Idea Dreamers',
      description: 'People with a napkin idea who want someone else to build their business for free.'
    },
    {
      title: 'Loan & Cash Investors Seekers',
      description: 'We do not lend money, provide cash grants, or buy minority shares for cash.'
    },
    {
      title: 'Free Advice Hunters',
      description: 'People looking for free strategy calls without intention to execute.'
    },
    {
      title: 'Passive / Absentee Owners',
      description: 'Founders who want to delegate 100% of the work while staying completely hands-off.'
    },
    {
      title: 'Uncommitted Operators',
      description: 'People who blame external factors rather than fixing internal bottlenecks.'
    }
  ]
};
