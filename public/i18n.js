// Codex Switcher i18n Localization Engine

const I18N = {
  tr: {
    appTitle: 'Codex Switcher',
    currentActiveAccount: 'AKTİF HESAP',
    accountId: 'Hesap ID:',
    config: 'Yapılandırma:',
    routerNotConfigured: 'Adres ayarlanmadı',
    routerRequiredDesc: 'Hesapları çekmek için Ayarlar menüsünden 9Router adresini girin.',
    restartChatGpt: "ChatGPT'yi Yeniden Başlat",
    hour5Remaining: '5-Saatlik Limit (Kalan)',
    weeklyRemaining: 'Haftalık Limit (Kalan)',
    resetCredits: 'Sıfırlama Hakkı',
    resetTitle: 'Codex kotasını sıfırla',
    resetAction: 'Sıfırla',
    resetConfirm: '1 hak kullan',
    resetPrompt: n => `Bu hesapta ${n} sıfırlama hakkı var. Kullanım limitlerini sıfırlamak için 1 hak harcanacak. Bu işlem geri alınamaz.`,
    resetPending: 'Sıfırlama sonucu bekleniyor…',
    resetDone: 'Kota sıfırlandı.',
    resetNothing: 'Bu hesapta şu anda sıfırlanabilecek bir kullanım limiti yok.',
    resetEmpty: 'Bu hesapta sıfırlama hakkı kalmamış.',
    resetUnknown: 'Sıfırlama doğrulanamadı. Tekrar denemeden önce 9Router üzerinden kalan hakları kontrol et.',
    resetSync: 'Sıfırlama için önce senkronizasyonu tamamla.',
    manualReset: 'Manuel Sıfırlama',
    accountsTitle: 'Codex Hesapları',
    bestChoice: 'En iyi seçim',
    bestChoiceHelp: 'İki kotası da kullanılabilir hesaplar arasında kalan en düşük kota payı en yüksek olan hesap.',
    quotaUnknown: 'Kota bilgisi yok',
    usageUnavailable: 'Kota alınamadı',
    quotaStale: 'Kota güncellenemedi',
    timeUnknown: 'Kayıt zamanı bilinmiyor',
    savedQuota: (five, week) => `Son kayıt · 5 sa ${five} · Hafta ${week}`,
    syncPartial: (failed, total) => `${total} hesaptan ${failed} tanesinin kotası güncellenemedi.`,
    notInstalled: 'Kurulu değil',
    desktopMissing: 'ChatGPT kurulu olmadığı için başlatılmadı.',
    sessionExpiredHelp: 'Oturumu yenileyip hesapları tekrar senkronize edin.',
    resetCreditsHelp: 'Manuel sıfırlama hakkıdır; bitmiş kota otomatik kullanılabilir sayılmaz.',
    fiveHourQuota: '5 saatlik kota',
    weeklyQuota: 'Haftalık kota',
    searchPlaceholder: 'Hesap ara (e-posta veya ID)...',
    searchLabel: 'Hesap ara',
    colAccount: 'Hesap',
    colFiveHour: '5 saat',
    colWeekly: 'Haftalık',
    colAction: 'İşlem',
    noResultsTitle: 'Sonuç bulunamadı',
    activeBadge: 'Aktif',
    switchBtn: 'Geçiş Yap',
    sessionExpired: 'Oturum Süresi Doldu',
    refreshing: 'Yenileniyor...',
    syncBtn: 'Senkronize Et',
    syncingBtn: 'Senkronize Ediliyor...',
    settingsBtn: 'Ayarlar',
    runningBadge: 'Çalışıyor',
    stoppedBadge: 'Durduruldu',
    stopChatGpt: "ChatGPT'yi Kapat",
    startChatGpt: "ChatGPT'yi Başlat",
    resetsIn: (t) => `Sıfırlanma: ${t}`,
    remaining: 'Kalan',
    noActiveSession: 'Aktif Codex hesabı yok',
    planUnknown: 'Bilinmiyor',
    updatedAt: (t) => `Güncellendi ${t}`,
    emptyTitle: 'Hesap bulunamadı',
    emptyDesc: '9Router üzerinden Codex hesaplarını çekmek için senkronize et butonuna basın.',
    emptyActionBtn: "9Router'dan Senkronize Et",
    noAccountsFoundSearch: 'Aramanızla eşleşen hesap bulunamadı.',
    passwordRequiredTitle: '9Router Şifresi Gerekli',
    passwordRequiredDesc: 'Hesapları çekmek için Ayarlar menüsünden şifrenizi girin.',
    
    // Switch Modal
    switchingTitle: 'Hesap Değiştiriliyor',
    applyingCreds: 'Kimlik bilgileri uygulanıyor...',
    step1Closing: "Çalışan ChatGPT kapatılıyor...",
    step1Done: (was) => was ? 'ChatGPT başarıyla kapatıldı.' : 'ChatGPT çalışmıyordu.',
    step2Writing: '~/.codex/auth.json yedekleniyor ve güncelleniyor...',
    step2Done: 'Kimlik bilgileri ~/.codex/auth.json dosyasına yazıldı (yedek alındı).',
    step3Opening: 'ChatGPT Uygulaması açılıyor...',
    step3Done: 'ChatGPT Masaüstü uygulaması başarıyla açıldı.',
    switchSuccessToast: (email) => `${email} hesabına başarıyla geçildi`,
    switchFailedToast: (err) => `Geçiş başarısız oldu: ${err}`,
    closeBtn: 'Kapat',
    
    // Settings Modal
    settingsTitle: 'Ayarlar',
    settingsSub: '9Router bağlantı ayarları (~/.codex içinde kalıcı saklanır)',
    routerUrlLabel: '9Router Adresi',
    passwordLabel: 'Şifre',
    passwordPlaceholder: '9Router şifrenizi girin',
    passwordHelp: 'Şifreniz ~/.codex dizininde güvenle ve kalıcı olarak saklanır',
    autoStartLabel: 'Bilgisayar açıldığında başlat',
    autoStartHelp: 'Oturum açıldığında sistem tepsisinde otomatik başlar',
    launchDesktopLabel: "Hesap değişiminden sonra ChatGPT'yi aç",
    launchDesktopHelp: 'Kapalıysa yalnızca auth.json güncellenir',
    restartCliLabel: 'Hesap değişiminden sonra açık Codex CLI oturumlarını yeniden başlat',
    restartCliHelp: 'Codex daemon üzerindeki oturumlar açık kalır ve yeni hesaba kendiliğinden yeniden bağlanır. --no-daemon veya özel yapılandırmayla açılan oturumlar kapatılıp aynı terminalde codex resume ile devam ettirilir; süren yanıt kesilir ve gönderilmemiş metin kaybolur. Yalnızca Windows.',
    cliStepRestarted: (n) => `${n} Codex CLI oturumu yeniden başlatıldı.`,
    cliStepReconnected: (n) => `${n} Codex CLI oturumu yeni hesaba kendiliğinden yeniden bağlanır.`,
    cliStepWaiting: 'Çalışan bir Codex yanıtının önce bitmesine izin verilecek (bir dakika kadar sürebilir).',
    cliStepFailed: (n) => `${n} Codex CLI oturumu kapatılamadı, elle yeniden başlatın.`,
    cliStepSkipped: (n) => `${n} Codex CLI oturumu yeniden başlatılamıyor, elle yeniden başlatın.`,
    cliStepManual: (n) => `${n} açık Codex CLI oturumu var. Hesap değişiminden sonra elle yeniden başlatın.`,
    cliStepOtherUser: (n) => `${n} Codex işlemi başka bir kullanıcıyla (ör. sudo) çalışıyor ve bu hesabı almaz. Codex'i sudo olmadan açın.`,
    cliDroppedFlags: (n) => `${n} CLI seçeneği yeniden başlatılan oturuma aktarılamadı.`,
    step3Skipped: 'Uygulama otomatik açılmadı (ayar kapalı).',
    step3Manual: 'Uygulama otomatik açılamadı. Elle başlatabilirsiniz.',
    showPassword: 'Göster',
    hidePassword: 'Gizle',
    cancelBtn: 'İptal',
    saveAndSyncBtn: 'Kaydet ve Senkronize Et',
    settingsSavedToast: 'Ayarlar yerel diske kaydedildi',

    // Logs & Notifications
    readyLog: 'Hazır. Hesapları çekmek için Senkronize Et butonuna basın.',
    syncingLog: '9Router üzerinden hesaplar çekiliyor...',
    syncSuccessLog: (n) => `9Router üzerinden ${n} adet Codex hesabı senkronize edildi.`,
    switchingLog: (acc) => `Aktif hesap değiştiriliyor: ${acc}`,
    restartingLog: "ChatGPT uygulaması yeniden başlatılıyor...",
    restartedToast: 'ChatGPT uygulaması açıldı',
    restartingToast: 'ChatGPT yeniden başlatılıyor...',
    stoppingToast: 'ChatGPT durduruldu',
    timeNow: 'şimdi'
  },
  en: {
    appTitle: 'Codex Switcher',
    currentActiveAccount: 'CURRENT ACTIVE ACCOUNT',
    accountId: 'Account ID:',
    config: 'Config:',
    routerNotConfigured: 'Address not configured',
    routerRequiredDesc: 'Enter the 9Router address in Settings to fetch accounts.',
    restartChatGpt: 'Restart ChatGPT',
    hour5Remaining: '5-Hour Limit (Remaining)',
    weeklyRemaining: 'Weekly Limit (Remaining)',
    resetCredits: 'Reset Credits',
    resetTitle: 'Reset Codex quota',
    resetAction: 'Reset',
    resetConfirm: 'Use 1 credit',
    resetPrompt: n => `This account has ${n} reset credits. Resetting usage limits will spend 1 credit. This cannot be undone.`,
    resetPending: 'Waiting for the reset result…',
    resetDone: 'Quota reset.',
    resetNothing: 'There are no usage limits to reset on this account right now.',
    resetEmpty: 'This account has no reset credits left.',
    resetUnknown: 'Reset unconfirmed. Check the remaining credits in 9Router before trying again.',
    resetSync: 'Complete a sync before resetting.',
    manualReset: 'Manual Reset',
    accountsTitle: 'Codex Accounts',
    bestChoice: 'Best choice',
    bestChoiceHelp: 'The account with the most headroom in its smaller remaining quota, among accounts with both quotas available.',
    quotaUnknown: 'Quota unavailable',
    usageUnavailable: 'Could not fetch quota',
    quotaStale: 'Quota not updated',
    timeUnknown: 'Save time unknown',
    savedQuota: (five, week) => `Saved · 5h ${five} · Week ${week}`,
    syncPartial: (failed, total) => `Could not update quotas for ${failed} of ${total} accounts.`,
    notInstalled: 'Not installed',
    desktopMissing: 'ChatGPT was not started because it is not installed.',
    sessionExpiredHelp: 'Renew the session and sync accounts again.',
    resetCreditsHelp: 'Manual reset credits; exhausted quotas are not automatically considered available.',
    fiveHourQuota: '5-hour quota',
    weeklyQuota: 'Weekly quota',
    searchPlaceholder: 'Search accounts (email or ID)...',
    searchLabel: 'Search accounts',
    colAccount: 'Account',
    colFiveHour: '5 hours',
    colWeekly: 'Weekly',
    colAction: 'Action',
    noResultsTitle: 'No results',
    activeBadge: 'Active',
    switchBtn: 'Switch',
    sessionExpired: 'Session Expired',
    refreshing: 'Refreshing...',
    syncBtn: 'Sync',
    syncingBtn: 'Syncing...',
    settingsBtn: 'Settings',
    runningBadge: 'Running',
    stoppedBadge: 'Stopped',
    stopChatGpt: 'Stop ChatGPT',
    startChatGpt: 'Start ChatGPT',
    resetsIn: (t) => `Resets in: ${t}`,
    remaining: 'Remaining',
    noActiveSession: 'No active Codex session',
    planUnknown: 'Unknown',
    updatedAt: (t) => `Updated ${t}`,
    emptyTitle: 'No accounts found',
    emptyDesc: 'Click the sync button to fetch Codex accounts from 9Router.',
    emptyActionBtn: 'Sync from 9Router',
    noAccountsFoundSearch: 'No accounts matching your search.',
    passwordRequiredTitle: '9Router Password Required',
    passwordRequiredDesc: 'Enter your password in settings to fetch accounts.',
    
    // Switch Modal
    switchingTitle: 'Switching Account',
    applyingCreds: 'Applying credentials...',
    step1Closing: 'Closing running ChatGPT processes...',
    step1Done: (was) => was ? 'ChatGPT closed successfully.' : 'ChatGPT was not running.',
    step2Writing: 'Backing up and writing ~/.codex/auth.json...',
    step2Done: 'Credentials written to ~/.codex/auth.json (backed up).',
    step3Opening: 'Opening ChatGPT App...',
    step3Done: 'ChatGPT Desktop app reopened successfully.',
    switchSuccessToast: (email) => `Switched to ${email}`,
    switchFailedToast: (err) => `Failed to switch: ${err}`,
    closeBtn: 'Close',
    
    // Settings Modal
    settingsTitle: 'Settings',
    settingsSub: '9Router connection settings (stored locally in ~/.codex)',
    routerUrlLabel: '9Router URL',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter 9Router password',
    passwordHelp: 'Saved securely on your PC in ~/.codex',
    autoStartLabel: 'Start with computer',
    autoStartHelp: 'Automatically starts in the system tray at sign in',
    launchDesktopLabel: 'Open ChatGPT after switching accounts',
    launchDesktopHelp: 'When off, only auth.json is updated',
    restartCliLabel: 'Restart open Codex CLI sessions after switching accounts',
    restartCliHelp: 'Sessions on the Codex daemon stay open and reconnect to the new account by themselves. Sessions started with --no-daemon or custom config are closed and resumed in the same terminal with codex resume; a running response is interrupted and unsent text is lost. Windows only.',
    cliStepRestarted: (n) => `${n} Codex CLI session(s) restarted.`,
    cliStepReconnected: (n) => `${n} Codex CLI session(s) reconnect to the new account by themselves.`,
    cliStepWaiting: 'A running Codex response will be allowed to finish first (this can take about a minute).',
    cliStepFailed: (n) => `${n} Codex CLI session(s) could not be closed, restart manually.`,
    cliStepSkipped: (n) => `${n} Codex CLI session(s) not restartable, restart manually.`,
    cliStepManual: (n) => `${n} Codex CLI session(s) running. Restart them manually after switching.`,
    cliStepOtherUser: (n) => `${n} Codex process(es) run as another user (e.g. sudo) and do not get this account. Start Codex without sudo.`,
    cliDroppedFlags: (n) => `${n} CLI option(s) could not be carried over to the restarted session.`,
    step3Skipped: 'The app was not opened automatically (setting disabled).',
    step3Manual: 'The app could not be opened automatically. You can start it manually.',
    showPassword: 'Show',
    hidePassword: 'Hide',
    cancelBtn: 'Cancel',
    saveAndSyncBtn: 'Save & Sync',
    settingsSavedToast: 'Settings saved to local storage',

    // Logs & Notifications
    readyLog: 'Ready. Click Sync to fetch accounts.',
    syncingLog: 'Fetching accounts from 9Router...',
    syncSuccessLog: (n) => `Synced ${n} Codex accounts from 9Router.`,
    switchingLog: (acc) => `Switching active account to: ${acc}`,
    restartingLog: 'Restarting ChatGPT Desktop app...',
    restartedToast: 'ChatGPT Desktop app opened',
    restartingToast: 'Restarting ChatGPT...',
    stoppingToast: 'ChatGPT stopped',
    timeNow: 'now'
  }
};

let currentLang = localStorage.getItem('codex_switcher_lang') || 'tr';

function t(key, ...args) {
  const dict = I18N[currentLang] || I18N.tr;
  const val = dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  if (typeof val === 'function') {
    return val(...args);
  }
  return val;
}

function formatPercent(val) {
  return currentLang === 'tr' ? `%${val}` : `${val}%`;
}

function formatResetTime(seconds) {
  if (!seconds || seconds <= 0) return t('timeNow');
  const isTr = currentLang === 'tr';
  const unitMin = isTr ? 'dk' : 'm';
  const unitHr = isTr ? 'sa' : 'h';
  const unitDay = isTr ? 'g' : 'd';

  if (seconds < 3600) {
    return `${Math.round(seconds / 60)}${unitMin}`;
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return mins > 0 ? `${hours}${unitHr} ${mins}${unitMin}` : `${hours}${unitHr}`;
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.round((seconds % 86400) / 3600);
  return hours > 0 ? `${days}${unitDay} ${hours}${unitHr}` : `${days}${unitDay}`;
}

function applyLanguage(lang, onLanguageChangeCallback) {
  currentLang = lang;
  localStorage.setItem('codex_switcher_lang', lang);
  document.documentElement.lang = lang;

  const langBtnTr = document.getElementById('langBtnTr');
  const langBtnEn = document.getElementById('langBtnEn');
  if (langBtnTr && langBtnEn) {
    langBtnTr.classList.toggle('active', lang === 'tr');
    langBtnEn.classList.toggle('active', lang === 'en');
  }

  // Update text of all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Update placeholder of elements with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });

  document.querySelectorAll('[data-i18n-tooltip]').forEach((el) => {
    const key = el.getAttribute('data-i18n-tooltip');
    el.dataset.tooltip = t(key);
    el.setAttribute('aria-label', t(key));
  });

  // Trigger optional callback for component re-rendering
  if (typeof onLanguageChangeCallback === 'function') {
    onLanguageChangeCallback();
  }
}
