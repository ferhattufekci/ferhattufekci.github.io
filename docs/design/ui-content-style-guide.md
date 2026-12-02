# UI Content Style Guide / Arayüz Yazım Kılavuzu

## Scope / Kapsam

Apply these rules to portfolio-owned text on the home, Resume, Blog, Projects, Contact, trust and error pages, including generated pages and assistive text. Edit the owning source and regenerate its outputs. The canonical sources for trust pages and synchronization copy are `content/trust-pages.json` and `js/sync-cards.js`.

Portfolyonun yazdığı başlık, kısa etiket, eylem, durum, açıklama, araç ipucu ve erişilebilirlik metinlerini kaynağında düzenleyin. Aynı terimi gezinti, kart ve bağımsız sayfalarda aynı anlamda kullanın.

## Capitalization / Büyük Harf Kullanımı

| Context / Bağlam | English | Türkçe |
| --- | --- | --- |
| Page, section, tab, filter, field, short action or status | Title case. Capitalize the first and last words and significant words. Lowercase internal articles (a, an, the), coordinating conjunctions and short prepositions such as to, of, for, in and with. Capitalize particles in phrasal verbs. | Başlık ve kısa etiketlerde anlam taşıyan sözcüklerin ilk harfini büyütün. İç bağlaçlar ve ayrı yazılan soru eki küçük kalır. |
| Complete sentence, hint, explanation, announcement or error | Sentence case. Capitalize the first word and proper names. Use an active, direct sentence when the actor is known. | İlk sözcük ve özel adlar büyük harfle başlar. Tam cümleyi noktalama işaretiyle bitirin. Kullanıcının görebileceği sonucu yazın. |
| Assistive instruction or destination | Use natural speech. “Skip to content” is a keyboard instruction. Keep the visible action inside the accessible name. | Okunuşa uygun, doğal bir yönerge yazın. Görünür etiket erişilebilir adda da yer alır. |
| Authored work, brand, identifier or data | Preserve the supplied spelling, case, punctuation and language. | Alıntı başlığı, öz geçmişin özgün verisi, URL, e-posta, komut, kod, dosya yolu ve API anahtarı kaynağındaki biçimini korur. |

English examples: **Set Up a Job Interview**, **How to Assess the Work**, **Why Work with Me?**. In body copy write “The Manifesto for Software Craftsmanship shapes my engineering approach.” Use **GitHub**, **LinkedIn**, **Medium**, **JavaScript**, **DevOps**, **PDF**, **API**, **CI/CD** and **SLA** as supplied. Do not regularize a repository name or expand a technical abbreviation inside a title.

Türkçe örnekler: **Analiz ve Tasarım**, **Yazılım ile Sistem Testi**, **Güncelleme Başarılı mı?**, **Son Yayımlanan Yazı**. Bağlaç görevindeki *ve, veya, yahut, ile, ya … ya, da/de, ki* ile *mı/mi/mu/mü* bağlamına göre küçük yazılır. Ek ile bağlacı ayırın. *İçerik*, *İngilizce*, *Işık*, *Ölçüm* gibi sözcüklerde Türkçe karakterleri koruyun. Harici “SLA, SLO ve SLI” başlığındaki **ve** dahil özgün dizgeyi aynen gösterin.

**Review examples / Karşı örnekler.** Correct “Set Up A Job Interview” to “Set Up a Job Interview”, “Sync failed” to “Sync Failed” and “Son Güncellemenin Sonucu Bilinmiyor.” to “Son güncellemenin sonucu bilinmiyor.” when writing a sentence. In a compact status badge use “Durum Bilinmiyor”. Never implement grammar with a global casing function or CSS transform. Compact TR/EN codes, acronyms and existing decorative CSS for individual section markers are display conventions.

## Punctuation and Messages / Noktalama ve Mesajlar

No trailing period on a short label. Use a single colon between a field and its value and a question mark on an actual question. Use sentence-ending punctuation on explanations. Keep a title tooltip that names a destination short. A tooltip that explains a relationship is a sentence. Write a loading message only while content is being retrieved. An empty-state heading describes a completed empty result. Offer a valid recovery action when one exists. Example: **No Articles Found** followed by “Try a different filter.”

Başarı durumunu bir kez söyleyin. Hata mesajında kullanıcıya gösterilen içeriği tarif edin. Boş durum, yükleme, başarısızlık ve bilinmeyen sonuç ayrı durumlardır. “Yükleniyor…” yalnızca yükleme sırasında anlamlıdır. Bekleme süresi veya yeni içerik hakkında kaynağın desteklemediği söz vermeyin.

## Terms / Terimler

| English | Türkçe | English | Türkçe |
| --- | --- | --- | --- |
| Business Analysis | İş Analizi | Systems Engineering | Sistem Mühendisliği |
| Software Development | Yazılım Geliştirme | Software Testing | Yazılım Testi |
| Quality Assurance | Kalite Güvencesi | Project Management | Proje Yönetimi |
| Product Management | Ürün Yönetimi | DevOps | DevOps |
| Architecture | Mimari | Education | Eğitim |
| Experience | Deneyim | Certifications | Sertifikalar |
| Technical Skills | Teknik Beceriler | Synchronization | Senkronizasyon |
| Repository | Kod Deposu | Article | Yazı |
| Project | Proje | Projects | Projeler |

Preserve named disciplines and original qualifications. Software Engineering, Software Development and Test Engineering have distinct meanings. “Blog” names a publication and “Projects” a collection. Use “repository” for a GitHub repository and “project” for a project.

| State or field | English | Türkçe |
| --- | --- | --- |
| success | Synced | Senkronize Edildi |
| failure | Sync Failed | Senkronizasyon Başarısız |
| unknown | Status Unknown | Durum Bilinmiyor |
| detail control | Sync Details | Senkronizasyon Bilgileri |
| catalog change | Last Updated | Son Güncelleme |
| absent date | Date Unavailable | Tarih Bilgisi Yok |
| article | Latest Article | Son Yayımlanan Yazı |
| repository | Last Updated Repository | Son Güncellenen Kod Deposu |
| optional supported fields | Last Sync / Last Sync Attempt / Last Successful Sync | Son Senkronizasyon / Son Senkronizasyon Denemesi / Son Başarılı Senkronizasyon |
| empty label | No Content Available | İçerik Bulunamadı |
| failed with a saved item | Showing previously saved content. | Son kaydedilen içerikler gösteriliyor. |
| failed without a saved item | Content could not be retrieved. | İçerikler alınamadı. |

## Localization, Time and Accessibility / Dil, Zaman ve Erişilebilirlik

Medium and GitHub disclosures use English in every browser locale. All, TR and EN select articles. Under Latest Article, show the original language when All is selected or the article language differs from the filter. Hide a matching badge. Keep the article's title and destination language independent of the control language. Use the same language for accessible descriptions and visible text. Name the control, expose its expanded state and associate its description with real content. Keyboard focus, Escape, contrast, wrapping and reduced motion belong to the component contract.

Medium ve GitHub kartları İngilizce tarih biçimini kullanır. Genel yerelleştirme örnekleri için katalog değişikliğinin yayımlanmış UTC zamanını İstanbul saatine dönüştürün. İngilizcede **2 Dec 2026, 08:53**, Türkçede **02.12.2026 08:53** kullanın. Kısa yaş bilgisini doğal yazın: **4 hours ago / 4 saat önce**. Dakikadan saate ve güne geçişte mevcut yuvarlama uygulanır. Yedi gün ve sonrasında ve ileri tarih için mutlak tarih kullanılır. Geçersiz veya eksik tarihte yer tutucu kullanın. Yeniden doğrulama zamanı içerik değişikliği anlamına gelmez. Yazı filtresi değişirken ve dakika sayacı ilerlerken İngilizce gösterimi ve kaynak zamanını koruyun.

## Review Checklist / İnceleme Listesi

- [ ] Identify the owning source, audience, content type and locales. Match existing navigation and glossary entries.
- [ ] Read the complete English and Turkish phrase. Check phrasal verbs, conjunctions, suffixes, Turkish characters, brands and punctuation. Review new editorial exceptions with a fluent speaker.
- [ ] Protect original articles, repository names, resume facts, URLs, selectors and machine values. Regenerate derived HTML, Markdown and asset versions.
- [ ] Verify success, failure with/without saved content, unknown, missing date, browser fallback, timer and date boundaries with fixtures. Record the requirement ID in the test.
- [ ] Check keyboard, touch, accessible name and language, contrast, light/dark, small viewport and enlarged text. Use the packaged site for regression tests.
- [ ] Review generated traceability and record executed gates separately from manual checks.

## References / Kaynaklar

The portfolio adopts title case for short labels as a local convention. Use these references for language, context and accessibility review.

- [TDK — Büyük Harflerin Kullanıldığı Yerler](https://tdk.gov.tr/icerik/yazim-kurallari/buyuk-harflerin-kullanildigi-yerler/)
- [Microsoft — Capitalization](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/bb246428(v=vs.85))
- [SAP — English capitalization of UI elements](https://help.sap.com/docs/translation-hub/guidelines-for-developing-multilingual-applications/english-capitalization-sentence-style-and-title-case-of-ui-elements)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [keyboard accessibility in this portfolio](../keyboard-accessibility.md)
