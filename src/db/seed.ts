import "dotenv/config";
import bcrypt from "bcryptjs";
import { db, pool } from "./index";
import {
  adminUsers,
  siteProfile,
  biographySections,
  educations,
  teachers,
  religiousServices,
  achievements,
  books,
  speeches,
  galleryItems,
  mediaAssets,
  seoMetadata,
  activityLogs,
} from "./schema";

async function seed() {
  console.log("Seeding database with verified scholarly records...");

  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@gmail.com";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD;
  if (!adminPassword) {
    throw new Error("Set ADMIN_DEFAULT_PASSWORD in .env before running seed.");
  }
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const [admin] = await db
    .insert(adminUsers)
    .values({
      email: adminEmail.toLowerCase(),
      name: "Administrator",
      passwordHash,
      role: "super_admin",
    })
    .onConflictDoNothing({ target: adminUsers.email })
    .returning();

  await db
    .insert(siteProfile)
    .values({
      id: 1,
      fullNameEn: "Mufti Muhammad Sanaullah Khan Sanaul Quadri",
      fullNameUr: "مفتی محمد ثناء اللہ خان ثناء القادری",
      fullNameHi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी",
      honorificTitles: [
        {
          en: "Misbah-e-Millat",
          ur: "مصباحِ ملت",
          hi: "मिस्बाह-ए-मिल्लत",
        },
        {
          en: "Mufti-Azam-e-Bihar",
          ur: "مفتیِ اعظم بہار",
          hi: "मुफ़्ती-ए-आज़म-ए-बिहार",
          note_en: "Conferred in 2018",
          note_ur: "۲۰۱۸ء",
          note_hi: "२०१८",
        },
        {
          en: "Mohakkik-e-Asar",
          ur: "محققِ عصر",
          hi: "मुहक़्क़िक़-ए-असर",
        },
        {
          en: "Peer-e-Tariqat",
          ur: "پیرِ طریقت",
          hi: "पीर-ए-तरीक़त",
        },
        {
          en: "Rahbar-e-Rahe-Shariyat",
          ur: "رہبرِ راہِ شریعت",
          hi: "रहबर-ए-राह-ए-शरीयत",
        },
      ],
      heroSubtitleEn:
        "Islamic jurist and spiritual guide from Sitamarhi, Bihar — serving the community with Fatwa counsel since 1982.",
      heroSubtitleUr:
        "سیتامڑھی، بہار کے معروف فقیہ اور روحانی پیشوا — ۱۹۸۲ء سے فتاویٰ اور دینی رہنمائی کی خدمات انجام دے رہے ہیں۔",
      heroSubtitleHi:
        "सीतामढ़ी, बिहार के प्रतिष्ठित इस्लामी न्यायविद और आध्यात्मिक मार्गदर्शक — १९८२ से फ़तवा और धार्मिक मार्गदर्शन प्रदान कर रहे हैं।",
      shortIntroEn:
        "Mufti Muhammad Sanaullah Khan Sanaul Quadri (MD Sanaullah Khan Sanaul Quadri) holds a B.A. in History from Delhi University along with Aalim and Mufti qualifications. He has issued authoritative Fatwas since 1982 and was conferred the title of Mufti-Azam-e-Bihar in 2018.",
      shortIntroUr:
        "مفتی محمد ثناء اللہ خان ثناء القادری نے دہلی یونیورسٹی سے بی اے (تاریخ) کے ساتھ عالم اور مفتی کی اسناد حاصل کیں۔ آپ ۱۹۸۲ء سے مسلسل فتاویٰ کی خدمات انجام دے رہے ہیں اور ۲۰۱۸ء میں آپ کو «مفتیِ اعظم بہار» کے لقب سے نوازا گیا۔",
      shortIntroHi:
        "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी (एमडी सनाउल्लाह ख़ान सनाउल क़ादरी) ने दिल्ली विश्वविद्यालय से बी.ए. (इतिहास) के साथ आलिम और मुफ़्ती की उपाधियाँ प्राप्त कीं। वे १९८२ से निरंतर फ़तवा सेवाएँ दे रहे हैं और २०१८ में उन्हें 'मुफ़्ती-ए-आज़म-ए-बिहार' की उपाधि से सम्मानित किया गया।",
      portraitUrl: "/media/profile.webp",
      phones: ["9031887361", "9006464004"],
      email: "",
      officeAddressEn: "Azad Chowk, Sursand Road, Sitamarhi, Bihar",
      officeAddressUr: "آزاد چوک، سرسنڈ روڈ، سیتامڑھی، بہار",
      officeAddressHi: "आज़ाद चौक, सुरसंड रोड, सीतामढ़ी, बिहार",
      villageAddressEn:
        "Marpa, Post Pipra Dadan, Via Bhutahi, Block Sonbarsa, Sitamarhi, Bihar",
      villageAddressUr:
        "مرپا، پوسٹ پپرا دادن، وایا بھٹہی، بلاک سونبرسا، سیتامڑھی، بہار",
      villageAddressHi:
        "मरपा, पोस्ट पिपरा दादन, वाया भुटही, प्रखंड सोनबरसा, सीतामढ़ी, बिहार",
      officeHoursEn: "Contact by telephone during office hours.",
      officeHoursUr: "دفتری اوقات میں فون کے ذریعے رابطہ کیا جا سکتا ہے۔",
      officeHoursHi: "कार्यालय समय में दूरभाष द्वारा संपर्क किया जा सकता है।",
      mapEmbedUrl: "",
    })
    .onConflictDoNothing({ target: siteProfile.id });

  const now = new Date();

  await db
    .insert(biographySections)
    .values([
      {
        slug: "scholarly-overview",
        titleEn: "Scholarly Life & Service",
        titleUr: "علمی زندگی اور دینی خدمات",
        titleHi: "विद्वत् जीवन एवं धार्मिक सेवाएँ",
        periodLabel: "1982 – Present",
        contentEn:
          "<p><strong>MD Sanaullah Khan Sanaul Quadri</strong>, known as <strong>Mufti Muhammad Sanaullah Khan Sanaul Quadri</strong>, is a senior Islamic jurist and spiritual guide based in Sitamarhi, Bihar.</p><p>He earned his <strong>B.A. (History)</strong> from <strong>Delhi University</strong> alongside formal seminary credentials as an <strong>Aalim</strong> and <strong>Mufti</strong>. His respected teachers include Master Mohammad Zainul Abedin (Pupri), Maulvi Dildar Hussain (Marpa), and Hazrat Allama Maulana Mufti Mohammad Sulman Sahab Bathwi (Sitamarhi).</p><p>Since <strong>1982</strong>, he has served the community through Fatwa issuance and religious counsel, and in <strong>2018</strong> he was honoured with the title of <strong>Mufti-Azam-e-Bihar</strong>.</p>",
        contentUr:
          "<p dir=\"rtl\"><strong>مفتی محمد ثناء اللہ خان ثناء القادری</strong> سیتامڑھی، بہار کے معروف فقیہ اور روحانی رہنما ہیں۔</p><p dir=\"rtl\">آپ نے <strong>دہلی یونیورسٹی</strong> سے <strong>بی اے (تاریخ)</strong> کی ڈگری حاصل کی اور دینی علوم میں <strong>عالم</strong> و <strong>مفتی</strong> کی اسناد مکمل کیں۔ آپ کے اساتذہ میں ماسٹر محمد زین العابدین (پپری)، مولوی دلدار حسین (مرپا) اور حضرت علامہ مولانا مفتی محمد سلمان صاحب بٹھوی (سیتامڑھی) شامل ہیں۔</p><p dir=\"rtl\">آپ <strong>۱۹۸۲ء</strong> سے مسلسل فتاویٰ اور شرعی رہنمائی کی خدمات انجام دے رہے ہیں اور <strong>۲۰۱۸ء</strong> میں آپ کو <strong>مفتیِ اعظم بہار</strong> کے لقب سے نوازا گیا۔</p>",
        contentHi:
          "<p><strong>मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी</strong> (एमडी सनाउल्लाह ख़ान सनाउल क़ादरी) सीतामढ़ी, बिहार के प्रतिष्ठित इस्लामी न्यायविद और आध्यात्मिक मार्गदर्शक हैं।</p><p>आपने <strong>दिल्ली विश्वविद्यालय</strong> से <strong>बी.ए. (इतिहास)</strong> की उपाधि के साथ <strong>आलिम</strong> और <strong>मुफ़्ती</strong> की योग्यता प्राप्त की। आपके प्रमुख शिक्षकों में मास्टर मुहम्मद ज़ैनुल आबेदीन (पुपरी), मौलवी दिलदार हुसैन (मरपा), और हज़रत अल्लामा मौलाना मुफ़्ती मुहम्मद सुलमान साहब बठवी (सीतामढ़ी) शामिल हैं।</p><p>आप <strong>१९८२</strong> से निरंतर फ़तवा सेवाएँ प्रदान कर रहे हैं और <strong>२०१८</strong> में आपको <strong>मुफ़्ती-ए-आज़म-ए-बिहार</strong> की उपाधि से सम्मानित किया गया।</p>",
        imageUrl: "/media/ceremony-p1.webp",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: biographySections.slug });

  await db
    .insert(educations)
    .values([
      {
        slug: "ba-history-delhi-university",
        degreeEn: "B.A. (History)",
        degreeUr: "بی اے (تاریخ)",
        degreeHi: "बी.ए. (इतिहास)",
        institutionEn: "Delhi University",
        institutionUr: "دہلی یونیورسٹی",
        institutionHi: "दिल्ली विश्वविद्यालय",
        locationEn: "Delhi",
        locationUr: "دہلی",
        locationHi: "दिल्ली",
        period: "",
        descriptionEn: "<p>Bachelor of Arts in History, Delhi University.</p>",
        descriptionUr: "<p dir=\"rtl\">دہلی یونیورسٹی سے تاریخ میں بی اے کی سند۔</p>",
        descriptionHi: "<p>दिल्ली विश्वविद्यालय से इतिहास में बी.ए. की उपाधि।</p>",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "aalim-qualification",
        degreeEn: "Aalim",
        degreeUr: "عالم",
        degreeHi: "आलिम",
        institutionEn: "Islamic Studies",
        institutionUr: "علومِ اسلامیہ",
        institutionHi: "इस्लामी अध्ययन",
        locationEn: "",
        locationUr: "",
        locationHi: "",
        period: "",
        descriptionEn: "<p>Formal Aalim qualification in Islamic sciences.</p>",
        descriptionUr: "<p dir=\"rtl\">علومِ اسلامیہ میں عالمیت کی سند۔</p>",
        descriptionHi: "<p>इस्लामी विज्ञान में आलिम की उपाधि।</p>",
        sortOrder: 2,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "mufti-qualification",
        degreeEn: "Mufti",
        degreeUr: "مفتی",
        degreeHi: "मुफ़्ती",
        institutionEn: "Islamic Jurisprudence & Ifta",
        institutionUr: "فقہ و افتاء",
        institutionHi: "इस्लामी न्यायशास्त्र एवं इफ़्ता",
        locationEn: "",
        locationUr: "",
        locationHi: "",
        period: "",
        descriptionEn:
          "<p>Specialization in Islamic jurisprudence authorizing Fatwa issuance.</p>",
        descriptionUr: "<p dir=\"rtl\">فقہ و افتاء میں تخصص اور اجازتِ افتاء۔</p>",
        descriptionHi: "<p>फ़िक़्ह एवं इफ़्ता में विशेषज्ञता और फ़तवा जारी करने की योग्यता।</p>",
        sortOrder: 3,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: educations.slug });

  await db
    .insert(teachers)
    .values([
      {
        slug: "master-mohammad-zainul-abedin-pupri",
        nameEn: "Master Mohammad Zainul Abedin",
        nameUr: "ماسٹر محمد زین العابدین",
        nameHi: "मास्टर मुहम्मद ज़ैनुल आबेदीन",
        titleEn: "Teacher",
        titleUr: "استادِ محترم",
        titleHi: "शिक्षक",
        institutionEn: "",
        institutionUr: "",
        institutionHi: "",
        locationEn: "Pupri",
        locationUr: "پپری",
        locationHi: "पुपरी",
        bioEn: "<p>Early teacher of Mufti Sahab in Pupri.</p>",
        bioUr: "<p dir=\"rtl\">پپری میں مفتی صاحب کے ابتدائی استاد۔</p>",
        bioHi: "<p>पुपरी में मुफ़्ती साहब के प्रारंभिक शिक्षक।</p>",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "maulvi-dildar-hussain-marpa",
        nameEn: "Maulvi Dildar Hussain",
        nameUr: "مولوی دلدار حسین",
        nameHi: "मौलवी दिलदार हुसैन",
        titleEn: "Teacher",
        titleUr: "استادِ محترم",
        titleHi: "शिक्षक",
        institutionEn: "",
        institutionUr: "",
        institutionHi: "",
        locationEn: "Marpa",
        locationUr: "مرپا",
        locationHi: "मरपा",
        bioEn: "<p>Respected teacher of Mufti Sahab in Marpa.</p>",
        bioUr: "<p dir=\"rtl\">مرپا میں مفتی صاحب کے محترم استاد۔</p>",
        bioHi: "<p>मरपा में मुफ़्ती साहब के सम्मानित शिक्षक।</p>",
        sortOrder: 2,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "hazrat-allama-maulana-mufti-mohammad-sulman-sahab-bathwi",
        nameEn: "Hazrat Allama Maulana Mufti Mohammad Sulman Sahab Bathwi",
        nameUr: "حضرت علامہ مولانا مفتی محمد سلمان صاحب بٹھوی",
        nameHi: "हज़रत अल्लामा मौलाना मुफ़्ती मुहम्मद सुलमान साहब बठवी",
        titleEn: "Senior Scholar & Mentor",
        titleUr: "استادِ حدیث و فقہ",
        titleHi: "वरिष्ठ विद्वान एवं गुरु",
        institutionEn: "",
        institutionUr: "",
        institutionHi: "",
        locationEn: "Sitamarhi",
        locationUr: "سیتامڑھی",
        locationHi: "सीतामढ़ी",
        bioEn:
          "<p>Distinguished scholar and Mufti in Sitamarhi under whom Mufti Sahab studied.</p>",
        bioUr:
          "<p dir=\"rtl\">سیتامڑھی کے ممتاز عالمِ دین اور مفتی، جن سے مفتی صاحب نے علم حاصل کیا۔</p>",
        bioHi:
          "<p>सीतामढ़ी के प्रतिष्ठित विद्वान एवं मुफ़्ती, जिनके सान्निध्य में मुफ़्ती साहब ने अध्ययन किया।</p>",
        sortOrder: 3,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: teachers.slug });

  await db
    .insert(religiousServices)
    .values([
      {
        slug: "fatwa-services-since-1982",
        titleEn: "Fatwa & Legal Guidance Services",
        titleUr: "فتاویٰ اور شرعی رہنمائی کی خدمات",
        titleHi: "फ़तवा एवं शरई मार्गदर्शन सेवाएँ",
        periodLabel: "Since 1982",
        summaryEn:
          "Continuous Fatwa issuance and religious counsel for the community since 1982.",
        summaryUr: "۱۹۸۲ء سے مسلسل فتاویٰ اور شرعی رہنمائی کی خدمات۔",
        summaryHi: "१९८२ से निरंतर फ़तवा और धार्मिक मार्गदर्शन की सेवाएँ।",
        contentEn:
          "<p>Mufti Muhammad Sanaullah Khan Sanaul Quadri has been issuing Islamic legal verdicts (Fatwas) and offering religious counsel since <strong>1982</strong>.</p>",
        contentUr:
          "<p dir=\"rtl\">مفتی محمد ثناء اللہ خان ثناء القادری <strong>۱۹۸۲ء</strong> سے مسلسل فتاویٰ اور شرعی رہنمائی کی خدمات انجام دے رہے ہیں۔</p>",
        contentHi:
          "<p>मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी <strong>१९८२</strong> से निरंतर फ़तवा और धार्मिक मार्गदर्शन प्रदान कर रहे हैं।</p>",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "spiritual-guidance-peer-e-tariqat",
        titleEn: "Spiritual Guidance & Leadership",
        titleUr: "روحانی تربیت اور دینی قیادت",
        titleHi: "आध्यात्मिक मार्गदर्शन एवं नेतृत्व",
        periodLabel: "Ongoing",
        summaryEn:
          "Serving as Peer-e-Tariqat and Rahbar-e-Rahe-Shariyat for seekers and the wider community.",
        summaryUr:
          "پیرِ طریقت اور رہبرِ راہِ شریعت کی حیثیت سے دینی و روحانی رہنمائی۔",
        summaryHi:
          "पीर-ए-तरीक़त और रहबर-ए-राह-ए-शरीयत के रूप में आध्यात्मिक एवं धार्मिक मार्गदर्शन।",
        contentEn:
          "<p>Recognized as <strong>Peer-e-Tariqat</strong> and <strong>Rahbar-e-Rahe-Shariyat</strong>, offering spiritual mentorship rooted in Islamic tradition.</p>",
        contentUr:
          "<p dir=\"rtl\"><strong>پیرِ طریقت</strong> اور <strong>رہبرِ راہِ شریعت</strong> کی حیثیت سے دینی و روحانی اصلاح و رہنمائی۔</p>",
        contentHi:
          "<p><strong>पीर-ए-तरीक़त</strong> और <strong>रहबर-ए-राह-ए-शरीयत</strong> के रूप में आध्यात्मिक एवं धार्मिक मार्गदर्शन।</p>",
        sortOrder: 2,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: religiousServices.slug });

  await db
    .insert(achievements)
    .values([
      {
        slug: "mufti-azam-e-bihar-2018",
        titleEn: "Mufti-Azam-e-Bihar Award & Title",
        titleUr: "مفتیِ اعظم بہار ایوارڈ اور لقب",
        titleHi: "मुफ़्ती-ए-आज़म-ए-बिहार सम्मान एवं उपाधि",
        year: "2018",
        awardedByEn: "Scholarly & Community Recognition",
        awardedByUr: "اہلِ علم اور دینی حلقوں کی جانب سے اعزاز",
        awardedByHi: "विद्वानों एवं समुदाय द्वारा सम्मान",
        descriptionEn:
          "<p>Conferred the title and award of <strong>Mufti-Azam-e-Bihar</strong> in recognition of decades of juristic and religious service.</p>",
        descriptionUr:
          "<p dir=\"rtl\">طویل فقہی و دینی خدمات کے اعتراف میں <strong>مفتیِ اعظم بہار</strong> کے لقب اور ایوارڈ سے نوازا گیا۔</p>",
        descriptionHi:
          "<p>दीर्घकालिक न्यायिक एवं धार्मिक सेवाओं के सम्मान में <strong>मुफ़्ती-ए-आज़म-ए-बिहार</strong> की उपाधि और सम्मान प्रदान किया गया।</p>",
        documentUrl: "/media/award-1.webp",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "mufti-azam-e-bihar-citation",
        titleEn: "Official Citation of Honour",
        titleUr: "سپاس نامۂ عقیدت و اعترافِ خدمات",
        titleHi: "आधिकारिक प्रशस्ति पत्र",
        year: "2022",
        awardedByEn: "Raza Darul Qirat, Kachaur, Sitamarhi",
        awardedByUr: "رضا دارالقراءت کچور، سیتامڑھی، بہار",
        awardedByHi: "रज़ा दारुल क़िरात, कचौर, सीतामढ़ी",
        descriptionEn:
          "<p>Formal Sipas-Nama (citation of honour) presented alongside the Mufti-Azam-e-Bihar Award in Sitamarhi, Bihar.</p>",
        descriptionUr:
          "<p dir=\"rtl\">رضا دارالقراءت کچور، سیتامڑھی، بہار کی جانب سے پیش کردہ سپاس نامۂ عقیدت و اعترافِ خدمات۔</p>",
        descriptionHi:
          "<p>रज़ा दारुल क़िरात, कचौर, सीतामढ़ी, बिहार द्वारा मुफ़्ती-ए-आज़म-ए-बिहार सम्मान के साथ भेंट किया गया आधिकारिक प्रशस्ति पत्र।</p>",
        documentUrl: "/media/award-2.webp",
        sortOrder: 2,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "fatwa-service-milestone-1982",
        titleEn: "Fatwa Services Since 1982",
        titleUr: "۱۹۸۲ء سے فتاویٰ کی مسلسل خدمات",
        titleHi: "१९८२ से निरंतर फ़तवा सेवाएँ",
        year: "1982",
        awardedByEn: "Continuous Juristic Service",
        awardedByUr: "مسلسل فقہی و افتائی خدمت",
        awardedByHi: "निरंतर न्यायिक एवं धार्मिक सेवा",
        descriptionEn:
          "<p>Over four decades of continuous Fatwa issuance and Islamic legal guidance since 1982.</p>",
        descriptionUr:
          "<p dir=\"rtl\">۱۹۸۲ء سے فقہِ اسلامی اور افتاء کے میدان میں چار دہائیوں سے زائد کی مسلسل خدمات۔</p>",
        descriptionHi:
          "<p>१९८२ से इस्लामी न्यायशास्त्र और फ़तवा सेवाओं के क्षेत्र में चार दशकों से अधिक का निरंतर योगदान।</p>",
        documentUrl: "/media/ceremony-p1.webp",
        sortOrder: 3,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: achievements.slug });

  await db
    .insert(books)
    .values([
      {
        slug: "fatwa-mufti-aazam-bihar-jild-1",
        titleEn: "Fatwa Mufti Aazam Bihar (Volume 1)",
        titleUr: "فتاویٰ مفتی اعظم بہار (جلد اول)",
        titleHi: "फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १)",
        subtitleEn: "Collection of Islamic Legal Verdicts",
        subtitleUr: "فقہی فتاویٰ کا مجموعہ",
        subtitleHi: "इस्लामी न्यायिक निर्णयों का संग्रह",
        volume: "Jild No. 1",
        language: "Urdu / Arabic",
        publicationYear: "",
        publisher: "",
        summaryEn:
          "First compiled volume of Islamic legal verdicts authored by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
        summaryUr:
          "مفتی محمد ثناء اللہ خان ثناء القادری کے تحریر کردہ فتاویٰ کی پہلی جلد۔",
        summaryHi:
          "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा लिखित फ़तवों का प्रथम संकलन।",
        descriptionEn:
          "<p><strong>Fatwa Mufti Aazam Bihar, Jild No. 1</strong> compiles foundational Islamic legal verdicts issued by Mufti Muhammad Sanaullah Khan Sanaul Quadri.</p>",
        descriptionUr:
          "<p dir=\"rtl\"><strong>فتاویٰ مفتی اعظم بہار (جلد اول)</strong> حضرت مفتی محمد ثناء اللہ خان ثناء القادری کے تحریر کردہ فتاویٰ کا مستند مجموعہ ہے۔</p>",
        descriptionHi:
          "<p><strong>फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १)</strong> मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के फ़तवों का संकलित प्रथम भाग है।</p>",
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "anbarul-waju",
        titleEn: "Anbarul Waju",
        titleUr: "عنبر الوضو",
        titleHi: "अंबरुल वज़ू",
        subtitleEn: "Scholarly Treatise",
        subtitleUr: "علمی و فقہی تصنیف",
        subtitleHi: "धार्मिक एवं न्यायशास्त्रीय कृति",
        volume: "",
        language: "Urdu",
        publicationYear: "",
        publisher: "",
        summaryEn:
          "Published scholarly work by Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
        summaryUr: "مفتی محمد ثناء اللہ خان ثناء القادری کی مطبوعہ تصنیف۔",
        summaryHi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की प्रकाशित कृति।",
        descriptionEn:
          "<p><strong>Anbarul Waju</strong> is an authored work by Mufti Muhammad Sanaullah Khan Sanaul Quadri.</p>",
        descriptionUr:
          "<p dir=\"rtl\"><strong>عنبر الوضو</strong> حضرت مفتی محمد ثناء اللہ خان ثناء القادری کی علمی و فقہی تصنیف ہے۔</p>",
        descriptionHi:
          "<p><strong>अंबरुल वज़ू</strong> मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा रचित कृति है।</p>",
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: books.slug });

  await db
    .insert(speeches)
    .values([
      {
        slug: "featured-address-1",
        titleEn: "Scholarly Address — Mufti-Azam-e-Bihar",
        titleUr: "علمی و اصلاحی خطاب — مفتیِ اعظم بہار",
        titleHi: "विद्वत्तापूर्ण संबोधन — मुफ़्ती-ए-आज़म-ए-बिहार",
        occasionEn: "Public Gathering",
        occasionUr: "دینی و علمی اجتماع",
        occasionHi: "धार्मिक सभा",
        locationEn: "Bihar",
        locationUr: "بہار",
        locationHi: "बिहार",
        descriptionEn: "",
        descriptionUr: "",
        descriptionHi: "",
        videoUrl: "/media/vid-1.mp4",
        thumbnailUrl: "/media/vid-1-poster.webp",
        duration: "01:39",
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: speeches.slug });

  await db
    .insert(galleryItems)
    .values([
      {
        slug: "mufti-azam-e-bihar-award-ceremony",
        category: "recent_photo",
        titleEn: "Award Presentation Ceremony",
        titleUr: "تقریبِ اعزاز و ایوارڈ پیشکش",
        titleHi: "सम्मान समारोह एवं पुरस्कार भेंट",
        captionEn:
          "Presentation of the Mufti-Azam-e-Bihar award and official citation.",
        captionUr: "مفتیِ اعظم بہار ایوارڈ اور سپاس نامہ پیش کیے جانے کی تقریب۔",
        captionHi: "मुफ़्ती-ए-आज़म-ए-बिहार सम्मान और प्रशस्ति पत्र भेंट किए जाने का दृश्य।",
        year: "2022",
        location: "Sitamarhi, Bihar",
        imageUrl: "/media/ceremony-p1.webp",
        sortOrder: 1,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "mufti-azam-e-bihar-award-shield",
        category: "recent_photo",
        titleEn: "Mufti-Azam-e-Bihar Award Shield",
        titleUr: "مفتیِ اعظم بہار ایوارڈ شیلڈ",
        titleHi: "मुफ़्ती-ए-आज़म-ए-बिहार सम्मान स्मृति-चिह्न",
        captionEn:
          "Commemorative shield inscribed with Mufti Sahab's titles and name.",
        captionUr: "مفتی محمد ثناء اللہ خان کے نام سے مزین مفتیِ اعظم بہار ایوارڈ۔",
        captionHi: "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान के नाम अंकित सम्मान स्मृति-चिह्न।",
        year: "2022",
        location: "Sitamarhi, Bihar",
        imageUrl: "/media/award-1.webp",
        sortOrder: 2,
        status: "published",
        featured: true,
        publishedAt: now,
      },
      {
        slug: "mufti-azam-e-bihar-citation-certificate",
        category: "scanned_document",
        titleEn: "Citation Certificate (Sipas-Nama)",
        titleUr: "سپاس نامۂ عقیدت و اعترافِ خدمات",
        titleHi: "आधिकारिक प्रशस्ति पत्र (सिपास-नामा)",
        captionEn:
          "Framed citation presented by Raza Darul Qirat, Kachaur, Sitamarhi.",
        captionUr: "رضا دارالقراءت کچور، سیتامڑھی کی جانب سے پیش کردہ سپاس نامہ۔",
        captionHi: "रज़ा दारुल क़िरात, कचौर, सीतामढ़ी द्वारा भेंट किया गया प्रशस्ति पत्र।",
        year: "2022",
        location: "Sitamarhi, Bihar",
        imageUrl: "/media/award-2.webp",
        sortOrder: 3,
        status: "published",
        featured: true,
        publishedAt: now,
      },
    ])
    .onConflictDoNothing({ target: galleryItems.slug });

  const initialAssets = [
    {
      filename: "profile.webp",
      originalName: "profile.jpg",
      mimeType: "image/webp",
      sizeBytes: 349000,
      url: "/media/profile.webp",
      storageProvider: "local",
      category: "portrait" as const,
      altText: "Portrait of Mufti Muhammad Sanaullah Khan Sanaul Quadri",
    },
    {
      filename: "ceremony-p1.webp",
      originalName: "p1.png",
      mimeType: "image/webp",
      sizeBytes: 447000,
      url: "/media/ceremony-p1.webp",
      storageProvider: "local",
      category: "recent_photo" as const,
      altText: "Mufti-Azam-e-Bihar Award Presentation Ceremony",
    },
    {
      filename: "award-1.webp",
      originalName: "award-1.png",
      mimeType: "image/webp",
      sizeBytes: 382000,
      url: "/media/award-1.webp",
      storageProvider: "local",
      category: "recent_photo" as const,
      altText: "Mufti-Azam-e-Bihar Award Shield",
    },
    {
      filename: "award-2.webp",
      originalName: "award-2.png",
      mimeType: "image/webp",
      sizeBytes: 608000,
      url: "/media/award-2.webp",
      storageProvider: "local",
      category: "scanned_document" as const,
      altText: "Citation Certificate Sipas-Nama",
    },
    {
      filename: "vid-1.mp4",
      originalName: "vid-1.mp4",
      mimeType: "video/mp4",
      sizeBytes: 0,
      url: "/media/vid-1.mp4",
      storageProvider: "local",
      category: "video_link" as const,
      altText: "Featured Lecture Video",
    },
  ];

  const existingMedia = await db.select({ url: mediaAssets.url }).from(mediaAssets);
  const existingUrls = new Set(existingMedia.map((m) => m.url));
  const missingMedia = initialAssets.filter((a) => !existingUrls.has(a.url));
  if (missingMedia.length > 0) {
    await db.insert(mediaAssets).values(missingMedia);
  }

  const seoEntries = [
    {
      pageKey: "home",
      slug: "",
      metaTitleEn: "Mufti Sanaullah Khan — Mufti-Azam-e-Bihar | Official Site",
      metaTitleUr: "مفتی محمد ثناء اللہ خان — مفتیِ اعظم بہار | ویب سائٹ",
      metaTitleHi: "मुफ़्ती सनाउल्लाह ख़ान — मुफ़्ती-ए-आज़म-ए-बिहार",
      metaDescriptionEn:
        "Official archive of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar), Sitamarhi, Bihar: Fatwas since 1982, books & biography.",
      metaDescriptionUr:
        "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری (سیتامڑھی، بہار) کی سرکاری ویب سائٹ، ۱۹۸۲ء سے جاری فتاویٰ، کتب اور سوانح حیات کا مستند علمی آرکائیو۔",
      metaDescriptionHi:
        "सीतामढ़ी, बिहार के प्रमुख इस्लामी विद्वान मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी (मुफ़्ती-ए-आज़म-ए-बिहार) की आधिकारिक वेबसाइट, १९८२ से फ़तवे एवं पुस्तकें।",
    },
    {
      pageKey: "biography",
      slug: "biography",
      metaTitleEn: "Biography | Mufti Muhammad Sanaullah Khan, Bihar",
      metaTitleUr: "سوانح حیات | مفتی محمد ثناء اللہ خان، سیتامڑھی بہار",
      metaTitleHi: "जीवन परिचय | मुफ़्ती मुहम्मद सनाउल्लाह ख़ान, बिहार",
      metaDescriptionEn:
        "Verified biography, honorific titles, and scholarly legacy of Mufti Muhammad Sanaullah Khan Sanaul Quadri (Mufti-Azam-e-Bihar) of Sitamarhi, Bihar.",
      metaDescriptionUr:
        "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کی مستند سوانح حیات، القابات اور سیتامڑھی، بہار میں دینی و علمی خدمات کا جامع تعارف و تفصیل۔",
      metaDescriptionHi:
        "सीतामढ़ी, बिहार के मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी का प्रमाणित जीवन परिचय, उपाधियाँ एवं विद्वत्तापूर्ण विरासत।",
    },
    {
      pageKey: "education",
      slug: "education",
      metaTitleEn: "Education & Islamic Studies | Mufti Sanaullah Khan",
      metaTitleUr: "تعلیم و اسنادِ فضیلت | مفتی محمد ثناء اللہ خان، بہار",
      metaTitleHi: "शिक्षा व इस्लामी अध्ययन | मुफ़्ती सनाउल्लाह ख़ान",
      metaDescriptionEn:
        "Academic qualifications of Mufti Muhammad Sanaullah Khan: B.A. (History) from Delhi University, Aalim, and Mufti Islamic jurisprudence credentials.",
      metaDescriptionUr:
        "مفتی محمد ثناء اللہ خان ثناء القادری کی علمی و دینی اسناد: دہلی یونیورسٹی سے بی اے (ہسٹری)، عالم اور مفتی کی تکمیل اور فقہی تربیت کی تفصیل۔",
      metaDescriptionHi:
        "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की शैक्षणिक योग्यताएँ: दिल्ली विश्वविद्यालय से बी.ए. (इतिहास), आलिम और मुफ़्ती की उपाधियों का विवरण।",
    },
    {
      pageKey: "teachers",
      slug: "teachers",
      metaTitleEn: "Teachers & Institutions | Mufti Sanaullah Khan",
      metaTitleUr: "اساتذہ و علمی ادارے | مفتی محمد ثناء اللہ خان، بہار",
      metaTitleHi: "शिक्षक एवं संस्थान | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
      metaDescriptionEn:
        "Respected teachers of Mufti Muhammad Sanaullah Khan Sanaul Quadri in Pupri, Marpa, and Sitamarhi, Bihar, who shaped his Islamic scholarly training.",
      metaDescriptionUr:
        "پپری، مرپا اور سیتامڑھی بہار میں مفتی محمد ثناء اللہ خان ثناء القادری کے معزز اساتذہ کرام کا تذکرہ جن سے آپ نے علمی و دینی فیض حاصل فرمایا۔",
      metaDescriptionHi:
        "पुपरी, मरपा और सीतामढ़ी, बिहार में मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के सम्मानित उस्ताद एवं शिक्षकगण जिनसे उन्होंने इल्म हासिल किया।",
    },
    {
      pageKey: "services",
      slug: "services",
      metaTitleEn: "Religious & Fatwa Services | Mufti-Azam-e-Bihar",
      metaTitleUr: "دینی و شرعی خدمات | مفتیِ اعظم بہار، سیتامڑھی",
      metaTitleHi: "धार्मिक व फ़तवा सेवाएँ | मुफ़्ती-ए-आज़म-ए-बिहार",
      metaDescriptionEn:
        "Religious guidance, spiritual mentorship, and Fatwa services rendered since 1982 by Mufti Muhammad Sanaullah Khan Sanaul Quadri in Sitamarhi, Bihar.",
      metaDescriptionUr:
        "۱۹۸۲ء سے سیتامڑھی، بہار میں مفتی محمد ثناء اللہ خان ثناء القادری کی جانب سے انجام دی جانے والی فتاویٰ نویسی، دینی رہنمائی اور اصلاحی خدمات۔",
      metaDescriptionHi:
        "१९८२ से सीतामढ़ी, बिहार में मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा प्रदान की जा रही फ़तवा, धार्मिक एवं आध्यात्मिक मार्गदर्शन सेवाएँ।",
    },
    {
      pageKey: "fatwas",
      slug: "fatwas",
      metaTitleEn: "Fatwa Collection | Mufti Sanaullah Khan, Bihar",
      metaTitleUr: "فتاویٰ کا مستند ذخیرہ | مفتیِ اعظم بہار، سیتامڑھی",
      metaTitleHi: "फ़तवा संग्रह | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
      metaDescriptionEn:
        "Searchable archive of verified Fatwas and Islamic legal verdicts issued since 1982 by Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar.",
      metaDescriptionUr:
        "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کے ۱۹۸۲ء سے جاری مستند شرعی فتاویٰ اور فقہی احکامات کا قابلِ تلاش ڈیجیٹل آرکائیو۔",
      metaDescriptionHi:
        "मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा १९८२ से जारी प्रमाणित फ़तवों और शरई फैसलों का डिजिटल संग्रह।",
    },
    {
      pageKey: "books",
      slug: "books",
      metaTitleEn: "Books & Publications | Mufti Sanaullah Khan, Bihar",
      metaTitleUr: "تصانیف اور کتب | مفتی محمد ثناء اللہ خان، بہار",
      metaTitleHi: "पुस्तकें एवं प्रकाशन | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
      metaDescriptionEn:
        "Published Islamic books by Mufti Muhammad Sanaullah Khan Sanaul Quadri, including Fatwa Mufti Aazam Bihar (Vol. 1) and Anbarul Waju, Sitamarhi.",
      metaDescriptionUr:
        "مفتی محمد ثناء اللہ خان ثناء القادری کی مطبوعہ تصانیف بشمول فتاویٰ مفتی اعظم بہار (جلد اول) اور عنبر الوضو اور دینی و علمی کتب کا تعارف۔",
      metaDescriptionHi:
        "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की प्रकाशित पुस्तकें, जिनमें फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १) और अंबरुल वज़ू प्रमुख हैं।",
    },
    {
      pageKey: "articles",
      slug: "articles",
      metaTitleEn: "Scholarly Articles | Mufti Sanaullah Khan, Bihar",
      metaTitleUr: "علمی و فقہی مضامین | مفتی محمد ثناء اللہ خان، بہار",
      metaTitleHi: "विद्वत्तापूर्ण लेख | मुफ़्ती सनाउल्लाह ख़ान, बिहार",
      metaDescriptionEn:
        "Scholarly essays, juristic articles, and community notes published by Mufti Muhammad Sanaullah Khan Sanaul Quadri, renowned Maulana of Sitamarhi, Bihar.",
      metaDescriptionUr:
        "سیتامڑھی، بہار کے ممتاز عالمِ دین مفتی محمد ثناء اللہ خان ثناء القادری کے تحریر کردہ فقہی و دینی مضامین، علمی مقالات اور اصلاحی تحریریں۔",
      metaDescriptionHi:
        "सीतामढ़ी, बिहार के प्रख्यात इस्लामी विद्वान मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा लिखित विद्वत्तापूर्ण लेख और धार्मिक निबंध।",
    },
    {
      pageKey: "speeches",
      slug: "speeches",
      metaTitleEn: "Speeches & Lectures | Mufti-Azam-e-Bihar Archive",
      metaTitleUr: "خطابات و بیانات | مفتیِ اعظم بہار، سیتامڑھی",
      metaTitleHi: "भाषण एवं व्याख्यान | मुफ़्ती-ए-आज़म-ए-बिहार",
      metaDescriptionEn:
        "Recorded speeches and lectures of Maulana Mufti Muhammad Sanaullah Khan Sanaul Quadri, Mufti-Azam-e-Bihar, preserved from Sitamarhi, Bihar.",
      metaDescriptionUr:
        "مفتیِ اعظم بہار حضرت مولانا مفتی محمد ثناء اللہ خان ثناء القادری کے محفوظ آڈیو و ویڈیو خطابات، دینی بیانات اور علمی مجالس کی ریکارڈنگز۔",
      metaDescriptionHi:
        "मुफ़्ती-ए-आज़म-ए-बिहार मौलाना मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के सीतामढ़ी, बिहार से संरक्षित ऑडियो और वीडियो व्याख्यान।",
    },
    {
      pageKey: "achievements",
      slug: "achievements",
      metaTitleEn: "Achievements & Title | Mufti-Azam-e-Bihar 2018",
      metaTitleUr: "اعزازات اور خدمات | مفتیِ اعظم بہار، سیتامڑھی",
      metaTitleHi: "उपलब्धियाँ व सम्मान | मुफ़्ती-ए-आज़म-ए-बिहार २०१८",
      metaDescriptionEn:
        "Verified milestones of Mufti Muhammad Sanaullah Khan Sanaul Quadri: serving Fatwa duties since 1982 and awarded Mufti-Azam-e-Bihar in 2018.",
      metaDescriptionUr:
        "مفتی محمد ثناء اللہ خان ثناء القادری کی مستند خدمات: ۱۹۸۲ء سے فتاویٰ کی خدمت اور ۲۰۱۸ء میں مفتیِ اعظم بہار کے عظیم اعزاز سے نوازا جانا۔",
      metaDescriptionHi:
        "मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की प्रमाणित उपलब्धियाँ: १९८२ से फ़तवा सेवाएँ और २०१८ में मुफ़्ती-ए-आज़म-ए-बिहार का सम्मान।",
    },
    {
      pageKey: "gallery",
      slug: "gallery",
      metaTitleEn: "Historical Gallery | Mufti-Azam-e-Bihar Archive",
      metaTitleUr: "تاریخی تصویری گیلری | مفتیِ اعظم بہار، سیتامڑھی",
      metaTitleHi: "ऐतिहासिक छायाचित्र दीर्घा | मुफ़्ती-ए-आज़म-ए-बिहार",
      metaDescriptionEn:
        "Verified historical photographs, award ceremony moments, and scanned archival documents of Mufti Muhammad Sanaullah Khan Sanaul Quadri in Bihar.",
      metaDescriptionUr:
        "مفتیِ اعظم بہار مفتی محمد ثناء اللہ خان ثناء القادری کی تاریخی تصاویر، اعزازی تقریب کے لمحات اور محفوظ دستاویزات کی نایاب تصویری گیلری۔",
      metaDescriptionHi:
        "मुफ़्ती-ए-आज़म-ए-बिहार मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी की ऐतिहासिक तस्वीरें, सम्मान समारोह एवं प्रमाणित अभिलेखीय दस्तावेज़।",
    },
    {
      pageKey: "contact",
      slug: "contact",
      metaTitleEn: "Contact & Office | Sitamarhi, Bihar — Mufti Sahab",
      metaTitleUr: "رابطہ اور پتہ | آزاد چوک سیتامڑھی، بہار — مفتی صاحب",
      metaTitleHi: "संपर्क व कार्यालय | सीतामढ़ी, बिहार — मुफ़्ती साहब",
      metaDescriptionEn:
        "Official office at Azad Chowk, Sursand Road, Sitamarhi, Bihar; Marpa village (Sonbarsa); and verified phone numbers for Mufti Sanaullah Khan.",
      metaDescriptionUr:
        "آزاد چوک، سرسنڈ روڈ، سیتامڑھی، بہار میں مرکزی دفتر، گاؤں مرپا (سونبرسا) کا مکمل پتہ اور مفتی محمد ثناء اللہ خان صاحب کے رابطہ نمبرز۔",
      metaDescriptionHi:
        "आज़ाद चौक, सुरसंड रोड, सीतामढ़ी (बिहार) स्थित कार्यालय, ग्राम मरपा (सोनबरसा) का पता और मुफ़्ती सनाउल्लाह ख़ान के संपर्क नंबर।",
    },
  ];

  await db
    .insert(seoMetadata)
    .values(seoEntries)
    .onConflictDoNothing({ target: seoMetadata.pageKey });

  if (admin) {
    await db.insert(activityLogs).values({
      adminUserId: admin.id,
      action: "seed",
      entityType: "system",
      entityId: "1",
      entityTitle: "Initial Verified Archive Seeded",
      details: "Populated verified scholar profile, media, awards, speeches, and SEO metadata.",
    });
  }

  console.log("Seed completed successfully.");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
