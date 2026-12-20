# Mırmır

A Mac desktop companion and a six-photo pet editor. Peynir is a black-and-white cat who likes to nap across two pieces of furniture. Here he borrows window edges.

![Peynir’s illustrations](docs/peynir.png)

## Mac’te kullan

Apple çipli Mac ve macOS 13 veya üzeri için geliştiriliyor. Web sayfasında Peynir ile başla veya kendi dostunun altı fotoğrafını seç. **Masaüstüme getir** tek bir kişisel ZIP hazırlar.

- Deneme sürümünde paketi İndirilenler’de aç. Sayfada gösterilen komutu inceleyip Terminal’de çalıştır. Kaynak kod Mac’inde derlenir ve yerel olarak imzalanır. Apple komut satırı araçları eksikse kurulumdan sonra aynı komutu tekrar çalıştır. Komutu paketteki Baslangic.txt içinde de bulabilirsin.
- Apple tarafından onaylanmış bir dağıtım yayımlandığında ZIP’in içindeki Mirmir uygulamasına çift tıklamak yeterlidir. Ayarların ilk açılışta yüklenebilmesi için dosyaları birlikte tut. Mac paketi ayrı bir konumda açarsa pati menüsünden Profil seç ile aynı klasördeki Mirmir.json dosyasını seç.
- Pati menüsünden uygulamayı kapatabilirsin. Yerel kurulum kullanıcı klasörünün Applications bölümünde görünür. Geliştirici programına kaydedilmemiş yerel sürüm Apple noter onayı taşımaz. Mac güvenlik ayarlarını değiştirme.

## How it works

The editor runs in the browser. It downloads Transformers.js and a [DETR model](https://huggingface.co/Xenova/detr-resnet-50-panoptic) from jsDelivr and Hugging Face. Model availability depends on connectivity, browser support and host policies. The app does not send original photos to an inference service. The ZIP and local settings can contain extracted image fragments. Treat personalized packages as private.

The six images provide votes for cat or dog, masked coat colours and a rough silhouette ratio. If inference fails the editor uses central colour sampling and manual correction. It cannot infer true size. Personalized animations use drawing templates. Peynir has a dedicated 16-cell illustrated atlas based on five reference photos. Sequences vary but keyframes are finite.

The local macOS app hosts bundled WebKit content, tracks onscreen window rectangles and follows the main display. It does not record screen pixels. Overlap, full-screen apps, and multiple displays can affect results. The browser preview uses simulated edges.

## Develop

Run `node scripts/base.mjs` after changing desktop code. Serve docs over HTTP. Run `node tests.cjs` and `node scripts/test-package.cjs /tmp/check.zip` with Node 22 or newer. On a Mac, `bash install.sh --check` builds and verifies a temporary local app.

## Publish on GitHub Pages

1. Push the project contents including .github/workflows to the main branch. Under Settings → Pages choose GitHub Actions. The check workflow builds the local package on macOS. Check the result before publishing.
2. Protect the mac-release environment, restrict it to main and trusted maintainers, and review release code before allowing it to use signing credentials. Run **Publish Mirmir** manually. Disable the signing input only for an explicitly labelled source beta.
3. For an approved release, the project owner needs Apple Developer Program membership, a Developer ID Application certificate with its private key, and access to Apple's notary service. In the protected environment configure APPLE_CERT_P12 (base64), APPLE_CERT_PASSWORD, APPLE_API_KEY (base64 team App Store Connect .p8), APPLE_KEY_ID and APPLE_ISSUER. Keep secrets out of source, chat and issues.
4. With signing enabled, the workflow signs the app, submits it to Apple, staples and validates the ticket, recreates an example download and checks its signature and Gatekeeper assessment before deploying. Failure blocks publication. A signed build never rewrites the app with user data.
5. Test the downloaded ZIP on a clean Apple silicon Mac, including the first launch, permissions, focus, profile loading, paws menu and a moving window. The CI checks do not replace this test.

[Apple Developer ID](https://developer.apple.com/help/glossary/developer-id-certificate/) · [Notarization](https://developer.apple.com/documentation/security/customizing-the-notarization-workflow/) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
