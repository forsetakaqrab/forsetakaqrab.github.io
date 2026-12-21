/* ==========================================================================
   Spec Datasets — مطالب التحقق، المحافظات، الوظائف، التدريب، الدعم، الأقسام الثمانية
   All content is static demo data that works offline over file://
   ========================================================================== */
window.FA = window.FA || {};

window.FA.spec = {
  /* ---------------------------------------------------------------- *
   * محافظة سوهاج بس في المرحلة الأولى (المراكز جوه المحافظة في data.markaz)
   * ---------------------------------------------------------------- */
  governorates: [
    { id: "sohag", ar: "سوهاج", en: "Sohag", industrial: true }
  ],

  /* Extra trades requested by the spec (فني ماكينات، لحام، تعبئة، خياطة ...) */
  extraRoles: [
    { id: "machines_tech", ar: "فني ماكينات وخطوط إنتاج", en: "Machinery & Line Technician" },
    { id: "sewing", ar: "خياطة وتشغيل ماكينات ملابس", en: "Sewing & Garment Machine Operator" },
    { id: "cnc", ar: "خراطة وتشغيل CNC", en: "CNC & Lathe Operator" },
    { id: "food_proc", ar: "تصنيع غذائي وتعبئة مواد غذائية", en: "Food Processing & Packing" },
    { id: "electrical", ar: "فني كهرباء لوحات وتحكم", en: "Electrical Panel Technician" },
    { id: "textile_ops", ar: "موظف غزل ونسيج", en: "Spinning & Weaving Operator" }
  ],

  availabilityStatuses: [
    { id: "immediate", ar: "متاح فوراً", en: "Available immediately" },
    { id: "week", ar: "متاح خلال أسبوع", en: "Available within a week" },
    { id: "specific_shift", ar: "أبحث عن وردية محددة", en: "Looking for a specific shift" }
  ],

  genders: [
    { id: "male", ar: "ذكر", en: "Male" },
    { id: "female", ar: "أنثى", en: "Female" }
  ],

  militaryStatuses: [
    { id: "exempt", ar: "معافى", en: "Exempted" },
    { id: "completed", ar: "أدى الخدمة", en: "Service completed" },
    { id: "postponed", ar: "مؤجل", en: "Postponed" },
    { id: "not_applicable", ar: "لا ينطبق", en: "Not applicable" }
  ],

  leaveReasons: [
    { id: "salary", ar: "تدني الراتب", en: "Low pay" },
    { id: "distance", ar: "بُعد المسافة والانتقالات", en: "Long commute" },
    { id: "closing", ar: "إغلاق المنشأة أو تقليص العمالة", en: "Plant closure / downsizing" },
    { id: "shift", ar: "عدم تناسب الوردية", en: "Shift mismatch" },
    { id: "health", ar: "ظروف صحية", en: "Health reasons" },
    { id: "better", ar: "فرصة أفضل", en: "Better opportunity" }
  ],

  needReasons: [
    { id: "new_line", ar: "خط إنتاج جديد", en: "New production line" },
    { id: "season", ar: "موسم ضغط وتشغيل مكثف", en: "Seasonal peak" },
    { id: "replace", ar: "تعويض عمالة مستقيلة", en: "Replacing leavers" },
    { id: "expand", ar: "توسع في الطاقة الإنتاجية", en: "Capacity expansion" }
  ],

  salaryTypes: [
    { id: "monthly", ar: "راتب شهري", en: "Monthly salary" },
    { id: "daily", ar: "يومية", en: "Daily wage" },
    { id: "piece", ar: "بالقطعة", en: "Piece rate" }
  ],

  /* ---------------------------------------------------------------- *
   * Verification step catalogue (real intended flow, demo simulated)
   * ---------------------------------------------------------------- */
  verification: {
    worker: [
      { id: "w_name", ar: "مطابقة الاسم الرباعي مع بطاقة الرقم القومي", en: "4-part name matched with national ID card", method: "manual" },
      { id: "w_otp", ar: "رمز تحقق OTP على رقم الموبايل", en: "Mobile OTP verification", method: "sms" },
      { id: "w_nid", ar: "التحقق من الرقم القومي ومنع التكرار", en: "National ID lookup + duplicate block", method: "api" },
      { id: "w_liveness", ar: "مطابقة السيلفي مع صورة البطاقة (Liveness)", en: "Selfie-to-ID face match (Liveness)", method: "ai" },
      { id: "w_age", ar: "التحقق من السن القانوني للعمل", en: "Legal working age check", method: "auto" },
      { id: "w_gps", ar: "تثبيت العنوان عبر GPS", en: "Residential address GPS capture", method: "gps" },
      { id: "w_skill", ar: "إقرار مهام الصنعة اللي يعرف يعملها لوحده", en: "Self-declared trade task checklist", method: "auto" },
      { id: "w_military", ar: "الموقف من التجنيد (للذكور ١٨ سنة أو أكتر)", en: "Military service status (males 18+)", method: "auto" }
    ],
    factory: [
      { id: "f_registry", ar: "مطابقة السجل التجاري والبطاقة الضريبية", en: "Commercial registry & tax card match", method: "api" },
      { id: "f_activity", ar: "تطابق النشاط مع التصنيع وسريان السجل", en: "Manufacturing activity + registry validity", method: "auto" },
      { id: "f_otp", ar: "رمز تحقق OTP لمسؤول التوظيف", en: "HR officer OTP verification", method: "sms" },
      { id: "f_call", ar: "مكالمة تأكيد أو خطاب تفويض من المنشأة", en: "Confirmation call or authorization letter", method: "call" },
      { id: "f_site", ar: "تثبيت موقع المنشأة على الخريطة", en: "Factory GPS pin on map", method: "gps" },
      { id: "f_visit", ar: "زيارة ميدانية أو صور للمنشأة وخط الإنتاج", en: "Field visit or plant photos", method: "manual" },
      { id: "f_sanity", ar: "فحص نسبة التناسب بين حجم المنشأة والعدد المطلوب", en: "Worker-count sanity ratio check", method: "auto" },
      { id: "f_pay", ar: "الربط المالي ودفع باقة الإعلان", en: "Ad package payment", method: "payment" },
      { id: "f_confirm", ar: "تأكيد الطلب هاتفياً قبل النشر", en: "Phone confirmation before publishing", method: "call" }
    ]
  },

  comparisonRows: [
    {
      arTitle: "إثبات الهوية الأساسية",
      enTitle: "Core identity proof",
      workerAr: "بطاقة الرقم القومي + صورة شخصية + OTP هاتف",
      workerEn: "National ID card + personal photo + phone OTP",
      factoryAr: "السجل التجاري / الصناعي + البطاقة الضريبية + هوية المسؤول",
      factoryEn: "Commercial/industrial registry + tax card + officer ID"
    },
    {
      arTitle: "إثبات الموقع الجغرافي",
      enTitle: "Geographic location proof",
      workerAr: "عنوان السكن الحالي + إحداثيات GPS",
      workerEn: "Current home address + GPS coordinates",
      factoryAr: "عنوان المنشأة والمنطقة الصناعية + دبوس الخريطة",
      factoryEn: "Plant address, industrial zone + map pin"
    },
    {
      arTitle: "إثبات المصداقية العملية",
      enTitle: "Practical credibility proof",
      workerAr: "إقرار مهام الصنعة، سبب ترك آخر شغل، وبيانات التوافر",
      workerEn: "Trade task checklist, reason for leaving the last job, availability",
      factoryAr: "صور فعلية للمنشأة، سبب الحاجة للموظفين، ودفع باقة الاشتراك",
      factoryEn: "Actual plant photos, hiring reason, and paid ad package"
    },
    {
      arTitle: "بيانات المطابقة الذكية",
      enTitle: "Smart matching data",
      workerAr: "المهارات، سنوات الخبرة، الراتب المتوقع، التوافر الفوري",
      workerEn: "Skills, years of experience, expected pay, availability",
      factoryAr: "المسمى الوظيفي، العدد الدقيق، نظام الورديات، الأجر والمزايا",
      factoryEn: "Job title, exact headcount, shift system, wage & benefits"
    }
  ],

  /* ---------------------------------------------------------------- *
   * Public job posts (worker-facing job board)
   * ---------------------------------------------------------------- */
  jobPosts: [
    {
      id: "JOB-5011",
      factoryAr: "مصنع سوهاج للغزل والنسيج",
      factoryEn: "Sohag Spinning & Weaving",
      govId: "sohag",
      zoneId: "sohag_city",
      roleId: "textile_ops",
      count: 6,
      salary: 8500,
      salaryType: "monthly",
      shiftId: "morning",
      hours: "8 ساعات + ساعة راحة",
      transport: true,
      insurance: true,
      experienceId: "mid",
      skillsAr: ["تشغيل ماكينات الغزل", "متابعة جودة الخيط", "ربط الخيوط المقطوعة"],
      skillsEn: ["Spinning machine operation", "Yarn quality monitoring", "Tying broken yarns"],
      reason: "new_line",
      startDate: "2026-12-28",
      interviewAddress: "المنطقة الصناعية بسوهاج (الكوثر) — قطعة 14، بوابة 2",
      receiverAr: "أ. كريم عبد الرحمن — مدير الموارد البشرية",
      receiverEn: "Karim Abdelrahman — HR Manager",
      verified: true,
      postedAt: "2026-12-15"
    },
    {
      id: "JOB-5012",
      factoryAr: "مصنع النيل الأزرق للصناعات الغذائية",
      factoryEn: "Blue Nile Food Industries",
      govId: "sohag",
      zoneId: "tahta",
      roleId: "food_proc",
      count: 12,
      salary: 6200,
      salaryType: "monthly",
      shiftId: "rotating",
      hours: "8 ساعات — ورديتين متبادلتين",
      transport: true,
      insurance: false,
      experienceId: "entry",
      skillsAr: ["تعبئة مواد غذائية", "اشتراطات سلامة الغذاء", "نظافة خط الإنتاج"],
      skillsEn: ["Food packing", "Food safety rules", "Line sanitation"],
      reason: "season",
      startDate: "2026-12-22",
      interviewAddress: "طهطا — طريق سوهاج الزراعي، المنطقة الصناعية الصغيرة، بلوك 27",
      receiverAr: "أ. هدى مصطفى — مسؤولة التعيين",
      receiverEn: "Hoda Mostafa — Hiring Officer",
      verified: true,
      postedAt: "2026-12-16"
    },
    {
      id: "JOB-5013",
      factoryAr: "مصنع أخميم للبلاستيك والتغليف",
      factoryEn: "Akhmim Plastics & Packaging",
      govId: "sohag",
      zoneId: "akhmim",
      roleId: "packaging",
      count: 9,
      salary: 480,
      salaryType: "daily",
      shiftId: "evening",
      hours: "8 ساعات — وردية مسائية",
      transport: true,
      insurance: true,
      experienceId: "entry",
      skillsAr: ["تغليف وترتيب بالتات", "ملصقات باركود", "فرز المنتجات التالفة"],
      skillsEn: ["Packing & palletizing", "Barcode labels", "Sorting defective units"],
      reason: "season",
      startDate: "2026-12-20",
      interviewAddress: "أخميم — المنطقة الصناعية، قطعة 88، بوابة 1",
      receiverAr: "م. طارق سليم — مدير الإنتاج",
      receiverEn: "Tarek Selim — Production Manager",
      verified: true,
      postedAt: "2026-12-17"
    },
    {
      id: "JOB-5014",
      factoryAr: "مصنع الوفاء للصناعات الهندسية",
      factoryEn: "El-Wafa Engineering Industries",
      govId: "sohag",
      zoneId: "sohag_city",
      roleId: "maintenance",
      count: 2,
      salary: 11500,
      salaryType: "monthly",
      shiftId: "full_immediate",
      hours: "8 ساعات — تفرغ كامل",
      transport: false,
      insurance: true,
      experienceId: "senior",
      skillsAr: ["صيانة ماكينات حقن", "لوحات تحكم كهربائية", "صيانة وقائية"],
      skillsEn: ["Injection machine maintenance", "Control panels", "Preventive maintenance"],
      reason: "expand",
      startDate: "2027-01-04",
      interviewAddress: "سوهاج — المنطقة الصناعية، شارع المنشآت، قطعة 21",
      receiverAr: "أ. سامي فؤاد — مدير المنشأة",
      receiverEn: "Sami Fouad — Plant Manager",
      verified: true,
      postedAt: "2026-12-14"
    },
    {
      id: "JOB-5015",
      factoryAr: "مصنع الصفا للكرتون والتغليف",
      factoryEn: "El-Safa Carton & Packaging",
      govId: "sohag",
      zoneId: "el_maragha",
      roleId: "packaging",
      count: 15,
      salary: 7000,
      salaryType: "monthly",
      shiftId: "morning",
      hours: "8 ساعات + إضافي اختياري",
      transport: true,
      insurance: true,
      experienceId: "entry",
      skillsAr: ["تغليف وترتيب بالتات", "ملصقات باركود"],
      skillsEn: ["Packing & palletizing", "Barcode labels"],
      reason: "replace",
      startDate: "2026-12-26",
      interviewAddress: "المراغة — طريق سوهاج/أسيوط، منشأة 6",
      receiverAr: "أ. منى صابر — مسؤول التوظيف",
      receiverEn: "Mona Saber — Recruitment Officer",
      verified: true,
      postedAt: "2026-12-17"
    },
    {
      id: "JOB-5016",
      factoryAr: "ورشة جرجا للأثاث المعدني",
      factoryEn: "Girga Metal Furniture Workshop",
      govId: "sohag",
      zoneId: "girga",
      roleId: "welder",
      count: 4,
      salary: 9500,
      salaryType: "monthly",
      shiftId: "morning",
      hours: "8 ساعات — وردية واحدة",
      transport: true,
      insurance: true,
      experienceId: "mid",
      skillsAr: ["لحام CO2", "قراءة رسومات فنية", "سلامة اللحام"],
      skillsEn: ["CO2 welding", "Reading technical drawings", "Welding safety"],
      reason: "new_line",
      startDate: "2026-12-30",
      interviewAddress: "جرجا — المنطقة الصناعية، قطعة 33",
      receiverAr: "م. أشرف كامل — مدير الإنتاج",
      receiverEn: "Ashraf Kamel — Production Manager",
      verified: false,
      postedAt: "2026-12-16"
    }
  ],

  /* ---------------------------------------------------------------- *
   * Training & qualification programs
   * ---------------------------------------------------------------- */
  trainingPrograms: [
    {
      id: "TR-01",
      arTitle: "أساسيات تشغيل خطوط الإنتاج",
      enTitle: "Production Line Operations Basics",
      arDesc: "تدريب عملي على بدء وتشغيل وإيقاف الخط، قراءة العدادات، والتعامل مع الأعطال البسيطة.",
      enDesc: "Hands-on line start/stop, counter reading and simple fault handling.",
      weeks: 3,
      levelAr: "مبتدئ", levelEn: "Beginner",
      seats: 40,
      arCert: "شهادة تشغيل خطوط إنتاج — موثقة من المنصة",
      enCert: "Production Line Operations Certificate — platform verified"
    },
    {
      id: "TR-02",
      arTitle: "سلامة الغذاء والتعبئة الصحية",
      enTitle: "Food Safety & Hygienic Packing",
      arDesc: "اشتراطات HACCP الأساسية، نظافة الخط، والتوثيق اليومي لمنشآت الأغذية.",
      enDesc: "Basic HACCP requirements, line sanitation and daily documentation.",
      weeks: 2,
      levelAr: "مبتدئ", levelEn: "Beginner",
      seats: 60,
      arCert: "شهادة سلامة غذاء — موثقة من المنصة",
      enCert: "Food Safety Certificate — platform verified"
    },
    {
      id: "TR-03",
      arTitle: "صيانة كهربائية وميكانيكية وقائية",
      enTitle: "Preventive Electrical & Mechanical Maintenance",
      arDesc: "قراءة لوحات التحكم، قياس المحركات 3 فاز، وخطة الصيانة الوقائية الأسبوعية.",
      enDesc: "Control panel reading, 3-phase motor measurement, weekly preventive plan.",
      weeks: 5,
      levelAr: "متوسط", levelEn: "Intermediate",
      seats: 25,
      arCert: "شهادة صيانة صناعية — موثقة من المنصة",
      enCert: "Industrial Maintenance Certificate — platform verified"
    },
    {
      id: "TR-04",
      arTitle: "خياطة صناعية متقدمة",
      enTitle: "Advanced Industrial Sewing",
      arDesc: "ماكينات الأوفرلوك والسنجر، جودة الحياكة، وسرعة الإنتاج في خطوط الملابس.",
      enDesc: "Overlock and single-needle machines, stitch quality and line speed.",
      weeks: 4,
      levelAr: "متوسط", levelEn: "Intermediate",
      seats: 35,
      arCert: "شهادة خياطة صناعية — موثقة من المنصة",
      enCert: "Industrial Sewing Certificate — platform verified"
    }
  ],

  /* ---------------------------------------------------------------- *
   * Accessibility (ذوو الهمم) supported roles
   * ---------------------------------------------------------------- */
  accessibilityRoles: [
    { ar: "تجميع وتغليف خفيف من مقعد ثابت", en: "Seated light assembly & packing", arNeed: "إمكانية العمل من مقعد — بدون حمل أوزان", enNeed: "Seated work, no heavy lifting" },
    { ar: "مراجعة جودة بصرية وفرز عينات", en: "Visual QC & sample sorting", arNeed: "قوة نظر جيدة — مكان هادئ", enNeed: "Good eyesight, quiet workstation" },
    { ar: "إدخال بيانات ومخازن على الحاسب", en: "Data entry & inventory on PC", arNeed: "استخدام حاسب — سمع كافٍ للتواصل", enNeed: "PC literacy, adequate hearing" },
    { ar: "تشغيل ماكينات بضوابط صوتية/لمسية", en: "Machine operation with adaptive controls", arNeed: "تدريب مسبق على الضوابط المعدلة", enNeed: "Prior training on adapted controls" }
  ],

  /* ---------------------------------------------------------------- *
   * Labour exchange (تبادل العمالة) sample listings
   * ---------------------------------------------------------------- */
  exchangeListings: [
    {
      id: "EX-301",
      factoryAr: "مصنع سوهاج للصناعات الهندسية والتعبئة",
      factoryEn: "Sohag Engineering & Packaging Industries",
      zoneId: "sohag_city",
      roleId: "packaging",
      surplus: 8,
      arPeriod: "فائض مؤقت — 3 أسابيع (حتى 5 يناير)",
      enPeriod: "Temporary surplus — 3 weeks (until Jan 5)",
      arNote: "توقف خط تعبئة للصيانة، والعمالة جاهزة للعمل في خطوط مشابهة في نفس المركز.",
      enNote: "A packing line is down for maintenance; workers are ready for similar lines in the same markaz.",
      verified: true
    },
    {
      id: "EX-302",
      factoryAr: "مصنع النيل الأزرق للصناعات الغذائية",
      factoryEn: "Blue Nile Food Industries",
      zoneId: "tahta",
      roleId: "food_proc",
      surplus: 14,
      arPeriod: "فائض موسمي — شهر",
      enPeriod: "Seasonal surplus — one month",
      arNote: "انتهاء موسم الأوردرات الكبير، متاح موظفين تعبئة غذائية بخبرة لجهات أخرى في سوهاج.",
      enNote: "Large order season ended; experienced food-packing workers available to other plants in Sohag.",
      verified: true
    },
    {
      id: "EX-303",
      factoryAr: "مصنع الصفا للكرتون والتغليف",
      factoryEn: "El-Safa Carton & Packaging",
      zoneId: "el_maragha",
      roleId: "prod_operator",
      surplus: 5,
      arPeriod: "فائض مؤقت — 10 أيام",
      enPeriod: "Temporary surplus — 10 days",
      arNote: "إيقاف خط كرتون مؤقتاً لصيانة دورية.",
      enNote: "Carton line paused for scheduled maintenance.",
      verified: false
    }
  ],

  /* ---------------------------------------------------------------- *
   * Startup projects (verified) sample data
   * ---------------------------------------------------------------- */
  startups: [
    {
      id: "ST-11",
      arTitle: "ورشة الأمل للتصنيع الغذائي المنزلي",
      enTitle: "Al-Amal Home Food Manufacturing",
      ownerAr: "أ. سلمى عبد الله",
      ownerEn: "Salma Abdallah",
      zoneId: "girga",
      arScope: "تصنيع مربات ومخللات بترخيص مؤقت — 4 موظفين",
      enScope: "Jams and pickles with temporary license — 4 workers",
      idVerified: true,
      locationVerified: true,
      openings: 2
    },
    {
      id: "ST-12",
      arTitle: "مشروع نسيج صغير — 6 ماكينات",
      enTitle: "Small Textile Unit — 6 Looms",
      ownerAr: "أ. مؤمن رشاد",
      ownerEn: "Mo'men Rashad",
      zoneId: "el_balyana",
      arScope: "غزل ونسيج بسيط — 6 موظفين",
      enScope: "Basic spinning & weaving — 6 workers",
      idVerified: true,
      locationVerified: false,
      openings: 3
    },
    {
      id: "ST-13",
      arTitle: "مشغل تعبئة وتغليف للمشروعات الصغيرة",
      enTitle: "Small Project Packing Workshop",
      ownerAr: "أ. نورا حسن",
      ownerEn: "Noura Hassan",
      zoneId: "sohag_city",
      arScope: "تعبئة منتجات لمشروعات ناشئة — 5 موظفين",
      enScope: "Packing for small brands — 5 workers",
      idVerified: true,
      locationVerified: true,
      openings: 5
    }
  ],


  skillTasks: {
    prod_operator: { ar: ["بدء وإيقاف خط الإنتاج بأمان", "ضبط سرعة السير", "قراءة عدادات الجودة", "تنظيف المحطة قبل الوردية"], en: ["Start/stop the line safely", "Adjust conveyor speed", "Read quality counters", "Clean the station before the shift"] },
    packaging: { ar: ["تغليف وترتيب البالتات", "لصق ملصقات الباركود", "فرز المنتجات التالفة"], en: ["Pack and palletize", "Apply barcode labels", "Sort defective units"] },
    forklift: { ar: ["قيادة كلارك كهربائي برخصة", "تحميل وتنزيل البالتات", "جرد المخزن"], en: ["Drive an electric forklift with licence", "Load and unload pallets", "Stock counting"] },
    maintenance: { ar: ["صيانة وقائية أسبوعية", "قياس محركات 3 فاز", "قراءة لوحات التحكم"], en: ["Weekly preventive maintenance", "Measure 3-phase motors", "Read control panels"] },
    qc_tech: { ar: ["سحب عينات عشوائية", "قياس أبعاد المنتج", "تسجيل تقارير العيوب"], en: ["Random sampling", "Measure product dimensions", "Log defect reports"] },
    welder: { ar: ["لحام CO2 وTIG", "قراءة الرسومات الفنية", "تطبيق اشتراطات السلامة"], en: ["CO2 and TIG welding", "Read technical drawings", "Apply safety rules"] },
    machines_tech: { ar: ["ضبط الماكينة وتغيير القوالب", "تشخيص الأعطال الميكانيكية", "متابعة معدل الإنتاج"], en: ["Machine setup and die change", "Diagnose mechanical faults", "Track output rate"] },
    sewing: { ar: ["تشغيل ماكينة أوفرلوك", "قراءة الباترون", "فحص جودة الحياكة"], en: ["Operate overlock machine", "Read patterns", "Check stitch quality"] },
    cnc: { ar: ["تشغيل ماكينة CNC", "قراءة أكواد البرنامج", "قياس الأبعاد بالقدمات"], en: ["Operate CNC machine", "Read program codes", "Measure with calipers"] },
    food_proc: { ar: ["تعبئة مواد غذائية", "اشتراطات سلامة الغذاء", "نظافة خط الإنتاج"], en: ["Food packing", "Food safety requirements", "Line sanitation"] },
    electrical: { ar: ["توصيل لوحات التحكم", "قياس الجهد والتيار", "عزل الأسلاك بأمان"], en: ["Wire control panels", "Measure voltage and current", "Safe cable insulation"] },
    textile_ops: { ar: ["تشغيل ماكينات الغزل", "متابعة جودة الخيط", "ربط الخيوط المقطوعة"], en: ["Operate spinning machines", "Monitor yarn quality", "Tie broken yarns"] }
  },

  supportCategories: [
    { id: "account", ar: "مشكلة في الحساب أو التحقق", en: "Account or verification issue" },
    { id: "application", ar: "شكوى على إعلان وظيفة أو منشأة", en: "Complaint about a job post or factory" },
    { id: "payment", ar: "مشكلة في الاشتراك أو الدفع", en: "Subscription or payment issue" },
    { id: "technical", ar: "عطل تقني في المنصة", en: "Technical platform issue" },
    { id: "other", ar: "استفسار آخر", en: "Other inquiry" }
  ]
};
