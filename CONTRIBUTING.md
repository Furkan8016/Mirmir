# Mırmır’a katkı

Kod veya dokümantasyonda bir iyileştirme yapmak istiyorsan önce [mevcut konulara bak](https://github.com/Furkan8016/Mirmir/issues). Projede henüz bir kullanım lisansı yok. Değişikliği ve gerekli izinleri bakım sorumlusuyla konuş. Fotoğraf, özel profil, sertifika, anahtar ya da kişiselleştirilmiş uygulama yükleme.

## Başlangıç fikirleri

- **Erişilebilirlik:** Önizlemede klavyeyle oynatmayı ve görünür odağı iyileştir. Sadece klavyeyle denediğin adımları paylaş.
- **Hareket:** Bir köpeğin koklayıp beklemesini daha doğal yapan kısa bir geçiş öner. Yeni davranışı bir testle göster.
- **Ekran düzeni:** Ekran çözünürlüğü değişince konumun görünür kaldığını gösteren bir test ekle.
- **Anlatım:** İlk kez kuranların takıldığı bir adımı örnekle ve daha sade bir yönerge öner.

Tek bir konuyu çözen değişikliği ayrı bir dalda hazırla. Pull request açıklamasında sorunu, değişikliği ve nasıl denediğini anlat. Kendi çalışmanı gönder. Gönderiler bakım sorumlusunun incelemesinden sonra birleştirilebilir.

## Geliştirme

Node.js 22 veya üzeri ile proje kökünde çalıştır.

```sh
node tests.cjs
node scripts/base.mjs
node scripts/test-package.cjs /tmp/mirmir-test.zip
```

Web arayüzü docs klasöründen HTTP ile sunulur. Mac üzerinde derleme kontrolü için `bash install.sh --check` kullan. Üretilen base.json dosyasında yalnızca temiz kaynakların bulunduğunu kontrol et.
