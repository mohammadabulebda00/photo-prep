const messageKeys = 'title intro settings pick drop folder widths quality run local compare download empty before after reduction version details file demo sample custom processing finished failed noWidths noFiles split language images archiving'.split(' ');

const messages = {
  ar: ['العربية', 'تجهيز صور الويب|خفّف حجم الصور وقارنها بالأصل قبل استخدامها في موقعك.|إعدادات التصدير|اختيار صور|أو اسحبها إلى هنا|اختيار مجلد|عرض الصور بالبكسل|جودة WebP|تجهيز الصور|تُعالَج الصور على جهازك.|مقارنة الصور|تنزيل ZIP|اختر صورًا لتظهر المقارنة هنا.|الأصل|بعد التجهيز|الفرق في الحجم|عرض النسخة|أحجام كل صورة|الملف|عرض عينة ليالي عنزا|ليالي عنزا · عينة|صورك|جارٍ تجهيز الصور|اكتمل التجهيز|تعذّرت معالجة هذه الملفات|اختر عرضًا واحدًا على الأقل.|اختر صور JPG أو PNG أو WebP.|حرّك الفاصل لمقارنة الأصل بنسخة WebP|لغة الواجهة|الصور|جارٍ تجهيز ملف ZIP'],
  en: ['English', 'Prepare images for the web|Make images smaller and compare them with the originals before publishing.|Export settings|Choose images|or drop them here|Choose a folder|Image widths in pixels|WebP quality|Prepare images|Images are processed on your device.|Compare images|Download ZIP|Choose images to start comparing.|Original|Optimized|Size difference|Preview size|Size by image|File|Show Layali Anza sample|Layali Anza · Sample|Your images|Preparing images|Images are ready|These files could not be processed|Choose at least one width.|Choose JPG, PNG or WebP images.|Slide to compare the original and WebP|Interface language|Images|Preparing ZIP'],
  fr: ['Français', 'Préparer des images pour le web|Allégez vos images et comparez-les aux originaux avant publication.|Paramètres d’export|Choisir des images|ou déposez-les ici|Choisir un dossier|Largeurs en pixels|Qualité WebP|Préparer les images|Les images sont traitées sur votre appareil.|Comparer les images|Télécharger le ZIP|Choisissez des images pour les comparer.|Original|Optimisée|Écart de taille|Taille de l’aperçu|Taille par image|Fichier|Afficher l’exemple Layali Anza|Layali Anza · Exemple|Vos images|Préparation des images|Les images sont prêtes|Impossible de traiter ces fichiers|Choisissez au moins une largeur.|Choisissez des images JPG, PNG ou WebP.|Faites glisser pour comparer l’original et le WebP|Langue de l’interface|Images|Préparation du ZIP'],
  es: ['Español', 'Prepara imágenes para la web|Reduce el tamaño de las imágenes y compáralas con los originales antes de publicar.|Ajustes de exportación|Elegir imágenes|o arrástralas aquí|Elegir una carpeta|Anchos en píxeles|Calidad WebP|Preparar imágenes|Las imágenes se procesan en tu dispositivo.|Comparar imágenes|Descargar ZIP|Elige imágenes para empezar la comparación.|Original|Optimizada|Diferencia de tamaño|Tamaño de vista previa|Tamaño por imagen|Archivo|Ver muestra de Layali Anza|Layali Anza · Muestra|Tus imágenes|Preparando imágenes|Imágenes listas|No se pudieron procesar estos archivos|Elige al menos un ancho.|Elige imágenes JPG, PNG o WebP.|Desliza para comparar el original con WebP|Idioma de la interfaz|Imágenes|Preparando ZIP'],
  de: ['Deutsch', 'Bilder fürs Web vorbereiten|Verkleinere Bilder und vergleiche sie vor dem Veröffentlichen mit den Originalen.|Exporteinstellungen|Bilder auswählen|oder hierher ziehen|Ordner auswählen|Breiten in Pixeln|WebP-Qualität|Bilder vorbereiten|Die Bilder werden auf deinem Gerät verarbeitet.|Bilder vergleichen|ZIP herunterladen|Wähle Bilder für den Vergleich aus.|Original|Optimiert|Größenunterschied|Vorschaugröße|Größe je Bild|Datei|Beispiel Layali Anza anzeigen|Layali Anza · Beispiel|Deine Bilder|Bilder werden vorbereitet|Bilder sind fertig|Diese Dateien konnten nicht verarbeitet werden|Wähle mindestens eine Breite.|Wähle JPG-, PNG- oder WebP-Bilder.|Schieben, um Original und WebP zu vergleichen|Sprache der Oberfläche|Bilder|ZIP wird vorbereitet'],
  pt: ['Português', 'Prepare imagens para a web|Reduza o tamanho das imagens e compare com os originais antes de publicar.|Configurações de exportação|Selecionar imagens|ou solte aqui|Selecionar pasta|Larguras em pixels|Qualidade WebP|Preparar imagens|As imagens são processadas no seu dispositivo.|Comparar imagens|Baixar ZIP|Selecione imagens para começar a comparação.|Original|Otimizada|Diferença de tamanho|Tamanho da prévia|Tamanho por imagem|Arquivo|Ver amostra Layali Anza|Layali Anza · Amostra|Suas imagens|Preparando imagens|Imagens prontas|Não foi possível processar estes arquivos|Selecione pelo menos uma largura.|Selecione imagens JPG, PNG ou WebP.|Deslize para comparar o original com WebP|Idioma da interface|Imagens|Preparando ZIP'],
  it: ['Italiano', 'Prepara immagini per il web|Alleggerisci le immagini e confrontale con gli originali prima di pubblicarle.|Impostazioni di esportazione|Scegli immagini|o trascinale qui|Scegli una cartella|Larghezze in pixel|Qualità WebP|Prepara immagini|Le immagini vengono elaborate sul tuo dispositivo.|Confronta immagini|Scarica ZIP|Scegli immagini per iniziare il confronto.|Originale|Ottimizzata|Differenza di peso|Dimensione di anteprima|Peso per immagine|File|Mostra esempio Layali Anza|Layali Anza · Esempio|Le tue immagini|Preparazione delle immagini|Immagini pronte|Impossibile elaborare questi file|Scegli almeno una larghezza.|Scegli immagini JPG, PNG o WebP.|Scorri per confrontare originale e WebP|Lingua dell’interfaccia|Immagini|Preparazione ZIP'],
  tr: ['Türkçe', 'Görselleri web için hazırla|Görselleri küçült ve yayınlamadan önce orijinalleriyle karşılaştır.|Dışa aktarma ayarları|Görsel seç|veya buraya sürükle|Klasör seç|Piksel cinsinden genişlikler|WebP kalitesi|Görselleri hazırla|Görseller cihazında işlenir.|Görselleri karşılaştır|ZIP indir|Karşılaştırmak için görsel seç.|Orijinal|İşlenmiş|Boyut farkı|Önizleme boyutu|Görsel başına boyut|Dosya|Layali Anza örneğini göster|Layali Anza · Örnek|Görsellerin|Görseller hazırlanıyor|Görseller hazır|Bu dosyalar işlenemedi|En az bir genişlik seç.|JPG, PNG veya WebP görselleri seç.|Orijinal ve WebP’yi karşılaştırmak için kaydır|Arayüz dili|Görseller|ZIP hazırlanıyor'],
  fa: ['فارسی', 'آماده‌سازی تصاویر برای وب|حجم تصاویر را کاهش دهید و پیش از انتشار با نسخهٔ اصلی مقایسه کنید.|تنظیمات خروجی|انتخاب تصاویر|یا اینجا رها کنید|انتخاب پوشه|عرض بر حسب پیکسل|کیفیت WebP|آماده‌سازی تصاویر|تصاویر روی دستگاه شما پردازش می‌شوند.|مقایسهٔ تصاویر|دانلود ZIP|برای شروع مقایسه تصویر انتخاب کنید.|اصلی|بهینه‌شده|تفاوت حجم|اندازهٔ پیش‌نمایش|حجم هر تصویر|فایل|نمایش نمونهٔ لیالی عنزا|لیالی عنزا · نمونه|تصاویر شما|در حال آماده‌سازی تصاویر|تصاویر آماده‌اند|پردازش این فایل‌ها ممکن نبود|حداقل یک عرض انتخاب کنید.|تصاویر JPG، PNG یا WebP انتخاب کنید.|برای مقایسهٔ نسخهٔ اصلی و WebP بکشید|زبان رابط|تصاویر|در حال آماده‌سازی ZIP'],
  he: ['עברית', 'הכנת תמונות לאינטרנט|הקטינו את התמונות והשוו אותן למקור לפני הפרסום.|הגדרות ייצוא|בחירת תמונות|או גררו לכאן|בחירת תיקייה|רוחב בפיקסלים|איכות WebP|הכנת תמונות|התמונות מעובדות במכשיר שלכם.|השוואת תמונות|הורדת ZIP|בחרו תמונות כדי להתחיל בהשוואה.|מקור|ממוטבת|הפרש בגודל|גודל תצוגה מקדימה|גודל לכל תמונה|קובץ|הצגת דוגמת ליאלי ענזה|ליאלי ענזה · דוגמה|התמונות שלכם|מכינים את התמונות|התמונות מוכנות|לא ניתן לעבד את הקבצים האלה|בחרו לפחות רוחב אחד.|בחרו תמונות JPG, PNG או WebP.|החליקו להשוואה בין המקור ל־WebP|שפת הממשק|תמונות|מכינים את קובץ ה־ZIP'],
  ur: ['اردو', 'ویب کے لیے تصاویر تیار کریں|تصاویر کا حجم کم کریں اور شائع کرنے سے پہلے اصل سے موازنہ کریں۔|برآمد کی ترتیبات|تصاویر منتخب کریں|یا یہاں چھوڑیں|فولڈر منتخب کریں|پکسل میں چوڑائی|WebP کا معیار|تصاویر تیار کریں|تصاویر آپ کے آلے پر تیار ہوتی ہیں۔|تصاویر کا موازنہ|ZIP ڈاؤن لوڈ کریں|موازنہ شروع کرنے کے لیے تصاویر منتخب کریں۔|اصل|تیار شدہ|حجم کا فرق|پیش منظر کا سائز|ہر تصویر کا حجم|فائل|لیالی عنزا کا نمونہ دکھائیں|لیالی عنزا · نمونہ|آپ کی تصاویر|تصاویر تیار کی جا رہی ہیں|تصاویر تیار ہیں|یہ فائلیں تیار نہیں ہو سکیں|کم از کم ایک چوڑائی منتخب کریں۔|JPG، PNG یا WebP تصاویر منتخب کریں۔|اصل اور WebP کے موازنے کے لیے سرکائیں|انٹرفیس کی زبان|تصاویر|ZIP تیار کیا جا رہا ہے'],
  ru: ['Русский', 'Подготовка изображений для сайта|Уменьшайте размер изображений и сравнивайте их с оригиналами перед публикацией.|Настройки экспорта|Выбрать изображения|или перетащите сюда|Выбрать папку|Ширина в пикселях|Качество WebP|Подготовить изображения|Изображения обрабатываются на вашем устройстве.|Сравнение изображений|Скачать ZIP|Выберите изображения для сравнения.|Оригинал|После обработки|Разница в размере|Размер просмотра|Размер каждого изображения|Файл|Показать пример Layali Anza|Layali Anza · Пример|Ваши изображения|Подготовка изображений|Изображения готовы|Не удалось обработать эти файлы|Выберите хотя бы одну ширину.|Выберите изображения JPG, PNG или WebP.|Передвиньте ползунок для сравнения оригинала и WebP|Язык интерфейса|Изображения|Подготовка ZIP'],
  zh: ['简体中文', '准备网页图片|缩小图片，在发布前与原图对比。|导出设置|选择图片|或拖到这里|选择文件夹|图片宽度（像素）|WebP 质量|处理图片|图片仅在您的设备上处理。|对比图片|下载 ZIP|选择图片即可开始对比。|原图|优化后|大小差异|预览尺寸|各图片大小|文件|查看 Layali Anza 示例|Layali Anza · 示例|您的图片|正在处理图片|图片已处理|无法处理以下文件|请至少选择一种宽度。|请选择 JPG、PNG 或 WebP 图片。|滑动以对比原图与 WebP|界面语言|图片|正在准备 ZIP'],
  ja: ['日本語', 'ウェブ用の画像を準備|画像を軽くして、公開前に元の画像と比較できます。|書き出し設定|画像を選択|またはここにドロップ|フォルダーを選択|画像の幅（ピクセル）|WebP の画質|画像を処理|画像はお使いの端末上で処理されます。|画像を比較|ZIP をダウンロード|比較する画像を選択してください。|元の画像|処理後|サイズの差|プレビューの幅|画像ごとのサイズ|ファイル|Layali Anza のサンプルを表示|Layali Anza · サンプル|選択した画像|画像を処理しています|画像の処理が完了しました|これらのファイルを処理できませんでした|幅を少なくとも一つ選択してください。|JPG、PNG、WebP の画像を選択してください。|スライドして元の画像と WebP を比較|表示言語|画像|ZIP を準備しています'],
  ko: ['한국어', '웹용 이미지 준비|이미지 용량을 줄이고 게시하기 전에 원본과 비교하세요.|내보내기 설정|이미지 선택|또는 여기에 끌어 놓기|폴더 선택|이미지 너비(픽셀)|WebP 품질|이미지 처리|이미지는 기기에서 처리됩니다.|이미지 비교|ZIP 다운로드|비교할 이미지를 선택하세요.|원본|처리 후|용량 차이|미리보기 크기|이미지별 용량|파일|Layali Anza 예시 보기|Layali Anza · 예시|선택한 이미지|이미지 처리 중|이미지 처리 완료|이 파일을 처리할 수 없습니다|너비를 하나 이상 선택하세요.|JPG, PNG 또는 WebP 이미지를 선택하세요.|슬라이더로 원본과 WebP 비교|인터페이스 언어|이미지|ZIP 준비 중'],
  hi: ['हिन्दी', 'वेब के लिए चित्र तैयार करें|चित्रों का आकार घटाएँ और प्रकाशित करने से पहले मूल चित्रों से तुलना करें।|निर्यात सेटिंग|चित्र चुनें|या यहाँ छोड़ें|फ़ोल्डर चुनें|पिक्सेल में चौड़ाई|WebP गुणवत्ता|चित्र तैयार करें|चित्र आपके डिवाइस पर संसाधित होते हैं।|चित्रों की तुलना|ZIP डाउनलोड करें|तुलना शुरू करने के लिए चित्र चुनें।|मूल|प्रसंस्कृत|आकार का अंतर|पूर्वावलोकन का आकार|प्रति चित्र आकार|फ़ाइल|Layali Anza का नमूना दिखाएँ|Layali Anza · नमूना|आपके चित्र|चित्र तैयार हो रहे हैं|चित्र तैयार हैं|इन फ़ाइलों को संसाधित नहीं किया जा सका|कम से कम एक चौड़ाई चुनें।|JPG, PNG या WebP चित्र चुनें।|मूल और WebP की तुलना के लिए स्लाइड करें|इंटरफ़ेस की भाषा|चित्र|ZIP तैयार हो रही है'],
  id: ['Bahasa Indonesia', 'Siapkan gambar untuk web|Perkecil ukuran gambar dan bandingkan dengan aslinya sebelum diterbitkan.|Pengaturan ekspor|Pilih gambar|atau jatuhkan di sini|Pilih folder|Lebar dalam piksel|Kualitas WebP|Siapkan gambar|Gambar diproses di perangkat Anda.|Bandingkan gambar|Unduh ZIP|Pilih gambar untuk memulai perbandingan.|Asli|Dioptimalkan|Selisih ukuran|Ukuran pratinjau|Ukuran tiap gambar|Berkas|Tampilkan contoh Layali Anza|Layali Anza · Contoh|Gambar Anda|Menyiapkan gambar|Gambar sudah siap|Berkas ini tidak dapat diproses|Pilih setidaknya satu lebar.|Pilih gambar JPG, PNG, atau WebP.|Geser untuk membandingkan gambar asli dan WebP|Bahasa antarmuka|Gambar|Menyiapkan ZIP'],
  bn: ['বাংলা', 'ওয়েবের জন্য ছবি প্রস্তুত করুন|ছবির আকার কমিয়ে প্রকাশের আগে মূল ছবির সঙ্গে তুলনা করুন।|রপ্তানি সেটিংস|ছবি বেছে নিন|অথবা এখানে টেনে আনুন|ফোল্ডার বেছে নিন|পিক্সেলে ছবির প্রস্থ|WebP গুণমান|ছবি প্রস্তুত করুন|ছবি আপনার ডিভাইসেই প্রক্রিয়া করা হয়।|ছবি তুলনা|ZIP ডাউনলোড|তুলনা শুরু করতে ছবি বেছে নিন।|মূল|প্রস্তুত|আকারের পার্থক্য|প্রিভিউয়ের আকার|প্রতি ছবির আকার|ফাইল|Layali Anza নমুনা দেখুন|Layali Anza · নমুনা|আপনার ছবি|ছবি প্রস্তুত হচ্ছে|ছবি প্রস্তুত|এই ফাইলগুলি প্রক্রিয়া করা যায়নি|অন্তত একটি প্রস্থ বেছে নিন।|JPG, PNG বা WebP ছবি বেছে নিন।|মূল ছবি ও WebP তুলনা করতে স্লাইড করুন|ইন্টারফেসের ভাষা|ছবি|ZIP তৈরি হচ্ছে'],
};

const translations = Object.fromEntries(Object.entries(messages).map(([code, [label, row]]) => [
  code, { label, ...Object.fromEntries(row.split('|').map((value, index) => [messageKeys[index], value])) },
]));

const starLabels = {
  ar: ['إذا أفادتك الأداة، أضف نجمة للمشروع على GitHub', 'إخفاء'],
  en: ['If this helped, star the project on GitHub', 'Dismiss'],
  fr: ['Cet outil vous a aidé ? Ajoutez une étoile sur GitHub', 'Masquer'],
  es: ['Si te ha servido, dale una estrella al proyecto en GitHub', 'Ocultar'],
  de: ['Wenn das Tool hilft, gib dem Projekt einen Stern auf GitHub', 'Ausblenden'],
  pt: ['Se a ferramenta ajudou, dê uma estrela no GitHub', 'Dispensar'],
  it: ['Se ti è stato utile, assegna una stella al progetto su GitHub', 'Nascondi'],
  tr: ['İşine yaradıysa projeye GitHub’da yıldız ver', 'Gizle'],
  fa: ['اگر این ابزار مفید بود، در GitHub به آن ستاره بدهید', 'بستن'],
  he: ['אם הכלי עזר לכם, העניקו לפרויקט כוכב ב־GitHub', 'הסתרה'],
  ur: ['اگر یہ ٹول مفید تھا تو GitHub پر پروجیکٹ کو ستارہ دیں', 'چھپائیں'],
  ru: ['Если инструмент пригодился, поставьте звезду на GitHub', 'Скрыть'],
  zh: ['如果工具对您有帮助，欢迎在 GitHub 加星', '关闭'],
  ja: ['役に立ったら GitHub でスターを付けてください', '閉じる'],
  ko: ['도움이 되었다면 GitHub에서 별을 눌러 주세요', '닫기'],
  hi: ['अगर यह काम आया, तो GitHub पर प्रोजेक्ट को स्टार दें', 'छिपाएँ'],
  id: ['Jika membantu, beri bintang pada proyek ini di GitHub', 'Tutup'],
  bn: ['কাজে লাগলে GitHub-এ প্রকল্পটিকে স্টার দিন', 'বন্ধ করুন'],
};
for (const [code, [star, dismiss]] of Object.entries(starLabels)) {
  Object.assign(translations[code], { star, dismiss });
}

const sampleLabels = {
  ar: ['جرّب صورة الاختبار', 'صورة الاختبار'],
  en: ['Try sample image', 'Sample image'],
  fr: ['Essayer l’image exemple', 'Image exemple'],
  es: ['Probar imagen de muestra', 'Imagen de muestra'],
  de: ['Beispielbild testen', 'Beispielbild'],
  pt: ['Testar imagem de exemplo', 'Imagem de exemplo'],
  it: ['Prova l’immagine di esempio', 'Immagine di esempio'],
  tr: ['Örnek görseli dene', 'Örnek görsel'],
  fa: ['تصویر نمونه را امتحان کنید', 'تصویر نمونه'],
  he: ['נסו תמונה לדוגמה', 'תמונה לדוגמה'],
  ur: ['نمونہ تصویر آزمائیں', 'نمونہ تصویر'],
  ru: ['Попробовать пример', 'Пример изображения'],
  zh: ['试用示例图片', '示例图片'],
  ja: ['サンプル画像を試す', 'サンプル画像'],
  ko: ['샘플 이미지 사용해 보기', '샘플 이미지'],
  hi: ['नमूना चित्र आज़माएँ', 'नमूना चित्र'],
  id: ['Coba gambar contoh', 'Gambar contoh'],
  bn: ['নমুনা ছবি ব্যবহার করুন', 'নমুনা ছবি'],
};
for (const [code, [trySample, publicSample]] of Object.entries(sampleLabels)) {
  Object.assign(translations[code], { trySample, publicSample });
}

const toolLabels = {
  ar: ['إلغاء', 'الصيغة', 'أقصى حجم للملف (كيلوبايت)', 'نسخ كود HTML', 'تم النسخ'],
  en: ['Cancel', 'Format', 'Max file size (KB)', 'Copy HTML', 'Copied'],
  fr: ['Annuler', 'Format', 'Taille max. par fichier (Ko)', 'Copier le HTML', 'Copié'],
  es: ['Cancelar', 'Formato', 'Tamaño máximo por archivo (KB)', 'Copiar HTML', 'Copiado'],
  de: ['Abbrechen', 'Format', 'Max. Dateigröße (KB)', 'HTML kopieren', 'Kopiert'],
  pt: ['Cancelar', 'Formato', 'Tamanho máximo por arquivo (KB)', 'Copiar HTML', 'Copiado'],
  it: ['Annulla', 'Formato', 'Dimensione massima del file (KB)', 'Copia HTML', 'Copiato'],
  tr: ['İptal', 'Biçim', 'En büyük dosya boyutu (KB)', 'HTML’yi kopyala', 'Kopyalandı'],
  fa: ['لغو', 'قالب', 'حداکثر حجم فایل (کیلوبایت)', 'کپی کد HTML', 'کپی شد'],
  he: ['ביטול', 'פורמט', 'גודל קובץ מרבי (KB)', 'העתקת HTML', 'הועתק'],
  ur: ['منسوخ کریں', 'فارمیٹ', 'فائل کا زیادہ سے زیادہ سائز (KB)', 'HTML کاپی کریں', 'کاپی ہو گیا'],
  ru: ['Отмена', 'Формат', 'Макс. размер файла (КБ)', 'Копировать HTML', 'Скопировано'],
  zh: ['取消', '格式', '单个文件大小上限（KB）', '复制 HTML', '已复制'],
  ja: ['キャンセル', '形式', '最大ファイルサイズ（KB）', 'HTML をコピー', 'コピーしました'],
  ko: ['취소', '형식', '최대 파일 크기(KB)', 'HTML 복사', '복사됨'],
  hi: ['रद्द करें', 'फ़ॉर्मैट', 'फ़ाइल का अधिकतम आकार (KB)', 'HTML कॉपी करें', 'कॉपी हो गया'],
  id: ['Batal', 'Format', 'Ukuran berkas maksimum (KB)', 'Salin HTML', 'Disalin'],
  bn: ['বাতিল', 'ফরম্যাট', 'ফাইলের সর্বোচ্চ আকার (KB)', 'HTML কপি করুন', 'কপি হয়েছে'],
};
for (const [code, [cancel, format, maxSize, copyHtml, copied]] of Object.entries(toolLabels)) {
  Object.assign(translations[code], { cancel, format, maxSize, copyHtml, copied });
}

Object.assign(translations.ar, { preset: 'إعداد جاهز', customPreset: 'مخصص', webPreset: 'موقع ويب',
  socialPreset: 'تواصل اجتماعي', emailPreset: 'بريد إلكتروني', cancelled: 'أُلغيت المعالجة',
  memory: 'ذاكرة الصور المقدّرة' });
Object.assign(translations.en, { preset: 'Preset', customPreset: 'Custom', webPreset: 'Website',
  socialPreset: 'Social media', emailPreset: 'Email', cancelled: 'Cancelled', memory: 'Estimated image memory' });
