# Mırmır 🐾

**[▶ Mırmır’ı aç ve kendi dostunu oluştur](https://furkan8016.github.io/Mirmir/)**

Apple çipli Mac · macOS 13 ve üzeri · Türkçe · Deneme sürümü

**İlk kez mi geldin?** Yukarıdaki bağlantıyla siteye git. GitHub hesabı açmana, dosya listesine bakmana veya yeşil Code düğmesini kullanmana gerek yok.

1. **Peynir’i dene** veya aynı hayvanın altı fotoğrafını seç.
2. **Masaüstüme getir** düğmesine bas. Sana özel tek bir ZIP iner.
3. ZIP’i İndirilenler’de aç. Sitenin verdiği komutu kopyala. ⌘ + Boşluk ile Terminal’i bul, komutu yapıştır ve Enter’a bas.

Bu sürüm Mac’inde derlenir. Apple’ın komut satırı araçlarını yüklemen istenirse kurulumdan sonra aynı komutu yeniden çalıştır. Komut paketteki **ONCE-BENI-OKU.txt** dosyasında da var. Apple noter onayı henüz yok. Mac güvenlik ayarlarını kapatma.

[![Peynir’in yürüyüşü, gerinmesi, sırtüstü uykusu ve köprü pozu](docs/peynir.png)](https://furkan8016.github.io/Mirmir/)

## Peynir nasıl davranıyor?

İmleci patilerine yakın gezdir. Yürüyüşü hızlanır ve yanına yaklaşınca yavaşlar. Pencerenin üstünde yer varsa patilerini kenardan sarkıtabilir. Kendi hâline bırakırsan köşeye çekilip uyur.

- **Uyandırmak için** üstüne tıkla. Önce gerinir, sonra yanına gelir.
- **Odaklanmak için** üst menüdeki patiden “Köşende uyu”yu seç.
- **Çağırmak için** pati menüsünden “Yanıma gel”i seç. İmlecin yatay konumuna gelir.
- **Çıkmak için** pati menüsünden “Mırmır’ı kapat”ı seç veya Peynir’e sağ tıkla.

## Güncelleme

1. Açık Mırmır’ı kapat. Çok eski sürümde pati menüsü yoksa hayvana sağ tıkla.
2. [Siteyi aç](https://furkan8016.github.io/Mirmir/) ve istediğin dostu tekrar oluştur. Yeni ayarlar için eski profilin yerini yeni profil alır. Saklamak istediğin önceki ZIP’i koru.
3. Yeni ZIP’i aç ve **bu indirme için verilen** komutu çalıştır. Sadece indirmek hiçbir şeyi değiştirmez.

Yeni uygulama derlenip yerel imzası doğrulandıktan sonra kurulum, kullanıcı klasöründeki `~/Applications` altında tanıdığı Mirmir.app, Mirmir2.app ve eski tarihli Mirmir kopyalarını Çöp Sepeti’ne taşır. Yeni uygulamayı `~/Applications/Mirmir.app` olarak açar. Ana `/Applications` klasöründe veya başka bir yerde eski bir kopyan varsa onu Finder’dan ayrıca Çöp Sepeti’ne taşı.

## Kaldırma

Pati menüsünden **Mırmır’ı kaldır…** seçeneğini seç ve onayla. Bu uygulama Çöp Sepeti’ne taşınır, kaydedilen son profil silinir. İndirilen arşiv, açılmış klasör ve özgün fotoğraflar yerinde kalır.

Eski sürümde bu seçenek yoksa uygulamayı kapat, Finder’da ⇧ + ⌘ + G ile `~/Applications` klasörünü aç ve ilgili Mirmir uygulamasını Çöp Sepeti’ne taşı. Gerekirse ana Uygulamalar klasörüne de bak. İndirdiğin ZIP’leri ayrıca silebilirsin.

## Destek

Projeyi beğendiysen GitHub’da giriş yapıp sayfanın üstündeki **☆ Star** düğmesine basabilirsin. Düğmede **Starred** yazıyorsa yıldızın zaten kayıtlı. İndirme herkese açık ve yıldız vermek isteğe bağlı.

<a id="katki"></a>
## Katkı ver

- [Bir sorun bildir](https://github.com/Furkan8016/Mirmir/issues/new) veya bir hayvan davranışı öner. Mac modelini, macOS sürümünü, beklediğin ve gördüğün davranışı yaz. Kişisel fotoğraf, kurulum paketi veya parola ekleme.
- [Katkı rehberini incele](CONTRIBUTING.md). Küçük ve test edilebilir bir iyileştirme öner. Projenin henüz açık kaynak lisansı yok.

<details>
<summary>How it works · Privacy and limitations</summary>

The site downloads Transformers.js and the [DETR model](https://huggingface.co/Xenova/detr-resnet-50-panoptic) from jsDelivr and Hugging Face. The browser estimates species, colours and silhouette ratios. Model loading depends on browser and network support. If inference fails, use manual controls. True size cannot be inferred. Custom pets use templates and extracted portraits. Peynir has a dedicated 16-cell atlas with a four-frame walk cycle. Sequences vary, but frames are finite.

The app does not send photos for remote inference. ZIPs, locally compiled apps and saved settings may contain portrait fragments. Do not publish them. The desktop viewer tracks window rectangles, not screen pixels. Overlapping windows, multiple screens and full-screen apps may affect positioning. The preview simulates two windows.

</details>

<details>
<summary>Build and release</summary>

## Develop

Run `node scripts/base.mjs` after changing desktop code. Serve docs over HTTP. Run `node tests.cjs` and `node scripts/test-package.cjs /tmp/check.zip` with Node 22 or newer. On a Mac, `bash install.sh --check` builds and verifies a temporary local app.

## Publish on GitHub Pages

1. Push the project contents including .github/workflows to the main branch. Under Settings → Pages choose GitHub Actions. The check workflow builds the local package on macOS. Check the result before publishing.
2. Protect the mac-release environment, restrict it to main and trusted maintainers, and review release code before allowing it to use signing credentials. Run **Publish Mirmir** manually. Disable the signing input only for an explicitly labelled source beta.
3. For an approved release, the project owner needs Apple Developer Program membership, a Developer ID Application certificate with its private key, and access to Apple's notary service. In the protected environment configure APPLE_CERT_P12 (base64), APPLE_CERT_PASSWORD, APPLE_API_KEY (base64 team App Store Connect .p8), APPLE_KEY_ID and APPLE_ISSUER. Keep secrets out of source, chat and issues.
4. With signing enabled, the workflow signs the app, submits it to Apple, staples and validates the ticket, recreates an example download and checks its signature and Gatekeeper assessment before deploying. Failure blocks publication. A signed build never rewrites the app with user data.
5. Test the downloaded ZIP on a clean Apple silicon Mac, including the first launch, permissions, focus, profile loading, paws menu and a moving window. The CI checks do not replace this test.

[Apple Developer ID](https://developer.apple.com/help/glossary/developer-id-certificate/) · [Notarization](https://developer.apple.com/documentation/security/customizing-the-notarization-workflow/) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
</details>
