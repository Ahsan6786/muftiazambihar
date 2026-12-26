import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
  siteProfile,
  biographySections,
  achievements,
  books,
  speeches,
  galleryItems,
  mediaAssets,
} from "./schema";

async function syncMediaAndContent() {
  const now = new Date();

  await db
    .update(siteProfile)
    .set({
      portraitUrl: "/media/profile.webp",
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
      officeHoursEn: "Contact by telephone during office hours.",
      updatedAt: now,
    })
    .where(eq(siteProfile.id, 1));

  await db
    .update(biographySections)
    .set({
      titleEn: "Scholarly Life & Service",
      titleUr: "علمی زندگی اور دینی خدمات",
      titleHi: "विद्वत् जीवन एवं धार्मिक सेवाएँ",
      contentEn:
        "<p><strong>MD Sanaullah Khan Sanaul Quadri</strong>, known as <strong>Mufti Muhammad Sanaullah Khan Sanaul Quadri</strong>, is a senior Islamic jurist and spiritual guide based in Sitamarhi, Bihar.</p><p>He earned his <strong>B.A. (History)</strong> from <strong>Delhi University</strong> alongside formal seminary credentials as an <strong>Aalim</strong> and <strong>Mufti</strong>. His respected teachers include Master Mohammad Zainul Abedin (Pupri), Maulvi Dildar Hussain (Marpa), and Hazrat Allama Maulana Mufti Mohammad Sulman Sahab Bathwi (Sitamarhi).</p><p>Since <strong>1982</strong>, he has served the community through Fatwa issuance and religious counsel, and in <strong>2018</strong> he was honoured with the title of <strong>Mufti-Azam-e-Bihar</strong>.</p>",
      contentUr:
        "<p dir=\"rtl\"><strong>مفتی محمد ثناء اللہ خان ثناء القادری</strong> سیتامڑھی، بہار کے معروف فقیہ اور روحانی رہنما ہیں۔</p><p dir=\"rtl\">آپ نے <strong>دہلی یونیورسٹی</strong> سے <strong>بی اے (تاریخ)</strong> کی ڈگری حاصل کی اور دینی علوم میں <strong>عالم</strong> و <strong>مفتی</strong> کی اسناد مکمل کیں۔ آپ کے اساتذہ میں ماسٹر محمد زین العابدین (پپری)، مولوی دلدار حسین (مرپا) اور حضرت علامہ مولانا مفتی محمد سلمان صاحب بٹھوی (سیتامڑھی) شامل ہیں۔</p><p dir=\"rtl\">آپ <strong>۱۹۸۲ء</strong> سے مسلسل فتاویٰ اور شرعی رہنمائی کی خدمات انجام دے رہے ہیں اور <strong>۲۰۱۸ء</strong> میں آپ کو <strong>مفتیِ اعظم بہار</strong> کے لقب سے نوازا گیا۔</p>",
      contentHi:
        "<p><strong>मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी</strong> (एमडी सनाउल्लाह ख़ान सनाउल क़ादरी) सीतामढ़ी, बिहार के प्रतिष्ठित इस्लामी न्यायविद और आध्यात्मिक मार्गदर्शक हैं।</p><p>आपने <strong>दिल्ली विश्वविद्यालय</strong> से <strong>बी.ए. (इतिहास)</strong> की उपाधि के साथ <strong>आलिम</strong> और <strong>मुफ़्ती</strong> की योग्यता प्राप्त की। आपके प्रमुख शिक्षकों में मास्टर मुहम्मद ज़ैनुल आबेदीन (पुपरी), मौलवी दिलदार हुसैन (मरपा), और हज़रत अल्लामा मौलाना मुफ़्ती मुहम्मद सुलमान साहब बठवी (सीतामढ़ी) शामिल हैं।</p><p>आप <strong>१९८२</strong> से निरंतर फ़तवा सेवाएँ प्रदान कर रहे हैं और <strong>२०१८</strong> में आपको <strong>मुफ़्ती-ए-आज़म-ए-बिहार</strong> की उपाधि से सम्मानित किया गया।</p>",
      imageUrl: "/media/ceremony-p1.webp",
      updatedAt: now,
    })
    .where(eq(biographySections.slug, "scholarly-overview"));

  await db
    .update(achievements)
    .set({
      titleEn: "Mufti-Azam-e-Bihar Award & Title",
      titleUr: "مفتیِ اعظم بہار ایوارڈ اور لقب",
      titleHi: "मुफ़्ती-ए-आज़म-ए-बिहार सम्मान एवं उपाधि",
      descriptionEn:
        "<p>Conferred the title and award of <strong>Mufti-Azam-e-Bihar</strong> in recognition of decades of juristic and religious service.</p>",
      documentUrl: "/media/award-1.webp",
      updatedAt: now,
    })
    .where(eq(achievements.slug, "mufti-azam-e-bihar-2018"));

  await db
    .insert(achievements)
    .values({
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
    })
    .onConflictDoUpdate({
      target: achievements.slug,
      set: { documentUrl: "/media/award-2.webp", updatedAt: now },
    });

  await db
    .update(achievements)
    .set({
      documentUrl: "/media/ceremony-p1.webp",
      sortOrder: 3,
      updatedAt: now,
    })
    .where(eq(achievements.slug, "fatwa-service-milestone-1982"));

  await db
    .update(books)
    .set({
      titleEn: "Fatwa Mufti Aazam Bihar (Volume 1)",
      titleUr: "فتاویٰ مفتی اعظم بہار (جلد اول)",
      titleHi: "फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १)",
      descriptionEn:
        "<p><strong>Fatwa Mufti Aazam Bihar, Jild No. 1</strong> compiles foundational Islamic legal verdicts issued by Mufti Muhammad Sanaullah Khan Sanaul Quadri.</p>",
      descriptionUr:
        "<p dir=\"rtl\"><strong>فتاویٰ مفتی اعظم بہار (جلد اول)</strong> حضرت مفتی محمد ثناء اللہ خان ثناء القادری کے تحریر کردہ فتاویٰ کا مستند مجموعہ ہے۔</p>",
      descriptionHi:
        "<p><strong>फ़तवा मुफ़्ती-ए-आज़म बिहार (जिल्द १)</strong> मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी के फ़तवों का संकलित प्रथम भाग है।</p>",
      updatedAt: now,
    })
    .where(eq(books.slug, "fatwa-mufti-aazam-bihar-jild-1"));

  await db
    .update(books)
    .set({
      titleUr: "عنبر الوضو",
      descriptionEn:
        "<p><strong>Anbarul Waju</strong> is an authored work by Mufti Muhammad Sanaullah Khan Sanaul Quadri.</p>",
      descriptionUr:
        "<p dir=\"rtl\"><strong>عنبر الوضو</strong> حضرت مفتی محمد ثناء اللہ خان ثناء القادری کی علمی و فقہی تصنیف ہے۔</p>",
      descriptionHi:
        "<p><strong>अंबरुल वज़ू</strong> मुफ़्ती मुहम्मद सनाउल्लाह ख़ान सनाउल क़ादरी द्वारा रचित कृति है।</p>",
      updatedAt: now,
    })
    .where(eq(books.slug, "anbarul-waju"));

  await db
    .insert(speeches)
    .values({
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
    })
    .onConflictDoUpdate({
      target: speeches.slug,
      set: {
        descriptionEn: "",
        descriptionUr: "",
        descriptionHi: "",
        videoUrl: "/media/vid-1.mp4",
        thumbnailUrl: "/media/vid-1-poster.webp",
        status: "published",
        featured: true,
        updatedAt: now,
      },
    });

  const galleryRecords = [
    {
      slug: "mufti-azam-e-bihar-award-ceremony",
      category: "recent_photo" as const,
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
      status: "published" as const,
      featured: true,
      publishedAt: now,
    },
    {
      slug: "mufti-azam-e-bihar-award-shield",
      category: "recent_photo" as const,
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
      status: "published" as const,
      featured: true,
      publishedAt: now,
    },
    {
      slug: "mufti-azam-e-bihar-citation-certificate",
      category: "scanned_document" as const,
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
      status: "published" as const,
      featured: true,
      publishedAt: now,
    },
  ];

  for (const g of galleryRecords) {
    await db
      .insert(galleryItems)
      .values(g)
      .onConflictDoUpdate({
        target: galleryItems.slug,
        set: {
          imageUrl: g.imageUrl,
          status: "published",
          featured: true,
          updatedAt: now,
        },
      });
  }

  const assetsToEnsure = [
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
      altText: "Award Presentation Ceremony",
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
      altText: "Official Citation Certificate",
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

  const existing = await db.select({ url: mediaAssets.url }).from(mediaAssets);
  const existingSet = new Set(existing.map((r) => r.url));
  const missing = assetsToEnsure.filter((a) => !existingSet.has(a.url));
  if (missing.length > 0) {
    await db.insert(mediaAssets).values(missing);
  }

  console.log("Database media and verified copy synced.");
  await pool.end();
}

syncMediaAndContent().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
