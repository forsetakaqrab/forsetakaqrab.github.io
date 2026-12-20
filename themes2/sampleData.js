/* ==========================================================================
   Sample Datasets & Domain Content for Forsatak Aqrab (فرصتك أقرب)
   ========================================================================== */
window.FA = window.FA || {};

window.FA.data = {
  /* محافظة سوهاج — مراكز المحافظة اللي المنصة شغالة فيها دلوقتي (المرحلة الأولى) */
  markaz: [
    { id: "sohag_city", ar: "سوهاج (المدينة)", en: "Sohag City" },
    { id: "akhmim", ar: "أخميم", en: "Akhmim" },
    { id: "girga", ar: "جرجا", en: "Girga" },
    { id: "tahta", ar: "طهطا", en: "Tahta" },
    { id: "tama", ar: "طما", en: "Tama" },
    { id: "el_mansha", ar: "المنشاة", en: "El Mansha" },
    { id: "el_balyana", ar: "البلينا", en: "El Balyana" },
    { id: "el_maragha", ar: "المراغة", en: "El Maragha" },
    { id: "saqultah", ar: "ساقلته", en: "Saqultah" },
    { id: "juhayna", ar: "جهينة", en: "Juhayna" },
    { id: "dar_elsalam", ar: "دار السلام", en: "Dar El Salam" },
    { id: "el_osairat", ar: "العسيرات", en: "El Osairat" }
  ],

  /* Approximate centres of each markaz, and the Sohag industrial zone (El Kawthar).
     Used to work out the distance ourselves — nobody is asked to type a distance. */
  markazCoords: {
    sohag_city: [26.5591, 31.6948],
    akhmim: [26.5633, 31.7453],
    girga: [26.3364, 31.8916],
    tahta: [26.7695, 31.5016],
    tama: [26.9089, 31.3497],
    el_mansha: [26.4770, 31.8030],
    el_balyana: [26.2361, 32.0036],
    el_maragha: [26.7000, 31.6000],
    saqultah: [26.3530, 31.8120],
    juhayna: [26.6740, 31.6170],
    dar_elsalam: [26.2890, 31.8930],
    el_osairat: [26.4300, 31.8700]
  },
  industrialZone: [26.5760, 31.7180],

  roles: [
    { id: "prod_operator", ar: "مشغل خط إنتاج", en: "Production Line Operator" },
    { id: "packaging", ar: "موظف تعبئة وتغليف", en: "Packaging & Wrapping Worker" },
    { id: "forklift", ar: "سائق كلارك / مخازن", en: "Forklift & Warehouse Operator" },
    { id: "maintenance", ar: "فني صيانة ميكانيكية وكهربائية", en: "Mechanical & Electrical Technician" },
    { id: "qc_tech", ar: "فني مراقبة جودة", en: "Quality Control Technician" },
    { id: "welder", ar: "فني لحام وخراطة معادن", en: "Welder & CNC Lathe Technician" },
    /* work outside the factory too: a shop, a restaurant, a clinic, a day's labour */
    { id: "shop_sales", ar: "بائع في محل", en: "Shop Sales Assistant" },
    { id: "restaurant", ar: "موظف مطعم أو كافيه", en: "Restaurant / Café Worker" },
    { id: "clinic_asst", ar: "مساعد في عيادة أو صيدلية", en: "Clinic / Pharmacy Assistant" },
    { id: "driver", ar: "سواق توصيل", en: "Delivery Driver" },
    { id: "warehouse_keeper", ar: "أمين مخزن", en: "Storekeeper" },
    { id: "cleaner", ar: "موظف نظافة", en: "Cleaner" },
    { id: "security_guard", ar: "أمن وبواب", en: "Security Guard" },
    { id: "tailor", ar: "خياط", en: "Tailor" },
    { id: "carpenter", ar: "نجار", en: "Carpenter" },
    { id: "plumber", ar: "سباك", en: "Plumber" },
    { id: "house_electrician", ar: "كهربائي", en: "Electrician" },
    { id: "farm_worker", ar: "موظف زراعة", en: "Farm Worker" },
    { id: "loader", ar: "موظف تحميل وتنزيل", en: "Loader / Porter" }
  ],

  shifts: [
    { id: "morning", ar: "وردية صباحية (8 ص - 4 م)", en: "Morning Shift (8 AM - 4 PM)" },
    { id: "evening", ar: "وردية مسائية (4 م - 12 ص)", en: "Evening Shift (4 PM - 12 AM)" },
    { id: "rotating", ar: "ورديات متغيرة", en: "Rotating Shifts" },
    { id: "full_immediate", ar: "تفرغ كامل وفوري", en: "Full-Time Immediate" }
  ],

  experienceLevels: [
    { id: "entry", minYears: 0, maxYears: 1, ar: "مبتدئ (0 - 1 سنة)", en: "Entry (0 - 1 yr)" },
    { id: "mid", minYears: 2, maxYears: 4, ar: "خبرة متوسطة (2 - 4 سنوات)", en: "Mid-Level (2 - 4 yrs)" },
    { id: "senior", minYears: 5, maxYears: 20, ar: "فني خبير (5+ سنوات)", en: "Senior (5+ yrs)" }
  ],

  comparison: {
    problems: [
      {
        arTitle: "اعتماد على الإعلانات العشوائية والوسطاء",
        enTitle: "Random Ads & Unreliable Brokers",
        arDesc: "مكالمات غير مؤهلة وإهدار وقت فرق التشغيل والموارد البشرية في فرز عشرات السير غير المناسبة.",
        enDesc: "Unqualified calls wasting HR and plant supervisors' time sorting mismatched applicants."
      },
      {
        arTitle: "تعطل خطوط الإنتاج بسبب تأخر التعيين",
        enTitle: "Production Delays from Slow Hiring",
        arDesc: "بقاء خطوط التعبئة أو التشغيل دون عمالة كافية يسبب خسائر يومية في الطاقة الإنتاجية.",
        enDesc: "Understaffed shifts and unfilled machine stations directly reduce daily plant output."
      },
      {
        arTitle: "معدل دوران مرتفع لبُعد السكن",
        enTitle: "High Turnover Due to Long Commutes",
        arDesc: "تعيين عمالة من مناطق بعيدة يرفع الغياب والتأخير ويزيد احتمالية ترك العمل خلال أسابيع.",
        enDesc: "Hiring far-away workers increases absenteeism and early attrition within weeks."
      },
      {
        arTitle: "غياب التحقق المسبق من الهوية والخبرة",
        enTitle: "No Pre-Verification of ID or Trade",
        arDesc: "اكتشاف عدم مطابقة المهارة أو بيانات الهوية بعد استلام العمل مما يعيد دورة البحث من الصفر.",
        enDesc: "Discovering missing skills or unverified records only after onboarding."
      }
    ],
    solutions: [
      {
        arTitle: "استمارة احتياج رقمية منظمة للمنشأة",
        enTitle: "Structured Digital Workforce Intake",
        arDesc: "تحديد المهارة المطلوبة، مستوى الخبرة، الوردية، والمنطقة الصناعية في أقل من دقيقتين.",
        enDesc: "Specify trade, experience tier, shift schedule, and industrial zone in under two minutes."
      },
      {
        arTitle: "مطابقة ذكية بـ 4 معايير تشغيلية",
        enTitle: "4-Factor Smart Matching Engine",
        arDesc: "ترتيب تلقائي للمرشحين وفق نسبة تطابق المهارة، سنوات الخبرة، المسافة بالكيلومتر، والتفرغ.",
        enDesc: "Auto-ranks candidates by skill fit, experience years, distance (km), and shift availability."
      },
      {
        arTitle: "أولوية القرب الجغرافي من المنطقة الصناعية",
        enTitle: "Proximity-First Industrial Clustering",
        arDesc: "ترشيح الموظفين الأقرب لموقع المنشأة لتقليل تكلفة الانتقالات وضمان الالتزام بمواعيد الورديات.",
        enDesc: "Prioritizes workers living near the industrial zone to reduce commute costs and tardiness."
      },
      {
        arTitle: "ملفات موثّقة ومتابعة ما بعد التعيين",
        enTitle: "Verified Profiles & Post-Hire Tracking",
        arDesc: "تحقق من الهوية والبيانات الأساسية مع لوحة متابعة للتعيين وتقييم جودة الأداء.",
        enDesc: "Identity & profile verification paired with pipeline tracking and retention quality ratings."
      }
    ]
  },

  valueProps: [
    {
      icon: "zap",
      color: "amber",
      arTitle: "توظيف سريع",
      enTitle: "Fast Hiring",
      arDesc: "قائمة مرشحين جاهزين للمقابلة خلال ساعات من نشر طلب الاحتياج، لتفادي توقف خطوط الإنتاج.",
      enDesc: "Receive interview-ready candidates within hours of posting a request to avoid line downtime."
    },
    {
      icon: "trending",
      color: "teal",
      arTitle: "خفض التكاليف والوقت",
      enTitle: "Cost & Time Reduction",
      arDesc: "تقليل تكلفة الإعلانات المشتتة والوسطاء وتوفير ساعات الفرز والمقابلات غير المجدية على الـ HR.",
      enDesc: "Eliminate broker fees and cut HR screening hours through pre-scored candidate shortlists."
    },
    {
      icon: "pin",
      color: "teal",
      arTitle: "قرب جغرافي دقيق",
      enTitle: "Geographic Proximity",
      arDesc: "ربط المنشأة بالعمالة القريبة من نفس المدينة أو النطاق الصناعي لرفع الاستقرار وتقليل التسرب.",
      enDesc: "Match factories with nearby workers to stabilize attendance and cut transport expenses."
    },
    {
      icon: "shield",
      color: "navy",
      arTitle: "دقة الاختيار والتحقق",
      enTitle: "Candidate Precision & Verification",
      arDesc: "التحقق من بيانات المتقدمين وهوياتهم ومطابقة المهارة الفعلية والوردية قبل الترشيح.",
      enDesc: "Verified identity and skill records matched accurately against shift and technical needs."
    }
  ],

  segments: [
    {
      tagAr: "العميل الرئيسي",
      tagEn: "Core Segment",
      arTitle: "المنشآت الصغيرة (SMEs)",
      enTitle: "Small Factories (SMEs)",
      arDesc: "منشآت من 10 إلى 50 موظفاً تحتاج عمالة فورية دون وجود قسم موارد بشرية كبير.",
      enDesc: "10–50 worker plants needing fast staffing without a dedicated large HR department."
    },
    {
      tagAr: "نمو وتوسع",
      tagEn: "Expansion",
      arTitle: "المنشآت المتوسطة والتوسعات",
      enTitle: "Medium & Expanding Plants",
      arDesc: "منشآت تفتتح خطوط إنتاج جديدة وتحتاج باقات توظيف جماعي لـ 15–100 موظف دفعة واحدة.",
      enDesc: "Facilities launching new lines needing bulk hiring packages for 15–100 workers."
    },
    {
      tagAr: "فرق التوظيف",
      tagEn: "HR Teams",
      arTitle: "إدارات الموارد البشرية",
      enTitle: "HR Departments",
      arDesc: "لوحة تحكم منظمة لمتابعة الطلبات، القوائم المختصرة، المقابلات، وتقارير سرعة الإغلاق.",
      enDesc: "Structured dashboard to track requests, shortlists, interviews, and hiring velocity."
    },
    {
      tagAr: "صنّاع القرار",
      tagEn: "Decision Makers",
      arTitle: "أصحاب المنشآت والمشروعات الصغيرة",
      enTitle: "Factory & Small Project Owners",
      arDesc: "أصحاب الورش والمشروعات الإنتاجية الباحثون عن فنيين وموظفين موثوقين بأقل تكلفة إدارية.",
      enDesc: "Workshop and micro-project owners seeking trusted tradespeople with minimal overhead."
    }
  ],

  howItWorks: [
    {
      step: 1,
      arTitle: "تسجيل المنشآت وتحديد الاحتياجات",
      enTitle: "Factory Registration & Needs Intake",
      arDesc: "المنشأة بتسجّل موقعها في المنطقة الصناعية ويحدد التخصصات المطلوبة ومستوى الخبرة والورديات.",
      enDesc: "Factories register their industrial zone, required trades, experience tiers, and shift schedules.",
      arOutput: "المخرج: ملف منشأة معتمد + مواصفات وظيفية رقمية واضحة",
      enOutput: "Output: Verified factory profile + structured digital job spec"
    },
    {
      step: 2,
      arTitle: "استقبال طلبات التوظيف",
      enTitle: "Receiving Hiring Requests",
      arDesc: "استقبال طلبات التوظيف الفردية أو الجماعية وتصنيفها حسب درجة الاستعجال (عادي / عاجل).",
      enDesc: "Intake single or bulk hiring requests categorized by urgency tier and target headcount.",
      arOutput: "المخرج: تذكرة طلب توظيف نشطة مرتبطة بباقة المنشأة",
      enOutput: "Output: Active hiring ticket linked to factory plan"
    },
    {
      step: 3,
      arTitle: "المطابقة الذكية",
      enTitle: "Smart Matching",
      arDesc: "حساب نسبة التطابق تلقائياً بناءً على المهارة، الخبرة، المسافة الجغرافية، والتفرغ للوردية.",
      enDesc: "Automated scoring across skill match, experience years, distance (km), and shift availability.",
      arOutput: "المخرج: قائمة مرشحين مرتبة بأعلى نسبة تطابق وأقرب مسافة",
      enOutput: "Output: Ranked shortlist sorted by match % and proximity"
    },
    {
      step: 4,
      arTitle: "التحقق من بيانات المتقدمين",
      enTitle: "Data & Identity Verification",
      arDesc: "مراجعة الهوية الوطنية، رقم الهاتف، ومؤشرات الخبرة العملية ومنح شارة «موثّق» قبل الإرسال للمنشأة.",
      enDesc: "Verify national ID, phone contact, and trade history, awarding a Verified badge prior to referral.",
      arOutput: "المخرج: مرشحون ببيانات موثّقة جاهزون للمقابلة الفورية",
      enOutput: "Output: Verified candidates ready for immediate interview"
    },
    {
      step: 5,
      arTitle: "متابعة عمليات التوظيف وضمان الجودة",
      enTitle: "Recruitment Follow-up & Quality Tracking",
      arDesc: "تتبع مراحل المقابلة والتعيين الفعلي وتقييم رضا المنشأة واستقرار الموظف بعد التعيين.",
      enDesc: "Track interview-to-hire stages and log post-hire factory satisfaction & retention ratings.",
      arOutput: "المخرج: تقارير أداء التوظيف وتحسين دقة المطابقة المستمر",
      enOutput: "Output: Recruitment KPIs and continuous matching accuracy loop"
    }
  ],

  pricingPlans: [
    {
      id: "pay_per_post",
      featured: false,
      badgeAr: "لغير المشتركين",
      badgeEn: "Pay-As-You-Go",
      arTitle: "الدفع لكل إعلان توظيف",
      enTitle: "Pay-Per-Job Post",
      priceEgp: "450",
      periodAr: "ج.م / إعلان واحد (30 يوماً)",
      periodEn: "EGP / single post (30 days)",
      arDesc: "للاحتياج المتقطع أو التعيين السريع.",
      enDesc: "For occasional or single-role hiring.",
      featuresAr: [
        "نشر طلب توظيف واحد حتى 3 موظفين",
        "ترشيح ذكي حسب القرب والمهارة",
        "التحقق الأساسي من بيانات المتقدمين",
        "متابعة حالة الطلب حتى التعيين"
      ],
      featuresEn: [
        "1 hiring request for up to 3 workers",
        "Smart matching by proximity & skill",
        "Verified applicant identity badges",
        "Pipeline tracking until hire"
      ]
    },
    {
      id: "monthly_basic",
      featured: true,
      badgeAr: "الأكثر طلباً للمنشآت SMEs",
      badgeEn: "Most Popular for SMEs",
      arTitle: "الاشتراك الشهري الأساسي",
      enTitle: "Monthly Basic Subscription",
      priceEgp: "1,450",
      periodAr: "ج.م / شهرياً",
      periodEn: "EGP / month",
      arDesc: "للمنشآت اللي بتوظّف كل شهر.",
      enDesc: "For factories hiring every month.",
      featuresAr: [
        "حتى 5 طلبات توظيف نشطة شهرياً",
        "وصول مباشر لقائمة المرشحين الموثّقين",
        "فلترة متقدمة بالمسافة والوردية والخبرة",
        "لوحة تقارير جودة وسرعة التعيين"
      ],
      featuresEn: [
        "Up to 5 active job requests / month",
        "Direct access to verified worker shortlists",
        "Advanced distance, shift & skill filters",
        "Hiring speed & quality analytics dashboard"
      ]
    },
    {
      id: "bulk_hiring",
      featured: false,
      badgeAr: "للتوسعات وخطوط الإنتاج",
      badgeEn: "Plant Expansions",
      arTitle: "باقات التوظيف الجماعي",
      enTitle: "Bulk / Group Hiring Packages",
      priceEgp: "3,800",
      periodAr: "ج.م / باقة 20 موظفاً",
      periodEn: "EGP / 20-worker pack",
      isBulk: true,
      arDesc: "لتشغيل وردية جديدة أو توسع، بسعر أقل للموظف.",
      enDesc: "For a new shift or an expansion, at a lower rate per worker.",
      featuresAr: [
        "تغطية 10 إلى 100+ موظف بتكلفة مخفضة للموظف",
        "حملة استقطاب موجهة بالمنطقة الصناعية",
        "منسق متابعة مخصص لفرز المجموعات",
        "ضمان استبدال مجاني خلال أول 14 يوماً"
      ],
      featuresEn: [
        "Covers 10 to 100+ workers at lower unit cost",
        "Targeted industrial-zone sourcing campaign",
        "Dedicated group screening coordinator",
        "14-day free replacement guarantee"
      ]
    },
    {
      id: "priority_addon",
      featured: false,
      badgeAr: "خدمة إضافية",
      badgeEn: "Add-on Service",
      arTitle: "التوظيف العاجل وأولوية الظهور",
      enTitle: "Urgent Hiring & Priority Boost",
      priceEgp: "300",
      periodAr: "ج.م / إضافة لكل طلب",
      periodEn: "EGP / per request add-on",
      arDesc: "تتضاف لأي باقة لما تحتاج موظف خلال 24–48 ساعة.",
      enDesc: "Add it to any plan to fill a gap within 24–48 hours.",
      featuresAr: [
        "أولوية قصوى لظهور الإعلان للموظفين القريبين",
        "تنبيهات فورية للموظفين المطابقين Verified",
        "تحقق هاتفي سريع من الجاهزية الفورية",
        "شارة «توظيف عاجل» لرفع معدل الاستجابة"
      ],
      featuresEn: [
        "Top visibility to nearby matched workers",
        "Instant alerts to verified matching workers",
        "Rapid phone confirmation of immediate shift readiness",
        "Urgent Hiring badge boosting response rate"
      ]
    }
  ],

  bmcBlocks: [
    {
      id: "kp",
      gridClass: "bmc-block-kp",
      arTitle: "الشركاء الرئيسيون (Key Partners)",
      enTitle: "Key Partners",
      arItems: [
        "جمعيات المستثمرين وإدارات المناطق الصناعية",
        "مراكز التدريب المهني والفني والمعاهد الصناعية",
        "مزودو خدمات التحقق الرقمي من الهوية والبيانات",
        "شركات ومكاتب الموارد البشرية الإقليمية"
      ],
      enItems: [
        "Industrial zone authorities & investor associations",
        "Vocational & technical training centers",
        "Digital identity & data verification providers",
        "Regional HR & industrial service partners"
      ],
      arDetail: "تعمل الشراكات مع المناطق الصناعية ومراكز التدريب على توريد عمالة فنية مؤهلة وبناء ثقة مباشرة مع أصحاب المنشآت.",
      enDetail: "Partnerships with industrial zone associations and training institutes ensure trusted B2B access and steady skilled worker supply."
    },
    {
      id: "ka",
      gridClass: "bmc-block-ka",
      arTitle: "الأنشطة الرئيسية (Key Activities)",
      enTitle: "Key Activities",
      arItems: [
        "تسجيل المنشآت وتحديد الاحتياجات بدقة",
        "استقبال طلبات التوظيف وتصنيفها",
        "تشغيل خوارزمية المطابقة الذكية",
        "التحقق من بيانات وهوية المتقدمين",
        "متابعة عمليات التوظيف وضمان الجودة"
      ],
      enItems: [
        "Factory onboarding & structured needs intake",
        "Receiving & triaging hiring requests",
        "Running multi-factor smart matching",
        "Applicant ID & profile verification",
        "Recruitment follow-up & quality assurance"
      ],
      arDetail: "تمثل هذه الأنشطة الخمسة العمود الفقري للتشغيل اليومي، وتتحول بالكامل إلى خطوات رقمية قابلة للقياس داخل بوابة المنشآت.",
      enDetail: "These 5 core activities drive daily operations and map directly to measurable workflows inside the Factory Portal."
    },
    {
      id: "kr",
      gridClass: "bmc-block-kr",
      arTitle: "الموارد الرئيسية (Key Resources)",
      enTitle: "Key Resources",
      arItems: [
        "المنصة الرقمية ومحرك المطابقة الجغرافي",
        "قاعدة بيانات عمالة صناعية موثّقة ومصنفة",
        "فريق التحقق وضمان جودة التوظيف",
        "العلامة التجارية وشبكة العلاقات الصناعية"
      ],
      enItems: [
        "Digital platform & geo-matching engine",
        "Verified, skill-indexed industrial worker database",
        "Verification & recruitment quality team",
        "Brand trust & industrial zone network"
      ],
      arDetail: "الأصل الأعلى قيمة هو قاعدة بيانات الموظفين الموثّقين جغرافياً والتي تتزايد دقتها مع كل دورة تقييم جودة بعد التعيين.",
      enDetail: "Our strongest moat is the verified, geo-indexed industrial worker pool enriched by post-hire quality feedback."
    },
    {
      id: "vp",
      gridClass: "bmc-block-vp",
      arTitle: "القيمة المقدمة (Value Propositions)",
      enTitle: "Value Propositions",
      arItems: [
        "توظيف سريع خلال ساعات دون تعطيل الإنتاج",
        "خفض التكاليف والوقت مقارنة بالإعلانات والوسطاء",
        "قرب جغرافي يقلل الغياب ودوران العمالة",
        "دقة اختيار عبر ملفات موثّقة ومطابقة بالمهارة"
      ],
      enItems: [
        "Fast hiring within hours without line downtime",
        "Lower hiring cost & HR screening time",
        "Geographic proximity reducing turnover",
        "Verified candidates matched accurately by skill"
      ],
      arDetail: "للمنشآت: استقرار تشغيل بأقل تكلفة ووقت. للموظفين: وصول مجاني وعادل لفرص قريبة من السكن بدون سماسرة.",
      enDetail: "For factories: reliable, fast staffing at lower cost. For workers: free access to nearby, verified jobs without brokers."
    },
    {
      id: "cr",
      gridClass: "bmc-block-cr",
      arTitle: "علاقات العملاء (Customer Relationships)",
      enTitle: "Customer Relationships",
      arItems: [
        "خدمة ذاتية رقمية مرنة عبر بوابة المنشآت",
        "متابعة استباقية لطلبات التوظيف العاجلة والجماعية",
        "استبيانات جودة ما بعد التعيين وبناء الثقة",
        "تحديثات فورية مجانية للموظفين عبر الهاتف"
      ],
      enItems: [
        "Self-serve digital workspace via Factory Portal",
        "Dedicated follow-up for urgent & bulk requests",
        "Post-hire quality tracking & retention checks",
        "Instant free status updates for workers"
      ],
      arDetail: "نوازن بين الأتمتة الرقمية للمطابقة وبين المتابعة البشرية لضمان إغلاق الطلبات الحرجة والحفاظ على رضا المنشآت.",
      enDetail: "Combining automated matching with proactive human follow-up for urgent and bulk factory hiring."
    },
    {
      id: "ch",
      gridClass: "bmc-block-ch",
      arTitle: "القنوات (Channels)",
      enTitle: "Channels",
      arItems: [
        "منصة الويب وتطبيق الويب المتجاوب للمنشآت والموظفين",
        "فريق مبيعات ميداني B2B داخل المناطق الصناعية",
        "التنسيق مع جمعيات المنشآت ومراكز التدريب",
        "قنوات التواصل المباشر والواتساب للموظفين"
      ],
      enItems: [
        "Responsive B2B web platform & worker onboarding portal",
        "Direct B2B field outreach inside industrial zones",
        "Industrial associations & vocational centers",
        "Direct mobile & messaging notifications for workers"
      ],
      arDetail: "الوصول للمنشآت يتم عبر المبيعات المباشرة والشراكات الصناعية، بينما يصل الموظفين عبر تسجيل مجاني سريع عبر الهاتف.",
      enDetail: "B2B acquisition combines zone-level outreach and associations, while workers onboard via mobile-friendly free registration."
    },
    {
      id: "cs",
      gridClass: "bmc-block-cs",
      arTitle: "شرائح العملاء (Customer Segments)",
      enTitle: "Customer Segments",
      arItems: [
        "المنشآت الصغيرة والمتوسطة (SMEs) — العميل الدافع",
        "المنشآت المتوسطة ذات التوسعات الإنتاجية",
        "إدارات الموارد البشرية وأصحاب المنشآت",
        "أصحاب المشروعات الصغيرة والورش",
        "الموظفين والباحثون عن عمل (تسجيل مجاني بالكامل)"
      ],
      enItems: [
        "Small & medium factories (SMEs) — primary payers",
        "Medium plants undergoing expansion",
        "HR departments & factory decision-makers",
        "Small project & workshop owners",
        "Workers & job seekers (100% free access)"
      ],
      arDetail: "نموذج سوق ثنائي الجانب في المرحلة الأولى: المنشآت وأصحاب المشروعات يدفعون مقابل التوظيف الدقيق، والموظفين ينضمون مجاناً.",
      enDetail: "Two-sided industrial marketplace where factories pay in Phase 1 and workers register completely free."
    },
    {
      id: "cst",
      gridClass: "bmc-block-cst",
      arTitle: "هيكل التكاليف (Cost Structure)",
      enTitle: "Cost Structure",
      arItems: [
        "تطوير وصيانة المنصة الرقمية والبنية السحابية",
        "تكلفة عمليات التحقق من الهوية والبيانات",
        "فريق العمليات والمبيعات الميدانية للمنشآت",
        "التسويق واستقطاب العمالة في المناطق الصناعية"
      ],
      enItems: [
        "Platform engineering, hosting & geo-matching infrastructure",
        "Applicant ID & data verification operations",
        "B2B sales & factory account management team",
        "Targeted worker acquisition in industrial zones"
      ],
      arDetail: "هيكل تكاليف رشيق يركز على الكفاءة التشغيلية مع انخفاض تكلفة الاستحواذ المتكررة عند تجديد اشتراكات المنشآت.",
      enDetail: "Lean operational cost structure with improving unit economics as factories renew monthly and bulk plans."
    },
    {
      id: "rev",
      gridClass: "bmc-block-rev",
      arTitle: "مصادر الإيرادات (Revenue Streams)",
      enTitle: "Revenue Streams (Factories Only)",
      arItems: [
        "الاشتراك الشهري الأساسي للمنشآت (B2B SaaS)",
        "الدفع لكل إعلان توظيف لغير المشتركين",
        "باقات التوظيف الجماعي حسب عدد الموظفين",
        "خدمات إضافية: التوظيف العاجل وأولوية الظهور"
      ],
      enItems: [
        "Monthly basic factory subscription",
        "Pay-per-job post for non-subscribers",
        "Bulk hiring packages scaled by worker count",
        "Add-on urgent hiring & priority listing services"
      ],
      arDetail: "تنويع مصادر الدخل يتيح استيعاب المنشأة الصغير ذي الطلب المتقطع والمنشأة المتوسع ذي التعيين الجماعي دون فرض أي رسوم على الموظفين.",
      enDetail: "Diversified B2B monetization serves both occasional single hires and high-volume plant expansions while keeping worker access free."
    }
  ],

  initialFactory: {
    nameAr: "مصنع سوهاج للصناعات الهندسية والتعبئة",
    nameEn: "Sohag Engineering & Packaging Industries",
    zoneId: "sohag_city",
    planAr: "الاشتراك الشهري الأساسي",
    planEn: "Monthly Basic Subscription",
    hrLeadAr: "أ. كريم عبد الرحمن — مدير الموارد البشرية",
    hrLeadEn: "Karim Abdelrahman — HR Manager"
  },

  initialRequests: [
    {
      id: "REQ-1042",
      roleId: "prod_operator",
      titleAr: "مشغلي خطوط إنتاج وتعبئة آلية",
      titleEn: "Automated Production & Packaging Operators",
      zoneId: "sohag_city",
      experienceId: "mid",
      neededCount: 6,
      shiftId: "morning",
      urgency: "urgent",
      status: "matching",
      createdAt: "2026-11-17",
      notesAr: "تشغيل خط تعبئة جديد — يفضل القرب من سوهاج أو أخميم.",
      notesEn: "New packaging line launch — proximity to Sohag or Akhmim preferred."
    },
    {
      id: "REQ-1039",
      roleId: "forklift",
      titleAr: "سائقي كلارك ومخازن مناولة",
      titleEn: "Forklift & Warehouse Handling Operators",
      zoneId: "sohag_city",
      experienceId: "mid",
      neededCount: 3,
      shiftId: "rotating",
      urgency: "normal",
      status: "open",
      createdAt: "2026-12-12",
      notesAr: "يشترط إجادة التعامل مع الرافعات الكهربائية وتنظيم البالتات.",
      notesEn: "Experience with electric forklifts and pallet racking required."
    },
    {
      id: "REQ-1031",
      roleId: "maintenance",
      titleAr: "فني صيانة ميكانيكية وكهربائية",
      titleEn: "Mechanical & Electrical Maintenance Tech",
      zoneId: "akhmim",
      experienceId: "senior",
      neededCount: 2,
      shiftId: "full_immediate",
      urgency: "medium",
      status: "completed",
      createdAt: "2026-10-12",
      notesAr: "صيانة وقائية لخطوط البلاستيك والحقن.",
      notesEn: "Preventive maintenance for injection molding lines."
    }
  ],

  initialWorkers: [
    {
      id: "W-201",
      nameAr: "أحمد محمود الشريف",
      nameEn: "Ahmed Mahmoud El-Sherif",
      roleId: "prod_operator",
      skillsAr: ["تشغيل خطوط تعبئة", "ضبط سرعة السيور", "فحص مبدئي"],
      skillsEn: ["Line Operation", "Conveyor Calibration", "Basic QC"],
      experienceYears: 4,
      zoneId: "sohag_city",
      distanceKm: 3.4,
      shiftId: "morning",
      availableNow: true,
      verified: true,
      phone: "0102 441 8891",
      pipelineByReq: { "REQ-1042": "shortlisted" },
      qualityRating: null
    },
    {
      id: "W-202",
      nameAr: "محمد سعيد عيسى",
      nameEn: "Mohamed Saeed Eissa",
      roleId: "prod_operator",
      skillsAr: ["تعبئة وتغليف آلي", "سلامة مهنية", "تشغيل ماكينات PLC"],
      skillsEn: ["Auto Packaging", "OSHA Safety", "PLC Line Basics"],
      experienceYears: 5,
      zoneId: "sohag_city",
      distanceKm: 5.1,
      shiftId: "morning",
      availableNow: true,
      verified: true,
      phone: "0111 739 2045",
      pipelineByReq: { "REQ-1042": "interview" },
      qualityRating: 5
    },
    {
      id: "W-203",
      nameAr: "إسلام حسن بركات",
      nameEn: "Eslam Hassan Barakat",
      roleId: "prod_operator",
      skillsAr: ["تشغيل ماكينات لحام حراري", "تجهيز خامات", "تعبئة"],
      skillsEn: ["Heat Sealing", "Material Prep", "Packaging"],
      experienceYears: 2,
      zoneId: "tahta",
      distanceKm: 14.8,
      shiftId: "morning",
      availableNow: true,
      verified: true,
      phone: "0122 590 1134",
      pipelineByReq: { "REQ-1042": "new" },
      qualityRating: null
    },
    {
      id: "W-204",
      nameAr: "خالد فتحي الدسوقي",
      nameEn: "Khaled Fathy El-Desouky",
      roleId: "forklift",
      skillsAr: ["رخصة كلارك كهرباء", "جرد مخازن", "تحميل وتعتيق"],
      skillsEn: ["Electric Forklift License", "Inventory", "Loading"],
      experienceYears: 4,
      zoneId: "sohag_city",
      distanceKm: 4.2,
      shiftId: "rotating",
      availableNow: true,
      verified: true,
      phone: "0106 812 4409",
      pipelineByReq: { "REQ-1039": "shortlisted" },
      qualityRating: null
    },
    {
      id: "W-205",
      nameAr: "طارق نبيل جاد",
      nameEn: "Tarek Nabil Gad",
      roleId: "maintenance",
      skillsAr: ["صيانة محركات 3 فاز", "لوحات تحكم", "صيانة وقائية"],
      skillsEn: ["3-Phase Motors", "Control Panels", "Preventive Maint."],
      experienceYears: 7,
      zoneId: "akhmim",
      distanceKm: 6.5,
      shiftId: "full_immediate",
      availableNow: true,
      verified: true,
      phone: "0109 304 7721",
      pipelineByReq: { "REQ-1031": "hired" },
      qualityRating: 5
    },
    {
      id: "W-206",
      nameAr: "ياسر عبد الحميد قاسم",
      nameEn: "Yasser Abdelhamid Kassem",
      roleId: "packaging",
      skillsAr: ["فرز وتغليف نهائي", "ترتيب بالتات", "ملصقات باركود"],
      skillsEn: ["Final Packing", "Palletizing", "Barcode Labeling"],
      experienceYears: 3,
      zoneId: "sohag_city",
      distanceKm: 2.8,
      shiftId: "morning",
      availableNow: true,
      verified: true,
      phone: "0155 412 9083",
      pipelineByReq: { "REQ-1042": "hired" },
      qualityRating: 5
    },
    {
      id: "W-207",
      nameAr: "مصطفى رضا علام",
      nameEn: "Mostafa Reda Allam",
      roleId: "qc_tech",
      skillsAr: ["قياس جودة أبعاد", "تقارير عيوب", "عينات عشوائية"],
      skillsEn: ["Dimensional QC", "Defect Logging", "AQL Sampling"],
      experienceYears: 4,
      zoneId: "girga",
      distanceKm: 18.2,
      shiftId: "morning",
      availableNow: true,
      verified: true,
      phone: "0101 998 3412",
      pipelineByReq: {},
      qualityRating: null
    },
    {
      id: "W-208",
      nameAr: "عمرو عادل سليمان",
      nameEn: "Amr Adel Soliman",
      roleId: "prod_operator",
      skillsAr: ["تشغيل خط غذائي", "تعقيم وتجهيز", "ورديات مرنة"],
      skillsEn: ["Food Line Ops", "Sanitation", "Flexible Shifts"],
      experienceYears: 3,
      zoneId: "sohag_city",
      distanceKm: 7.4,
      shiftId: "rotating",
      availableNow: true,
      verified: true,
      phone: "0114 662 1904",
      pipelineByReq: { "REQ-1042": "hired" },
      qualityRating: 4
    },
    {
      id: "W-209",
      nameAr: "محمود صبري طه",
      nameEn: "Mahmoud Sabry Taha",
      roleId: "welder",
      skillsAr: ["لحام CO2 وأرجون", "قراءة رسومات هندسية", "خراطة"],
      skillsEn: ["MIG/TIG Welding", "Blueprint Reading", "Lathe"],
      experienceYears: 6,
      zoneId: "el_maragha",
      distanceKm: 9.0,
      shiftId: "full_immediate",
      availableNow: true,
      verified: true,
      phone: "0128 331 5570",
      pipelineByReq: {},
      qualityRating: null
    },
    {
      id: "W-210",
      nameAr: "كريم أشرف منصور",
      nameEn: "Kareem Ashraf Mansour",
      roleId: "prod_operator",
      skillsAr: ["تعبئة كرتون", "تشغيل ماكينة شرينك", "تجهيز شحن"],
      skillsEn: ["Carton Packing", "Shrink Wrap Machine", "Dispatch"],
      experienceYears: 1,
      zoneId: "sohag_city",
      distanceKm: 4.9,
      shiftId: "evening",
      availableNow: true,
      verified: false,
      phone: "0100 541 2298",
      pipelineByReq: { "REQ-1042": "new" },
      qualityRating: null
    },
    {
      id: "W-211",
      nameAr: "حسام الدين فاروق",
      nameEn: "Hossam Eldin Farouk",
      roleId: "forklift",
      skillsAr: ["رافعة شوكية 5 طن", "تنظيم أرفف عالية", "صيانة يومية"],
      skillsEn: ["5-Ton Forklift", "High-Bay Racking", "Daily Inspection"],
      experienceYears: 6,
      zoneId: "tahta",
      distanceKm: 13.5,
      shiftId: "rotating",
      availableNow: true,
      verified: true,
      phone: "0112 874 6630",
      pipelineByReq: { "REQ-1039": "interview" },
      qualityRating: null
    },
    {
      id: "W-212",
      nameAr: "رمضان عبد التواب",
      nameEn: "Ramadan Abdeltawab",
      roleId: "maintenance",
      skillsAr: ["نيوماتيك وهيدروليك", "صيانة خطوط تعبئة", "تبديل رولمان بلي"],
      skillsEn: ["Pneumatics & Hydraulics", "Packaging Line Maint.", "Bearings"],
      experienceYears: 5,
      zoneId: "sohag_city",
      distanceKm: 6.2,
      shiftId: "full_immediate",
      availableNow: true,
      verified: true,
      phone: "0103 219 8845",
      pipelineByReq: { "REQ-1031": "hired" },
      qualityRating: 5
    }
  ]
};
