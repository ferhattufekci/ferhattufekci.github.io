# Test strategy / Test stratejisi

**[🇬🇧 English](#test-strategy-en) | [🇹🇷 Türkçe](#test-strategy-tr)**

---

## English

<a id="test-strategy-en"></a>

[Back to README — English](README.md#english) · [Maintenance guide](README.md#maintenance-guide)

### Purpose and scope

For this personal portfolio, the priorities are helping visitors reach the correct section and allowing agents to read public information accurately. Tests were selected by risk. The approach uses ISTQB concepts of test levels, equivalence partitions, boundary values, state transitions and requirements traceability; it does not claim certification or full standards compliance.

### Test layers and traceability

| Requirement / risk | Priority | Test level and coverage |
| --- | --- | --- |
| R-NAV-01/02/03: incorrect URL, blank screen, wrong section match | High | Pure routing function: valid/invalid/malformed encoding/prefix partitions; BDD with real menus and error recovery |
| R-NAV-04/05/08: failures during history, animation or arrow boundary navigation | High | Browser back/forward, interrupted transition, arrow wrapping and section/active-menu agreement |
| R-MOTION-01–07: hidden mobile slides, lost completion events or conflicting routes | High | Visible transform frames and hit testing after drawer closure; forward/backward order, reduced motion, rapid/history/direct routes, missing/zero/cancelled/paused animation partitions; optional WebKit |
| R-NAV-06: transition definition uses an invalid class | Medium | Options 0–67 and boundaries -1/68/fraction/NaN; stylesheet contract check |
| R-404-01/02: incorrect HTTP status or unusable error screen | High | HTTP integration, shared card component, focus and keyboard recovery |
| R-THEME-01/02/03/04: incorrect theme or corrupted/blocked storage | Medium | Initialization and theme-module unit tests; OS/stored-preference decision table; persistence in a real browser |
| R-CONTENT-01/02/03: content loss, malformed HTML or JavaScript dependency | High | Markdown conversion, escaping, idempotent generation, raw HTML, browser with JavaScript disabled |
| R-A11Y-01: accessibility defects on new screens | High | axe WCAG A/AA checks on new 404 and trust pages; real keyboard/focus scenario |
| R-DEPLOY-01: accidental publication of sources/tests/dependencies | High | Artifact containing only public files; content equality and absence of private directories |
| R-CI-01/02: false retry success or verification of the wrong source revision | High | Real Bash retry block with isolated git/sleep doubles; exact tested SHA propagated to post-deployment verification |
| R-FIRST-01/02: expensive checks run too early or tests mutate shared files | Medium | CI step order; generation in an isolated project root; original source remains unchanged |
| R-HTTP-01–07: cached probes, soft-404, incorrect MIME, malformed XML/JSON, network errors and broken CV links | High | UUID root/nested GET matrix; deliberately corrupted responses; exact MIME and body evidence; strict XML; actual CV link + PDF header/signature; platform limits reported separately |
| R-FILTER-01–14: Blog/Projects filters affect each other or show incorrect content | High | Decision table below, state transitions, delayed/malformed data, responsive labels and pagination boundaries; run in six browser projects |
| R-BUTTON-01–04: stuck pointer focus, vendor pressed colors or inconsistent error labels | Medium | Both error views; two-way hover, pressed state, Tab/Shift+Tab/Enter, retained keyboard focus and mobile hamburger; six viewport/theme projects |
| R-ICON-01–04: sticky touch hover, pointer focus rings or lost drawer focus | High | Desktop/coarse-touch pointer release, keyboard/Escape restoration, reduced motion and trust-page alignment in both themes |
| R-SHELL-01–05: drifting 404 layouts, copy, nested links or false HTTP success | High | Source-shell mutation test, shared content/links, real 404 at fresh root/nested paths, no-JS recovery and shared navigation |
| R-TRUST-01–05: redundant trust headers, orphan pages or changed Markdown | Medium | One accessible return action; current-page footer semantics and working destinations; keyboard/touch release; right alignment and 44px targets at 1280/375/320px; unchanged Markdown/discovery files and full-shell 404 |
| R-LINK-01/02: changed footer/contact typography or link semantics | Medium | Six computed font properties, exact existing SVG paths, icon alignment, keyboard activation and local/new-tab destinations |
| R-RESUME-01–14: lost Resume evidence, reordered sections or coupled disclosures | High | Frozen production facts/URLs and PDF hash; 64 ordered coursework items in three flat lists; summary, academic background, five jobs and 14 certificates; independent native disclosures, real PDF activation, keyboard/touch, no-JS and Markdown parity; 320/390/768/1280/1440px in both themes |
| R-DOC-01–03: documentation links open the wrong language | Medium | Language section ownership, matching guide/strategy anchors, return links and translated risk/command parity |
| R-EXTERNAL-01: optional scheduler unavailable or storage denied | Medium | First-visit script failure; badge dismissal and theme remain usable when persistence is blocked; deterministic vendor double |
| JSON-LD, llms.txt, sitemap, JSON snapshots and links | High | HTTP and format checks for all intended public files |
| Existing filter and Medium behavior | Regression | Earlier category and article tests remain in every unit test run |
| AC-01–15: empty ad shells, wrong global SDK target or lost late provider content | High | Independent provider-status table; real page lifecycle, SDK load/error, sync/late status, cleanup, reading anchor, unclipped 600px content and responsive label checks in Chromium, Firefox and WebKit; external SDK only is doubled |
| SM-01–15: repeated ads, broken Starred counts or focus | High | Pure unique-card planner boundary table plus real 20/40/60/100 progression, partial batches, quota retention, near-panel/250px gates, card ordering, focus and stable content segments; exact configured In-feed attributes and a separate disabled-config fallback |

The 404 shell is generated from the portfolio source, not maintained as a second handwritten page. Both 404 links are compared with the unchanged Resume CTA in normal, hover, keyboard-focus and pressed states. The axe test remains a regression check: inherited source-shell findings and the measured CTA palette on the theme surface are recorded in `inherited-accessibility-findings`; only findings with that verified baseline are accepted. No WCAG certification or zero-violation claim is made. All unexpected findings fail. External link navigation is fulfilled locally; Contact links must still open a new tab and Privacy must retain its local destination.

### Mobile transition lifecycle

Reproduction found that the old 220ms slide ran underneath the drawer/overlay fade (about 250ms); at 140ms most movement had finished while the overlay remained visible. Transparent drawer descendants could still intercept taps because their inherited visibility transitions continued. The controller also depended solely on animationend and started navigation from both click and hashchange. Regression testing additionally exposed a no-op route closure consuming a newly reopened drawer, and reduced-motion drawer rules being overridden by the later main stylesheet; same-route selection now exits before scheduling work, and drawer motion preferences live beside the drawer styles.

The shared shell now exposes completion of drawer closure and makes its closed contents inert. Hash routing starts the existing ordered 2D slide after closure, uses 300ms, queues only the latest route, and leaves desktop animation selection unchanged. The 991px breakpoint matches the existing drawer layout; coarse pointers also retain the mobile policy. Both controllers share a small completion observer: Web Animations promises/events plus a computed CSS deadline and a paint boundary; no fixed sleep, polling or permanent will-change. Inactive pages are inert/aria-hidden; reduced motion bypasses sliding and drawer motion.

`npm run test:motion:webkit` runs only the transition spec in optional 390/820px WebKit projects, both themes; install its browser with `npx playwright install webkit`. The normal CI gate remains Chromium. Playwright WebKit is an engine test, not proof of physical iOS Safari; touch Chromium is not a physical Android result. Existing audits/GKP execution records describe their own earlier baseline and are not new execution reports.

### TDD and BDD practice

The new theme regression and accessibility contrast check were run failing first, then fixed. This does not imply that all legacy code was originally written with TDD. New shared modules are pure functions or small DOM components that can be tested directly.

BDD scenarios run in Playwright Test using `Given / When / Then` steps; no separate Cucumber runtime is used. Six projects cover 1440/390/320 pixels combined with light/dark themes. Mobile projects also emulate touch input and a mobile viewport. Real phone hardware and Safari/Firefox coverage are not claimed.

Resume uses native details/summary without runtime data fetching. Decorative closed previews are hidden from assistive technology and excluded from generated Markdown; complete semantic lists retain every original item. The frozen fixture in `tests/fixtures/resume-content.json` is a regression oracle, not production data: update it only for approved factual changes. `R-LINK-03` expands later certificates before checking the Illinois credential's unchanged layout and new-tab destination. New Resume unit tests and the desktop reading-order scenario failed before implementation; focused axe checks cover the new disclosure UI, while existing portfolio findings remain separately tracked.

### Blog and Projects regression coverage

R-SYNC-UI-01 through R-SYNC-UI-06 cover the read-only disclosures on both pages.
Medium's `data/meta.json` dates the last changed snapshot. GitHub's
`data/github-meta.json` dates the generated repository snapshot. Either can
survive a later failed run. Medium records the result of RSS synchronization separately from the article change date.
An unchanged feed after a successful check produces no new data PR. Recovery from failure
records success even when the articles are identical. GitHub records
`lastAttempt` after an authenticated fetch. A matching success timestamp and
repository count yield **Synced**. On fetch failure the sync workflow proposes
the failure record with the previous catalog and date. Pages shows **Sync Failed**
once that record is released. Legacy or inconsistent metadata yields **Status Unknown**.
Valid timestamps retain their relative age and Istanbul time. Tests cover
missing dates, opening details without a sync request, larger text and access
to the last link in a short viewport. GitHub details always use English.
Medium details also use English. All, TR and EN filter the articles. The latest article keeps its language badge under All or a different language filter.

`R-PANEL-01–07` validates fixed title/control geometry while the named content region scrolls with real wheel/touch events; one vertical owner, reachable last content, category/language reset with retained focus, repeated selection and horizontal-scroll independence, paging keys, inert/history/menu behavior, loading/empty/rapid-result states and print overflow release. Responsive checks cover 320/390/768/1440px, short landscape and 200% desktop reflow emulated with a 720×450 CSS viewport at device scale 2. This is browser emulation, not physical hardware or a native browser-menu zoom measurement. All/Summary keep separate semantics even when both resolve to scroll position zero. The visible helper label was removed; navigation retains its accessible name. PANEL-07 covers the Contact title/description row, natural short-screen scrolling, fully reachable last link, keyboard paging, route/history resets and print overflow release; Contact is now the fourth panel page.

`R-RESUME-NAV-01–07` covers all ten jump destinations with scroll-container/viewport geometry, distinct All/Summary behavior, stable hash/history, keyboard focus, horizontal-only item reveal, retained native disclosure state, rapid requests, both motion preferences, lifecycle reactivation and route history. Shared visual properties are compared with Blog controls; 320/390/768/1440px and both themes cover overflow and a focused axe scan. Navigation does not filter content or update selection during manual scrolling. A click during page activation is deferred to the settled lifecycle event, without a fixed timer. NAV-07 requires strict top alignment for Certifications with its disclosure closed/open/closed, keyboard focus and a fully visible PDF; it includes 1785×934 and tall 1440×1400 desktop viewports, tablet and mobile heights.

`R-DISCLOSURE-01–03` checks derived additional counts (0/1/multiple digits and record addition/removal), idempotent generation, contextual native accessible names, the single visible/readable Show More/Show Less action, keyboard focus and 44px targets. Existing frozen CV/PDF, content-order, independence and no-JS tests remain. Counts are 33/7/12 for coursework; 36/9/21/23 for tools; 5/8/10/3 for role contributions; 8 additional certificates. Summary has no count. No accessibility baseline is widened.

`tests/browser/categories.spec.mjs` serves fixed JSON snapshots for each test. Content changes on Medium/GitHub do not change test expectations. Each scenario starts with a fresh context, independently of scenario order or previous selections.

| Decision / transition | Automated check |
| --- | --- |
| Blog: four categories × three languages | Exact title lists in 12 combinations, newest-first order, language/category badges and a single active/aria-pressed selection |
| Projects: four categories | Pinned + regular, pinned-only and regular-only cards; section visibility and labels |
| Independence between pages | Projects four categories × Blog four categories × three languages: 48 states; the other page's selection stays unchanged and cards are checked on return |
| State transitions | Menus, back/forward, theme changes, revisits, rapid filter changes and clicks on nested label targets |
| Empty results and recovery | No results at a language/category intersection, an empty project category, all catalogs empty and return to All |
| Invalid data | Network errors, invalid JSON, non-array responses and partially missing categories; a failure on one page does not break the other |
| Delayed data | Selection before the request completes; loading remains visible and results follow the last selection |
| Unknown project category | Missing/new/prototype-named metadata uses the same Software fallback in cards and filters |
| Starred boundaries | 0, 1, 19, 20, 21, 39, 40, 41 entries; three-point boundaries, remaining count, batches of 20, no duplicates and progress preserved across category/navigation changes |
| Empty owned / populated starred catalog | Starred cards and pagination remain usable when owned repositories are empty |
| Long section labels | Visible label bounds stay within the container in every category; narrow screens do not clip text. The visual active class and aria-pressed identify the same language button. |

The incorrect empty state during delayed loading and inconsistent fallback category were demonstrated with three failing browser tests before being fixed. This does not exhaust every possible input and user behavior; the defined filter state space and high-risk boundaries are explicitly covered.

### Reliable and maintainable tests

FIRST principles are applied as follows:

- **Fast:** The unit/component/HTTP layer runs before browser download in CI; failures stop expensive stages and deployment.
- **Independent:** Generation and packaging tests run in separate temporary project copies. Tests do not mutate source files or a shared deployment package; browser scenarios use separate contexts.
- **Repeatable:** Locked dependencies, a local HTTP server and external-service isolation are used. Content generation is also checked for idempotence.
- **Self-validating:** Explicit assertions and exit codes determine results; visual interpretation of reports is not a pass criterion.
- **Timely:** A new regression is demonstrated with a failing test before the fix. FIRST's Timely principle and TDD's test-first cycle are related; CI ordering alone does not prove TDD.

- Each browser scenario starts with a fresh context and storage. Servers use temporary local ports per worker and are closed afterward.
- There are no fixed sleeps; Playwright's retrying state assertions are used. Test-run retries are set to `0`, so intermittent failures are not hidden by automatic reruns.
- External Analytics/AdSense/Calendly resources are isolated. Tests do not verify those services' availability, create appointments or send messages.
- Failures produce traces, screenshots and video; two shard blobs are merged into HTML, JUnit and JSON reports. CI artifacts are retained for seven days. Missing or incomplete reports fail the gate.
- Unit-test TAP output is also saved in the CI artifact. Bash `pipefail` ensures piping output through `tee` cannot turn a failing test into success.
- axe checks cover new screens, not WCAG certification of the entire legacy portfolio. Automation cannot detect every usability or screen-reader issue.
- Pixel images produced on Windows are not used as thresholds for Linux CI. Screenshots provide review evidence; responsive overflow, semantics, focus and contrast are checked automatically. Typography/geometry comparisons against the earlier version are also included in delivery evidence.

### Running tests and the quality gate

The [audit](docs/testing/TEST-AUDIT.md) and [GKP](docs/testing/GKP.md) (Turkish) record evidence and manual acceptance design. R-A11Y-02 checks the reference itself against frozen `tests/fixtures/accessibility-debt.json`: new rules, targets, severity and changed failure data cannot silently become legacy debt. The fixture is never regenerated during tests. R-RESUME-13 exercises actual PDF activation; byte/hash assertions stay in the lower layer. Combined filter states compare ordered titles, not only counts. Ankara has 37 approved courses, Gazi 11 and high school 16.

R-RESUME-14 compares the TÜBİTAK tools heading with the other tools headings using computed typography; its short list stays expanded.

`npm run test:coverage` optionally measures the routing/theme/filter unit subset with Node's native experimental V8 runner; it is not whole-site browser coverage or a percentage gate. Manual fixture commands and controlled JSON release are in GKP. Document validation does not execute manual acceptance: unexecuted steps remain Not Run. Resume navigation and fixed controls are covered by their dedicated browser specs.

```powershell
npm ci
npx playwright install chromium
npm run build
npm run verify -- --local --artifact --all --output=verification-local.json
```

`npm run build` runs content generation, all unit/component/HTTP tests, `.pages-site` packaging/metadata and browser regression against that artifact, in that order. A failed stage prevents the next stage from running. Use `npm run test:unit` for the fast development loop, `npm run generate` for generation only, `npm run test:browser` against source or `npm run test:artifact` against the package. The old `test:bdd` name was removed: behavior-oriented descriptions do not make Playwright a formal BDD framework. `npm test` runs the unit/component/HTTP layer; `npm run build` is the complete local gate. CI additionally runs static, artifact-endpoint and production checks described in [CI/CD](docs/CI-CD.md).

### GitHub Actions and GitHub Pages

`pages.yml` calls the shared quality workflow on every main-branch push, pull request, manual trigger and successful data synchronization. Pull requests are tested only. On the main branch, deployment depends on the quality job through `needs`; only the tested `.pages-site` artifact is published. The real site is verified again after deployment. The `workflow_run` trigger handles data commits made with GITHUB_TOKEN, which do not start another push workflow.

This deployment gate is enabled in the GitHub repository through **Settings → Pages → Build and deployment → Source: GitHub Actions**. Reverting to “Deploy from a branch” can allow publication independently of tests; adding test files alone does not prevent that. A repository administrator can separately make the quality check mandatory in branch protection/rulesets.

GitHub run, runner and deployment results are verified in Actions history, separately from local test evidence. Hosting remains on GitHub Pages. Markdown Accept negotiation and live MCP limitations are explicitly reported separately.

---

## Türkçe

<a id="test-strategy-tr"></a>

[README'ye dön — Türkçe](README.md#türkçe) · [Bakım rehberi](README.md#bakim-rehberi)

### Amaç ve kapsam

Bu kişisel portföy için öncelik, ziyaretçinin doğru bölüme ulaşması ve ajanların kamuya açık bilgiyi doğru okuyabilmesidir. Testler risk temelli seçildi. ISTQB'deki test seviyeleri, eşdeğer sınıflar, sınır değerler, durum geçişleri ve gereksinim izlenebilirliği yaklaşımı kullanıldı; bir sertifikasyon veya tam standart uygunluğu iddiası yoktur.

### Test katmanları ve izlenebilirlik

| Gereksinim / risk | Öncelik | Test seviyesi ve kapsam |
| --- | --- | --- |
| R-NAV-01/02/03: yanlış URL, boş ekran, yanlış bölüm eşleşmesi | Yüksek | Saf rota fonksiyonunda geçerli/geçersiz/bozuk kodlama/önek sınıfları; BDD gerçek menü ve hata kurtarma |
| R-NAV-04/05/08: geçmiş, animasyon veya ok sınırında bozulma | Yüksek | Geri/ileri, kesilen geçiş, okların sarma sınırı ve bölüm/aktif menü uyumu |
| R-MOTION-01–07: gizlenen mobil kayma, eksik bitiş olayı veya çakışan rota | Yüksek | Çekmece kapandıktan sonra gerçek transform kareleri ve hit test; ileri/geri sıra, azaltılmış hareket, hızlı/geçmiş/doğrudan rota, eksik/sıfır/iptal/duraklatma sınıfları; isteğe bağlı WebKit |
| R-NAV-06: geçiş tanımının geçersiz sınıf kullanması | Orta | 0–67 seçenekleri, -1/68/kesir/NaN sınırları; stil dosyasıyla sözleşme kontrolü |
| R-404-01/02: yanlış HTTP durumu veya kullanışsız hata ekranı | Yüksek | HTTP entegrasyonu, ortak kart bileşeni, odak ve klavye ile kurtarma |
| R-THEME-01/02/03/04: yanlış tema, bozuk/engelli depolama | Orta | Başlangıç ve tema modülü birim testleri; OS/saklanan tercih karar tablosu; gerçek tarayıcıda kalıcılık |
| R-CONTENT-01/02/03: içerik kaybı, bozuk HTML veya JavaScript bağımlılığı | Yüksek | Markdown dönüşümü, escaping, idempotent üretim, ham HTML, JavaScript kapalı tarayıcı |
| R-A11Y-01: yeni ekranlarda erişilebilirlik kusurları | Yüksek | Yeni 404 ve güven sayfalarında axe WCAG A/AA kontrolleri; gerçek klavye/odak senaryosu |
| R-DEPLOY-01: kaynak/test/bağımlılıkların yanlışlıkla yayımlanması | Yüksek | Yalnız public dosyalardan artifact; içerik eşitliği ve özel dizinlerin yokluğu |
| R-CI-01/02: yanlış retry başarısı veya yanlış kaynak sürümünü doğrulama | Yüksek | Gerçek Bash retry bloğu izole git/sleep taklitleriyle sınanır; test edilen tam SHA yayın sonrası doğrulamaya aktarılır |
| R-FIRST-01/02: pahalı kontrollerin erken çalışması veya testlerin ortak dosyaları değiştirmesi | Orta | CI adım sırası; izole proje kökünde içerik üretimi; asıl kaynağın değişmemesi |
| R-HTTP-01–07: eski probe önbelleği, soft-404, yanlış MIME, bozuk XML/JSON, ağ hatası ve bozuk CV bağlantısı | Yüksek | UUID kök/iç içe GET matrisi; bilerek bozulmuş yanıtlar; tam MIME ve gövde kanıtı; strict XML; gerçek CV linki + PDF header/imzası; platform sınırları ayrı tutulur |
| R-FILTER-01–14: Blog/Projects filtrelerinin birbirini etkilemesi veya yanlış içerik göstermesi | Yüksek | Aşağıdaki karar tablosu, durum geçişleri, gecikmeli/bozuk veri, responsive etiketler ve sayfalama sınırları; altı tarayıcı projesinde çalışır |
| R-BUTTON-01–04: takılı fare odağı, kütüphaneden gelen basılı durum rengi veya tutarsız hata etiketleri | Orta | İki hata görünümü; çift yönlü hover, basılı durum, Tab/Shift+Tab/Enter, korunan klavye odağı ve mobil hamburger; altı ekran/tema projesi |
| R-ICON-01–04: takılı dokunma hover'ı, fare odak çerçevesi veya kaybolan menü odağı | Yüksek | İki temada masaüstü/dokunmatik bırakma, klavye/Escape odağı, azaltılmış hareket ve güven sayfası hizalaması |
| R-SHELL-01–05: farklılaşan 404 düzeni, mesaj, iç içe bağlantılar veya yanlış HTTP başarısı | Yüksek | Kaynak kabuğu değiştiren üretim testi, ortak içerik/hedefler, yeni kök/iç içe yollarda gerçek 404, JS kapalı kurtarma ve ortak gezinme |
| R-TRUST-01–05: gereksiz güven sayfası başlıkları, bağlantısız sayfalar veya değişen Markdown | Orta | Tek erişilebilir dönüş eylemi; footer mevcut-sayfa semantiği ve çalışan hedefler; klavye/dokunma sonrası durum; 1280/375/320px sağ hizalama ve 44px hedefler; değişmeyen Markdown/keşif dosyaları ve tam kabuklu 404 |
| R-LINK-01/02: footer/iletişim tipografisi veya bağlantı semantiğinin değişmesi | Orta | Altı hesaplanmış font özelliği, mevcut SVG path eşitliği, ikon hizası, klavye ve yerel/yeni sekme hedefleri |
| R-RESUME-01–14: Resume kanıtlarının kaybolması, bölüm sırasının veya bağımsız açılır alanların bozulması | Yüksek | Sabit üretim metinleri/URL'leri ve PDF özeti; üç düz listede sıralı 64 ders; özet, akademik arka plan, beş iş ve 14 sertifika; bağımsız yerel açılım, gerçek PDF tıklaması, klavye/dokunma, JS kapalı ve Markdown eşitliği; iki temada 320/390/768/1280/1440px |
| R-DOC-01–03: dokümantasyon bağlantılarının yanlış dili açması | Orta | Dil bölümü kapsamı, eşleşen rehber/strateji anchor'ları, dönüş bağlantıları ve çevrilen risk/komutların eşitliği |
| R-EXTERNAL-01: isteğe bağlı randevu scripti yok veya storage engelli | Orta | İlk ziyaret script hatası; engelli kalıcılıkta badge kapatma ve tema çalışır; deterministik vendor double |
| JSON-LD, llms.txt, sitemap, JSON snapshot ve bağlantılar | Yüksek | Bütün amaçlanan public dosyalarda HTTP ve biçim kontrolleri |
| Mevcut filtre ve Medium davranışları | Regresyon | Önceki kategori ve makale testleri de bütün birim test koşularına dahildir |
| AC-01–15: boş reklam kabuğu, yanlış global SDK hedefi veya geç içeriğin kaybı | Yüksek | Bağımsız status tablosu; gerçek sayfa yaşam döngüsü, SDK load/error, senkron/geç status, cleanup, okuma konumu, kırpılmayan 600px içerik ve responsive etiket; Chromium/Firefox/WebKit; yalnız dış sağlayıcı taklittir |
| SM-01–15: yinelenen reklam veya bozulan Starred sayısı/odak | Yüksek | Saf benzersiz kart sınır tablosu; gerçek 20/40/60/100 ilerlemesi, partial grup, kota, panel/250px sınırı, kart sırası, odak ve kararlı içerik grupları; verilen In-feed ayarlarının birebir eşleşmesi ve kapalı yapılandırmada reklamsız devam |

404 kabuğu ikinci bir elle yazılmış sayfa olarak tutulmaz; portföy kaynağından üretilir. İki 404 bağlantısı normal, hover, klavye odağı ve basılı durumlarında değişmeyen Resume CTA'sıyla karşılaştırılır. axe testi regresyon kontrolüdür: kaynak kabuktan devralınan bulgular ve tema yüzeyinde ölçülen CTA paleti `inherited-accessibility-findings` içinde kaydedilir; yalnız bu doğrulanmış başlangıç durumuyla eşleşen bulgular kabul edilir. WCAG sertifikasyonu veya sıfır bulgu iddiası yoktur. Beklenmeyen her bulgu testi başarısız yapar. Dış bağlantı gezinmesi yerelde karşılanır; Contact yeni sekmeyi, Privacy yerel hedefini korumalıdır.

### Mobil geçiş yaşam döngüsü

Yeniden üretimde eski 220ms kayma, yaklaşık 250ms süren çekmece/örtü kapanışının altında çalışıyordu; 140ms'de hareketin çoğu bitmişken örtü görünürdü. Saydam çekmece alt öğeleri, miras alınan visibility geçişleri nedeniyle dokunmayı da yakalayabiliyordu. Kontrolcü yalnız animationend'e dayanıyor, gezinmeyi click ve hashchange üzerinden ayrı başlatıyordu. Regresyonda aynı rota için bekleyen kapanışın yeniden açılan menüyü kapattığı ve azaltılmış hareket kurallarının daha sonra yüklenen ana stil dosyası tarafından geçersiz kılındığı da doğrulandı; aynı rota seçimi artık iş planlamadan döner, çekmece hareket tercihi çekmece stillerinin yanında tanımlanır.

Ortak kabuk artık çekmece kapanışını bildirir ve kapalı içeriği inert yapar. Hash rotası kapanıştan sonra mevcut sıralı 2D kaymayı 300ms ile başlatır; yalnız son isteği bekletir, masaüstü seçim politikasını korur. 991px sınırı mevcut çekmece düzeniyle eşleşir; kaba işaretçi de mobil politikayı kullanır. İki kontrolcü küçük bir ortak tamamlanma gözlemcisini kullanır: Web Animations promise/olayları ile hesaplanmış CSS son süresi ve çizim sınırı. Sabit uyku, polling veya kalıcı will-change yoktur. Etkin olmayan sayfalar inert/aria-hidden; azaltılmış harekette kayma ve çekmece hareketi kaldırılır.

`npm run test:motion:webkit` yalnız geçiş spec'ini isteğe bağlı 390/820px WebKit projelerinde iki temada çalıştırır; tarayıcısı `npx playwright install webkit` ile kurulur. Normal CI kapısı Chromium olarak kalır. Playwright WebKit motor testidir, fiziksel iOS Safari kanıtı değildir; touch Chromium da fiziksel Android sonucu değildir. Mevcut denetim/GKP yürütme kayıtları kendi önceki baseline'ını anlatır; yeni yürütme raporu sayılmaz.

### TDD ve BDD uygulaması

Yeni tema regresyonu ve erişilebilirlik kontrast kontrolü önce başarısız çalıştırıldı, ardından düzeltildi. Bütün eski kodun başlangıçtan beri TDD ile yazıldığı iddia edilmez. Yeni ortak modüller saf fonksiyonlar veya küçük DOM bileşenleri olarak doğrudan sınanabilir.

BDD senaryoları Playwright Test içinde `Given / When / Then` adımlarıyla yürütülür; ayrı bir Cucumber çalışma zamanı kullanılmaz. Altı proje, 1440/390/320 piksel ile açık/koyu tema kombinasyonlarını kapsar. Mobil projelerde dokunmatik giriş ve mobil viewport da taklit edilir. Gerçek telefon donanımı veya Safari/Firefox kapsamı iddia edilmez.

Resume, çalışma anında veri indirmeden yerel details/summary kullanır. Kapalı önizlemeler dekoratiftir; erişilebilirlik ağacına ve üretilen Markdown'a alınmaz, tam semantik listelerde özgün öğeler korunur. `tests/fixtures/resume-content.json` üretim verisi değil, sabit regresyon referansıdır; yalnız onaylanmış içerik değişikliklerinde güncellenmelidir. `R-LINK-03`, Illinois kaydının korunan düzenini ve yeni sekme hedefini sınamadan önce sonraki sertifikaları açar. Yeni Resume birim testleri ve masaüstü okuma sırası senaryosu uygulamadan önce başarısız çalıştırıldı; odaklı axe kontrolü yeni açılır arayüzü kapsar, mevcut portföy bulguları ayrı izlenir.

### Blog ve Projects regresyon kapsamı

R-SYNC-UI-01–06 iki sayfanın salt okunur durum göstergelerini kapsar. Medium
tarihi son içerik değişikliğini, GitHub tarihi yayımlanan repo verisinin üretim
zamanını gösterir. Başarısız bir denemeden sonra bu tarihler korunabilir.
Medium RSS kontrolünün sonucunu son içerik değişikliğinden ayrı kaydeder. Başarılı
kontrolden sonra yazılar aynıysa yeni PR açılmaz. Bir hatanın ardından yazılar aynı
kalsa bile yeni başarı kaydı yayıma hazırlanır.
GitHub’da doğrulanmış eşitlemenin zamanı ve proje sayısı kayıtla uyuşuyorsa
**Synced** görünür. Veri alınamazsa iş akışı hata kaydını önceki liste ve tarihle
birlikte PR’a ekler. Bu kayıt yayımlandığında **Sync Failed** görünür. Eksik veya
tutarsız kayıtta gösterge **Status Unknown** olur. Testler geçerli
tarihin ve İstanbul saatinin korunmasını, eksik tarihi, yeni istek olmadan
detayların açılmasını, büyütülmüş metni ve kısa ekranda son bağlantıya erişimi
kapsar. GitHub detayları her zaman İngilizcedir. Medium ayrıntıları da İngilizcedir. TR/EN filtrelerinde son yazının dili seçimle eşleşiyorsa rozeti gizlenir. All seçiminde yazının dili gösterilir.

`R-PANEL-01–07`, gerçek tekerlek/dokunma olaylarıyla içerik kayarken sabit başlık/kontrol geometrisini sınar: tek dikey sahip, son içeriğe erişim, odağı koruyan kategori/dil sıfırlaması, tekrarlı seçim ve yatay kaydırma bağımsızlığı, sayfalama tuşları, inert/geçmiş/menü, yükleme/boş/hızlı sonuç durumları ve yazdırmada taşma kısıtlarının kaldırılması. 320/390/768/1440px, kısa yatay ekran ve ölçek 2 ile 720×450 CSS viewport üzerinden %200 masaüstü yeniden akış emülasyonu kapsanır. Bu, fiziksel cihaz veya tarayıcı menüsünden gerçek zoom ölçümü değildir. All/Summary, kaydırma konumları sıfır olsa da ayrı anlamlarını korur. Görünür yardımcı etiket kaldırılmış, erişilebilir gezinme adı korunmuştur. PANEL-07, dördüncü panel sayfası olan Contact için başlık/açıklama satırını, kısa ekranda doğal kaydırmayı, son bağlantıya tam erişimi, klavye sayfalamayı, rota/geçmiş sıfırlamasını ve yazdırma taşmasını doğrular.

`R-RESUME-NAV-01–07`, on hedefi gerçek kaydırma konteyneri/viewport geometrisiyle doğrular: All/Summary ayrımı, sabit hash/geçmiş, klavye odağı, öğenin yalnız yatay görünürleştirilmesi, açılır durumların korunması, hızlı istekler, iki hareket tercihi, yeniden etkinleşme ve tarayıcı geçmişi. Görünüm özellikleri Blog ile karşılaştırılır; iki temada 320/390/768/1440px, taşma ve odaklı axe taraması kapsanır. Manuel kaydırma seçimi değiştirmez. Geçiş sırasındaki son istek sabit süre yerine settled olayında yürütülür. NAV-07 sertifikalar kapalı/açık/kapalıyken Certifications için kesin üst hizalama, klavye odağı ve PDF düğmesinin tamamının görünürlüğünü sınar; 1785×934 ve uzun 1440×1400 masaüstü ile tablet ve mobil yüksekliklerini kapsar.

`R-DISCLOSURE-01–03`, ek kayıt sayılarını (0/1/çok basamak, kayıt ekleme/çıkarma), üretim tekrarlanabilirliğini, bağlamlı yerel erişilebilir adları, tek görünür/okunur Show More/Show Less eylemini, odağı ve 44px alanları sınar. Sabit CV/PDF, içerik sırası, bağımsızlık ve JS kapalı kontrolleri korunur. Derslerde 33/7/12; araçlarda 36/9/21/23; iş katkılarında 5/8/10/3; sertifikalarda 8 ek kayıt vardır. Summary sayaç içermez. Erişilebilirlik baseline'ı genişletilmez.

`tests/browser/categories.spec.mjs`, istekleri test başına sabit JSON snapshot'larıyla karşılar. Medium/GitHub hesabında içerik değişmesi test beklentilerini değiştirmez. Her senaryo yeni context ile başlar; senaryoların sırasına ve önceki seçime bağımlılık yoktur.

| Karar / geçiş | Otomatik kontrol |
| --- | --- |
| Blog dört kategori × üç dil | 12 kombinasyonda tam başlık listesi, en yeniden eskiye sıralama, dil/kategori rozetleri ve tek aktif/aria-pressed seçimi |
| Projects dört kategori | Sabitlenmiş + normal, yalnız sabitlenmiş, yalnız normal kartlar; bölüm görünürlüğü ve etiketler |
| Sayfalar arası bağımsızlık | Projects dört kategori × Blog dört kategori × üç dil: 48 durum; diğer sayfanın seçimi değişmez, geri dönüşte kartlar doğrulanır |
| Durum geçişleri | Menü, geri/ileri, tema değişimi, tekrar ziyaret, seri filtre değişiklikleri ve iç içe etiket hedeflerine tıklama |
| Boş sonuç ve kurtarma | Dil/kategori kesişiminde sıfır sonuç, boş proje kategorisi, tüm katalogların boş olması ve All'a dönüş |
| Hatalı veri | Ağ hatası, geçersiz JSON, dizi olmayan yanıt, kısmi kategori eksikliği; bir sayfadaki hata diğer sayfayı bozmaz |
| Geç gelen veri | İstek tamamlanmadan seçim yapılır; yükleme göstergesi korunur ve son seçimle doğru sonuç üretilir |
| Tanınmayan proje kategorisi | Eksik/yeni/prototip isimli metadata kartta ve filtrede aynı Software varsayılanına gider |
| Starred sınır değerleri | 0, 1, 19, 20, 21, 39, 40, 41 kayıt; üç noktalı sınırlar, kalan sayı, 20'lik artış, tekrar olmaması, kategori/gezinme sırasında ilerlemenin korunması |
| Boş owned / dolu starred kataloğu | Sahip olunan depolar boşken starred kartlar ve sayfalama kullanılabilir kalır |
| Uzun bölüm etiketleri | Her kategoride görünür etiketin sınırları kapsayıcısının içinde kalır; dar ekranda metin kesilmez. Dil seçiminde görsel active sınıfı ve aria-pressed aynı düğmeyi gösterir. |

Gecikmeli veride hatalı boş ekran ve tutarsız varsayılan kategori önce üç başarısız tarayıcı testiyle gösterildi, ardından düzeltildi. Bütün olası veri ve kullanıcı davranışlarının tüketildiği iddia edilmez; tanımlı filtre durum uzayı ve yüksek riskli sınırlar açıkça kapsanır.

### Güvenilir ve bakımı yapılabilir testler

FIRST ilkeleri bu proje için şu şekilde uygulanır:

- **Fast:** Birim/bileşen/HTTP katmanı CI'da tarayıcı indirilmeden çalışır; hata pahalı aşamaları ve yayını durdurur.
- **Independent:** Üretim ve paketleme testleri ayrı geçici proje kopyalarında çalışır. Testler kaynak dosyaları veya ortak yayın paketini değiştirmez; tarayıcı senaryoları ayrı context kullanır.
- **Repeatable:** Kilitli bağımlılıklar, yerel HTTP sunucusu ve dış servis izolasyonu kullanılır. İçerik üretiminin idempotent olması ayrıca doğrulanır.
- **Self-validating:** Kontroller açık assertion ve çıkış kodlarıyla sonuçlanır; raporları gözle yorumlamak geçme koşulu değildir.
- **Timely:** Yeni regresyon önce başarısız testle gösterilir, ardından düzeltilir. FIRST'teki Timely ve TDD'nin test-first döngüsü ilişkilidir; CI sırası tek başına TDD kanıtı değildir.

- Her tarayıcı senaryosu yeni context ve depolama ile başlar. Sunucular worker başına geçici yerel port kullanır ve kapanır.
- Sabit `sleep` yoktur; Playwright'ın yeniden deneyen durum doğrulamaları kullanılır. Test koşusu tekrarları `0` olarak ayarlıdır; aralıklı hata otomatik tekrarlarla gizlenmez.
- Harici Analytics/AdSense/Calendly kaynakları izole edilir. Testler dış servisin erişilebilirliğini veya randevu oluşturmayı doğrulamaz ve mesaj göndermez.
- Hata halinde trace, ekran görüntüsü ve video saklanır; iki shard'ın blob raporları HTML, JUnit ve JSON'a birleştirilir. CI artifact saklama süresi yedi gündür. Eksik rapor kalite kapısını başarısız yapar.
- Birim testlerinin TAP çıktısı da CI artifact'ine kaydedilir. Bash `pipefail` sayesinde raporu `tee` ile kaydetmek başarısız testi başarılıya çevirmez.
- axe denetimi yeni ekranları kapsar. Tüm eski portföy için WCAG sertifikasyonu değildir; otomasyon bütün kullanılabilirlik veya ekran okuyucu sorunlarını yakalayamaz.
- Windows'ta hazırlanmış piksel görüntüleri Linux CI için eşik olarak kullanılmaz. Ekran görüntüleri inceleme kanıtıdır; responsive taşma, semantik, odak ve kontrast otomatik doğrulanır. Önceki sürümle tipografi/geometri karşılaştırması ayrıca teslim kanıtlarında bulunur.

### Çalıştırma ve kalite kapısı

[Denetim](docs/testing/TEST-AUDIT.md) ve [GKP](docs/testing/GKP.md) kanıtları ve manuel kabul tasarımını içerir. R-A11Y-02 referansın kendisini sabit `tests/fixtures/accessibility-debt.json` ile sınar: yeni kural, hedef, severity ve değişen hata verisi sessizce eski borca dönüşemez. Fixture test sırasında üretilmez. R-RESUME-13 gerçek PDF tıklamasını sınar; byte/hash kontrolleri alt katmanda korunur. Birleşik filtre durumlarında yalnız adet değil, sıralı başlıklar karşılaştırılır. Ankara 37 kullanıcı onaylı ders, Gazi 11, lise 16 olarak kalır. R-RESUME-14 TÜBİTAK araç başlığını diğer araç başlıklarıyla computed tipografi üzerinden karşılaştırır; kısa liste açık kalır.

`npm run test:coverage` isteğe bağlı olarak rota/tema/filtre birim alt kümesini Node'un yerleşik deneysel V8 aracıyla ölçer; tüm sitenin browser coverage'ı veya yüzde kapısı değildir. Manuel fixture komutları ve kontrollü JSON bırakma GKP'dedir. Belge doğrulaması manuel kabulü yürütmez; çalıştırılmayan adımlar Not Run kalır. Resume bölüm gezinmesi ve sabit kontrol panelleri kendilerine ait tarayıcı testleriyle kapsanır.

```powershell
npm ci
npx playwright install chromium
npm run build
npm run verify -- --local --artifact --all --output=verification-local.json
```

`npm run build` sırasıyla içerik üretimi, bütün birim/bileşen/HTTP testleri, `.pages-site` paketleme/metadata ve o artifact üzerinde tarayıcı regresyonunu çalıştırır. Bir aşama başarısızsa sonraki aşamaya geçmez. Hızlı geliştirme için `npm run test:unit`; yalnız üretim için `npm run generate`; kaynak üzerinde tarayıcı testi için `npm run test:browser`, paket için `npm run test:artifact` kullanılabilir. Önceki `test:bdd` adı kaldırıldı: davranış odaklı açıklamalar Playwright'ı formal BDD framework'ü yapmaz. `npm test` birim/bileşen/HTTP katmanını çalıştırır; tam yerel kapı `npm run build` komutudur. CI ayrıca [CI/CD rehberindeki](docs/CI-CD.md) statik, artifact endpoint ve production kontrollerini yürütür.

### GitHub Actions ve GitHub Pages

`pages.yml`, her ana dal push'unda, pull request'te, elle tetiklemede ve başarılı veri senkronizasyonundan sonra ortak kalite iş akışını çağırır. Pull request yalnız test edilir. Ana dal için deploy işi kalite işine `needs` ile bağlıdır; yalnız test edilen `.pages-site` artifact'i yayımlanır. Yayın sonrası gerçek site tekrar doğrulanır. Veri senkronizasyonunda GITHUB_TOKEN ile atılan commit'lerin yeni push koşusu üretmemesi `workflow_run` tetikleyicisiyle karşılanır.

Bu yayın kapısı GitHub deposunda **Settings → Pages → Build and deployment → Source: GitHub Actions** seçeneğiyle etkinleştirilmiştir. Eski “Deploy from a branch” seçeneğine dönülürse testlerden bağımsız yayın gerçekleşebilir; yalnız test dosyası eklemek bunu engellemez. Branch protection/ruleset içinde kalite kontrolünü zorunlu yapmak ayrıca depo yöneticisinin yapabileceği bir işlemdir.

GitHub üzerindeki koşu, runner ve yayın sonuçları Actions geçmişinden doğrulanır; bu sonuçlar yerel test kanıtlarından ayrıdır. Hosting GitHub Pages olarak kalır. Markdown Accept müzakeresi ve canlı MCP sınırlamaları test raporunda açıkça ayrı tutulur.

### Artifact build identity

The packaged HTML build link is tested through the real package function and HTTP
preview, not by injecting the feature into the DOM. `build-version.test.js` covers
context validation, resolved source, marker/inventory/source-byte integrity,
rerun names, artifact identity and rejection of an old build on the same SHA.
`build-version.spec.mjs` covers native links/new tabs, no-JS static documents,
shared hash-route identity, drawer Tab/Escape, short windows, long run numbers,
CSS zoom and an old open document beside a new artifact. It participates in the
existing Chromium matrix and Firefox/WebKit keyboard matrix. The independent
430px cache projects retain their original scope. Existing package privacy,
quality gates, zero retries and strict assertions remain mandatory.

Full OS/browser-menu zoom, screen-reader output, physical devices and actual
GitHub rerun execution need separate manual evidence; CSS zoom/engine emulation
and deterministic rerun tests do not establish those manual results.

## Interface Copy / Arayüz Metinleri

R-UI-COPY-01 and R-SYNC-UI-01 through 06 cover authored labels, published evidence, time and localized disclosure behavior. Use the [style guide checklist](docs/design/ui-content-style-guide.md#review-checklist--inceleme-listesi) for contextual grammar and external names. Record manual findings separately from test results.

Dilbilgisi ve terim seçimi kılavuzla incelenir. Testler kaynak etiketlerini, erişilebilir adları ve yayımlanmış durumları doğrular. Medium ve GitHub ayrıntıları tüm filtrelerde İngilizce kalır.
