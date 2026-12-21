/* أسماء الحقول والقيم العربية في لوحة الإدارة. أي id مش موجود هنا ميظهرش خالص. */
window.FA_LABELS = (function () {
  var L = {"roles":[["prod_operator","مشغل خط إنتاج"],["packaging","موظف تعبئة وتغليف"],["forklift","سائق كلارك / مخازن"],["maintenance","فني صيانة ميكانيكية وكهربائية"],["qc_tech","فني مراقبة جودة"],["welder","فني لحام وخراطة معادن"],["shop_sales","بائع في محل"],["restaurant","موظف مطعم أو كافيه"],["clinic_asst","مساعد في عيادة أو صيدلية"],["driver","سواق توصيل"],["warehouse_keeper","أمين مخزن"],["cleaner","موظف نظافة"],["security_guard","أمن وبواب"],["tailor","خياط"],["carpenter","نجار"],["plumber","سباك"],["house_electrician","كهربائي"],["farm_worker","موظف زراعة"],["loader","موظف تحميل وتنزيل"],["machines_tech","فني ماكينات وخطوط إنتاج"],["sewing","خياطة وتشغيل ماكينات ملابس"],["cnc","خراطة وتشغيل CNC"],["food_proc","تصنيع غذائي وتعبئة مواد غذائية"],["electrical","فني كهرباء لوحات وتحكم"],["textile_ops","موظف غزل ونسيج"]],"zones":[["sohag_city","سوهاج (المدينة)"],["akhmim","أخميم"],["girga","جرجا"],["tahta","طهطا"],["tama","طما"],["el_mansha","المنشاة"],["el_balyana","البلينا"],["el_maragha","المراغة"],["saqultah","ساقلته"],["juhayna","جهينة"],["dar_elsalam","دار السلام"],["el_osairat","العسيرات"]],"shifts":[["morning","وردية صباحية (8 ص - 4 م)"],["evening","وردية مسائية (4 م - 12 ص)"],["rotating","ورديات متغيرة"],["full_immediate","تفرغ كامل وفوري"]],"availability":[["immediate","متاح فوراً"],["week","متاح خلال أسبوع"],["specific_shift","أبحث عن وردية محددة"]],"govs":[["sohag","سوهاج"]],"salaryTypes":[["monthly","راتب شهري"],["daily","يومية"],["piece","بالقطعة"]],"military":[["exempt","معافى"],["completed","أدى الخدمة"],["postponed","مؤجل"],["not_applicable","لا ينطبق"]],"leave":[["salary","تدني الراتب"],["distance","بُعد المسافة والانتقالات"],["closing","إغلاق المنشأة أو تقليص العمالة"],["shift","عدم تناسب الوردية"],["health","ظروف صحية"],["better","فرصة أفضل"]],"need":[["new_line","خط إنتاج جديد"],["season","موسم ضغط وتشغيل مكثف"],["replace","تعويض عمالة مستقيلة"],["expand","توسع في الطاقة الإنتاجية"]],"workTypes":[["factory","شغل في منشأة"],["daily","شغل باليومية"],["student","شغل وأنا طالب"],["disability","شغل يناسب إعاقتي"],["any","أي شغل متاح"]],"facilityTypes":[["factory","مصنع"],["workshop","ورشة"],["shop","محل"],["restaurant","مطعم أو كافيه"],["clinic","عيادة أو صيدلية"],["farm","مزرعة"],["company","شركة"],["other","حاجة تانية"]],"status":[["pending","قيد المراجعة"],["approved","مقبول"],["rejected","مرفوض"],["matching","مطابقة جارية"],["open","مفتوح"],["held","موقوف للمراجعة"],["completed","خلص"]]};
  var FIELD = {"nameAr":"الاسم","name":"الاسم","nationalId":"الرقم القومي","phone":"الموبايل","officerPhone":"الموبايل","zoneId":"المركز","markaz":"المركز","city":"القرية أو أقرب علامة","roleId":"الصنعة","roleText":"الصنعة","experienceYears":"الخبرة","workType":"نوع الشغل المطلوب","availability":"الجاهزية","shiftId":"الوردية","facilityType":"نوع المنشأة","facilityTypeOther":"نوع المنشأة","activityAr":"النشاط","registryNo":"السجل التجاري","taxNo":"البطاقة الضريبية","address":"العنوان","neededCount":"عدد العمال المطلوبين","expectedSalary":"الراتب المتوقع","salaryType":"نوع الأجر","skills":"المهارات","skillsAr":"المهارات","experienceId":"مستوى الخبرة","govId":"المحافظة","status":"الحالة","reviewNote":"ملاحظة المراجعة","rejectReason":"سبب الرفض","createdAt":"تاريخ الإنشاء","startDate":"تاريخ البدء","hours":"ساعات العمل","transport":"المواصلات","insurance":"التأمين","notesAr":"ملاحظات","titleAr":"الطلب","role":"الصنعة","email":"الإيميل","age":"السن","gender":"النوع","birthDate":"تاريخ الميلاد","daysPerWeek":"أيام الأسبوع","studyTime":"وقت الدراسة","comfortNote":"ملاحظة","reviewed":"اتُراجع","sameAsCard":"ساكن في عنوان البطاقة"};
  var MAP = {roleId:L.roles,role:L.roles,zoneId:L.zones,markaz:L.zones,shiftId:L.shifts,availability:L.availability,workType:L.workTypes,facilityType:L.facilityTypes,experienceId:L.experience,govId:L.govs,salaryType:L.salaryTypes,status:L.status};
  function find(list, id) {
    if (id === undefined || id === null || id === "") return "";
    for (var i = 0; i < list.length; i++) if (list[i][0] === String(id)) return list[i][1];
    return "";
  }
  return {
    field: function (k) { return FIELD[k] || ""; },
    value: function (k, v) {
      if (v === undefined || v === null || v === "") return "";
      var m = MAP[k];
      if (m) { var hit = find(m, v); return hit || (String(v).length > 24 ? "" : ""); }
      if (typeof v === "string" && /^[a-z0-9_]+$/i.test(v) && v.length < 26) return "";
      return String(v);
    },
    label: function (list, id) { return find(L[list] || [], id); },
    zone: function (id) { return find(L.zones, id); },
    role: function (id) { return find(L.roles, id); },
    shift: function (id) { return find(L.shifts, id); },
    availability: function (id) { return find(L.availability, id); },
    facilityType: function (id) { return find(L.facilityTypes, id); },
    workType: function (id) { return find(L.workTypes, id); }
  };
})();
