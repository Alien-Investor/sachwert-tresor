"use strict";
/* Theme-Init vor dem ersten Render (app.js lädt synchron im <head>) */
(function(){var t=localStorage.getItem('alien-theme');if(t==='soft')document.documentElement.setAttribute('data-theme','soft');
  if(window.AlienDesktop)document.documentElement.classList.add('desk');})();   // Desktop-Hülle (Electron im Flatpak): schaltet .only-desk/.no-desk, vor dem ersten Render

/* ============================================================
   Sachwert-Tresor — alles client-side, kein Netz, kein Tracking
   ============================================================ */
const LS_KEY = 'ai-sachwert-vault';
const APP_VERSION = '3.13';   // Anzeige unten in den Einstellungen; muss VERSION_NAME entsprechen (build-www.sh setzt es aus VERSION, roundtrip-test.mjs prüft es)
const enc = new TextEncoder(), dec = new TextDecoder();

/* ============================ i18n ============================
   Deutsch = Original im HTML (data-i18n / -html / -ph). Englisch aus I18N.
   Dynamische JS-Strings (Toasts, Labels) aus T (beide Sprachen) via t(). */
const I18N = {
  "tagline":"Bitcoin · Gold · Silver — local & encrypted",
  "lbl.passphrase":"Passphrase","lbl.date":"Date","lbl.unit":"Unit",
  "setup.title":"Set up your vault",
  "setup.intro":"Choose a strong passphrase. It encrypts all data directly on this device (AES-256-GCM, key via Argon2id). <strong>There is no backdoor and no reset</strong> — if you forget the passphrase, the data is gone.",
  "setup.repeat":"Repeat passphrase","setup.ph1":"min. 12 characters, better a word sequence",
  "setup.create":"Create vault",
  "setup.aegishint":"You can enable Aegis 2FA after setup in the settings.",
  "lock.title":"Unlock vault","lock.unlock":"Unlock","dlg.cancel":"Cancel",
  "totp.title":"Second factor","totp.intro":"Enter the current 6-digit code from your <strong>Aegis 2FA manager</strong>.","totp.confirm":"Confirm",
  "btn.cancel":"Cancel",
  "tab.dash":"Overview","tab.add":"Add","tab.list":"Holdings","tab.verlauf":"History","tab.export":"Export & Sync","tab.settings":"Settings",
  "dash.valTitle":"Current value (manual, offline)",
  "dash.valIntro":"No price lookup over the network (OpSec). Enter current prices yourself or paste the price line from Mission Control below — the value is computed locally.",
  "dash.pasteLbl":"Price line from Mission Control","dash.pastePh":"Paste here: ALIEN-KURSE/1 …",
  "dash.metalUnit":"Precious-metal unit","dash.oz":"Ounce (oz)","dash.g":"Gram (g)","dash.btcUnit":"Bitcoin unit","dash.btcPrice":"BTC price €/BTC",
  "add.buy":"＋ Buy","add.sell":"－ Sell","add.withdraw":"Withdrawal",
  "add.tBtc":"Bitcoin","add.tGold":"Au Gold","add.tSilver":"Ag Silver",
  "add.kycNo":"noKYC (private / P2P / cash)","add.kycYes":"KYC broker (appears in tax report)",
  "add.count":"Count","add.denom":"Denomination (weight per piece)","add.denomOther":"Other…",
  "add.curLabel":"Currency",
  "add.eurRef":"EUR equivalent on transaction date (optional, from your statement — for the tax-tool export)",
  "add.form":"Form","add.formCoin":"Coin","add.formBar":"Bar","add.formOther":"Other",
  "add.weightPer":"Weight per piece","add.unitG":"Gram","add.unitOz":"Ounce (31.1035 g)","add.unitKg":"Kilogram",
  "add.fineness":"Fineness (‰)","add.dealer":"Dealer","add.dealerPh":"Coin dealer, Pro Aurum ...","add.eurPh":"e.g. 2500.00","add.eurRefPh":"e.g. 2300.00",
  "add.noteLabel":"Note (optional)","add.notePh":"Free text, e.g. mintage / trade ID",
  "list.title":"Holdings","list.fAll":"All","list.fBtc":"Bitcoin","list.fGold":"Gold","list.fSilver":"Silver",
  "list.empty":"No entries yet. Get started in the “Add” tab.",
  "verlauf.title":"Wealth development",
  "verlauf.intro":"Calculated from your entries — <strong>no network lookup</strong>. Shows your invested capital and, as soon as you keep prices, the value calculated from them over time.",
  "verlauf.sInvested":"Net invested","verlauf.sBtc":"Bitcoin","verlauf.sGold":"Gold","verlauf.sSilver":"Silver",
  "verlauf.empty":"At least two entries are needed to show a history.",
  "verlauf.r1":"1Y","verlauf.r3":"3Y","verlauf.r5":"5Y",
  "exp.taxTitle":"Tax-tool export (BTC)",
  "exp.taxIntro":"Generates CSVs in the format of your BTC tax tool — you just import them there. <code>manual_buys.csv</code> = all BTC buys (KYC flag), <code>manual_sales.csv</code> = all BTC sells (noKYC flag). Withdrawals are not sales and stay vault-internal. Entries in USD/CHF are only included if an EUR equivalent is recorded in the entry (edit entry) — the tax tool calculates in EUR.",
  "exp.metalTitle":"Precious-metal inventory (CSV)",
  "exp.metalIntro":"Gold & silver holdings as a table (date, form, fineness, weight, price, dealer).",
  "exp.importTitle":"CSV import (BTC buys / sells)",
  "exp.importIntro":"Loads many entries at once in vault format: <code>manual_buys.csv</code> (buys) or <code>manual_sales.csv</code> (sells) — header <code>date,btc_amount,eur_amount,note,kyc</code> or <code>…,no_kyc</code>. For your own lists just use this format (date, BTC amount, EUR). Duplicates are skipped automatically.",
  "exp.importBtn":"Import CSV",
  "exp.backupTitle":"Backup & Sync (encrypted vault file)",
  "exp.backupIntro":"The <code>.vault</code> file is fully encrypted. Put it in your <strong>Syncthing</strong> folder — it syncs P2P between desktop and GrapheneOS, without cloud. On the other device, load it via “Restore”. <strong>Importing merges</strong> (new entries are added, nothing is overwritten), and each device keeps its own passphrase.",
  "exp.backupWarn":"Without a backup your vault is lost if you reinstall the app or switch devices. Export regularly — ideally straight into the Syncthing folder.",
  "exp.backupCreate":"Create backup","exp.backupRestore":"Restore backup",
  "exp.importPassPrompt":"Enter the passphrase of the selected backup file:","exp.importPassPh":"Passphrase of the backup file","exp.importVaultBtn":"Import",
  "set.totpTitle":"Aegis 2FA (TOTP)",
  "set.totpOffIntro":"Enable a second factor. You enter the key <strong>once into Aegis</strong> (manually or via QR reader). The key is stored encrypted in the vault and adds protection on unlock.",
  "set.totpEnable":"Enable 2FA",
  "set.totpSetup1":"Add in <strong>Aegis</strong> — three ways, all possible without a camera:",
  "set.totpSetup2":"• <strong>With camera</strong> (e.g. desktop screen): scan the QR.<br>• <strong>Without camera, QR:</strong> save “QR as image” › in Aegis “+” › QR scan › import from gallery/image.<br>• <strong>Without camera, manual:</strong> “Copy key” › in Aegis “Add entry manually” › type <em>TOTP</em> › paste.",
  "set.copyKey":"Copy key","set.saveQR":"Save QR as image","set.copyQR":"Copy QR","set.otpauth":"otpauth link",
  "set.totpSetup3":"2) Aegis now shows a 6-digit code. Enter it to confirm:","set.activate":"Activate",
  "set.totpOnText":"2FA is active. On unlock, an Aegis code is additionally required. It applies only to this device — backups do not carry it.","set.totpDisable":"Disable 2FA",
  "set.cpTitle":"Change passphrase","set.cpCur":"Current passphrase","set.cpNew":"New passphrase","set.cpRepeat":"Repeat","set.cpBtn":"Change",
  "set.themeTitle":"Appearance","set.themeDark":"Black (Neon)","set.themeSoft":"Soft (Navy)",
  "set.secTitle":"Security","set.autolock":"Auto-lock after inactivity",
  "set.al0":"Off","set.al1":"1 minute","set.al5":"5 minutes","set.al15":"15 minutes","set.al30":"30 minutes",
  "lock.bio":"Unlock with fingerprint",
  "set.bioTitle":"Fingerprint unlock (Android)",
  "set.bioOffIntro":"Unlocks the vault with the device fingerprint instead of the passphrase. <strong>Honestly:</strong> a fingerprint is convenient, but it can be forced — at a border, or by someone holding your hand. Android binds the key to every strong biometric of the device: where a strong face unlock is enrolled (some stock Pixels; not on GrapheneOS), that opens the vault too, after a confirmation tap. The passphrase remains the real protection: it is required after every restart of the phone (as long as the box below is unticked), after a passphrase change and as soon as a new fingerprint is enrolled in the system. Technically, a random key held by the Android Keystore unlocks the data key; none of it ends up in backups.",
  "set.bioPass":"Passphrase to confirm",
  "set.bioEnable":"Enable fingerprint",
  "set.bioKeep":"Also unlock with the fingerprint after a restart of the phone (off by default)",
  "set.bioKeepNote":"By default the app asks for the passphrase once after every restart. That protects in exactly one case: someone knows or forces your device PIN and can force your finger — a restart then helps, because the app asks for the passphrase afterwards. GrapheneOS reboots by default once the phone stays locked for 18 hours in a row (adjustable from 10 minutes to 72 hours); whoever sets that counter short or often leaves the phone lying around types the passphrase accordingly often. With this box ticked the fingerprint keeps working across a restart. Unchanged: passphrase after a passphrase change, a warning when a new fingerprint is enrolled in the system, 'Lock now' as the bolt. Changeable only by disabling and enabling again.",
  "set.bioOnText":"Active. The fingerprint is enough to unlock — until the next restart, passphrase change or new fingerprint in the system. 'Lock now' is the deliberate bolt: the next start then requires the passphrase, afterwards the fingerprint works again. Applies to this device only.",
  "set.bioOnTextKeep":"Active, across a restart of the phone as well — chosen that way when enabling. The fingerprint is enough to unlock until the passphrase is changed or a new fingerprint is enrolled in the system. 'Lock now' is the deliberate bolt: the next start then requires the passphrase, afterwards the fingerprint works again. Changing this is only possible by disabling and enabling again. Applies to this device only.",
  "set.bioPendingText":"Pending. The renewed setup after the restart is still open: after the next passphrase the app asks for the fingerprint again.",
  "set.bioDisable":"Disable fingerprint",
  "set.lockNow":"Lock now","set.wipe":"Delete local data",
  "set.wipeNote":"“Delete local data” removes the vault only on <em>this</em> device (localStorage). Exported <code>.vault</code> files remain.",
  "set.wipeNoteDesk":"“Delete local data” removes the vault file only on <em>this</em> computer. Exported <code>.vault</code> files remain.",
  "foot.line1":"Alien Investor · Sachwert-Tresor · 100% local · no cloud · no telemetry",
  "foot.line2":"Encryption: AES-256-GCM · Argon2id (64 MiB) · WebCrypto · TOTP RFC 6238",
  "foot.donate":"Charge energy · Donate",
  "help.title":"Manual","aria.help":"Help / manual","add.qtyPh":"e.g. 2.5","help.closeX":"Close","help.close":"Close",
  "exp.nlTitle":"Estate appendix (holdings sheet for the heir package)",
  "exp.nlIntro":"One sheet with your current <strong>net holdings</strong> (Bitcoin, gold, silver with denominations) laid out like the <strong>Estate Planner</strong>: version number, date, destruction note. Quantities only, no prices, no dealers, no locations. The planner is deliberately blind to amounts; this sheet is attached to it as a class B annex.",
  "exp.nlWarn":"This sheet states holdings in plain text. Keep it confidential, separate from the existence notice and the access guide. Destroy the old version.",
  "exp.nlOpen":"Create holdings sheet",
  "nl.title":"Estate appendix",
  "nl.warn":"Class B, confidential: this sheet states holdings in plain text. Keep it separate from the existence notice and the access guide, destroy the old version. Locations do not belong here; they go handwritten into the Estate Planner.",
  "nl.fassungLbl":"Version","nl.printDesk":"Save as PDF","nl.save":"Save as file (.txt)",
  "nl.howtoDesk":"The sheet is saved as a PDF via the save dialog (plain text): print it, then delete the file. Raise the version number before every printout.",
  "nl.howto":"“Save as file” opens the Share dialog: pick a printer app (it prints the sheet directly) or a file target, print there and delete the file afterwards. Raise the version number before every printout.",
  "help.h1":"What is the Sachwert-Tresor?",
  "help.p1":"A <strong>local, encrypted vault</strong> for your Bitcoin, gold and silver holdings. Runs fully <strong>offline</strong> — no cloud, no server, no telemetry, no price lookups over the network. Your data never leaves the device in plaintext. The vault is available as an <strong>Android app (APK)</strong> and for the <strong>Linux desktop (Flatpak)</strong>.",
  "help.warn":"There is no reset and no backdoor. If you forget your passphrase, the data is irretrievably lost. Make regular backups.",
  "help.h2":"First steps",
  "help.l2":"<li><strong>Passphrase</strong> — it encrypts the entire vault. Remember it well, note it down safely.</li><li>Optional <strong>2FA</strong> (Aegis/TOTP) as a second hurdle: Settings › Enable 2FA.</li><li><strong>Auto-lock</strong> on inactivity is configurable in the settings. It also applies while the file picker is open — a file chosen there is not lost, the import continues after unlocking.</li>",
  "help.h3":"Adding entries",
  "help.l3":"<li><strong>Bitcoin:</strong> buy / sell / withdrawal — amount, paid (EUR, USD or CHF), source/destination, KYC flag. Enter the amount in <strong>BTC or sats</strong> (toggle above the field); the display unit is set in the overview.</li><li><strong>Gold/Silver:</strong> count × denomination (e.g. 5 × 1 oz), form (coin/bar), fineness, dealer.</li><li><strong>KYC flag:</strong> marks buys via a KYC broker — important for the clean separation from the tax tool.</li><li><strong>Withdrawal</strong> = transfer/spend without a sale: reduces holdings but is not a taxable sale.</li><li>Duplicates (same type + date + amount) are warned and marked “Duplicate?”.</li><li><strong>Enter sums of money without a thousands separator</strong>, e.g. 2500 or 2500.50: the number fields take both point and comma as the decimal sign, so “2.500” would be 2.50 €. That is why the app rejects sums with more than two decimal places, and sats or counts with a separator. After such a message the field is empty: re-enter the whole sum.</li>",
  "help.h4":"Overview & values",
  "help.p4":"Net holdings per asset class (buys − sells − withdrawals) plus invested cost. You enter current prices <strong>manually</strong> (deliberately no network lookup) or take them from Mission Control (next section); from this, current value and profit/loss are computed. The History tab shows wealth development.",
  "help.hRates":"Prices from Mission Control",
  "help.lRates":"<li>Open <strong>Mission Control</strong> on alien-investor.org and tap the “Sachwert-Tresor · Copy Prices” card at the bottom.</li><li>In the vault, paste into the “Price line from Mission Control” field in the overview (long press › Paste, Ctrl+V on the desktop).</li><li>Check the fetch time and values, “Apply”.</li>",
  "help.pRates":"The vault itself <strong>never goes online</strong> – the prices only reach it through the clipboard. Mission Control only copies prices fetched within the last 6 minutes and converts gold and silver to euros with the USD/EUR rate it shows (COMEX futures, not the spot price). The vault does not store the exchange rate. If a price is missing from the line, the previous one stays; if the fetch is more than a day old, the confirmation warns you. A line typed by hand opens it with Enter.",
  "help.h5":"Backup & Sync (important!)",
  "help.p5desk":"Your holdings live encrypted in a file on <em>this</em> computer: <code>~/.var/app/org.alieninvestor.tresor/data/sachwert-tresor/vault.aisv</code>. It survives updates (uninstall + reinstall) and is lost only with “Delete local data” or <code>flatpak uninstall --delete-data</code>. Here too: <strong>without a <code>.vault</code> backup the holdings are irretrievably gone</strong>.",
  "help.p5":"Your holdings live encrypted in <em>this</em> device's protected app storage. They survive restarts and updates and are lost only through “Delete local data”, “Clear app data” or uninstall. Important: <strong>without a <code>.vault</code> backup the holdings are irretrievably gone</strong>.",
  "help.l5":"<li><strong>Create backup</strong> (Export & Sync) › encrypted <code>.vault</code> file. Put it in your Syncthing folder.</li><li><strong>Syncthing</strong> syncs the file P2P between your devices — without cloud.</li><li><strong>Restore backup</strong> on the other device › choose the file › enter the <strong>file's passphrase</strong> (the source device's, not necessarily the local one).</li><li><strong>Merge:</strong> the import <strong>merges</strong> (new entries and price snapshots are added, your local passphrase stays). If the backup has prices from a <strong>newer day</strong> than yours, the overview takes them over; an older backup never changes your prices. Later edits and deletions do <em>not</em> sync — otherwise correct entries identically on both devices.</li><li><strong>If the app locks while the file picker is open</strong> (auto-lock), the chosen file is not lost: the lock screen shows “File chosen — unlock to import”, and after unlocking the import continues with exactly this file. Applies to <code>.vault</code> backups and CSV.</li>",
  "help.h6":"CSV import",
  "help.p6":"Export & Sync › Import CSV loads <code>manual_buys.csv</code> (buys) / <code>manual_sales.csv</code> (sells) in vault format. Duplicates are skipped — safe to import multiple times. <strong>Broker/exchange CSVs, by contrast, go directly into the BTC tax tool</strong> (it has its own broker parsers) — not here.",
  "help.h7":"Tax-tool export",
  "help.p7":"Export & Sync generates <code>manual_buys.csv</code> / <code>manual_sales.csv</code> exactly in the BTC tax tool format (KYC buys marked, noKYC separated) plus <code>edelmetalle.csv</code> for the metals. The tax tool calculates in EUR: entries in USD/CHF only make it into the export if an EUR equivalent from the transaction date is recorded in the entry (from your statement) — otherwise the export leaves them out and shows a warning.",
  "help.h8":"2FA and backups",
  "help.p8":"The 2FA hurdle applies <strong>only to this device</strong>. A backup never carries it along (since v3.4): restoring a <code>.vault</code> file merges entries and price history (newer prices included), but never switches 2FA on or off. Set up 2FA separately on every device you want it on. That way a backup is always the way out if Aegis is gone: reinstall, import the backup, no code required.",
  "help.p8b":"<strong>Perspective:</strong> The Aegis code is an additional hurdle when unlocking on this device — <em>not</em> a second encryption factor. The encryption itself is protected by the passphrase alone: anyone who obtains the vault data or a <code>.vault</code> file needs the passphrase (not the code). Choose it accordingly strong.",
  "help.h9":"Security",
  "help.l9":"<li>AES-256-GCM via native WebCrypto. The key is derived from your passphrase with <strong>Argon2id</strong> (64 MiB of memory, 3 passes): every guess costs memory, which makes brute-forcing on GPUs and specialised chips expensive. Argon2id comes from the open-source library hash-wasm (MIT), bundled and checked against a pinned SHA-256 at build time.</li><li>Vaults and <code>.vault</code> backups from versions before 3.0 keep opening. The vault on the device is switched over automatically on the first unlock.</li><li>No network requests, no trackers, no external CDNs. Everything offline. The Android app has no INTERNET permission; its only system permission is for the fingerprint.</li><li>The Android app keeps its fields out of the Android autofill framework (since v3.6.1): another password manager set up as the autofill service does not see the passphrase fields and cannot offer to save them.</li><li class=\"no-desk\"><strong>Keyboard:</strong> The keyboard app on your phone sees everything you type. Since v3.11 the Android app asks it not to learn from what you type (Gboard then shows its incognito icon). This is only a request: not every keyboard honours it, and the keyboard still sees what you type. To be sure, use a keyboard without personalised learning or turn it off there.</li><li>After 3 wrong attempts a growing wait kicks in (up to 30 seconds) — a bolt against guessing on the device, not cryptographic protection.</li><li>The <code>.vault</code> file is encrypted — even if it ends up somewhere, nothing is readable without the passphrase.</li>",
  "help.hDesk":"Linux desktop (Flatpak)",
  "help.lDesk":"<li><strong>No network, enforced by the system.</strong> The Flatpak has no network permission and no access to your files. Backup, CSV export, estate sheet and import go through the system file dialog, which only grants the chosen file. Verifiable with <code>flatpak info --show-permissions org.alieninvestor.tresor</code>.</li><li><strong>Separate stores:</strong> desktop and phone app do not know each other — sync via <code>.vault</code> backups (e.g. Syncthing); the same applies to a 2FA secret.</li><li><strong>Ctrl+L</strong> locks immediately, <strong>Ctrl+A</strong> only selects the content of a filled-in text or number field. “Background” means minimised or hidden — switching windows does not lock, but it clears typed passphrases. On screen lock and suspend the app does not lock by itself: use the system lock plus a short inactivity lock.</li><li><strong>Clipboard:</strong> what the app copies (the 2FA key, Ctrl+C and Ctrl+X) is marked as a password for KDE — Klipper keeps it out of its history (other clipboard managers may ignore the mark). The app clears its own copy after 30 seconds, on lock and on quit, but only if it is still there. The same applies to text you select in the app (on Linux instantly pasteable with a middle click), including a selected passphrase and selected amounts and quantities — but a selection that reaches across the date field in the entry form stays until the next selection. Klipper can mirror every copy into this middle-click selection as well (setting “Keep the selection and clipboard the same”) — the app clears it there too. Selected text does not carry the KDE mark: if Klipper is set to keep the selection in its history, switch that off. Under X11 every running program can still read clipboard and keyboard.</li><li><strong>Plain-text files:</strong> CSV exports and the estate sheet (<code>.txt</code> or PDF) are unencrypted — delete them after use. No fingerprint, no protection against screenshots. The app ships its browser engine (Electron) itself; security updates for it arrive with a new app version.</li>",
  "help.h10":"Fingerprint (Android app)",
  "help.p10":"In Settings you can switch on unlocking by fingerprint (confirmed with the passphrase). <strong>Honestly:</strong> it is convenient, but it can be forced, and it is no additional protection — just a second way to the same key. The passphrase is required again after every restart of the phone (as long as the box is unticked), after a passphrase change (fingerprint unlock is then off and must be re-enabled), after 'Lock now' and as soon as a new fingerprint is enrolled, the last one is deleted or the screen lock is removed in Android. In that last case the app switches fingerprint unlock off and shows a warning — if that was not you, check the fingerprints in Android settings. The restart rule is program code, not a cryptographic guarantee. If Aegis 2FA is on, the code is still required after the fingerprint.",
  "help.p10b":"<strong>The 'across a restart' switch (off by default):</strong> when enabling, you can tick that the fingerprint keeps working across a restart. The restart rule protects in one case only: someone knows or forces your device PIN and can force your finger — a restart then helps, because the app asks for the passphrase afterwards. GrapheneOS reboots by default once the phone stays locked for 18 hours in a row (adjustable from 10 minutes to 72 hours); whoever sets that counter short or often leaves the phone lying around types the passphrase accordingly often. With the box ticked, only the system's device-PIN requirement remains after a restart; the app then asks for the passphrase only after a passphrase change, on a new fingerprint and after 'Lock now'. Changing this is only possible by disabling and enabling again. When in doubt: restart the phone, then only the passphrase counts (if the box is unticked)."
};
// Dynamische JS-Strings (beide Sprachen)
const T = {
  "pw.toggle":{de:"Anzeigen / verbergen",en:"Show / hide"},
  "msg.keyCopied":{de:"Schlüssel kopiert",en:"Key copied"},
  "msg.otpauthCopied":{de:"otpauth-Link kopiert",en:"otpauth link copied"},
  "add.titleBuy":{de:"Kauf erfassen",en:"Add buy"},
  "add.titleSell":{de:"Verkauf erfassen",en:"Add sell"},
  "add.titleWd":{de:"Entnahme erfassen",en:"Add withdrawal"},
  "add.titleEdit":{de:"Eintrag bearbeiten",en:"Edit entry"},
  "add.btnAdd":{de:"＋ Eintragen",en:"＋ Add"},
  "add.btnSave":{de:"Speichern",en:"Save"},
  "ov.now":{de:"jetzt",en:"now"},
  "ov.peak":{de:"Höchststand",en:"Peak"},
  "ov.datapoints":{de:"Datenpunkte",en:"data points"},
  "ov.datapoint":{de:"Datenpunkt",en:"data point"},
  "ov.value":{de:"Wert heute",en:"Value today"},
  "ov.invested":{de:"Einstand",en:"Cost basis"},
  "ov.diff":{de:"Differenz",en:"Difference"},
  "add.eurBuy":{de:"Bezahlt ({cur}, gesamt inkl. Gebühr)",en:"Paid ({cur}, total incl. fee)"},
  "add.eurSell":{de:"Erhalten ({cur}, netto)",en:"Received ({cur}, net)"},
  "add.amtBtc":{de:"Menge BTC",en:"BTC amount"},
  "add.amtSat":{de:"Menge Sats",en:"Sats amount"},
  "add.srcBuy":{de:"Quelle / Broker",en:"Source / broker"},
  "add.srcSell":{de:"Ziel / Käufer (optional)",en:"Destination / buyer (optional)"},
  "add.kycQ":{de:"KYC?",en:"KYC?"},
  "add.sellFrom":{de:"Verkauf aus welchem Bestand?",en:"Sell from which holdings?"},
  "price.gold":{de:"Gold €/",en:"Gold €/"},
  "price.silver":{de:"Silber €/",en:"Silver €/"},
  "stat.btc":{de:"Bitcoin (Bestand)",en:"Bitcoin (holdings)"},
  "stat.gold":{de:"Gold fein (Bestand)",en:"Gold fine (holdings)"},
  "stat.silver":{de:"Silber fein (Bestand)",en:"Silver fine (holdings)"},
  "stat.invested":{de:"Netto investiert",en:"Net invested"},
  "stat.investedSub":{de:"Buchungen",en:"entries"},
  "stat.realized":{de:"realisiert",en:"realized"},
  "stat.invShort":{de:"Investiert",en:"Invested"},
  "val.btcNow":{de:"Bitcoin aktuell",en:"Bitcoin now"},
  "val.goldNow":{de:"Gold aktuell",en:"Gold now"},
  "val.silverNow":{de:"Silber aktuell",en:"Silver now"},
  "val.totalNow":{de:"Gesamt aktuell",en:"Total now"},
  "val.vsInvested":{de:"ggü. netto investiert",en:"vs. net invested"},
  "col.date":{de:"Datum",en:"Date"},
  "col.type":{de:"Typ",en:"Type"},
  "col.dir":{de:"Vorgang",en:"Action"},
  "col.amount":{de:"Menge",en:"Amount"},
  "col.eur":{de:"Betrag",en:"Value"},
  "col.src":{de:"Quelle/Ziel",en:"Source/dest."},
  "col.actions":{de:"",en:""},
  "dir.buy":{de:"Kauf",en:"Buy"},
  "dir.sell":{de:"Verkauf",en:"Sell"},
  "dir.withdraw":{de:"Entnahme",en:"Withdrawal"},
  "toast.buyAdded":{de:"Kauf eingetragen",en:"Buy added"},
  "toast.sellAdded":{de:"Verkauf eingetragen",en:"Sell added"},
  "toast.wdAdded":{de:"Entnahme eingetragen",en:"Withdrawal added"},
  "toast.updated":{de:"Eintrag aktualisiert",en:"Entry updated"},
  "toast.deleted":{de:"Eintrag gelöscht",en:"Entry deleted"},
  "toast.saved":{de:"Gespeichert",en:"Saved"},
  "toast.exported":{de:"Exportiert",en:"Exported"},
  "toast.failed":{de:"Fehlgeschlagen",en:"Failed"},
  "err.dateMissing":{de:"Datum fehlt.",en:"Date is missing."},
  "err.eurInvalid":{de:"Gültigen Betrag eingeben.",en:"Enter a valid amount."},
  // Tausenderpunkt (v3.10.1): Chromiums Zahlenfeld nimmt Punkt UND Komma als Dezimalzeichen und verwirft jedes weitere Trennzeichen — „2.500“ wurde 2,50 €,
  // „2.500,00“ ebenso (gemessen 11.10.2026 in der Hülle und am Handy mit der GrapheneOS-Tastatur). Mehr Stellen, als die Größe haben kann, = Tausenderpunkt.
  "err.amountDots":{de:"Betrag bitte ohne Tausenderpunkt neu eingeben, z. B. 2500 oder 2500,50 — das Zahlenfeld liest den Punkt als Komma.",en:"Re-enter the sum without a thousands separator, e.g. 2500 or 2500.50 — the number field reads both point and comma as a decimal sign."},
  "err.satsDots":{de:"Sats bitte als ganze Zahl ohne Punkt oder Komma eingeben, z. B. 21000.",en:"Enter sats as a whole number without separators, e.g. 21000."},
  "err.countDots":{de:"Stückzahl bitte als ganze Zahl ohne Punkt oder Komma eingeben.",en:"Enter the count as a whole number without separators."},
  "price.dots":{de:"Kurs nicht übernommen: Feld leeren und ohne Tausenderpunkt neu eingeben, z. B. 92000.",en:"Price not applied: clear the field and re-enter it without a thousands separator, e.g. 92000."},
  "val.noBaseHint":{de:"≈: {n} Fremdwährungs-Buchung(en) ohne EUR-Gegenwert fehlen in der EUR-Vergleichsbasis — Eintrag bearbeiten und EUR-Gegenwert ergänzen.",en:"≈: {n} foreign-currency entries without an EUR equivalent are missing from the EUR comparison base — edit the entry to add one."},
  "verlauf.priceHint":{de:"Wertlinie aus {n} selbst eingetragenen Preisständen seit {d} — keine Netzabfrage. Die Kurve ist so dicht, wie du Preise pflegst.",en:"Value line from {n} self-entered price points since {d} — no network lookup. The curve is as dense as your price keeping."},
  "verlauf.priceFirst":{de:"Die Linie zeigt deinen Einstand. Erster Preisstand gemerkt ({d}) — die zweite Linie mit dem Wert kommt dazu, sobald du einen geänderten Preis einträgst. Der Tresor rechnet nur mit deinen eigenen Ständen.",en:"The line shows your cost basis. First price point saved ({d}) — the second line with the value appears once you enter a changed price. The vault only uses your own entries."},
  "verlauf.priceNone":{de:"Die Linie zeigt deinen Einstand. Für eine zweite Linie mit dem Wert trage in der Übersicht Preise ein — jede Änderung merkt sich der Tresor mit Datum.",en:"The line shows your cost basis. For a second line with the value, enter prices in the overview — the vault remembers every change with its date."},
  "verlauf.priceMissing":{de:"{n} Bestand/Bestände ohne Preis fehlen in der Wertlinie.",en:"{n} holdings without a price are missing from the value line."},
  "verlauf.noBaseHint":{de:"{n} Fremdwährungs-Buchung(en) ohne EUR-Gegenwert nicht enthalten (Eintrag bearbeiten › EUR-Gegenwert ergänzen).",en:"{n} foreign-currency entries without an EUR equivalent are not included (edit the entry to add one)."},
  "exp.fxSkipped":{de:"{n} USD/CHF-Buchung(en) ohne EUR-Gegenwert nicht im Export enthalten — Eintrag bearbeiten und EUR-Gegenwert ergänzen.",en:"{n} USD/CHF entries without an EUR equivalent were left out — edit the entry and add the EUR value."},
  "err.btcMissing":{de:"BTC-Menge fehlt.",en:"BTC amount is missing."},
  "err.countMissing":{de:"Stückzahl fehlt (mind. 1).",en:"Count is missing (min. 1)."},
  "err.fineRange":{de:"Feinheit bitte größer als 0 und höchstens 1000 ‰ (z. B. 999,9) — oder leer lassen.",en:"Fineness must be above 0 and at most 1000 ‰ (e.g. 999.9) — or leave it empty."},
  "err.weightMissing":{de:"Gewicht je Stück fehlt.",en:"Weight per piece is missing."},
  "confirm.delete":{de:"Diesen Eintrag wirklich löschen?",en:"Really delete this entry?"},
  "confirm.wipe":{de:"Lokalen Tresor auf DIESEM Gerät löschen? Exportierte .vault-Dateien bleiben.",en:"Delete the local vault on THIS device? Exported .vault files remain."},
  // Knöpfe des Rückfrage-Dialogs (v3.5): je Frage ein eigener Knopf statt eines nackten „OK“
  "dlg.ok":{de:"OK",en:"OK"},"dlg.cancel":{de:"Abbrechen",en:"Cancel"},"dlg.delete":{de:"Löschen",en:"Delete"},"dlg.disable":{de:"Deaktivieren",en:"Disable"},
  "dlg.wipe":{de:"Tresor löschen",en:"Delete vault"},"dlg.addAnyway":{de:"Trotzdem eintragen",en:"Add anyway"},"dlg.takeRates":{de:"Übernehmen",en:"Apply"},
  "toast.undo":{de:"Rückgängig",en:"Undo"},"toast.restored":{de:"Eintrag wiederhergestellt",en:"Entry restored"},"toast.undoGone":{de:"Der Eintrag ist bereits wieder da.",en:"The entry is already back."},
  "msg.merged":{de:"Zusammengeführt",en:"Merged"},
  "exp.dropped":{de:"Nicht gespeichert: Der Tresor hat gesperrt, während der Speichern-Dialog offen war.",en:"Not saved: the vault locked while the save dialog was open."},
  "msg.pricesTaken":{de:"Kurse vom {d} aus dem Backup übernommen (neuer als die bisherigen).",en:"Prices from {d} taken from the backup (newer than the previous ones)."},
  "msg.entriesNew":{de:"neue Einträge",en:"new entries"},
  "msg.total":{de:"gesamt",en:"total"},
  "msg.passKept":{de:"Deine lokale Passphrase bleibt unverändert.",en:"Your local passphrase stays unchanged."},
  "msg.importBad":{de:"Import fehlgeschlagen (falsche Passphrase oder Datei?).",en:"Import failed (wrong passphrase or file?)."},
  "msg.notValidVault":{de:"Keine gültige .vault-Datei.",en:"Not a valid .vault file."},
  "msg.enterPass":{de:"Bitte Passphrase eingeben.",en:"Please enter a passphrase."},
  "msg.upToDate":{de:"Bereits aktuell",en:"Already up to date"},
  "add.kycBuyNo":{de:"noKYC (privat / P2P / Bargeld)",en:"noKYC (private / P2P / cash)"},
  "add.kycBuyYes":{de:"KYC-Broker (taucht im Finanzamt-Report auf)",en:"KYC broker (appears in tax report)"},
  "add.kycSellNo":{de:"noKYC-Bestand (nur interner Report)",en:"noKYC holdings (internal report only)"},
  "add.kycSellYes":{de:"KYC-Bestand (Finanzamt-Report)",en:"KYC holdings (tax report)"},
  "col.detail":{de:"Detail",en:"Detail"},
  "pill.nokycHold":{de:"noKYC-Bestand",en:"noKYC holdings"},
  "pill.kycHold":{de:"KYC-Bestand",en:"KYC holdings"},
  "pill.gold":{de:"Gold",en:"Gold"},"pill.silver":{de:"Silber",en:"Silver"},
  "pill.dupQ":{de:"Dublette?",en:"Duplicate?"},
  "pill.dupTitle":{de:"Gleicher Vorgang, Datum und Menge existiert mehrfach",en:"Same action, date and amount exists more than once"},
  "series.invested":{de:"Netto investiert",en:"Net invested"},
  "series.value":{de:"Wert",en:"Value"},
  "series.btc":{de:"Bitcoin-Bestand",en:"Bitcoin holdings"},
  "series.gold":{de:"Gold-Bestand",en:"Gold holdings"},
  "series.silver":{de:"Silber-Bestand",en:"Silver holdings"},
  "preview.totalPrefix":{de:"Gesamt: ",en:"Total: "},"preview.gross":{de:"brutto",en:"gross"},
  "dash.pricesHint":{de:"Trage oben Preise ein, um den aktuellen Wert zu sehen.",en:"Enter prices above to see the current value."},
  "rates.ask":{de:"Kurse übernehmen?",en:"Apply prices?"},
  "rates.when":{de:"Abgerufen am {d}",en:"Fetched on {d}"},
  "rates.typed":{de:"Gültige Zeile — mit Enter prüfen und übernehmen.",en:"Valid line — press Enter to review and apply."},
  "rates.silver":{de:"Silber",en:"Silver"},
  "rates.fx":{de:"Edelmetallpreise umgerechnet mit 1 USD = {r} €",en:"Metal prices converted at 1 USD = {r} €"},
  "rates.keep":{de:"Nicht enthaltene Preise bleiben unverändert.",en:"Prices not included stay unchanged."},
  "rates.staleH":{de:"Achtung: Diese Kurse wurden vor {n} Stunden abgerufen.",en:"Note: these prices were fetched {n} hours ago."},
  "rates.staleD":{de:"Achtung: Diese Kurse wurden vor {n} Tagen abgerufen.",en:"Note: these prices were fetched {n} days ago."},
  "rates.future":{de:"Achtung: Der Abrufzeitpunkt liegt in der Zukunft — Geräteuhr prüfen.",en:"Note: the fetch time lies in the future — check the device clock."},
  "rates.invalid":{de:"Keine gültige Kurszeile. In Mission Control „Kurse kopieren“ antippen und die ganze Zeile hier einfügen.",en:"Not a valid price line. Tap “Copy Prices” in Mission Control and paste the whole line here."},
  "rates.newer":{de:"Diese Kurszeile stammt aus einer neueren Version — bitte den Tresor aktualisieren.",en:"This price line comes from a newer version — please update the vault."},
  "rates.range":{de:"Ein Kurs liegt außerhalb des plausiblen Bereichs ({k}) — nichts übernommen.",en:"A price is outside the plausible range ({k}) — nothing applied."},
  "rates.taken":{de:"Kurse übernommen",en:"Prices applied"},
  "rates.jump":{de:"Achtung: großer Sprung bei {k} (ab 15 %) — Kurszeile vor dem Übernehmen prüfen.",en:"Note: large jump for {k} (15 % or more) — check the price line before applying."},
  "toast.autolockPrefix":{de:"Auto-Lock: ",en:"Auto-lock: "},"toast.autolockOff":{de:"Auto-Lock aus",en:"Auto-lock off"},"unit.min":{de:"Min",en:"min"},
  "toast.passChanged":{de:"Passphrase geändert",en:"Passphrase changed"},
  "msg.importSaveFailed":{de:"Entschlüsselt, aber Speichern fehlgeschlagen — nichts übernommen. Speicher voll?",en:"Decrypted, but saving failed — nothing was imported. Storage full?"},
  "copy.manual":{de:"Manuell kopieren",en:"Copy manually"},
  "copy.sel":{de:"Markierung kopiert",en:"Selection copied"},"copy.desk30":{de:" · wird in 30 s gelöscht",en:" · cleared in 30 s"},
  "tip.edit":{de:"Bearbeiten",en:"Edit"},"tip.del":{de:"Löschen",en:"Delete"},
  "stat.investedLbl":{de:"Investiert",en:"Invested"},"stat.realizedLbl":{de:"Realisiert",en:"Realized"},
  "toast.autolocked":{de:"Automatisch gesperrt",en:"Automatically locked"},
  "toast.deletedShort":{de:"Gelöscht",en:"Deleted"},
  "exp.noBuys":{de:"Keine BTC-Käufe vorhanden.",en:"No BTC buys."},
  "exp.noSales":{de:"Keine BTC-Verkäufe vorhanden.",en:"No BTC sells."},
  "exp.noMetals":{de:"Keine Edelmetall-Buchungen vorhanden.",en:"No precious-metal entries."},
  "exp.savedShareSfx":{de:" gespeichert — über „Teilen“ ablegen.",en:" saved — share it via the Share dialog."},
  "exp.vaultSavedNative":{de:" — über „Teilen“ in deinen Syncthing-Ordner legen.",en:" — share it into your Syncthing folder."},
  "exp.vaultSavedWeb":{de:"Verschlüsselte Datei gespeichert. In den Syncthing-Ordner legen.",en:"Encrypted file saved. Put it in your Syncthing folder."},
  "exp.vaultSavedDesk":{de:"{n} gespeichert (verschlüsselt). In den Syncthing-Ordner legen.",en:"{n} saved (encrypted). Put it in your Syncthing folder."},
  "exp.savedDesk":{de:" gespeichert (Klartext — nach Gebrauch löschen).",en:" saved (plain text — delete it after use)."},
  "exp.backupSavedPre":{de:"Backup gespeichert (",en:"Backup saved ("},
  "nl.sheetTitle":{de:"Nachlass-Anhang – Bestandsliste",en:"Estate appendix – holdings sheet"},
  "nl.klasse":{de:"Klasse B – vertraulich – getrennt von Existenzhinweis und Zugangsanleitung verwahren",en:"Class B – confidential – keep separate from the existence notice and the access guide"},
  "nl.fassung":{de:"Fassung",en:"Version"},
  "nl.stand":{de:"Stand",en:"As of"},
  "nl.replaces":{de:"Ersetzt Fassung vom",en:"Replaces version dated"},
  "nl.source":{de:"Quelle",en:"Source"},
  "nl.sourceVal":{de:"Sachwert-Tresor (nur Mengen, keine Werte, keine Standorte)",en:"Sachwert-Tresor (quantities only, no values, no locations)"},
  "nl.netHold":{de:"Netto-Bestand",en:"Net holdings"},
  "nl.netFine":{de:"Netto-Feingewicht",en:"Net fine weight"},
  "nl.silver":{de:"Silber",en:"Silver"},
  "nl.denomHead":{de:"Stückelung (Stückzahl × Gewicht je Stück, Form, Feinheit):",en:"Denominations (count × weight per piece, form, fineness):"},
  "nl.noDenom":{de:"Keine Stückelung ableitbar (Buchungen ohne Stückzahl).",en:"No denominations derivable (entries without piece count)."},
  "nl.heirHead":{de:"Hinweise für den Erben",en:"Notes for the heir"},
  "nl.h1":{de:"Diese Liste ist eine Momentaufnahme zum angegebenen Stand, kein Nachweis. Maßgeblich ist, was an den Orten aus dem Nachlassplaner tatsächlich vorliegt.",en:"This list is a snapshot as of the stated date, not proof. What counts is what is actually found at the locations listed in the Estate Planner."},
  "nl.h2":{de:"Standorte, Geräte und Zugänge stehen absichtlich nicht auf diesem Blatt. Sie stehen handschriftlich im Nachlassplaner (Bögen Wallet-Inventar, Standorte, Lagerung).",en:"Locations, devices and access details are deliberately not on this sheet. They are handwritten in the Estate Planner (wallet inventory, locations, storage sheets)."},
  "nl.h3":{de:"Bitcoin: Der Bestand liegt in den Wallets aus dem Inventar. Erst lesen, dann handeln. Nichts verschieben, bevor die Wiederherstellung verstanden ist.",en:"Bitcoin: the holdings sit in the wallets from the inventory. Read first, act later. Move nothing before recovery is understood."},
  "nl.h4":{de:"Bewertung zum Stichtag (Tageskurs am Todestag) nimmt der Steuerberater vor. Anschaffungsdaten für die Steuer liegen im Tresor und im Steuertool-Export.",en:"Valuation as of the reference date (day of death) is done by the tax advisor. Acquisition data for tax purposes is in the vault and in the tax-tool export."},
  "nl.h5":{de:"Liegt eine neuere Fassung vor, gilt nur diese. Ältere Blätter vernichten.",en:"If a newer version exists, only that one applies. Destroy older sheets."},
  "nl.destroy":{de:"Alte Fassung vernichtet am (Datum, Unterschrift):",en:"Old version destroyed on (date, signature):"},
  "nl.savedWeb":{de:" gespeichert. Ausdrucken, danach die Datei löschen (Klartext).",en:" saved. Print it, then delete the file (plain text)."},
  "nl.pdfSaved":{de:" gespeichert (PDF). Ausdrucken, danach die Datei löschen (Klartext).",en:" saved (PDF). Print it, then delete the file (plain text)."},
  "toast.qrDesk":{de:"Am Desktop: QR mit der Aegis-Kamera scannen oder Schlüssel kopieren",en:"On the desktop: scan the QR with the Aegis camera or copy the key"},
  "csv.resultPre":{de:"CSV-Import",en:"CSV import"},"csv.new":{de:"neu",en:"new"},"csv.dupsSkipped":{de:"Dubletten übersprungen",en:"duplicates skipped"},"csv.badRows":{de:"fehlerhafte Zeilen",en:"invalid rows"},
  "lbl.buys":{de:"Käufe",en:"Buys"},"lbl.sells":{de:"Verkäufe",en:"Sells"},
  "err.cpShort":{de:"Neue Passphrase: mind. 12 Zeichen.",en:"New passphrase: min. 12 characters."},
  "err.cpMismatch":{de:"Neue Passphrasen stimmen nicht überein.",en:"New passphrases do not match."},
  "err.cpWrong":{de:"Aktuelle Passphrase falsch.",en:"Current passphrase is wrong."},
  "toast.qrSaved":{de:"QR als Bild gespeichert",en:"QR saved as image"},"toast.qrSaveFail":{de:"QR-Speichern fehlgeschlagen",en:"Saving QR failed"},
  "toast.qrCopied":{de:"QR ins Clipboard kopiert",en:"QR copied to clipboard"},"toast.copyFail":{de:"Kopieren fehlgeschlagen",en:"Copy failed"},
  "toast.noQr":{de:"Kein QR vorhanden",en:"No QR available"},"toast.clipUnavail":{de:"Clipboard nicht verfügbar — nutze „QR als Bild“",en:"Clipboard unavailable — use “Save QR as image”"},
  "err.setupShort":{de:"Passphrase zu kurz (mind. 12 Zeichen).",en:"Passphrase too short (min. 12 characters)."},
  "err.setupMismatch":{de:"Passphrasen stimmen nicht überein.",en:"Passphrases do not match."},
  "err.wrongPass":{de:"Falsche Passphrase.",en:"Wrong passphrase."},
  "err.passEmpty":{de:"Bitte die Passphrase eingeben.",en:"Please enter the passphrase."},
  "err.fileFormat":{de:"Keine gültige Tresor-Datei.",en:"Not a valid vault file."},
  "err.fileNewer":{de:"Diese Datei stammt aus einer neueren App-Version. Bitte die App aktualisieren.",en:"This file comes from a newer app version. Please update the app."},
  "err.fileBody":{de:"Der Inhalt der Datei ist beschädigt oder wurde verändert (an der Passphrase liegt es nicht). Am Tresor wurde nichts verändert.",en:"The file content is damaged or has been altered (the passphrase is not the problem). Nothing in the vault was changed."},   // auch nach Fingerabdruck — darum nicht „Die Passphrase stimmt“ (Faktencheck v3.12)
  "err.fileBounds":{de:"Die Schlüsselparameter dieser Datei liegen außerhalb der erlaubten Grenzen.",en:"The key parameters of this file are outside the permitted limits."},
  "err.fileLarge":{de:"Die Datei ist zu groß.",en:"The file is too large."},
  "err.tooMany":{de:"Zu viele Zeilen oder Buchungen (höchstens 40.000 Zeilen, 10.000 Buchungen).",en:"Too many rows or entries (at most 40,000 rows, 10,000 entries)."},
  "msg.readErr":{de:"Datei konnte nicht gelesen werden — bitte erneut wählen.",en:"File could not be read — please choose it again."},
  "err.noArgon2":{de:"Die Verschlüsselung (Argon2id) lässt sich hier nicht starten. Am Tresor wurde nichts verändert.",en:"The encryption (Argon2id) cannot start here. Nothing in the vault was changed."},
  "bio.promptTitle":{de:"Sachwert-Tresor",en:"Sachwert-Tresor"},
  "bio.promptUnlock":{de:"Tresor entsperren",en:"Unlock vault"},
  "bio.promptEnroll":{de:"Fingerabdruck-Entsperren aktivieren",en:"Enable fingerprint unlock"},
  "bio.promptRearm":{de:"Nach dem Neustart: Fingerabdruck neu bestätigen",en:"After restart: confirm fingerprint again"},
  "bio.usePass":{de:"Passphrase",en:"Passphrase"},
  "bio.afterReboot":{de:"Nach dem Neustart einmal die Passphrase eingeben — danach gilt der Fingerabdruck wieder.",en:"After the restart, enter the passphrase once — the fingerprint works again afterwards."},
  "bio.reset":{de:"Fingerabdruck-Entsperren ist aus: Seit dem letzten Aktivieren wurde in Android ein Fingerabdruck neu registriert, der letzte gelöscht oder die Bildschirmsperre entfernt. Bitte die Passphrase eingeben.",en:"Fingerprint unlock is off: since it was last enabled, a fingerprint was newly enrolled in Android, the last one was deleted or the screen lock was removed. Please enter the passphrase."},
  "bio.gone":{de:"Das Fingerabdruck-Entsperren ist nicht mehr eingerichtet. Bitte die Passphrase eingeben und es in den Einstellungen neu aktivieren.",en:"Fingerprint unlock is no longer set up. Please enter the passphrase and re-enable it in Settings."},
  "bio.lockout":{de:"Zu viele Fehlversuche — der Sensor ist vorübergehend gesperrt. Bitte Passphrase.",en:"Too many attempts — the sensor is temporarily locked. Use the passphrase."},
  "bio.cancelled":{de:"Fingerabdruck abgebrochen — Entsperren bleibt bei der Passphrase",en:"Fingerprint cancelled — unlocking stays with the passphrase"},
  "bio.pending":{de:"Fingerabdruck noch nicht wieder eingerichtet. Die App fragt nach der nächsten Passphrase erneut.",en:"Fingerprint not set up again yet. The app will ask again after the next passphrase."},
  "bio.failed":{de:"Fingerabdruck nicht eingerichtet (Fehler im Keystore)",en:"Fingerprint not set up (keystore error)"},
  "bio.on":{de:"Fingerabdruck-Entsperren aktiv",en:"Fingerprint unlock active"},
  "bio.off":{de:"Fingerabdruck-Entsperren deaktiviert",en:"Fingerprint unlock disabled"},
  "bio.rearmed":{de:"Fingerabdruck wieder aktiv",en:"Fingerprint active again"},
  "bio.naEnrolled":{de:"Im System ist kein Fingerabdruck eingerichtet (Android-Einstellungen › Sicherheit).",en:"No fingerprint enrolled in the system (Android settings › Security)."},
  "bio.naHardware":{de:"Dieses Gerät hat keinen Fingerabdrucksensor der Klasse „stark“ (Android-Einstufung).",en:"This device has no fingerprint sensor of Android's 'strong' class."},
  "bio.naNow":{de:"Fingerabdrucksensor derzeit nicht verfügbar.",en:"Fingerprint sensor currently unavailable."},
  "bio.wrapMismatch":{de:"Der Passphrase-Schlüssel der Tresordatei wurde verändert — Fingerabdruck verweigert. Bitte Passphrase; falls sie nicht mehr passt, das letzte Backup zurückspielen.",en:"The vault file's passphrase key was altered — fingerprint refused. Use the passphrase; if it no longer works, restore the last backup."},
  "bio.tampered":{de:"Der Fingerabdruck-Slot wurde verändert — Fingerabdruck verworfen. Bitte die Passphrase eingeben und den Fingerabdruck in den Einstellungen bewusst neu aktivieren.",en:"The fingerprint slot was altered — fingerprint discarded. Enter the passphrase and deliberately re-enable the fingerprint in Settings."},
  "bio.aborted":{de:"Fingerabdruck nicht aktiviert — Vorgang durch Sperre oder Passphrase-Wechsel abgebrochen",en:"Fingerprint not enabled — interrupted by lock or passphrase change"},
  "bio.busy":{de:"Bitte erst den laufenden Fingerabdruck-Vorgang abschließen.",en:"Finish the pending fingerprint step first."},
  "bio.rearmRefused":{de:"Fingerabdruck NICHT wieder aktiviert: Seit dem letzten Aktivieren wurde in Android ein Fingerabdruck neu registriert, der letzte gelöscht oder die Bildschirmsperre entfernt. Warst du das nicht selbst, prüfe die Fingerabdrücke in den Android-Einstellungen. Neu aktivieren geht in den Einstellungen.",en:"Fingerprint NOT re-enabled: since it was last enabled, a fingerprint was newly enrolled in Android, the last one was deleted or the screen lock was removed. If that was not you, check the fingerprints in Android settings. You can re-enable it in Settings."},
  "bio.enableRefused":{de:"Fingerabdruck NICHT aktiviert: Seit dem letzten Aktivieren wurde in Android ein Fingerabdruck neu registriert, der letzte gelöscht oder die Bildschirmsperre entfernt. Warst du das nicht selbst, prüfe die Fingerabdrücke in den Android-Einstellungen. Danach erneut aktivieren.",en:"Fingerprint NOT enabled: since it was last enabled, a fingerprint was newly enrolled in Android, the last one was deleted or the screen lock was removed. If that was not you, check the fingerprints in Android settings. Then enable it again."},
  "bio.alert":{de:"Fingerabdruck-Entsperren ist aus: Seit dem letzten Aktivieren wurde in Android ein Fingerabdruck neu registriert, der letzte gelöscht oder die Bildschirmsperre entfernt. Warst du das nicht selbst, prüfe sofort die Fingerabdrücke in den Android-Einstellungen (Sicherheit) und entferne fremde. Danach kannst du den Fingerabdruck in den Einstellungen bewusst neu aktivieren.",en:"Fingerprint unlock is off: since it was last enabled, a fingerprint was newly enrolled in Android, the last one was deleted or the screen lock was removed. If that was not you, check the fingerprints in Android settings (Security) right away and remove unknown ones. Afterwards you can deliberately re-enable fingerprint unlock in Settings."},
  "bio.alertOk":{de:"Gelesen",en:"Got it"},
  "bio.held":{de:"Bewusst gesperrt: Diesmal ist die Passphrase nötig — danach gilt der Fingerabdruck wieder.",en:"Locked deliberately: the passphrase is required this time — the fingerprint works again afterwards."},
  "confirm.bioDisable":{de:"Fingerabdruck-Entsperren wirklich deaktivieren?",en:"Really disable fingerprint unlock?"},
  "toast.passChangedBio":{de:"Passphrase geändert, Datenschlüssel erneuert — Fingerabdruck deaktiviert, in den Einstellungen neu aktivieren",en:"Passphrase changed, data key rotated — fingerprint disabled, re-enable it in Settings"},
  "busy.checking":{de:"Prüfe…",en:"Checking…"},
  "err.wait":{de:"Zu viele Fehlversuche — bitte {s} s warten.",en:"Too many failed attempts — please wait {s} s."},
  "err.kdfFailed":{de:"Die Schlüsselableitung (Argon2id) ist gescheitert — vermutlich reicht der Speicher nicht. Am Tresor wurde nichts verändert.",en:"Key derivation (Argon2id) failed — probably not enough memory. Nothing in the vault was changed."},
  "err.setupFailed":{de:"Tresor konnte nicht angelegt werden.",en:"Could not create the vault."},
  "err.migrateFailed":{de:"Umstellung der Verschlüsselung fehlgeschlagen — der Tresor ist unverändert im alten Format erhalten.",en:"Switching the encryption failed — the vault is preserved unchanged in the old format."},
  "toast.migrated":{de:"Verschlüsselung auf Argon2id umgestellt",en:"Encryption switched to Argon2id"},
  "busy.migrating":{de:"Verschlüsselung wird umgestellt…",en:"Switching encryption…"},
  "busy.creating":{de:"Erstelle…",en:"Creating…"},
  "bk.fresh":{de:"Die Verschlüsselung wurde auf Argon2id umgestellt. Deine alten Backups bleiben lesbar — ein frisches Backup im neuen Format ist trotzdem empfohlen.",en:"The encryption was switched to Argon2id. Your old backups remain readable — a fresh backup in the new format is still recommended."},
  "err.totp6":{de:"6-stelligen Code eingeben.",en:"Enter the 6-digit code."},
  "err.totpBad":{de:"Code falsch oder abgelaufen.",en:"Code wrong or expired."},
  "err.totpSetupBad":{de:"Code stimmt nicht. In Aegis prüfen.",en:"Code doesn't match. Check in Aegis."},
  "toast.vaultCreated":{de:"Tresor erstellt",en:"Vault created"},
  "toast.totpOn":{de:"2FA aktiviert",en:"2FA enabled"},"toast.totpOff":{de:"2FA deaktiviert",en:"2FA disabled"},
  "confirm.totpDisable":{de:"2FA wirklich deaktivieren?",en:"Really disable 2FA?"},
  "busy.decrypting":{de:"Entschlüssele…",en:"Decrypting…"},
  "busy.changing":{de:"Ändere…",en:"Changing…"},
  "csv.failPre":{de:"CSV-Import fehlgeschlagen: ",en:"CSV import failed: "},
  "imp.deferred":{de:"Datei gewählt — zum Importieren entsperren.",en:"File chosen — unlock to import."},
  "csv.errEmpty":{de:"Datei leer oder ohne Datenzeilen.",en:"File empty or without data rows."},
  "csv.errFormat":{de:"Unbekanntes Format. Erwarte Kopfzeile: date,btc_amount,eur_amount,note,kyc (oder …,no_kyc).",en:"Unknown format. Expected header: date,btc_amount,eur_amount,note,kyc (or …,no_kyc)."},
  "err.saveFailed":{de:"SPEICHERN FEHLGESCHLAGEN — Änderung NICHT gesichert (Speicher voll oder Datei nicht schreibbar?)",en:"SAVING FAILED — change NOT persisted (storage full or file not writable?)"},
  "err.storeRead":{de:"Tresor-Datei nicht lesbar — nichts überschrieben. Datei prüfen oder ein Backup wiederherstellen.",en:"Vault file not readable — nothing overwritten. Check the file or restore a backup."},
  "err.wipeFailed":{de:"Löschen fehlgeschlagen — Tresor-Datei nicht entfernt",en:"Delete failed — vault file not removed"},
  "about":{de:"Sachwert-Tresor v{v} · AES-256-GCM · Argon2id · 100 % lokal",en:"Sachwert-Tresor v{v} · AES-256-GCM · Argon2id · 100 % local"},
  "err.vaultNewer":{de:"Hinweis: Dieser Tresor stammt aus einer neueren App-Version — bitte App aktualisieren.",en:"Note: this vault was created by a newer app version — please update the app."},
  "bk.never":{de:"Noch kein Backup erstellt — geht dieses Gerät verloren, ist der Tresor weg. Export & Sync › Backup erstellen.",en:"No backup yet — if this device is lost, the vault is gone. Export & Sync › Create backup."},
  "bk.stale":{de:"Letztes Backup vor {d} Tagen — seitdem {n} neue Buchung(en). Export & Sync › Backup erstellen.",en:"Last backup {d} days ago — {n} new entries since. Export & Sync › Create backup."},
  "pass.s0":{de:"zu kurz (mind. 12 Zeichen)",en:"too short (min. 12 characters)"},
  "pass.s1":{de:"okay — länger ist besser",en:"okay — longer is better"},
  "pass.s2":{de:"stark",en:"strong"},
  "pass.s3":{de:"sehr stark",en:"very strong"}
};
// URL-Param ?lang=de|en überschreibt localStorage (sprachfeste Links) — in der
// App (Capacitor/file://) ist location.search leer, dann greift die alte Kette.
const _qsLang = new URLSearchParams(window.location.search).get('lang');
let LANG = (_qsLang==='de'||_qsLang==='en') ? _qsLang
  : (localStorage.getItem('ai-tresor-lang') || ((navigator.language||'de').toLowerCase().indexOf('de')===0?'de':'en'));
const _i18nCache = new WeakMap();
function tr(key){ const e=T[key]; return e?(e[LANG]!==undefined?e[LANG]:e.de):key; }
function applyI18n(){
  document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-ph],[data-i18n-title],[data-i18n-aria]').forEach(el=>{
    let c=_i18nCache.get(el); if(!c){ c={}; _i18nCache.set(el,c); }
    [['data-i18n','textContent'],['data-i18n-html','innerHTML'],['data-i18n-ph','placeholder'],['data-i18n-title','title'],['data-i18n-aria','ariaLabel']].forEach(([attr,prop])=>{   // ariaLabel = aria-label (v3.11, Kit-Regel, wie Alien Pass v1.22 H-6)
      const key=el.getAttribute(attr); if(!key) return;
      if(c[prop]===undefined) c[prop]=el[prop];           // Original (DE) merken
      const en=I18N[key];
      el[prop]=(LANG==='en'&&en!==undefined)?en:c[prop];
    });
  });
  document.documentElement.setAttribute('lang',LANG);
  const lb=document.getElementById('lang-btn'); if(lb) lb.textContent=(LANG==='de'?'DE':'EN');
  const dl=document.getElementById('donate-link'); if(dl) dl.href='https://alien-investor.org/'+(LANG==='en'?'en/':'')+'spenden.html';   // Desktop-Hülle: genau diese zwei in LINKS
  document.querySelectorAll('.pw-eye').forEach(b=>{ b.title=tr('pw.toggle'); b.setAttribute('aria-label',b.title); });
  if(typeof App!=='undefined'&&App.syncCombos) App.syncCombos();   // Optionen tragen data-i18n → Knopfbeschriftung nachziehen
}
function setLang(l){ LANG=l; try{localStorage.setItem('ai-tresor-lang',l);}catch(_){ } applyI18n(); if(typeof App!=='undefined'&&App.relabel) App.relabel(); }

/* ---------- base64 / bytes ---------- */
function bufToB64(buf){let b='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i++)b+=String.fromCharCode(u[i]);return btoa(b);}
function b64ToBuf(b64){const s=atob(b64);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;}

/* ---------- Base32 (RFC 4648, für TOTP-Secret) ---------- */
const B32A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(bytes){let bits=0,val=0,out='';for(const b of bytes){val=(val<<8)|b;bits+=8;while(bits>=5){out+=B32A[(val>>>(bits-5))&31];bits-=5;}}if(bits>0)out+=B32A[(val<<(5-bits))&31];return out;}
function base32Decode(str){str=str.toUpperCase().replace(/=+$/,'').replace(/\s/g,'');let bits=0,val=0;const out=[];for(const c of str){const idx=B32A.indexOf(c);if(idx<0)continue;val=(val<<5)|idx;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&0xff);bits-=8;}}return new Uint8Array(out);}

/* ---------- Lesepfad Alt-Format (AISV1: PBKDF2 -> AES-GCM) — NIE ENTFERNEN ----------
   Seit v3.0 wird nur noch gelesen: nicht umgestellte Tresore und alte .vault-Backups müssen für immer
   aufgehen. Einen Schreibpfad für AISV1 gibt es bewusst nicht mehr (siehe persist/migrateToV2). */
const ITER = 600000;
// iter aus dem Blob honorieren (KDF-Agilität) — aber begrenzen: eine importierte/gespeicherte .vault
// darf keine unbegrenzte Iterationszahl erzwingen (sonst PBKDF2-DoS beim Import). 0/NaN/String/zu groß → ITER.
const clampIter = it => (Number.isInteger(it) && it>0 && it<=10000000) ? it : ITER;
async function deriveKey(pass, salt, iter){
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:clampIter(iter),hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function decryptBlob(blob, key){
  const pt = await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b64ToBuf(blob.iv))}, key, b64ToBuf(blob.ct));
  return JSON.parse(dec.decode(pt));
}

/* === VAULT-FORMAT BEGIN === */
/* Dateiformat AISV2 + Schlüsselhierarchie (seit v3.0). Alles hier ist top-level und steht
   ZWISCHEN den Sentinels: roundtrip-test.mjs wertet genau diese Region aus, statt die Krypto
   ein zweites Mal nachzubauen (eine Kopie driftet, diese Region nicht). Nicht in den App-IIFE
   verschieben und die Sentinel-Kommentare nicht umbenennen.

   KEK = Argon2id(Passphrase) verpackt den zufälligen DEK (AES-GCM wrapKey mit AAD).
   Die AAD bindet magic/ver/KDF-Parameter/Salt + Rolle (wrap|body|bio), kanonisch aus den
   DEKODIERTEN Werten erzeugt, auf Lese- UND Schreibpfad dieselbe Funktion. Folge: ein
   veränderter Header oder eine vertauschte Rolle macht die Entschlüsselung unmöglich. */
const MAGIC='AISV2', FILE_VER=1;
const KDF_DEFAULT={m:65536,t:3,p:1};                                   // 64 MiB, 3 Durchgänge — Parität zu Alien Pass
const KDF_BOUNDS={mMin:8192,mMax:262144,tMin:1,tMax:16,pMin:1,pMax:4,budget:786432};
const MAX_FILE_BYTES=20*1024*1024;
const MAX_ENTRIES=10000, MAX_CSV_ROWS=4*MAX_ENTRIES;   // Deckel wie Alien Pass (Audit run-6 #1): Dubletten und unbrauchbare Zeilen dürfen mitzählen, darum das Vierfache
function rand(n){ return crypto.getRandomValues(new Uint8Array(n)); }
function b64Bytes(s){ if(typeof s!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return null; try{ return new Uint8Array(b64ToBuf(s)); }catch(_){ return null; } }
function passBytes(p){ return enc.encode(String(p).normalize('NFKC')); }   // NFKC: dieselbe Passphrase, gleich getippt, ergibt denselben Schlüssel
function kdfOk(k){ const B=KDF_BOUNDS; return !!k && Number.isInteger(k.m)&&Number.isInteger(k.t)&&Number.isInteger(k.p)
  && k.m>=B.mMin&&k.m<=B.mMax && k.t>=B.tMin&&k.t<=B.tMax && k.p>=B.pMin&&k.p<=B.pMax && k.m*k.t<=B.budget; }
function aad(kdf, role){ return enc.encode(`${MAGIC}|${FILE_VER}|argon2id|${kdf.m}|${kdf.t}|${kdf.p}|${bufToB64(kdf.salt)}|${role}`); }
async function argon2Raw(pass, kdf){
  if(!kdfOk(kdf)) throw new Error('kdfbounds');
  if(!globalThis.hashwasm||typeof globalThis.hashwasm.argon2id!=='function') throw new Error('noargon2');
  const raw=await globalThis.hashwasm.argon2id({password:pass, salt:kdf.salt, parallelism:kdf.p, iterations:kdf.t, memorySize:kdf.m, hashLength:32, outputType:'binary'});
  if(pass instanceof Uint8Array) pass.fill(0);
  return raw;
}
async function deriveKek(pass, kdf){
  const raw=await argon2Raw(pass, kdf);
  const key=await crypto.subtle.importKey('raw', raw, {name:'AES-GCM'}, false, ['wrapKey','unwrapKey']);
  raw.fill(0); return key;
}
function newDek(){ return crypto.subtle.generateKey({name:'AES-GCM',length:256}, true, ['encrypt','decrypt']); }
// Rolle 'wrap' = Passphrase-Slot in der Datei; 'bio' = Fingerabdruck-Slot (liegt außerhalb der Datei,
// hängt aber am selben Header). Die Rollentrennung erzwingt die AAD, nicht eine Konvention.
async function wrapDek(dek, kek, kdf, role){ const iv=rand(12); const ct=new Uint8Array(await crypto.subtle.wrapKey('raw', dek, kek, {name:'AES-GCM', iv, additionalData:aad(kdf,role||'wrap')})); return {iv, ct}; }
function unwrapDek(wrap, kek, kdf, extractable, role){ return crypto.subtle.unwrapKey('raw', wrap.ct, kek, {name:'AES-GCM', iv:wrap.iv, additionalData:aad(kdf,role||'wrap')}, {name:'AES-GCM',length:256}, !!extractable, ['encrypt','decrypt']); }
/* Fingerabdruck-Slot: 32 Byte Zufall (nur der Android-Keystore gibt sie nach Fingerabdruck heraus) werden als nicht
   extrahierbarer Wrap-Schlüssel importiert; der Blob {iv,ct,w} liegt unter 'ai-sachwert-bio' und wird NIE exportiert. */
function bioKey(raw){ if(!(raw instanceof Uint8Array)||raw.length!==32) throw new Error('biokey'); return crypto.subtle.importKey('raw', raw, {name:'AES-GCM'}, false, ['wrapKey','unwrapKey']); }
// `w` = b64 des Passphrase-Wrap-Ciphertexts, für den der Slot erzeugt wurde: doBio übernimmt f.wrap nur, wenn es dazu passt —
// sonst könnte ein manipulierter wrap per Fingerabdruck-Sitzung stillschweigend weitergeschrieben werden (Alien-Pass-Audit run-3 #3)
// `wi` (v3.2, Alien-Pass-Audit run-8 #1) = b64 der Wrap-IV, OPTIONAL: Slots von ≤ v3.1.1 tragen nur `w` und laufen unverändert weiter; neue Slots binden
// IV + Ciphertext, damit eine gekippte IV nicht ungeprüft in die Sitzung und mit dem nächsten persist() in Datei und Backups wandert.
// `k` (v3.12, Querfund Alien Notes v1.14 a2-1/a3-1) = KDF-Kopf der Datei als AAD-Zeichenkette der Rolle wrap, OPTIONAL wie `wi`: ein verändertes m/t/p/Salz ließ das
// Auspacken des Slots an der AAD scheitern, doBio hielt das für einen ungültigen Schlüssel und löschte Blob und Keystore-Slot (auch nach dem Zurückspielen
// des Backups blieb er weg). Mit `k` landet ein veränderter Kopf im wrapMismatch-Zweig: Slot bleibt, ehrliche Meldung. Nur Kopfdaten, kein Geheimnis.
function parseBioBlob(raw){ if(typeof raw!=='string'||raw.length>512) return null; let o; try{ o=JSON.parse(raw); }catch(_){ return null; } if(!o||typeof o!=='object') return null; const iv=b64Bytes(o.iv), ct=b64Bytes(o.ct), w=b64Bytes(o.w); if(!(iv&&iv.length===12&&ct&&ct.length===48&&w&&w.length===48)) return null;
  let k=null; if(o.k!==undefined&&o.k!==null){ if(typeof o.k!=='string'||!o.k||o.k.length>200) return null; k=o.k; }
  if(o.wi===undefined||o.wi===null) return {iv,ct,w:o.w,wi:null,k}; const wi=b64Bytes(o.wi); return (wi&&wi.length===12)?{iv,ct,w:o.w,wi:o.wi,k}:null; }
function serializeBioBlob(blob, wrapCt, wrapIv, kdf){ if(!(wrapCt instanceof Uint8Array)||wrapCt.length!==48) throw new Error('bioblob'); if(wrapIv!==undefined&&!(wrapIv instanceof Uint8Array&&wrapIv.length===12)) throw new Error('bioblob');
  const o={iv:bufToB64(blob.iv), ct:bufToB64(blob.ct), w:bufToB64(wrapCt)}; if(wrapIv) o.wi=bufToB64(wrapIv); if(kdf) o.k=dec.decode(aad(kdf,'wrap')); return JSON.stringify(o); }
// Passt der Passphrase-Slot der Datei zum Fingerabdruck-Blob? Ciphertext immer, IV und KDF-Kopf nur wenn der Blob sie kennt (Übergang ≤ v3.1.1 bzw. ≤ v3.11)
function bioWrapOk(blob, wrap, kdf){ return !!blob&&!!wrap&&blob.w===bufToB64(wrap.ct)&&(!blob.wi||blob.wi===bufToB64(wrap.iv))&&(!blob.k||(!!kdf&&blob.k===dec.decode(aad(kdf,'wrap')))); }
async function encryptBody(obj, dek, kdf){ const iv=rand(12); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(kdf,'body')}, dek, enc.encode(JSON.stringify(obj)))); return {iv,ct}; }
async function decryptBody(body, dek, kdf){ const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:body.iv,additionalData:aad(kdf,'body')}, dek, body.ct); return JSON.parse(dec.decode(pt)); }
function serializeFile(kdf, wrap, body){
  return JSON.stringify({magic:MAGIC, ver:FILE_VER,
    kdf:{name:'argon2id', m:kdf.m, t:kdf.t, p:kdf.p, salt:bufToB64(kdf.salt)},
    wrap:{iv:bufToB64(wrap.iv), ct:bufToB64(wrap.ct)},
    body:{iv:bufToB64(body.iv), ct:bufToB64(body.ct)}});
}
// Prüft Struktur + Grenzen VOR jeder KDF-Arbeit. Wirft Error('format'|'newer'|'kdfbounds'|'toolarge').
function parseFile(raw){
  if(typeof raw!=='string') throw new Error('format');
  if(raw.length>MAX_FILE_BYTES) throw new Error('toolarge');
  let f; try{ f=JSON.parse(raw); }catch(_){ throw new Error('format'); }
  if(!f||typeof f!=='object'||f.magic!==MAGIC) throw new Error('format');
  if(f.ver!==FILE_VER) throw new Error((Number.isInteger(f.ver)&&f.ver>FILE_VER)?'newer':'format');
  const k=f.kdf; if(!k||typeof k!=='object'||k.name!=='argon2id') throw new Error('format');
  const kdf={m:k.m, t:k.t, p:k.p, salt:b64Bytes(k.salt)};
  if(!kdf.salt||kdf.salt.length!==16) throw new Error('format');
  if(!kdfOk(kdf)) throw new Error('kdfbounds');
  const wrap={iv:b64Bytes(f.wrap&&f.wrap.iv), ct:b64Bytes(f.wrap&&f.wrap.ct)};
  const body={iv:b64Bytes(f.body&&f.body.iv), ct:b64Bytes(f.body&&f.body.ct)};
  if(!wrap.iv||wrap.iv.length!==12||!wrap.ct||wrap.ct.length!==48) throw new Error('format');
  if(!body.iv||body.iv.length!==12||!body.ct||body.ct.length<16) throw new Error('format');
  return {kdf, wrap, body};
}
// Sieht ein Blob wie eine Datei aus der Zeit vor AISV2 aus? (Lesepfad Alt-Format — nie entfernen.)
function looksLegacy(o){ return !!o && typeof o==='object' && typeof o.ct==='string' && typeof o.salt==='string' && typeof o.iv==='string'; }
/* CSV-Import (Tresor-Eigenformat) + Import-Sanitizer: stehen hier, damit roundtrip-test.mjs [11] sie mit
   zufälligen Dateien fuzzen kann, statt sie nachzubauen. Keine Abhängigkeit zum App-IIFE. */
// Minimal-CSV-Parser (RFC-4180-nah: Anführungszeichen, "" als Escape, BOM/CRLF tolerant).
function parseCsv(text, maxRows){   // maxRows: bricht beim Überschreiten sofort ab ('toomany'), statt erst alles zu parsen (Audit run-6 #1)
  const rows=[]; let i=0, field='', row=[], inq=false;
  text=String(text).replace(/^﻿/,'').replace(/\r\n/g,'\n').replace(/\r/g,'\n');
  while(i<text.length){
    const c=text[i];
    if(inq){ if(c==='"'){ if(text[i+1]==='"'){field+='"';i+=2;continue;} inq=false;i++;continue;} field+=c;i++;continue; }
    if(c==='"'){inq=true;i++;continue;}
    if(c===','){row.push(field);field='';i++;continue;}
    if(c==='\n'){row.push(field);rows.push(row);row=[];field='';i++; if(maxRows&&rows.length>maxRows) throw new Error('toomany'); continue;}
    field+=c;i++;
  }
  if(field.length||row.length){row.push(field);rows.push(row);}
  return rows.filter(r=>r.length && r.some(x=>x.trim()!==''));
}
// Kopfzeile date,btc_amount,eur_amount,… mit kyc (Käufe) oder no_kyc (Verkäufe) → 'buy'|'sell', sonst null
function csvKind(head){
  const h=(head||[]).map(x=>String(x).trim().toLowerCase());
  const isBuy=h.includes('kyc'), isSale=h.includes('no_kyc');
  if(h[0]!=='date'||h[1]!=='btc_amount'||h[2]!=='eur_amount'||(!isBuy&&!isSale)) return null;
  return isSale?'sell':'buy';
}
// Datum mit passender Form UND das es gibt ('2025-02-30' passt auf die Regex, existiert aber nicht) — CSV-Import und sanitizeEntry
function csvDay(d){ if(!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const t=Date.parse(d+'T12:00:00Z'); return isFinite(t)&&new Date(t).toISOString().slice(0,10)===d; }
// Eine CSV-Zeile → Buchung, oder null (unbrauchbar). id kommt von außen (cryptoId im App-IIFE).
// Ergebnis ist sanitizer-stabil (Fuzz roundtrip [11], 28.09.2026): gleiche Schlüsselfolge, Quelle auf 200 gekappt,
// nur endliche Zahlen — parseFloat('1e309') ist Infinity, besteht btc>0/eur>=0 und würde beim Speichern zu null.
function csvRowToEntry(dir, c, id){
  const date=(c[0]||'').trim(), btc=parseFloat(c[1]), eur=parseFloat(c[2]);
  const note=(c[3]||'').trim(), flag=(c[4]||'').trim().toLowerCase();
  if(!csvDay(date)||!(Number.isFinite(btc)&&btc>0)||!(Number.isFinite(eur)&&eur>=0)) return null;
  const e={ id, type:'btc', dir, date, eur, cur:'EUR', note:'', source:note.slice(0,200), btc };
  if(dir==='buy') e.kyc=(flag==='ja'||flag==='kyc'||flag==='true'||flag==='1');
  else e.noKyc=(flag==='ja'||flag==='no_kyc'||flag==='true'||flag==='1');
  return e;
}
// Import-Härtung: Einträge aus fremden .vault-Dateien nur mit bekannten Feldern,
// geprüften Typen und begrenzten Stringlängen übernehmen (kein HTML/JS-Schmuggel).
function sanitizeEntry(e){
  if(!e || typeof e!=='object') return null;
  if(typeof e.id!=='string' || !/^[0-9a-f]{1,64}$/i.test(e.id)) return null;
  if(['btc','gold','silver'].indexOf(e.type)<0) return null;
  const dir = e.dir==null ? 'buy' : e.dir;                       // Altdaten ohne dir = Kauf
  if(['buy','sell','withdraw'].indexOf(dir)<0) return null;
  if(typeof e.date!=='string' || !csvDay(e.date)) return null;   // Form UND existierender Tag (Querfund Fuzz [11]: '2025-02-30' kam per .vault durch)
  const num=v=>{const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)?n:0;};
  const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
  const out={id:e.id.toLowerCase(), type:e.type, dir, date:e.date, eur:Math.max(0,num(e.eur)),
    cur:(e.cur==='USD'||e.cur==='CHF')?e.cur:'EUR', note:str(e.note,500), source:str(e.source,200)};
  if(out.cur!=='EUR' && num(e.eurRef)>0) out.eurRef=num(e.eurRef);
  if(e.type==='btc'){
    out.btc=num(e.btc); if(!(out.btc>0)) return null;
    if(dir==='buy') out.kyc=!!e.kyc;
    if(dir==='sell') out.noKyc=!!e.noKyc;
  }else{
    out.grams=num(e.grams); if(!(out.grams>0)) return null;
    out.qty=num(e.qty)||out.grams;
    out.unit=['g','oz','kg'].indexOf(e.unit)>=0?e.unit:'g';
    if(e.count!=null && num(e.count)>=1) out.count=Math.floor(num(e.count));
    out.form=str(e.form,50);
    out.fineness=(e.fineness!=null && num(e.fineness)>0 && num(e.fineness)<=1000)?num(e.fineness):null;
  }
  return out;
}
// Vorwärts-Abwehr (v3.12, Querfund Alien Notes v1.14/Alien Pass v1.23): Buchungen mit gültiger ID, aber unbekanntem Feld, Typ, Richtung, Währung oder
// Einheit stammen aus einer NEUEREN App-Version. Bisher kürzte sanitizeEntry sie still (Import) bzw. baute addEntry sie ohne die Felder neu (Bearbeiten),
// eine GBP-Buchung galt als EUR. Jetzt: Entsperren und Import melden „neuere App-Version“, nichts wird übernommen; persist() schreibt so etwas nie.
// ENTRY_KEYS = Vereinigung ALLER Feldsätze v1.0–v3.12, aus den Tags abgeleitet (genau zwei: v1.0–v2.0, ab v2.1 dazu cur/eurRef) — verify-v312 [5].
// Neue Felder: HIER und in sanitizeEntry eintragen, sonst sperrt die App den eigenen Tresor.
const ENTRY_KEYS=['id','type','dir','date','eur','cur','eurRef','note','source','btc','kyc','noKyc','grams','qty','unit','count','form','fineness'];
function newerEntry(e){
  if(!e||typeof e!=='object'||Array.isArray(e)||typeof e.id!=='string'||!/^[0-9a-f]{1,64}$/i.test(e.id)) return false;   // ohne gültige ID: wie bisher (sanitizeEntry verwirft)
  for(const k of Object.keys(e)) if(ENTRY_KEYS.indexOf(k)<0) return true;
  if(['btc','gold','silver'].indexOf(e.type)<0) return true;
  if(e.dir!=null&&['buy','sell','withdraw'].indexOf(e.dir)<0) return true;
  if(e.cur!=null&&['EUR','USD','CHF'].indexOf(e.cur)<0) return true;
  if(e.type!=='btc'&&e.unit!=null&&['g','oz','kg'].indexOf(e.unit)<0) return true;
  return false;
}
function newerVault(v){ return !!v&&typeof v==='object'&&Array.isArray(v.entries)&&v.entries.some(newerEntry); }
// Inhalt nach gelungenem Entschlüsseln (alle Pforten: Passphrase, Fingerabdruck, Alt-Format, Import): ein Objekt mit Liste `entries`, sonst 'body' —
// Passphrase richtig, Inhalt passt nicht (v3.12, Release-Audit run-12 a-H1: ein Backup mit `entries` als Objekt meldete „Argon2 gescheitert — Speicher“).
// Danach die Vorwärts-Abwehr.
function checkVault(v){ if(!v||typeof v!=='object'||Array.isArray(v)||!Array.isArray(v.entries)) throw new Error('body'); if(newerVault(v)) throw new Error('newer'); return v; }
/* Kurszeile aus Mission Control (seit v3.9): Kurse kommen nur per Kopieren & Einfügen in den Tresor, nie übers Netz.
   Format v1, EINZEILIG (das Feld ist ein <input>; Umbrüche werden beim Einfügen zu Leerzeichen):
     ALIEN-KURSE/1 t=2026-10-08T12:32Z btc=58123.45 gold=2312.10 silver=27.85 usdeur=0.8554
   btc = €/BTC, gold/silver = €/Feinunze. Mission Control rechnet USD in EUR um, der Tresor nie (DATEN-INVARIANTEN);
   usdeur dient nur der Anzeige im Bestätigungsdialog und wird nicht gespeichert. Streng: ein Wert außerhalb der Grenzen
   verwirft die ganze Zeile. Unbekannte Schlüssel werden übergangen (spätere Zeilen bleiben lesbar).
   t = Zeitpunkt des Abrufs (UTC), Sekunden erlaubt.
   → {ok:true, t (ms, UTC), btc, gold, silver, usdeur} (fehlend = null) oder {ok:false, err:'invalid'|'newer'|'range' (+ key)}. */
const RATE_LINE_MAX=400;
const RATE_LIMITS={btc:[100,1e8], gold:[50,1e5], silver:[0.5,1e4], usdeur:[0.1,10]};
function parseRateLine(text){
  const s=String(text==null?'':text).trim();
  if(s.length>RATE_LINE_MAX) return {ok:false, err:'invalid'};
  const head=/^ALIEN-KURSE\/(\d{1,3})(?:\s|$)/.exec(s);
  if(!head) return {ok:false, err:'invalid'};
  if(head[1]!=='1') return {ok:false, err:(head[1][0]!=='0'&&+head[1]>1)?'newer':'invalid'};
  const out={ok:true, t:null, btc:null, gold:null, silver:null, usdeur:null}, seen=Object.create(null);
  for(const tok of s.slice(head[0].length).split(/\s+/)){
    if(!tok) continue;
    const m=/^([a-z]{1,16})=(\S{1,40})$/.exec(tok);
    if(!m || seen[m[1]]) return {ok:false, err:'invalid'};   // kaputtes Token oder doppelter Schlüssel
    const k=m[1], v=m[2]; seen[k]=true;
    if(k==='t'){
      const tm=/^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})(?::(\d{2}))?Z$/.exec(v);   // Sekunden erlaubt (date -u +%FT%TZ), gelesen wird bis zur Minute
      if(!tm || !csvDay(v.slice(0,10)) || +tm[1]>23 || +tm[2]>59 || (tm[3]!==undefined && +tm[3]>59)) return {ok:false, err:'invalid'};
      out.t=Date.parse(v.slice(0,16)+':00Z');
    }else if(Object.prototype.hasOwnProperty.call(RATE_LIMITS,k)){
      if(!/^\d{1,9}(\.\d{1,8})?$/.test(v)) return {ok:false, err:'invalid'};   // nur Dezimalpunkt, kein Vorzeichen/Exponent/Komma
      const n=Number(v), lim=RATE_LIMITS[k];
      if(!(n>=lim[0] && n<=lim[1])) return {ok:false, err:'range', key:k};
      out[k]=n;
    }
  }
  if(out.t==null || (out.btc==null && out.gold==null && out.silver==null)) return {ok:false, err:'invalid'};
  return out;
}
/* === VAULT-FORMAT END === */

/* ---------- TOTP (RFC 6238, HMAC-SHA1) ---------- */
async function totp(secretB32, forTime){
  const key = base32Decode(secretB32);
  const ck = await crypto.subtle.importKey('raw', key, {name:'HMAC',hash:'SHA-1'}, false, ['sign']);
  let counter = Math.floor((forTime||(Date.now()/1000))/30);
  const cb = new ArrayBuffer(8); const dv = new DataView(cb);
  dv.setUint32(4, counter>>>0); dv.setUint32(0, Math.floor(counter/0x100000000));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', ck, cb));
  const off = sig[19] & 0xf;
  const bin = ((sig[off]&0x7f)<<24)|((sig[off+1]&0xff)<<16)|((sig[off+2]&0xff)<<8)|(sig[off+3]&0xff);
  return String(bin % 1000000).padStart(6,'0');
}
async function totpValid(secret, input){
  const now = Date.now()/1000;
  for(const d of [-1,0,1]){ if(await totp(secret, now + d*30) === input) return true; }
  return false;
}

/* ============================================================
   App state
   ============================================================ */
const App = (function(){
  // Sitzung (seit v3.0): DEK verschlüsselt den Body, KDF+WRAP sind der Passphrase-Slot, unter dem er verpackt liegt.
  // DEK/KDF/WRAP sind EINE Schlüsselgeneration: nur gemeinsam in einem synchronen Schritt tauschen, KDF und WRAP
  // nie mutieren (neue Generation = neues Objekt) — persist() erkennt einen Wechsel am Objektvergleich.
  let DEK = null, KDF = null, WRAP = null;
  let VAULT = null;      // decrypted object
  // Entschlüsselt, aber noch nicht in der Sitzung: wartet auf den Aegis-Code bzw. (Alt-Format) auf die Umstellung.
  // {vault, dek,kdf,wrap} oder {legacy:true, vault, kdf, kek, raw}. Vor dem Gate liegt NICHTS in DEK/VAULT.
  let pendingUnlock = null;
  let addType = 'btc', addDir = 'buy', listFilter = 'all', chartSeries = 'invested', chartRange = 'max', editId = null;
  let priceMsgKey='', priceBad={}, editPre={};   // Tausenderpunkt (v3.10.1): Warnung an den Kursfeldern (für relabel), Kursfelder mit zurückgewiesenem Text, vorbelegte Werte im Bearbeiten-Modus
  let pasteLast='', pasteMsgKey='', pasteMsgArg='';   // Kurszeile (v3.9): Feldinhalt nach der letzten Auswertung, letzte Meldung (für relabel)
  let addBtcUnit = 'btc';   // Eingabe-Einheit im Erfassen-Formular (btc|sat) — gespeichert wird immer BTC

  // Desktop-Hülle (Linux, Electron im Flatpak, seit v3.3 — Muster Alien Pass v1.7): Brücke aus desktop/preload.js. Ohne Hülle
  // (Browser, Android) ist DESK null und alles läuft wie bisher. Der Tresor liegt am Desktop als Datei statt im localStorage —
  // alle Zugriffe auf LS_KEY NUR über diese drei Helfer (synchron, werfen bei Fehlern; Invarianten: DESKTOP-INVARIANTEN.md).
  const DESK = window.AlienDesktop || null;
  function vaultGet(){ return DESK ? DESK.store.read() : localStorage.getItem(LS_KEY); }
  function vaultSet(s){ if(DESK) DESK.store.write(s); else localStorage.setItem(LS_KEY, s); }
  function vaultDel(){ if(DESK) DESK.store.del(); else localStorage.removeItem(LS_KEY); }

  const $ = id => document.getElementById(id);
  const show = (id) => $(id).classList.remove('hidden');
  const hide = (id) => $(id).classList.add('hidden');
  function screen(name){['setup','lock','totp','app'].forEach(s=>$('screen-'+s).classList.add('hidden'));$('screen-'+name).classList.remove('hidden');}
  // Toast, optional mit einem Knopf (v3.5, Kit-Baustein aus Alien Pass v1.9: „Rückgängig“ nach dem Löschen): toast(msg,{action:{label,fn},ms}).
  // Der Knopf trägt ohne Aktion keinen Text (Suiten lesen #toast per textContent). hideToast() räumt Text und Aktion — auch beim Sperren
  // (clearRendered), damit kein „Rückgängig“ in eine gesperrte App hinein wirkt; toastAction prüft zusätzlich VAULT.
  const UNDO_MS=6000;   // so lange steht „Rückgängig“ nach dem Löschen im Toast
  let toastFn=null;
  function toast(msg, opt){ const t=$('toast'); if(!t) return; opt=opt||{}; $('toast-msg').textContent=msg; const b=$('toast-btn'); toastFn=opt.action?opt.action.fn:null;
    b.textContent=opt.action?opt.action.label:''; b.classList.toggle('hidden',!opt.action); t.classList.remove('hidden'); clearTimeout(t._t); t._t=setTimeout(hideToast, opt.ms||2200); }
  function hideToast(){ const t=$('toast'); if(!t) return; clearTimeout(t._t); t.classList.add('hidden'); $('toast-msg').textContent=''; $('toast-btn').textContent=''; $('toast-btn').classList.add('hidden'); toastFn=null; }
  function toastAction(){ const fn=toastFn; hideToast(); if(typeof fn==='function'&&VAULT) fn(); }
  /* ---------- Rückfrage als eigener DOM-Dialog (v3.5, Vorlage Alien Pass v1.9) statt des Systemdialogs „confirm“: der Android-Systemdialog erbt FLAG_SECURE nicht —
     ein Screenshot bei offener Löschnachfrage zeigte den Dialogtext, während die App dahinter schwarz war (Querfund Alien Notes, Gerätetest 25.09.2026).
     ask(msg,{ok,danger}) liefert ein Promise<boolean>; nur ein Dialog zur Zeit (eine zweite Frage gilt sofort als abgelehnt); Escape/Hintergrund
     = Abbrechen; Tab pendelt zwischen den Knöpfen; clearRendered() schließt ihn beim Sperren mit false, und JEDER Aufrufer prüft nach dem await
     seinen Zustand neu (VAULT? Eintrag noch da? editId gleich?). Text nur per textContent (pre-line macht Absätze aus \n\n). Kein Eingabefeld —
     der Tresor hat keinen Ersatz für den Systemdialog „prompt“ nötig (Unterschied zu Alien Pass). ---------- */
  let dlgResolve=null, dlgPrev=null, dlgOpenedAt=0;
  // Arm-Sperre (v3.13, wie Alien Pass v1.25 und Ausgaben-Tracker): ask() öffnet noch im Klick, der rote Knopf kann genau unter dem Finger liegen — ein Doppeltipp
  // auf „Löschen“ bestätigte die Rückfrage damit gleich mit. Echte Tipps/Klicks (isTrusted) auf OK und den Hintergrund zählen erst DLG_ARM_MS nach dem Öffnen;
  // „Abbrechen“, Escape und das Verwerfen beim Sperren sind nie gesperrt. evtTime: ein Tipp, der im Haupt-Thread wartete, zählt mit seiner echten Zeit.
  const DLG_ARM_MS=400;
  const evtTime=e=>(e&&e.timeStamp>0&&e.timeStamp<=performance.now()+50)?e.timeStamp:performance.now();
  const dlgTooEarly=e=>!!(e&&e.isTrusted&&(e.repeat===true||evtTime(e)-dlgOpenedAt<DLG_ARM_MS));
  function ask(msg, opt){ opt=opt||{}; if(dlgResolve) return Promise.resolve(false);
    return new Promise(res=>{ dlgResolve=res; dlgOpenedAt=performance.now(); dlgPrev=document.activeElement; $('dlg-msg').textContent=msg;
      const b=$('dlg-ok'); b.textContent=tr(opt.ok||'dlg.ok'); b.classList.toggle('danger',!!opt.danger); $('dlg').classList.remove('hidden'); $('dlg-cancel').focus(); }); }
  function dialogClose(v){ const r=dlgResolve; if(!r) return; dlgResolve=null;
    $('dlg').classList.add('hidden'); $('dlg-msg').textContent=''; $('dlg-ok').classList.remove('danger');
    const f=dlgPrev; dlgPrev=null; if(f&&document.contains(f)&&typeof f.focus==='function'){ try{ f.focus(); }catch(_){} } r(!!v); }
  function dialogOk(_a,_b,e){ if(!dlgTooEarly(e)) dialogClose(true); }
  // Rückgängig/Wiederholen (v3.11): Chromiums Stapel gilt fürs ganze Dokument und kennt per Programm gesetzte Werte nicht. Gesperrt bei offener Rückfrage
  // (Strg+Z leerte sonst ein Feld im Formular HINTER dem modalen Dialog — Kit-Regel, Alien Pass v1.22 / Notes v1.9 R2c-1, gemessen run-11), gesperrt (der
  // Stapel überlebt lock(), Notes R3a-4) und wenn der Schritt ein Feld OHNE Fokus träfe (Notes R3c-3). Über Buchungen hinweg zusätzlich freshFields().
  document.addEventListener('beforeinput',ev=>{ const t=ev.inputType; if(t!=='historyUndo'&&t!=='historyRedo') return;
    if(dlgResolve||!DEK||ev.target!==document.activeElement) ev.preventDefault(); },true);
  function dialogCancel(_a,_b,e){ if(!(e&&e.target&&e.target.id==='dlg'&&dlgTooEarly(e))) dialogClose(false); }   // nur der Hintergrund ist kurz gesperrt, „Abbrechen“ nie
  function dialogOpen(){ return !!dlgResolve; }
  function dialogKey(ev){ if(!dlgResolve) return false;
    if(ev.key==='Escape'){ dialogCancel(); return true; }
    if(ev.key==='Tab'){ const ring=[$('dlg-cancel'),$('dlg-ok')]; const i=ring.indexOf(document.activeElement); ring[(i+(ev.shiftKey?-1:1)+ring.length)%ring.length].focus(); return true; }
    return false; }
  function err(id,msg){const e=$(id);if(!msg){e.classList.add('hidden');return;}e.textContent=msg;e.classList.remove('hidden');}

  const VAULT_VERSION=1;   // Schema-Version dieser App — Vaults aus neueren Versionen lösen eine Warnung aus
  function emptyVault(){return {version:VAULT_VERSION, entries:[], totp:null, prices:{btc:'',gold:'',silver:''}, priceHistory:[], unit:'oz', btcUnit:'btc', autolock:5};}
  const PRICE_HIST_MAX=2000;   // Deckel fuer VAULT.priceHistory (~5 Jahre taeglich)
  const OZ_G = 31.1034768;  // Troy-Unze in Gramm
  const SATS = 1e8;         // Anzeige/Eingabe wahlweise in Sats — Datenmodell + Exporte bleiben BTC
  function btcUnit(){return VAULT&&VAULT.btcUnit==='sat'?'sat':'btc';}
  const fmtBtc=v=>btcUnit()==='sat'?fmtNum(Math.round((v||0)*SATS),0)+' sats':fmtNum(v,8)+' BTC';

  /* ---------- persistence ---------- */
  // Schlüsselgeneration VOR dem await pinnen und danach prüfen (Querfund Ausgaben-Tracker-Audit run-1 #12):
  // ein lock() während des Verschlüsselns darf nie einen Blob mit fremdem Header schreiben.
  // Gesperrt → Fehler mit .locked (Aufrufer rollen dann NICHT zurück — VAULT ist weg bzw. frisch entsperrt).
  // Passphrase inzwischen gewechselt (gleicher VAULT) → dieser Blob ist veraltet: mit dem aktuellen Schlüssel neu verschlüsseln.
  // Voraussetzung: DEK/KDF/WRAP werden überall nur gemeinsam in einem synchronen Schritt getauscht (doSetup, changePass, openSession).
  // Einziger Schreibpfad: persist() schreibt ausschließlich AISV2 — kein Modus erzeugt noch das Alt-Format.
  function lockedErr(){ const e=new Error('vault locked'); e.locked=true; return e; }
  async function persist(){
    const dek=DEK, kdf=KDF, wrap=WRAP, vault=VAULT;
    if(!dek||!kdf||!wrap||!vault) throw lockedErr();
    if(newerVault(vault)){ toast(tr('err.saveFailed')); throw new Error('selfcheck'); }   // Programmfehler mit Hilfsfeld: lieber nicht speichern als den eigenen Tresor sperren (v3.12, Pass b-5)
    const body = await encryptBody(vault, dek, kdf);
    if(!DEK||VAULT!==vault) throw lockedErr();
    if(DEK!==dek||KDF!==kdf||WRAP!==wrap) return persist();
    try{ vaultSet(serializeFile(kdf, wrap, body)); }
    catch(e){ toast(tr('err.saveFailed')); throw e; }   // Erfolgs-Toasts der Aufrufer (.then) bleiben so aus
  }
  function fileErrMsg(e){ const c=e&&e.message; return tr(c==='newer'?'err.fileNewer':c==='body'?'err.fileBody':c==='kdfbounds'?'err.fileBounds':c==='toolarge'?'err.fileLarge':c==='noargon2'?'err.noArgon2':'err.fileFormat'); }
  const FILE_ERRS=['format','newer','kdfbounds','toolarge','noargon2','body'];   // 'body' seit v3.12: Schlüssel ausgepackt, Inhalt passt nicht (kein Fehlversuch)
  // Nur ein fehlgeschlagenes AES-GCM-Auspacken/Entschlüsseln (OperationError) heißt „falsche Passphrase“. Alles andere —
  // vor allem Argon2 ohne genug Speicher (RangeError/RuntimeError) — bekommt eine eigene Meldung, sonst glaubt der Nutzer
  // bei richtiger Passphrase an Datenverlust und die Fehlversuchs-Bremse zählt falsch (Audit run-4, Hinweis 1).
  const isWrongPass=e=>!!e&&e.name==='OperationError';
  function openErrMsg(e, wrongKey){ return e&&FILE_ERRS.includes(e.message)?fileErrMsg(e):isWrongPass(e)?tr(wrongKey):e&&e.name==='InvalidCharacterError'?tr('err.fileFormat'):tr('err.kdfFailed'); }
  // Tresor-Text öffnen (lokaler Speicher wie importierte .vault). Struktur + Grenzen werden VOR jeder KDF-Arbeit geprüft.
  // AISV2 → {vault, dek, kdf, wrap}. Alt-Format (AISV1/PBKDF2, auch frühe Backups) → {legacy:true, vault}.
  // Wirft Error(FILE_ERRS) bei kaputter/fremder Datei, sonst den Entschlüsselungsfehler (= falsche Passphrase).
  async function openVaultText(raw, pass, wantX){
    let f;
    try{ f=parseFile(raw); }
    catch(e){
      if(!e||e.message!=='format') throw e;
      let o; try{ o=JSON.parse(raw); }catch(_){ throw e; }
      if(!looksLegacy(o)) throw e;
      // Lesepfad Alt-Format — nie entfernen: alte .vault-Backups und nicht umgestellte Tresore hängen daran.
      const k=await deriveKey(pass, new Uint8Array(b64ToBuf(o.salt)), o.iter);
      // Entschlüsselt, aber kein JSON = Passphrase richtig, Inhalt beschädigt (run-12 e-2; vorher „Argon2 gescheitert — Speicher“). Falsche Passphrase
      // (OperationError) und kaputtes Base64 (InvalidCharacterError) bleiben, wie sie sind.
      let lv; try{ lv=await decryptBlob(o, k); }catch(e){ if(e&&(e.name==='OperationError'||e.name==='InvalidCharacterError')) throw e; throw new Error('body'); }
      checkVault(lv);
      return {legacy:true, vault:lv};
    }
    const kek=await deriveKek(passBytes(pass), f.kdf);
    const dek=await unwrapDek(f.wrap, kek, f.kdf, false);   // Sitzungsschlüssel nicht extrahierbar
    const dekX=wantX?await unwrapDek(f.wrap, kek, f.kdf, true):null;   // nur zum Neu-Bewaffnen des Fingerabdruck-Slots nach Neustart
    // Der Schlüssel ist ausgepackt = Passphrase richtig. Scheitert jetzt der Inhalt (GCM-Tag, JSON), ist die Datei verändert oder beschädigt —
    // bisher „Falsche Passphrase“ samt Fehlversuch (v3.12, Querfund Alien Notes v1.14 a-1)
    let v; try{ v=await decryptBody(f.body, dek, f.kdf); }catch(_){ throw new Error('body'); }
    checkVault(v);
    return {legacy:false, vault:v, dek, kdf:f.kdf, wrap:f.wrap, dekX};
  }
  // Umstellung Alt-Format → AISV2 (einmalig, nach dem Aegis-Gate). Der alte Blob ist der einzige lesbare Ciphertext:
  // erst komplett bauen, dann aus dem SERIALISIERTEN Text zurücklesen und vergleichen, erst dann überschreiben.
  const PRE3_KEY='ai-sachwert-vault-pre3';   // Sicherungskopie des Alt-Blobs (gleiche Passphrase), gelöscht beim nächsten AISV2-Entsperren
  async function migrateToV2(p){
    const dekX=await newDek();
    const wrap=await wrapDek(dekX, p.kek, p.kdf);
    const dek=await unwrapDek(wrap, p.kek, p.kdf, false);
    const s=serializeFile(p.kdf, wrap, await encryptBody(p.vault, dek, p.kdf));
    const f=parseFile(s);                                          // Read-back: genau das, was gleich im Speicher steht
    const back=await decryptBody(f.body, await unwrapDek(f.wrap, p.kek, f.kdf, false), f.kdf);
    if(JSON.stringify(back)!==JSON.stringify(p.vault)) throw new Error('readback');
    if(pendingUnlock!==p) throw lockedErr();                       // zwischendurch gesperrt: nichts schreiben
    if(vaultGet()!==p.raw) throw new Error('changed');            // Speicher hat sich unter uns geändert
    // pre3 nur, wenn Platz ist (Audit run-4 #1): Alt-Blob + Kopie brauchen kurz 2N — ab etwa dem halben Speicherlimit
    // scheiterte sonst JEDE Umstellung und der Tresor ging in v3.0 nie mehr auf. Der Read-back oben hat die neue Datei
    // bereits bewiesen; setItem ersetzt atomar (die Desktop-Datei ebenso: Temp + rename), bei jedem Fehler steht der Alt-Blob unverändert.
    // PRE3 bleibt bewusst im localStorage: am Desktop ist dieser Pfad unerreichbar (die Datei enthält nie einen AISV1-Blob).
    try{ localStorage.setItem(PRE3_KEY, p.raw); }catch(_){ dropPre3(); }
    try{ vaultSet(s); }
    catch(e){ dropPre3();                                          // Grenzfall: pre3 passte, blockiert aber den etwas größeren AISV2-Blob
      vaultSet(s); }                                               // zweiter Fehlschlag wirft: Alt-Blob steht unverändert
    return {dek, kdf:p.kdf, wrap};
  }
  function dropPre3(){ try{ localStorage.removeItem(PRE3_KEY); }catch(_){ } }

  /* ---------- Fehlversuchs-Bremse (seit v3.0, Muster Alien Pass) ----------
     Ab dem 3. Fehlversuch min(30,(n-2)*2) s Wartezeit, geprüft VOR jeder KDF-Arbeit. Überlebt einen Neustart unter
     'ai-sachwert-lock' (nichts Geheimes darin). Ein Komfort-Riegel gegen Tipp-Hämmern, KEIN Krypto-Schutz — wer die
     App-Daten löscht, löscht ihn mit; die Kostenbremse gegen Durchprobieren ist Argon2id. Es zählen nur echte
     Fehlversuche (falsche Passphrase, falscher 2FA-Code), keine kaputten Dateien und keine Argon2-Speicherfehler. */
  const LOCK_KEY='ai-sachwert-lock';
  let failCount=0, lockedUntil=0;
  // Der Zähler wird bei JEDEM Fehlversuch gespeichert und nur durch einen Erfolg (clearFails) gelöscht — kein Ablauf nach Zeit:
  // am entsperrten Handy kontrolliert ein Angreifer die Uhr. Vorher galt der Eintrag nur während einer laufenden Wartezeit, und
  // jeder App-Neustart danach begann wieder bei 0 — die Wartezeit wuchs nie über 2 s (Audit run-5 #2).
  // Gespeichert wird max(lockedUntil, Vorab-Wartezeiten laufender Versuche) — brakeSpec unten; ohne Zähler sind auch keine Vorab-Anteile mehr offen.
  function saveLockState(){ try{ if(failCount>0){ let u=lockedUntil; for(const t of brakeSpec) u=Math.max(u,t.u); localStorage.setItem(LOCK_KEY, JSON.stringify({f:failCount,u})); } else { brakeSpec.clear(); localStorage.removeItem(LOCK_KEY); } }catch(_){ } }
  // Versuch VORAUS zählen (v3.13, wie Alien Pass v1.25 — NICHT rückbauen): localStorage legt Chromium erst Sekunden später auf die Platte. Wurde die App kurz nach
  // „Falsche Passphrase“ hart beendet, fehlte der Fehlversuch nach dem Neustart. Darum zählen doUnlock und doTotp den Versuch VOR der Ableitung bzw. Code-Prüfung und
  // speichern ihn samt der Wartezeit, die ein Fehlschlag brächte (brakePre); das Ergebnis berichtigt: ein Nicht-Fehlversuch (richtige Passphrase, kaputte Datei, kein
  // Speicher für Argon2, andere Pforte schneller, zwischendurch gesperrt) nimmt den Vorab-Zähler zurück (brakeUndo), ein Fehlschlag setzt die Wartezeit ab jetzt
  // (brakeFail). Gelöscht wird der Zähler weiter nur durch Erfolg (clearFails in openSession). Synchron auf der Platte ist das nicht — DATEN-INVARIANTEN.
  // Die Vorab-Wartezeit steht NUR im Speicher: je Versuch ein Token {u} in brakeSpec, lockedUntil (RAM) bleibt unberührt. brakeUndo nimmt nur den eigenen Anteil
  // zurück, nie eine inzwischen echt entstandene Wartezeit (Fingerabdruck öffnet die 2FA-Abfrage während einer falschen Ableitung, falscher Code setzt die Wartezeit,
  // das Ende der Ableitung darf sie nicht löschen). loadLockState übernimmt ein eigenes Token-u nie (brakeOwn).
  const brakeSpec=new Set();
  const brakeOwn=u=>{ for(const t of brakeSpec) if(t.u===u) return true; return false; };
  const brakeWait=n=>n>=3?Math.min(30,(n-2)*2)*1000:0;
  function brakePre(){ failCount++; const t={u:failCount>=3?Date.now()+brakeWait(failCount):0}; brakeSpec.add(t); saveLockState(); return t; }
  function brakeUndo(t){ brakeSpec.delete(t); failCount=Math.max(0,failCount-1); saveLockState(); }
  function brakeFail(t){ brakeSpec.delete(t); if(failCount>=3) lockedUntil=Date.now()+brakeWait(failCount); saveLockState(); }
  // Übernehmen: Zähler als Maximum aus RAM und Speicher (auch nach abgelaufener Wartezeit; zweiter Tab), Wartezeit höchstens
  // 30 s voraus — ein Eintrag weit in der Zukunft (Uhr zurückgestellt, Müll) wird gekappt statt verworfen. Unplausibles → ignoriert.
  // Kappen UND speichern (v3.13, Querfund Ausgaben-Tracker v2.0): nur beim Einlesen gekappt, blieben RAM-Wert und gespeichertes u ungekappt — nach Uhr vor,
  // drei Fehlversuchen und Uhr zurück meldete der nächste Versuch eine Wartezeit bis zum falschen Datum. Der Zähler f bleibt unberührt (kein Ablauf nach Zeit).
  function loadLockState(){ try{ const o=JSON.parse(localStorage.getItem(LOCK_KEY)||'null'); const n=Date.now();
    if(o&&Number.isInteger(o.f)&&o.f>0&&o.f<100000){ failCount=Math.max(failCount,o.f);
      if(Number.isFinite(o.u)&&o.u>n&&!brakeOwn(o.u)) lockedUntil=Math.max(lockedUntil,o.u); } }catch(_){ }
    const n=Date.now(); if(lockedUntil>n+30000){ lockedUntil=n+30000; saveLockState(); } }
  function clearFails(){ failCount=0; lockedUntil=0; saveLockState(); }
  function waitMsg(){ const now=Date.now(); return now<lockedUntil ? tr('err.wait').replace('{s}',Math.ceil((lockedUntil-now)/1000)) : ''; }

  /* ---------- Argon2-Vorabprüfung ----------
     Known-Answer-Test mit kleinen Parametern (~10 ms). Fehlt hash-wasm oder rechnet es falsch, wird NICHTS am Tresor
     angefasst und der Sperrbildschirm sagt warum — statt eines „falsche Passphrase“, das nach Datenverlust aussieht. */
  const KAT_HEX='0d70cea2a4ad12ea2e8089e36c39ea57d8b696b61c76ee283c178d13bd2ba882';
  let argonReady=null;
  function argonCheck(){
    if(!argonReady) argonReady=(async()=>{ try{
      const raw=await argon2Raw(enc.encode('sachwert-tresor-kat'), {m:8192,t:1,p:1,salt:enc.encode('sachwert-tresor!')});
      return Array.from(raw,b=>b.toString(16).padStart(2,'0')).join('')===KAT_HEX;
    }catch(_){ return false; } })();
    return argonReady;
  }

  /* ---------- boot ---------- */
  function boot(){
    let raw=null;
    // Lesefehler ≠ „kein Tresor“ (Desktop-Datei): nie „Tresor anlegen“ anbieten, sonst überschriebe die App den echten Tresor
    try{ raw = vaultGet(); }
    catch(_){ screen('lock'); err('lock-err', tr('err.storeRead')); loadLockState(); return; }
    if(!raw){ screen('setup'); setTimeout(()=>$('setup-pass1').focus(),100); bioDrop(true,true); }   // ohne Tresor kein Fingerabdruck-Slot und keine Kanarie
    else { screen('lock'); setTimeout(()=>$('lock-pass').focus(),100); bioProbe(bioAuto); }   // bioAuto setzt erst openSession() wieder (nach „Jetzt sperren“ kein Auto-Prompt)
    loadLockState();
    argonCheck().then(ok=>{ if(!ok) err(raw?'lock-err':'setup-err', tr('err.noArgon2')); });
    // theme buttons reflect current
    const soft = document.documentElement.getAttribute('data-theme')==='soft';
    $('th-dark').classList.toggle('on',!soft); $('th-soft').classList.toggle('on',soft);
  }

  /* ---------- setup ---------- */
  async function doSetup(){
    if(doSetup._busy) return;
    pendingFile=null;   // ein Verweis gehört zum alten Tresor, nie zu einem neu eingerichteten (run-6 #5)
    err('setup-err');
    const p1=$('setup-pass1').value, p2=$('setup-pass2').value;
    if(p1.length<12) return err('setup-err',tr('err.setupShort'));
    if(p1!==p2) return err('setup-err',tr('err.setupMismatch'));
    const btn=$('setup-btn'), orig=btn.textContent;
    doSetup._busy=true; btn.disabled=true; btn.textContent=tr('busy.creating');
    try{
      if(!await argonCheck()) return err('setup-err',tr('err.noArgon2'));
      const kdf={m:KDF_DEFAULT.m, t:KDF_DEFAULT.t, p:KDF_DEFAULT.p, salt:rand(16)};
      const kek=await deriveKek(passBytes(p1), kdf);
      const wrap=await wrapDek(await newDek(), kek, kdf);
      const dek=await unwrapDek(wrap, kek, kdf, false);          // Sitzungsschlüssel nicht extrahierbar
      DEK=dek; KDF=kdf; WRAP=wrap; VAULT=emptyVault();           // gemeinsam tauschen (siehe persist)
      await persist();
    }catch(e){ DEK=KDF=WRAP=VAULT=null; return err('setup-err',tr('err.setupFailed')); }
    finally{ doSetup._busy=false; btn.disabled=false; btn.textContent=orig; /(?:)/.exec(''); }   // auch in den Fehlerzweigen (v3.12, wie Pass)
    $('setup-pass1').value=$('setup-pass2').value='';
    enterApp();
    toast(tr('toast.vaultCreated'));
    /(?:)/.exec('');   // RegExp-Statics leeren: nach dem Einrichten hielten sie die Passphrase (passStrength) bis zur Sperre — gemessen run-11 (v3.11, wie lock())
  }

  /* ---------- unlock ---------- */
  async function doUnlock(){
    if(doUnlock._busy||openSession._busy) return;   // verhindert Doppel-Entsperren bei mehrfachem Enter/Klick
    err('lock-err');
    if(DEK||pendingUnlock) return;
    let raw; try{ raw = vaultGet(); }catch(_){ return err('lock-err', tr('err.storeRead')); }   // Lesefehler: gesperrt bleiben, nichts anlegen
    if(!raw) return boot();
    loadLockState();                               // Stand eines anderen Tabs übernehmen
    const wait=waitMsg(); if(wait){ $('lock-pass').value=''; maskInputs(); return err('lock-err',wait); }   // Bremse VOR jeder KDF-Arbeit
    const pass=$('lock-pass').value;               // vor dem ersten await lesen: geht die App gleich in den Hintergrund, leert clearGateInputs das Feld (v3.13)
    if(!pass) return err('lock-err',tr('err.passEmpty'));   // leer: nie ableiten, kein Fehlversuch (v3.13; vorher „Argon2 gescheitert — Speicher“)
    const btn=$('unlock-btn'), orig=btn.textContent;
    doUnlock._busy=true; btn.disabled=true; btn.textContent=tr('busy.decrypting'); renderBioGate();   // Fingerabdruck-Knopf solange aus
    const gen=bioGen;                              // gewinnt zwischendurch der Fingerabdruck, verfällt dieses Ergebnis (Alien Pass Audit run-3 #1)
    // Die Eingabe beweist, dass die App sichtbar ist: ein ausgebliebenes „zurück“-Signal gilt hier als nachgeholt, sonst zählte das nächste Weggehen ab dem alten Stand (run-13 A2-2)
    bgAway=false; hiddenAt=0; const h0=awayMark(); let u0=null;   // Wegzeit während der Ableitung; Token des Vorab-Versuchs (beides v3.13)
    try{
      if(!await argonCheck()) return err('lock-err',tr('err.noArgon2'));   // ohne Argon2 nichts anfassen (auch kein Alt-Tresor)
      u0=brakePre();                               // Versuch VOR der Ableitung zählen und speichern
      const r=await openVaultText(raw, pass, bioNeedsRearm&&!!BIO&&bioMarker());
      if(r.legacy){
        // Alt-Format: den neuen KEK schon jetzt ableiten (frischer Salt), solange die Passphrase da ist.
        // Geschrieben wird erst nach dem Aegis-Gate in openSession() — mit Passphrase allein nichts umschreiben.
        r.kdf={m:KDF_DEFAULT.m, t:KDF_DEFAULT.t, p:KDF_DEFAULT.p, salt:rand(16)};
        r.kek=await deriveKek(passBytes(pass), r.kdf); r.raw=raw;
      }
      brakeUndo(u0);                               // Passphrase stimmt: kein Fehlversuch (der Zähler fällt erst in openSession, also nach dem 2FA-Code)
      if(gen!==bioGen||DEK||pendingUnlock){ $('lock-pass').value=''; maskInputs(); return; }   // eine andere Pforte hat die Sitzung schon geöffnet
      if(!r.legacy){ const bb=bioBlob();
        if(bb&&!bb.k&&bioWrapOk(bb,r.wrap)) bioAddK(r.kdf, bb.w);          // wrap-AAD hat den Kopf bestätigt, der Blob gehört zu genau diesem wrap (v3.12, Notes a3-1)
        // Z2 (v3.12, Querfund Alien Pass v1.23): Knopf war nur wegen wrapMismatch aus; passt der Blob jetzt zur (zurückgespielten) Datei, gilt er wieder —
        // vorher zeigte die Karte „aus“, obwohl Blob und Keystore heil waren, bis die nächste Sperre half
        if(bioMismatch){ bioMismatch=false; if(BIO&&bb&&bioWrapOk(bb,r.wrap,r.kdf)) bioArmed=true; } }
      bioRearmDek=r.dekX||null; delete r.dekX;
      pendingUnlock=r;
    }catch(e){
      $('lock-pass').value=''; maskInputs();                                     // Eingabe nie stehen lassen (Audit run-4 #2)
      const late=gen!==bioGen||DEK||pendingUnlock;                               // verspäteter Fehlversuch darf keine offene Sitzung stören
      if(u0&&brakeSpec.has(u0)){ if(!late&&isWrongPass(e)) brakeFail(u0); else brakeUndo(u0); }   // nur echte Fehlversuche bremsen
      if(late) return;
      return err('lock-err', openErrMsg(e,'err.wrongPass'));
    }
    finally{ doUnlock._busy=false; btn.disabled=false; btn.textContent=orig; renderBioGate(); /(?:)/.exec(''); }   // Statics leeren: Prüfungen des Tresorinhalts laufen per Regex (v3.13)
    if(awayTooLong(h0)){ lock(); toast(tr('toast.autolocked')); return; }   // während der Ableitung zu lange weg (Prozess eingefroren, Bildschirm aus): gleich wieder sperren
    afterGate();
  }
  // Nach bestandener Passphrase: Aegis-Wartestellung oder direkt in die Sitzung
  function afterGate(){
    $('lock-pass').value=''; bioMsg(''); openAt=performance.now(); if(!bgAway) hidOpen=true;   // die ersten 2 s deckt openAt ab (run-13 A2-3); der Riegel „Jetzt sperren“ fällt erst in openSession, also nach dem 2FA-Code (run-13 b-11)
    const v=pendingUnlock&&pendingUnlock.vault; if(!v) return;
    if((v.version||1)>VAULT_VERSION) setTimeout(()=>toast(tr('err.vaultNewer')),600);   // nur warnen, nicht blockieren
    if(v.totp && v.totp.enabled){ screen('totp'); $('totp-code').value=''; err('totp-err'); resetIdle(); setTimeout(()=>$('totp-code').focus(),100); return; }   // Idle-Sperre gilt auch in der Wartestellung
    openSession();
  }
  async function doTotp(){
    const p=pendingUnlock; if(!p||doTotp._busy||openSession._busy) return;
    err('totp-err');
    const code = $('totp-code').value.trim();
    loadLockState();
    const wait=waitMsg(); if(wait){ $('totp-code').value=''; return err('totp-err',wait); }
    if(!/^\d{6}$/.test(code)) return err('totp-err',tr('err.totp6'));
    doTotp._busy=true; const u0=brakePre();          // Versuch VOR der Prüfung zählen (v3.13)
    try{ const good=await totpValid(p.vault.totp.secret, code);
      if(pendingUnlock!==p){ brakeUndo(u0); return; }   // zwischendurch gesperrt: weder zählen noch melden
      if(!good){ $('totp-code').value=''; brakeFail(u0); return err('totp-err',tr('err.totpBad')); }
      brakeUndo(u0); }                               // Code stimmt; gelöscht wird der Zähler in openSession (bei Alt-Dateien erst nach dem Umstellen)
    finally{ if(brakeSpec.has(u0)) brakeFail(u0); doTotp._busy=false; }   // Wurf in der Prüfung: bleibt gezählt
    $('totp-code').value='';
    await openSession();
  }
  // Gemeinsamer Abschluss beider Pforten: erst hier kommt der Schlüssel in die Sitzung (und wird ggf. umgestellt)
  async function openSession(){
    const p=pendingUnlock; if(!p||openSession._busy) return;
    if(p.legacy){
      const btns=[$('unlock-btn'),$('totp-btn')], labels=btns.map(b=>b.textContent);
      openSession._busy=true; btns.forEach(b=>{ b.disabled=true; b.textContent=tr('busy.migrating'); });
      p.vault.needsFreshBackup=true;                 // Hüllenfeld: Export-Tab empfiehlt ein frisches Backup
      let g;
      try{ g=await migrateToV2(p); }
      catch(e){ if(!(e&&e.locked)){ lock(); toast(tr('err.migrateFailed')); } return; }
      finally{ openSession._busy=false; btns.forEach((b,i)=>{ b.disabled=false; b.textContent=labels[i]; }); }
      if(pendingUnlock!==p) return;                  // nach dem Schreiben gesperrt: Datei ist umgestellt, Sitzung bleibt zu
      DEK=g.dek; KDF=g.kdf; WRAP=g.wrap; VAULT=p.vault; pendingUnlock=null; clearFails(); bioAuto=true; setBioHold(false);
      enterApp(); setTimeout(()=>toast(tr('toast.migrated')),300);
      return;
    }
    DEK=p.dek; KDF=p.kdf; WRAP=p.wrap; VAULT=p.vault; pendingUnlock=null; clearFails(); bioAuto=true; setBioHold(false);   // alle Hürden bestanden: Riegel gelöst
    dropPre3();                                      // AISV2 lässt sich öffnen: die Sicherungskopie des Alt-Blobs wird nicht mehr gebraucht
    enterApp();
  }

  /* ---------- Auto-Lock bei Inaktivität ---------- */
  let idleTimer=null, lastActivity=0;
  function clearIdle(){ if(idleTimer){clearTimeout(idleTimer); idleTimer=null;} }
  function resetIdle(){
    clearIdle();
    const v=VAULT||(pendingUnlock&&pendingUnlock.vault);
    if(!v) return;                                   // nur entsperrt oder in der Aegis-Wartestellung
    const mins = v.autolock==null?5:v.autolock;
    if(!mins) return;                                // 0 = Auto-Lock aus
    idleTimer=setTimeout(()=>{ clearIdle(); lock(); toast(tr('toast.autolocked')); }, mins*60000);
  }
  function activity(){ if(!DEK&&!pendingUnlock) return; const n=Date.now(), d=n-lastActivity; if(d>=0&&d<5000) return; lastActivity=n; resetIdle(); }   // d<0: Uhr zurückgestellt — sonst verlängerte Aktivität die Sperre bis zum alten Stand nicht mehr (run-13 A-2)

  function enterApp(){ if(DESK&&clipOwned) clearClip();   // markierte Passphrase vom Sperr-/Einrichtungsbildschirm nicht mit in die Sitzung nehmen (Notes leaveGate)
    screen('app'); tab('dash'); renderAll(); resetIdle(); adoptPrices();
    // Die Frist der gemerkten Datei endet mit dem Entsperren: danach darf runLate() warten, ohne dass sie still verfällt (run-13 R3-1). d<0: Uhr zurückgestellt = verfallen (run-6 #4)
    if(pendingFile){ const d=Date.now()-pendingFile.at; if(d<0||d>PENDING_FILE_MS) pendingFile=null; }
    enterLate(); }
  // Vorgemerktes (Import-Datei, Hinweis zum Speichern, Backup-Stempel) erst verbrauchen, wenn feststeht, dass die Sitzung offen bleibt: die App ist sichtbar, und eine während
  // der Ableitung aufgelaufene Wegzeit hat nicht gleich wieder gesperrt — sonst ging es dabei still verloren (run-13 A2-1). Im Hintergrund wartet es auf onShown().
  let lateTimer=null, lateDue=false; const LATE_MS=150;
  function enterLate(){ lateDue=true; clearTimeout(lateTimer); lateTimer=setTimeout(runLate,LATE_MS); }
  function runLate(){ if(!lateDue||!VAULT||bgAway) return; lateDue=false; runPendingFile();
    if(exportDropped){ exportDropped=false; toast(tr('exp.dropped'),{ms:8000}); }   // Speichern-Dialog war offen, als gesperrt wurde: nichts geschrieben (v3.11)
    runBackupLate();   // Backup-Dialog war offen, als gesperrt wurde: Stempel nachholen bzw. Fehler nennen (run-11 c-1/d-1)
    if(bioRearmDek){ const d=bioRearmDek; bioRearmDek=null; bioArm(d, KDF, WRAP, true).then(ok=>{ if(ok) toast(tr('bio.rearmed')); if(VAULT) renderSettings(); }); } }   // if(VAULT): während der Neu-Einrichtung gesperrt → sonst TypeError (Kurz-Review, Test [20] B)   // nach Neustart: Slot mit frischem Zufall neu bewaffnen
  // Tresore von vor v2.12 haben gepflegte Preise (VAULT.prices), aber noch keine datierte Historie.
  // Ohne das stuende im Verlauf "Trage Preise ein", obwohl welche eingetragen SIND — der erste Stand
  // entstuende erst beim naechsten Anfassen eines Preisfelds. Der heutige Stand ist keine Erfindung:
  // es sind die selbst eingetragenen Preise, datiert auf den Tag, an dem wir sie erstmals sehen.
  function adoptPrices(){
    if(!VAULT) return;
    const h=VAULT.priceHistory;
    if(Array.isArray(h) && h.length) return;             // Historie laeuft schon
    snapPrices();                                        // prueft selbst auf leere Preise und auf die Uhr
  }
  // Nach dem Sperren darf nichts Entschlüsseltes im (versteckten) DOM lesbar bleiben
  function clearRendered(){
    ['dash-stats','dash-value','chart-head','chart-wrap','export-msg','nl-msg','setup-meter','cp-meter','bio-alert','price-paste-msg','price-msg'].forEach(id=>{const el=$(id);if(el)el.innerHTML='';});   // bio-alert: Rückmeldung Alien Pas
    { const bk=$('bio-keep'); if(bk) bk.checked=false; }   // „auch nach Neustart“ nie stehen lassen (ab Werk aus)s H3
    const t=$('list-tbl'); t.querySelector('thead').innerHTML=''; t.querySelector('tbody').innerHTML=''; closeMenus();
    ['f-src-btc','f-src-metal','f-date'].forEach(i=>{const el=$(i);if(el)el.value='';});   // VOR resetAddForm: dessen Klone ließen sonst die Werte in den abgehängten Altknoten (run-11 a-10)
    resetAddForm();
    // Overlays liegen als direkte body-Kinder ueber den screen-*-Containern: boot() blendet sie NICHT aus.
    // Ohne das blieb das Nachlass-Blatt (Klasse B) nach dem Sperren auf dem Schirm stehen — und weil das
    // Druck-CSS alles ausser #nachlass-overlay ausblendet, war es am gesperrten Tresor vorbei druckbar.
    closeNachlass(); closeHelp(); dlgPrev=null; dialogClose(false); hideToast();   // offene Rückfrage verfällt (Aufrufer sieht false), Toast samt „Rückgängig“ weg (v3.5)
    // dlgPrev vorher leeren (v3.12, run-12 d-H2): dialogClose fokussierte sonst beim Sperren das Feld von vor der Rückfrage neu, Chromium stellte dessen
    // Markierung wieder her — nach clearClip und ungemeldet
    chartState=null;                                     // aus Klartext abgeleitete Zeitreihe nicht im Heap lassen
    ['lock-pass','f-src-btc','f-src-metal','f-date','import-pass','totp-code','totp-verify',   // lock-pass: Sperre direkt nach der Ableitung (run-13 A-3)
     'cp-cur','cp1','cp2',
     'nl-fassung','price-btc','price-gold','price-silver','price-paste'].forEach(i=>{const el=$(i);if(el)el.value='';});
    pasteLast=''; pasteMsgKey=''; pasteMsgArg=''; priceMsgKey=''; priceBad={}; editPre={}; clearTimeout(savePrices._t); savePrices._t=null; savePrices._f=null; savePrices._base=null;
    $('totp-secret').textContent=''; App._otpauth='';
    const q=$('totp-qr'); if(q&&q.width){const cx=q.getContext('2d');cx.clearRect(0,0,q.width,q.height);}
    pendingSecret=null; pendingImportBlob=null; hide('import-pass-box'); hide('totp-setup'); err('bio-err');
  }
  function lock(){
    // Sperre bei gehaltener Maustaste (Strg+L, Zeitgeber, Minimieren): die Markierung ist noch nicht gemeldet (das geschieht erst im mouseup) — jetzt melden, damit
    // clearClip sie mitlöscht (v3.12, Querfund Alien Notes v1.14 run-12 b2-2; den älteren Stand nach einem Nachrollen merkt die Hülle dazu). Vor clearRendered:
    // das leert die Felder.
    if(DESK&&reportSel) reportSel();
    if(selReset) selReset();
    clearIdle(); DEK=null; KDF=null; WRAP=null; VAULT=null; pendingUnlock=null;
    bioGen++; bioRearmDek=null; bioArmed=false; bioNeedsRearm=false; bioMismatch=false;   // laufende Fingerabdruck-Vorgänge verfallen (Generation)
    if(DESK) clearClip();                                                // eigene Kopie und eigene Markierung (X11-Auswahl) aus der Zwischenablage nehmen
    clearRendered(); maskInputs(); boot();
    /(?:)/.exec('');   // RegExp.input/lastMatch leeren: hielten den letzten Treffer, nach Einrichten/Passphrasenwechsel die Passphrase (passStrength, Audit R2-4/Q-1)
  }
  // „Jetzt sperren“ = die EINZIGE bewusste Nutzer-Sperre: setzt den Riegel (nächster Start nur mit Passphrase). Idle-Timer,
  // Hintergrund und interne Aufrufe bleiben bei lock() und setzen nie einen Riegel.
  function lockNow(){ if(BIO&&(bioArmed||bioBlob())) setBioHold(true); bioAuto=false; lock(); }
  // Abbruch am Aegis-Gate: kein Riegel, aber auch kein Auto-Prompt (sonst Schleife Fingerabdruck → Gate → Abbruch → Fingerabdruck)
  function cancelTotp(){ bioAuto=false; lock(); }
  // Auge im Passwortfeld (statt „anzeigen“-Kästchen, Muster Alien Pass): Knopf mit data-showpass=<Feld-ID>, Zustand in aria-pressed
  // Chromium setzt beim type-Wechsel die Auswahl auf 0 — nach echtem Mausklick erst VERSPÄTET (selectionchange nach dem click,
  // Messung Electron 44.5.1, Alien Pass v1.17). Beim fokussierten Feld Cursor/Auswahl merken, sofort UND nach dem Zurücksetzen wiederherstellen (v3.6.4)
  function setEye(b,on){ b.setAttribute('aria-pressed',on?'true':'false'); b.dataset.showpass.split(',').forEach(id=>{ const f=$(id); if(!f) return;
    const keep=document.activeElement===f, s=f.selectionStart, e=f.selectionEnd, d=f.selectionDirection||'none', v=f.value, ty=on?'text':'password';
    f.type=ty; if(!keep||s==null) return;
    // Beim Aufdecken eine Markierung nicht als Klartext-Markierung wiederherstellen (X11 legt markierten Text in PRIMARY) — Cursor ans Ende (Alien Notes v1.6 B-V1)
    const s2=on&&s!==e?e:s;
    const put=()=>{ if(document.activeElement===f&&f.type===ty&&f.value===v) try{ f.setSelectionRange(s2,e,d); }catch(_){} };
    put(); setTimeout(put,0); }); }
  function togglePass(_,b){ if(b) setEye(b,b.getAttribute('aria-pressed')!=='true'); }
  function maskInputs(){ document.querySelectorAll('[data-showpass]').forEach(b=>setEye(b,false)); }
  // Getippte Passphrasen und Codes nie stehen lassen, wenn die App in den Hintergrund geht — auch im gesperrten Zustand
  // (Audit run-4 #2, Port von Alien Pass run-2 F1). Nebenwirkung wie dort: halb ausgefüllte Formulare sind danach leer.
  // Stärke-Anzeigen mitleeren: sonst stand nach dem Leeren noch „▮▮▮▯ gut“ unter einem leeren Feld (Nutzer-Gerätetest v3.7)
  const GATE_IDS=['lock-pass','setup-pass1','setup-pass2','import-pass','totp-code','cp-cur','cp1','cp2','bio-pass'];
  function clearGateInputs(){ GATE_IDS.forEach(id=>{ const n=$(id); if(n) n.value=''; }); maskInputs(); ['setup-meter','cp-meter'].forEach(id=>{ const m=$(id); if(m) m.textContent=''; }); }
  function enhancePassFields(){ document.querySelectorAll('input[type=password]').forEach(inp=>{ if(!inp.id||inp.closest('.pw-wrap')) return;
    const w=document.createElement('div'), b=document.createElement('button'); w.className='pw-wrap'; b.className='pw-eye'; b.type='button';
    b.dataset.showpass=inp.id; b.setAttribute('aria-pressed','false'); b.title=tr('pw.toggle'); b.setAttribute('aria-label',b.title); inp.parentNode.insertBefore(w,inp); w.append(inp,b); }); }
  ['click','keydown','touchstart','scroll','mousemove'].forEach(ev=>
    document.addEventListener(ev, activity, {passive:true}));
  // Backgrounding: setTimeout pausiert in eingefrorenen WebViews — beim Zurückkehren
  // die tatsächlich verstrichene Zeit prüfen und ggf. sofort sperren.
  // onHidden/onShown: ein Rumpf für beide Quellen — visibilitychange (Android/Browser) und die Desktop-Hülle (DESK.onBackground: dort
  // ist die Page Visibility API durch backgroundThrottling:false abgeschaltet, der Hauptprozess meldet minimiert/versteckt selbst).
  // Riegel bgAway gegen doppelte Signale (minimize + hide feuern beide) — sonst rückte hiddenAt nach vorn und die Wegzeit schrumpfte.
  let hiddenAt=0, bgAway=false;
  // Wegzeit (v3.13, wie Alien Pass v1.25 — NICHT rückbauen): hideSeq zählt jedes Verstecken (bioArm unterscheidet damit eine Unterbrechung vom bewussten
  // Abbrechen), hiddenTotal summiert die Date.now-Wegzeit, nativeTotal die uhrfeste der MainActivity ('aiaway', nur Android). awaySince(awayMark()) = Wegzeit
  // seit der Marke, das Maximum beider Messungen. AUTH_AWAY_MS: eine Abwesenheit WÄHREND einer Ableitung (Passphrase, Fingerabdruck) verfiel bisher — der Tresor
  // öffnete, obwohl niemand mehr davorsaß. Schwelle: Auto-Sperre, höchstens 60 s; „Auto-Sperre aus“ bleibt aus.
  // Dieselbe Schwelle gilt beim Zurückkehren (awayLimit, Audit run-13 A-1), wenn die Sitzung beim Verstecken noch zu war (hidOpen: die Ableitung wurde im
  // Hintergrund fertig) oder erst seit höchstens 2 s offen ist (openAt: Argon2 blockiert den Haupt-Thread, aufgelaufene Meldungen kommen erst nach dem Öffnen an).
  let hideSeq=0, hiddenTotal=0, nativeTotal=0, hidOpen=true, openAt=-1e9; const AUTH_AWAY_MS=60000;
  function awayLimit(a){ return hidOpen&&performance.now()-openAt>2000?a:Math.min(AUTH_AWAY_MS,a); }
  // Eine schon laufende Abwesenheit gehört zur Marke: bliebe ein „zurück“-Signal aus, sperrte sonst jede richtige Passphrase sofort wieder (run-13 A-3)
  function awayMark(){ return {h:hiddenTotal+(bgAway&&hiddenAt?Math.max(0,Date.now()-hiddenAt):0), n:nativeTotal}; }
  function awaySince(m){ const d=hiddenTotal-m.h+(bgAway&&hiddenAt?Math.max(0,Date.now()-hiddenAt):0); return Math.max(d, nativeTotal-m.n); }
  // Auto-Sperre der offenen bzw. auf den 2FA-Code wartenden Sitzung in ms, 0 = aus; unbekannte Werte (Handbearbeitung) → Standard, nie NaN (ein Vergleich mit NaN sperrte nie)
  function autolockMs(){ const v=VAULT||(pendingUnlock&&pendingUnlock.vault); if(!v) return 0; const m=v.autolock==null?5:Number(v.autolock); return (Number.isFinite(m)&&m>=0?m:5)*60000; }
  function awayTooLong(m){ const a=autolockMs(); return a>0&&awaySince(m)>Math.min(AUTH_AWAY_MS,a); }
  function onHidden(){
    // Zuerst die offene Markierung melden (v3.12, Querfund Alien Pass v1.23 run-13 na-2 über Notes v1.15): bei gehaltener Maustaste in einem Gate-Feld leerte
    // clearGateInputs das Feld, bevor etwas gemeldet war — die markierte Passphrase blieb nach Frist und Entsperren in PRIMARY. Danach den Schnappschuss verwerfen.
    if(DESK&&reportSel) reportSel(); if(selForget) selForget();
    clearGateInputs();                               // vor jeder Sitzungsprüfung: gilt gerade im gesperrten Zustand
    if(DESK&&!DEK&&clipOwned&&!clipCopied) clearClip();   // gesperrt minimiert: markierte Passphrase nicht bis zur Frist liegen lassen (Notes v1.7)
    if(bgAway) return; bgAway=true; hideSeq++; hidOpen=!!(DEK||pendingUnlock);
    hiddenAt=Date.now();                             // auch gesperrt: eine Ableitung kann gerade laufen (v3.13)
  }
  function onShown(){
    bgAway=false;
    const d=hiddenAt?Date.now()-hiddenAt:0, away=d<-5000?1e9:Math.max(0,d); hiddenAt=0; hiddenTotal+=away;   // Uhr zurückgestellt = Wegzeit unbekannt = lang; bis 5 s ist eine automatische Korrektur (run-13 A-5)
    if(!DEK&&!pendingUnlock){ if(bioArmed&&bioAuto&&!$('screen-lock').classList.contains('hidden')) doBio(); return; }   // zurück auf dem Sperrbildschirm
    const a=autolockMs();
    if(a>0&&away>awayLimit(a)){ lock(); toast(tr('toast.autolocked')); }   // auch bei im Hintergrund zurückgestellter Uhr (1e9): sperren statt den Zeitgeber neu zu starten (v3.13)
    else { resetIdle(); if(lateDue) enterLate(); }
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) onHidden(); else onShown(); });
  // Uhrfeste Wegzeit (v3.13, wie Alien Pass v1.25 — NICHT rückbauen): Date.now hängt an der einstellbaren Systemuhr. Die MainActivity (patch-hardening.mjs) misst
  // die Zeit zwischen onStop und onStart mit SystemClock.elapsedRealtime() (läuft im Tiefschlaf weiter) und meldet sie als Fensterereignis 'aiaway' {ms}. Ergänzt
  // die Date.now-Messung, ersetzt sie nicht; Browser und Desktop-Hülle melden nichts. Die Reihenfolge zu visibilitychange ist nicht garantiert.
  window.addEventListener('aiaway',ev=>{ const ms=Number(ev&&ev.ms); if(!Number.isFinite(ms)||ms<0) return; nativeTotal+=ms;
    if(!DEK&&!pendingUnlock) return; const a=autolockMs(); if(a>0&&ms>awayLimit(a)){ lock(); toast(tr('toast.autolocked')); } });
  // Desktop: 'blur' (Fensterwechsel) ist KEIN Hintergrund — feuert auch bei Systemdialogen (Portal-Dateidialog) → nur Gate-Hygiene
  // Gesperrt räumt der Fensterwechsel auch eine bloße Markierung (Release-Audit v3.7 B-3: sonst lag eine markierte Passphrase bis zur Frist per Mittelklick bereit).
  // Entsperrt ebenso, wenn die letzte Meldung aus einem Gate-Feld kam (Passphrase ändern, Import-Passphrase): clearGateInputs leert das Feld, die Markierung
  // läge sonst bis zur Frist weiter in PRIMARY (Querfund Alien Notes Release-Audit v1.8 B-1). Eine Markierung in Tabelle/Eintrag bleibt per Mittelklick nutzbar.
  // Vor clearGateInputs zuerst die offene Markierung melden (v3.12, Pass run-13 na-2, wie onHidden): Minimieren meldet „blur“ vor „minimize“, Verstecken „hide“ vor „blur“.
  if(DESK&&typeof DESK.onBackground==='function') DESK.onBackground(h=>{ if(h==='blur'){ if(reportSel) reportSel(); if(selForget) selForget(); const g=clipGateSel; clearGateInputs(); if((!DEK||g)&&clipOwned&&!clipCopied) clearClip(); } else if(h) onHidden(); else onShown(); });
  if(DESK&&typeof DESK.onLock==='function') DESK.onLock(()=>{ if(DEK||pendingUnlock) lock(); });   // Ruhezustand/Bildschirmsperre (im Flatpak tot, s. DESKTOP-INVARIANTEN.md)
  // Desktop-Tastenkürzel: Strg+L = „Jetzt sperren“ (nur mit Hülle, nur entsperrt oder in der Aegis-Wartestellung), Strg+A siehe unten
  function deskKey(ev){ if(!DESK||!ev.ctrlKey||ev.altKey||ev.metaKey) return false;
    if((ev.key==='l'||ev.key==='L'||ev.keyCode===76)&&(DEK||pendingUnlock)){ lockNow(); return true; }   // auch am Tastencode 76: bei kyrillischer Belegung ist ev.key „д“ (v3.11, wie Alien Pass v1.22)
    // Strg+A übernimmt in der Hülle IMMER die App — Chromiums „Alles markieren“ läuft nie (v3.10, Querfund Alien Notes v1.10, Release-Audit run-8 a2-1;
    // Regel wie Alien Pass v1.21 und Alien Notes v1.11). Außerhalb eines Textfelds (Fokus nirgends, Knopf, Reiter, Auswahlfeld) markierte es die GANZE
    // Seite — je nach Reiter Übersicht, Bestandsliste mit Bezugsquellen und Notizen, Diagrammwerte —, und Chromium legt das in PRIMARY, lesbar für jedes X11-Programm, und
    // anders, als die App es meldet (U+FFFC, NBSP, Diagramm unter user-select:none, angezeigter Wert des Datumsfelds — Frist und Sperre löschten es nie; gemessen 10.10.2026 in der
    // echten Hülle). Chromium markiert dort, wo die AUSWAHL liegt, nicht wo der Fokus ist (Pass run-11 c-1): auch mit Fokus in einem Feld, leer ODER gefüllt,
    // wenn keine Range darin liegt — darum keine Fallunterscheidung nach Chromiums Verhalten, sondern: immer sperren. Im GEFÜLLTEN Textfeld (auch Passphrase-
    // Felder, seit v3.10 auch Zahlenfelder) markiert die App das Feld selbst per select() — im keydown, also im Eingabeereignis, das PRIMARY erreicht. Sonst nichts (leeres Feld,
    // Datumsfeld, alle Ansichten, gesperrt, Rückfrage; Entscheidung Nutzer 10.10.2026: keine Ansicht, in der Strg+A etwas markiert, wie Pass).
    // Erkannt am Tastencode 65 wie in Chromium, nicht nur am Zeichen (kyrillisch „ф“, griechisch „α“; Pass run-11 a-1/b-1). Steht vor der Rückfrage-Weiche
    // wie in Pass; die Weiche schluckt Strg+A ebenso (die Rückfrage hat kein Textfeld).
    if((ev.key||'').toLowerCase()==='a'||ev.keyCode===65){ const a=document.activeElement, num=numField(a), feld=a&&((a.tagName==='INPUT'&&typeof a.selectionStart==='number')||a.tagName==='TEXTAREA'||num);
      // Sofort melden, nicht erst im keyup: wer Strg VOR dem A loslässt, schickt ein keyup ohne Strg — die per Strg+A markierte Passphrase lag sonst
      // ungemeldet und ohne Frist in PRIMARY (Querfund Alien Notes v1.9 a-1, Pass run-11 e-3; das zweite Melden im keyup verdrängt nichts, gleicher Hash).
      // Zahlenfeld (Betrag, Menge, Kurs; Entscheidung Nutzer 10.10.2026): ebenso markieren und den angezeigten Text melden; „gefüllt“ auch bei ungültiger
      // Eingabe (value leer, Text steht im Feld — badInput)
      if(feld&&(a.value.length>0||(num&&a.validity&&a.validity.badInput))){ a.select(); if(reportSel) reportSel(); }
      return true; }
    if(dlgResolve) return true;   // offene Rückfrage: kein Strg-Kürzel daran vorbei (nur Sperren) — Muster Alien Pass v1.9
    return false; }

  /* ---------- tabs ---------- */
  function tab(name){
    if(name!=='add' && editId) exitEditMode();    // Bearbeiten abbrechen, wenn man den Tab verlässt
    document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===name));
    document.querySelectorAll('.tabview').forEach(v=>v.classList.add('hidden'));
    $('tab-'+name).classList.remove('hidden');
    if(name==='dash') renderDash();
    if(name==='list') renderList();
    if(name==='verlauf') renderVerlauf();
    if(name==='settings') renderSettings();
    if(name==='add'){ if(!$('f-date').value) $('f-date').value=todayStr(); refreshAddLabels(); }
  }
  function todayStr(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}

  /* ---------- add entry ---------- */
  function setAddType(t){addType=t;document.querySelectorAll('#add-type button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    $('fields-btc').classList.toggle('hidden',t!=='btc');
    $('fields-metal').classList.toggle('hidden',t==='btc');
    refreshAddLabels(); if(t!=='btc') updateMetalPreview();}
  function setAddDir(d){addDir=d;document.querySelectorAll('#add-dir button').forEach(b=>b.classList.toggle('on',b.dataset.d===d));refreshAddLabels();}
  function refreshAddLabels(){
    const isSell=addDir==='sell', isWd=addDir==='withdraw';
    $('add-title').textContent = editId?tr('add.titleEdit'):(isSell?tr('add.titleSell'):isWd?tr('add.titleWd'):tr('add.titleBuy'));
    $('f-eur-wrap').classList.toggle('hidden', isWd);
    $('f-cur-wrap').classList.toggle('hidden', isWd);
    const cur=$('f-cur').value;
    $('f-eur-label').textContent = (isSell?tr('add.eurSell'):tr('add.eurBuy')).replace('{cur}',cur);
    $('f-eurref-wrap').classList.toggle('hidden', isWd||cur==='EUR');
    $('f-src-btc-label').textContent = (isSell||isWd)?tr('add.srcSell'):tr('add.srcBuy');
    // KYC-Auswahl je nach Richtung beschriften (Steuertool: Kauf=kyc, Verkauf=no_kyc)
    $('f-kyc-wrap').classList.toggle('hidden', isWd);
    if(!isWd){
      $('f-kyc-label').textContent = isSell?tr('add.sellFrom'):tr('add.kycQ');
      const sel=$('f-kyc');
      sel.options[0].text = isSell?tr('add.kycSellNo'):tr('add.kycBuyNo');
      sel.options[1].text = isSell?tr('add.kycSellYes'):tr('add.kycBuyYes');
    }
    refreshBtcInputUI(); syncCombos();   // KYC-Texte und Währung/Stückelung (resetAddForm) → Knopfbeschriftungen
  }
  // Eingabe-Umschalter BTC/Sats: vorhandener Feldwert wird beim Umschalten mitkonvertiert
  function setInputBtcUnit(u){
    if(u!==addBtcUnit){
      const f=$('f-btc'), v=parseFloat(f.value);
      if(addBtcUnit==='sat'&&f.value.includes('.')) return err('add-err',tr('err.satsDots'));   // Tausenderpunkt: „100.000“ Sats würden still 0,000001 BTC
      if(!isNaN(v)){ f.value = u==='sat' ? String(Math.round(v*SATS)) : String(+(v/SATS).toFixed(8)); freshFields(); }   // per Programm umgerechnet: Rückgängig darf keinen Mischwert bauen (run-11 a-3)
      addBtcUnit=u;
    }
    refreshBtcInputUI();
  }
  function refreshBtcInputUI(){
    const sat=addBtcUnit==='sat';
    $('f-btcu-btc').classList.toggle('on',!sat); $('f-btcu-sat').classList.toggle('on',sat);
    $('f-btc-label').textContent=tr(sat?'add.amtSat':'add.amtBtc');
    const f=$('f-btc'); f.placeholder=sat?'263717':'0.00263717'; f.step=sat?'1':'any';
  }
  function toGrams(qty,unit){qty=parseFloat(qty)||0;if(unit==='oz')return qty*31.1034768;if(unit==='kg')return qty*1000;return qty;}
  function unitFactor(u){return u==='oz'?31.1034768:u==='kg'?1000:1;}
  // Gewicht je Stück + Einheit aus Dropdown (oder Custom-Feldern)
  function readDenom(){
    const d=$('f-denom').value;
    if(d==='custom') return {qty:parseFloat($('f-qty').value), unit:$('f-unit').value};
    const p=d.split('|'); return {qty:parseFloat(p[0]), unit:p[1]};
  }
  function onDenomChange(){ $('f-custom-wrap').classList.toggle('hidden', $('f-denom').value!=='custom'); updateMetalPreview(); }
  function updateMetalPreview(){
    const el=$('metal-preview'); if(!el) return;
    const {qty,unit}=readDenom(); const count=parseInt($('f-count').value);
    if(!(qty>0)||!(count>0)){ el.textContent=''; return; }
    const u=VAULT&&VAULT.unit||'oz', g=toGrams(qty,unit)*count;
    const tot=u==='oz'?g/OZ_G:g;
    el.textContent=`${tr('preview.totalPrefix')}${count} × ${fmtNum(qty,unit==='g'?0:4)} ${unit} = ${fmtNum(tot,u==='oz'?4:2)} ${u} (${tr('preview.gross')})`;
  }
  function resetAddForm(){
    ['f-eur','f-eurref','f-btc','f-qty','f-fine','f-note'].forEach(i=>$(i).value='');
    addBtcUnit=btcUnit();               // Eingabe-Einheit folgt der Anzeige-Einstellung
    $('f-count').value='1'; $('f-denom').value='1|oz'; $('f-cur').value='EUR';
    $('f-custom-wrap').classList.add('hidden'); updateMetalPreview(); refreshAddLabels(); freshFields();
  }
  // Rückgängig über Buchungen hinweg (v3.11, HISTORIE R3c-2, gemessen run-11): Chromiums Stapel hängt an den Feldern und kennt per Programm gesetzte Werte
  // nicht — nach „Bearbeiten“ holte Strg+Umschalt+Z vorher Getipptes (verworfenes Formular, andere Buchung) in die Notiz, und „Speichern“ hätte es übernommen.
  // Beim Befüllen per Programm bekommen die Textfelder frische Klone (alte Stapel-Einträge zeigen dann auf abgehängte Knoten; Muster Alien Notes v1.8).
  // Ereignisse laufen über die Delegation am document, an den Feldern selbst hängt nichts.
  const FORM_TEXT=['f-date','f-eur','f-eurref','f-btc','f-src-btc','f-count','f-qty','f-fine','f-src-metal','f-note'];
  function freshFields(){ const a=document.activeElement; FORM_TEXT.forEach(id=>{ const o=$(id); if(!o) return; const n=o.cloneNode(false); n.value=o.value;
    const c=_i18nCache.get(o); if(c) _i18nCache.set(n,c);   // deutscher Original-Platzhalter wandert mit (sonst blieb nach EN → DE der englische stehen, run-11 a-1)
    o.replaceWith(n); if(a===o) n.focus(); }); }
  function onCurChange(){ refreshAddLabels(); }

  /* ---------- eigene Auswahlfelder (v2.10, Muster Alien Pass v1.5) ----------
     Die aufgeklappte System-Liste der WebView ist grau und nicht gestaltbar. Das native <select> bleibt als
     unsichtbarer Wertspeicher (.combo-native): alle .value-Leser und die data-change-Delegation gelten unverändert.
     Darüber Knopf #cb-<id> + Menü #cm-<id>. Optionen ausschließlich per textContent. */
  function closeMenus(){ document.querySelectorAll('.combo-menu').forEach(m=>{ m.classList.add('hidden'); m.replaceChildren(); }); }
  function syncCombo(id){ const sel=$(id), lab=$('cb-'+id); if(!sel||!lab) return; const o=sel.options[sel.selectedIndex]; lab.textContent=o?o.textContent:''; }
  function syncCombos(){ document.querySelectorAll('.combo-native').forEach(sel=>syncCombo(sel.id)); }
  function toggleCombo(id){ const menu=$('cm-'+id), sel=$(id); if(!menu||!sel) return;
    const wasOpen=!menu.classList.contains('hidden'); closeMenus(); if(wasOpen) return;
    for(const o of sel.options){ const b=document.createElement('button'); b.className='combo-opt'+(o.value===sel.value?' on':'');
      b.textContent=o.textContent; b.dataset.action='chooseOpt'; b.dataset.arg=o.value; b.dataset.sel=id; menu.appendChild(b); }
    menu.classList.remove('hidden'); }
  function chooseOpt(value, elx){ const sel=$(elx&&elx.dataset.sel); closeMenus();
    // nur echte Optionen eines Wertspeichers (fremder Wert → selectedIndex -1 → z.B. Auto-Sperre still aus); gleicher Wert → kein change (sonst persist + Toast)
    if(!sel||!sel.classList.contains('combo-native')||!Array.from(sel.options).some(o=>o.value===value)||sel.value===value) return;
    sel.value=value; syncCombo(sel.id);
    sel.dispatchEvent(new Event('change',{bubbles:true})); }   // die bestehende change-Delegation übernimmt von hier
  // Tausenderpunkt (v3.10.1): input.value eines Zahlenfeldes trägt immer den Punkt als Dezimalzeichen, egal ob Punkt oder Komma getippt wurde
  // (gemessen). Eine Tausendergruppe hinterlässt drei Stellen dahinter: „2.500“ → „2.500“, „2.500,00“ → „2.50000“, „1.234,56“ → „1.23456“.
  const decs=v=>{ v=String(v||''); const i=v.indexOf('.'); return i<0?0:v.length-i-1; };   // ohne RegExp: der letzte Treffer bliebe über RegExp.input nach der Sperre lesbar (Audit R2-4)
  // Im Bearbeiten-Modus zählt nur, was neu getippt wurde — ein unverändert vorbelegter Altwert (Import) soll das Speichern nicht blockieren
  const typed=id=>{ const v=$(id).value; return editId&&editPre[id]===v?'':v; };
  async function addEntry(){
    err('add-err');
    const date=$('f-date').value;
    const isWd=addDir==='withdraw';
    const eur=isWd?0:parseFloat($('f-eur').value);
    const cur=(!isWd && ['USD','CHF'].indexOf($('f-cur').value)>=0)?$('f-cur').value:'EUR';
    if(!date) return err('add-err',tr('err.dateMissing'));
    // Abgewiesenes Geldfeld leeren und fokussieren: nur den Punkt zu löschen ergäbe den 100-fachen Betrag, das Komma dahinter hat das Feld
    // schon verworfen („2.500,50“ → „2.50050“ → „250050“, Audit R2-3). Sats und Stückzahl haben keine Nachkommastellen, dort hilft Punkt löschen.
    const redo=id=>{ const f=$(id); f.value=''; f.focus(); return err('add-err',tr('err.amountDots')); };
    if(!isWd && decs(typed('f-eur'))>2) return redo('f-eur');
    if(cur!=='EUR' && decs(typed('f-eurref'))>2) return redo('f-eurref');
    if(addType==='btc' && addBtcUnit==='sat' && typed('f-btc').includes('.')) return err('add-err',tr('err.satsDots'));
    if(addType!=='btc' && typed('f-count').includes('.')) return err('add-err',tr('err.countDots'));
    if(!isWd && !(eur>=0)) return err('add-err',tr('err.eurInvalid'));
    const e={id: editId||cryptoId(), type:addType, dir:addDir, date, eur, cur, note:$('f-note').value.trim()};
    if(cur!=='EUR'){ const r=parseFloat($('f-eurref').value); if(r>0) e.eurRef=r; }
    if(addType==='btc'){
      let amt=parseFloat($('f-btc').value);
      if(addBtcUnit==='sat') amt=Math.round(amt)/SATS;   // Sats-Eingabe → intern immer BTC
      if(!(amt>0)) return err('add-err',tr('err.btcMissing'));
      e.btc=amt; e.source=$('f-src-btc').value.trim();
      if(addDir==='buy') e.kyc=$('f-kyc').selectedIndex===1;
      if(addDir==='sell') e.noKyc=$('f-kyc').selectedIndex===0;
    }else{
      const {qty, unit}=readDenom();
      const count=parseInt($('f-count').value);
      if(!(count>0)) return err('add-err',tr('err.countMissing'));
      if(!(qty>0)) return err('add-err',tr('err.weightMissing'));
      e.count=count; e.qty=qty; e.unit=unit;
      e.grams=toGrams(qty,unit)*count;               // Gesamt-Bruttogewicht = Stückzahl × Gewicht je Stück
      // Feinheit wie beim Import (sanitizeEntry: > 0 und ≤ 1000, run-12 n-7): 9999 bzw. −999,9 wurden gespeichert und verfälschten den Bestand (×10 bzw.
      // negativ), eine Backup-Rundreise ließ sie dann still fallen. Leer = keine Angabe.
      const fine=$('f-fine').value.trim()===''?null:parseFloat($('f-fine').value);
      if(fine!==null&&!(fine>0&&fine<=1000)) return err('add-err',tr('err.fineRange'));
      e.form=$('f-form').value; e.fineness=fine;
      e.source=$('f-src-metal').value.trim();
    }
    // Dubletten-Warnung (kein hartes Blockieren — echte Doppel-DCA am selben Tag soll möglich bleiben; sich selbst beim Bearbeiten ausnehmen)
    const dup=findDuplicate(e, editId);
    if(dup){
      const what=e.type==='btc'?fmtBtc(e.btc):e.count+'× '+fmtNum(e.qty,4)+' '+e.unit;
      const dirL=tr('dir.'+entryDir(e));
      const prev=dup.eur?' ('+fmtMoney(dup.eur,entryCur(dup))+(dup.source?', '+dup.source:'')+')':(dup.source?' ('+dup.source+')':'');
      const msg = LANG==='en'
        ? `Possible duplicate\n\nOn ${e.date} a ${dirL} of ${what}${prev} already exists.\n\nReally add it a second time?`
        : `Mögliches Duplikat\n\nAm ${e.date} ist bereits ein ${dirL} über ${what}${prev} erfasst.\n\nWirklich ein zweites Mal eintragen?`;
      const eid=editId;
      if(!(await ask(msg,{ok:'dlg.addAnyway'}))) return;
      if(!VAULT||editId!==eid) return;   // Sperre oder Abbruch während der Frage: das Formular ist nicht mehr dieser Stand
    }
    const wasEdit=!!editId;
    let undo=null;
    if(wasEdit){ const i=VAULT.entries.findIndex(x=>x.id===editId); if(i>=0){ undo=VAULT.entries[i]; VAULT.entries[i]=e; } }
    else VAULT.entries.push(e);
    persist().then(()=>{
      resetAddForm();
      if(wasEdit){ exitEditMode(); toast(tr('toast.updated')); tab('list'); }
      else { toast(addDir==='sell'?tr('toast.sellAdded'):addDir==='withdraw'?tr('toast.wdAdded'):tr('toast.buyAdded')); renderDash(); }
    }).catch(ex=>{
      if(ex&&ex.locked) return;   // inzwischen gesperrt: nichts zurückrollen (VAULT ist nicht mehr dieser Stand)
      // persist() zeigt bereits den Fehler-Toast — hier nur den RAM-Zustand zurückrollen (Anzeige == Speicher)
      if(wasEdit){ const i=VAULT.entries.findIndex(x=>x.id===e.id); if(i>=0&&undo) VAULT.entries[i]=undo; }
      else VAULT.entries.pop();
      renderDash();
    });
  }
  function exitEditMode(){ editId=null; editPre={}; $('add-btn').textContent=tr('add.btnAdd'); hide('add-cancel'); refreshAddLabels(); }
  function cancelEdit(){ resetAddForm(); exitEditMode(); tab('list'); }
  function editEntry(id){
    const e=VAULT.entries.find(x=>x.id===id); if(!e) return;
    editId=id;
    tab('add');                                   // wechselt Tab; setzt Datum nur falls leer
    setAddDir(entryDir(e)); setAddType(e.type);
    $('f-date').value=e.date;
    $('f-note').value=e.note||'';
    $('f-eur').value=(entryDir(e)==='withdraw')?'':(e.eur!=null?e.eur:'');
    $('f-cur').value=entryCur(e);
    $('f-eurref').value=e.eurRef!=null?e.eurRef:'';
    refreshAddLabels();
    if(e.type==='btc'){
      $('f-btc').value=e.btc!=null?(addBtcUnit==='sat'?String(Math.round(e.btc*SATS)):e.btc):'';
      $('f-src-btc').value=e.source||'';
      if(entryDir(e)==='buy') $('f-kyc').selectedIndex = e.kyc?1:0;
      else if(entryDir(e)==='sell') $('f-kyc').selectedIndex = e.noKyc?0:1;
    }else{
      $('f-count').value=e.count!=null?e.count:'1';
      const key=(e.qty!=null?e.qty:'')+'|'+(e.unit||'g');
      const denom=$('f-denom'), has=Array.from(denom.options).some(o=>o.value===key);
      if(has){ denom.value=key; $('f-custom-wrap').classList.add('hidden'); $('f-qty').value=''; }
      else { denom.value='custom'; $('f-custom-wrap').classList.remove('hidden'); $('f-qty').value=e.qty!=null?e.qty:''; $('f-unit').value=e.unit||'g'; }
      $('f-form').value=e.form||'Münze'; $('f-fine').value=e.fineness!=null?e.fineness:'';
      $('f-src-metal').value=e.source||'';
      updateMetalPreview();
    }
    syncCombos();
    editPre={}; ['f-eur','f-eurref',e.type==='btc'?'f-btc':'f-count'].forEach(i=>editPre[i]=$(i).value);   // Tausenderpunkt-Prüfung: nur die aus e befüllten Altwerte (nicht Reste eines abgebrochenen Formulars)
    $('add-title').textContent=tr('add.titleEdit');
    $('add-btn').textContent=tr('add.btnSave');
    show('add-cancel');
    err('add-err'); freshFields();
  }
  function entryDir(e){return e.dir||'buy';}     // Altdaten ohne dir = Kauf
  function entryCur(e){return e.cur==='USD'||e.cur==='CHF'?e.cur:'EUR';}   // Altdaten ohne cur = EUR
  // EUR-Basis einer Buchung (für Steuertool-Export + Wert-Vergleich): EUR direkt,
  // Fremdwährung nur mit erfasstem EUR-Gegenwert vom Buchungstag — sonst null.
  function eurBasis(e){return entryCur(e)==='EUR'?e.eur:(e.eurRef>0?e.eurRef:null);}
  function signedAmt(e,amt){return entryDir(e)==='buy'?amt:-amt;}
  // Dubletten-Erkennung: gleicher Typ + Richtung + Datum + Menge (BTC auf Satoshi, Metall auf 0,1mg genau)
  function amtKey(e){return e.type==='btc'?'b'+(e.btc||0).toFixed(8):'m'+(e.grams||0).toFixed(4);}
  function dupKey(e){return e.type+'|'+entryDir(e)+'|'+e.date+'|'+amtKey(e);}
  function findDuplicate(e,excludeId){const k=dupKey(e);return VAULT.entries.find(x=>x.id!==excludeId&&dupKey(x)===k);}
  function cryptoId(){const a=crypto.getRandomValues(new Uint8Array(8));return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');}
  // Löschen mit eigener Rückfrage (Kennzeile Datum · Richtung · Menge) und „Rückgängig“ im Toast (v3.5): der Tresor hat keinen Papierkorb,
  // deshalb kommt der Eintrag nur für UNDO_MS an seine alte Stelle zurück. Nach dem await: Sperre/Import/zweites Löschen → Eintrag frisch suchen.
  async function delEntry(id){ const e0=VAULT?VAULT.entries.find(x=>x.id===id):null; if(!e0) return;
    const what=e0.type==='btc'?fmtBtc(e0.btc):e0.count+'× '+fmtNum(e0.qty,4)+' '+e0.unit;
    if(!(await ask(tr('confirm.delete')+'\n\n'+e0.date+' · '+tr('dir.'+entryDir(e0))+' · '+what,{ok:'dlg.delete',danger:true}))) return;
    if(!VAULT) return; const e=VAULT.entries.find(x=>x.id===id); if(!e) return; const i=VAULT.entries.indexOf(e);
    const before=VAULT.entries; VAULT.entries=VAULT.entries.filter(x=>x!==e);
    persist().then(()=>{ if(!VAULT) return; renderList();renderDash();toast(tr('toast.deletedShort'),{action:{label:tr('toast.undo'),fn:()=>undoDelete(e,i)},ms:UNDO_MS}); }).catch(ex=>{ if(ex&&ex.locked) return; VAULT.entries=before; renderList(); }); }
  function undoDelete(e,i){ if(!VAULT) return; if(VAULT.entries.some(x=>x.id===e.id)) return toast(tr('toast.undoGone'));
    const before=VAULT.entries; VAULT.entries=before.slice(); VAULT.entries.splice(Math.min(i,VAULT.entries.length),0,e);
    persist().then(()=>{ if(!VAULT) return; renderList();renderDash();toast(tr('toast.restored')); }).catch(ex=>{ if(ex&&ex.locked) return; VAULT.entries=before; renderList(); }); }

  /* ---------- aggregates ---------- */
  const CURS=['EUR','USD','CHF'];
  function totals(){
    // Netto-Bestand = Käufe − Verkäufe − Entnahmen. Beträge werden je Währung getrennt
    // geführt (bewusst keine Kursumrechnung — die App kennt keine Kurse, kein Netz).
    // eurBase = Netto-EUR-Basis (EUR-Buchungen + erfasste EUR-Gegenwerte) für den Wert-Vergleich.
    const zero=()=>({EUR:0,USD:0,CHF:0});
    let btc=0,gold=0,silver=0;
    const inv={btc:zero(),gold:zero(),silver:zero()}, rel={btc:zero(),gold:zero(),silver:zero()};
    const eurBase={btc:0,gold:0,silver:0}, noBase={btc:0,gold:0,silver:0};
    for(const e of VAULT.entries){
      const d=entryDir(e), k=e.type, c=entryCur(e);
      if(k==='btc') btc+=signedAmt(e,e.btc);
      else{
        const fine=e.grams*((e.fineness||1000)/1000);
        if(k==='gold') gold+=signedAmt(e,fine); else silver+=signedAmt(e,fine);
      }
      if(d==='buy'||d==='sell'){
        (d==='buy'?inv:rel)[k][c]+=e.eur;
        const b=eurBasis(e);
        if(b==null) noBase[k]++; else eurBase[k]+=(d==='buy'?b:-b);
      }
    }
    const addObj=(...os)=>{const o=zero();for(const x of os)for(const c of CURS)o[c]+=x[c];return o;};
    const subObj=(a,b)=>{const o=zero();for(const c of CURS)o[c]=a[c]-b[c];return o;};
    const invTot=addObj(inv.btc,inv.gold,inv.silver), relTot=addObj(rel.btc,rel.gold,rel.silver);
    return {btc,gold,silver,inv,rel,invTot,relTot,netTot:subObj(invTot,relTot),
      eurBase,noBase,eurBaseTotal:eurBase.btc+eurBase.gold+eurBase.silver,
      noBaseTotal:noBase.btc+noBase.gold+noBase.silver};
  }
  const CUR_SYM={EUR:'€',USD:'$',CHF:'CHF'};
  // Zahlen nach Anzeigesprache (v3.12): EN mit Dezimalpunkt, sonst las ein englischer Nutzer „2,524 oz“ als 2524 Unzen. CSV bleibt Maschinenformat.
  const numLoc=()=>LANG==='en'?'en-GB':'de-DE';
  const decSep=s=>LANG==='en'?s:s.replace('.',',');
  const fmtMoney=(n,cur)=>(Number(n)||0).toLocaleString(numLoc(),{minimumFractionDigits:2,maximumFractionDigits:2})+' '+(CUR_SYM[cur]||'€');
  const fmtEur = n => fmtMoney(n,'EUR');
  // Beträge je Währung als Liste ("1.200,00 € · 500,00 $") — Währungen ohne Betrag entfallen
  const fmtByCur=o=>{const p=CURS.filter(c=>o&&Math.abs(o[c])>0.004).map(c=>fmtMoney(o[c],c));return p.length?p.join(' · '):fmtEur(0);};
  const anyCur=o=>CURS.some(c=>o&&o[c]>0);
  // Metallform: gespeichert wird der deutsche Wert der Auswahl (Münze/Barren/Sonstiges, auch in CSV) — angezeigt nach Sprache (v3.12; vorher „1× 31 g Münze“ im EN-Modus)
  const FORM_I18N={'Münze':'add.formCoin','Barren':'add.formBar','Sonstiges':'add.formOther'};
  const formLabel=f=>(LANG==='en'&&Object.prototype.hasOwnProperty.call(FORM_I18N,f)&&I18N[FORM_I18N[f]])||f;   // nur eigene Schlüssel (Freitext aus Importen)
  const fmtNum = (n,d)=> (Number(n)||0).toLocaleString(numLoc(),{minimumFractionDigits:d,maximumFractionDigits:d});
  // Feinheit (‰): wie eingegeben, höchstens drei Nachkommastellen, ohne Tausendertrenner (run-12 e-1: fmtNum(…,1) zeigte 999,99 als „1.000,0‰“, 585 als „585,0‰“)
  const fmtFine = n=> (Number(n)||0).toLocaleString(numLoc(),{minimumFractionDigits:0,maximumFractionDigits:3,useGrouping:false});

  /* ---------- render dashboard ---------- */
  function renderDash(){
    const t=totals();
    const u=VAULT.unit||'oz';                 // Anzeige-Einheit für Edelmetall
    const inU=g=>u==='oz'?g/OZ_G:g;           // Feingramm -> Anzeige-Einheit
    const uL=u==='oz'?'oz':'g', uDec=u==='oz'?3:2;
    const subInv=(inv,rel)=>`${tr('stat.investedLbl')} ${fmtByCur(inv)}`+(anyCur(rel)?` · ${tr('stat.realizedLbl')} ${fmtByCur(rel)}`:'');
    $('dash-stats').innerHTML=bioAlertHtml()+backupHintHtml()+`
      <div class="stat btc"><div class="k">${tr('stat.btc')}</div><div class="v">${fmtBtc(t.btc)}</div><div class="sub">${subInv(t.inv.btc,t.rel.btc)}</div></div>
      <div class="stat gold"><div class="k">${tr('stat.gold')}</div><div class="v">${fmtNum(inU(t.gold),uDec)} ${uL}</div><div class="sub">${subInv(t.inv.gold,t.rel.gold)}</div></div>
      <div class="stat silver"><div class="k">${tr('stat.silver')}</div><div class="v">${fmtNum(inU(t.silver),uDec)} ${uL}</div><div class="sub">${subInv(t.inv.silver,t.rel.silver)}</div></div>
      <div class="stat total"><div class="k">${tr('stat.invested')}</div><div class="v">${fmtByCur(t.netTot)}</div><div class="sub">${VAULT.entries.length} ${tr('stat.investedSub')}${anyCur(t.relTot)?' · '+tr('stat.realized')+' '+fmtByCur(t.relTot):''}</div></div>`;
    // Einheiten-Toggle + Preis-Labels
    document.querySelectorAll('#metal-unit-seg button').forEach(b=>b.classList.toggle('on',b.dataset.u===u));
    document.querySelectorAll('#btc-unit-seg button').forEach(b=>b.classList.toggle('on',b.dataset.u===btcUnit()));
    $('price-gold-label').textContent=tr('price.gold')+uL; $('price-silver-label').textContent=tr('price.silver')+uL;
    // Preise: intern €/g gespeichert, Anzeige in gewählter Einheit
    const dispG=v=>{const n=parseFloat(v);return isNaN(n)?'':String(u==='oz'?+(n*OZ_G).toFixed(2):+n.toFixed(4));};
    // fokussiertes Feld nicht überschreiben — der Nutzer tippt dort gerade (Debounce-Rerender)
    const setIf=(id,v)=>{const el=$(id);if(document.activeElement!==el&&!priceBad[id])el.value=v;};   // zurückgewiesenen Kurs stehen lassen (v3.10.1)
    setIf('price-btc',VAULT.prices.btc||''); setIf('price-gold',dispG(VAULT.prices.gold)); setIf('price-silver',dispG(VAULT.prices.silver));
    const pb=parseFloat(VAULT.prices.btc), pg=parseFloat(VAULT.prices.gold), ps=parseFloat(VAULT.prices.silver); // pg/ps = €/g (intern)
    // Vergleichsbasis: netto investierte EUR-Basis der Klasse (EUR-Buchungen + EUR-Gegenwerte);
    // Fremdwährungs-Buchungen ohne EUR-Gegenwert fehlen darin → P/L als ≈ markieren.
    function valCard(label,cls,cur,netInv,approx){if(!(cur>0))return '';const pl=cur-netInv;const sign=pl>=0?'+':'';const col=pl>=0?'var(--neon)':'var(--red)';
      return `<div class="stat ${cls}"><div class="k">${label}</div><div class="v">${fmtEur(cur)}</div><div class="sub" style="color:${col}">${approx?'≈ ':''}${sign}${fmtEur(pl)} (${netInv>0?sign+fmtNum(pl/netInv*100,1)+'%':'–'})</div></div>`;}
    let html='';
    if(pb>0) html+=valCard(tr('val.btcNow'),'btc',t.btc*pb,t.eurBase.btc,t.noBase.btc>0);
    if(pg>0) html+=valCard(tr('val.goldNow'),'gold',t.gold*pg,t.eurBase.gold,t.noBase.gold>0);
    if(ps>0) html+=valCard(tr('val.silverNow'),'silver',t.silver*ps,t.eurBase.silver,t.noBase.silver>0);
    const totCur=(pb>0?t.btc*pb:0)+(pg>0?t.gold*pg:0)+(ps>0?t.silver*ps:0);
    if(pb>0||pg>0||ps>0){const base=t.eurBaseTotal;const pl=totCur-base;const s=pl>=0?'+':'';const c=pl>=0?'var(--neon)':'var(--red)';
      html+=`<div class="stat total"><div class="k">${tr('val.totalNow')}</div><div class="v">${fmtEur(totCur)}</div><div class="sub" style="color:${c}">${t.noBaseTotal>0?'≈ ':''}${s}${fmtEur(pl)} ${tr('val.vsInvested')}</div></div>`;}
    if(html && t.noBaseTotal>0) html+=`<p class="muted" style="grid-column:1/-1;font-size:.78rem;margin:2px 0 0">${tr('val.noBaseHint').replace('{n}',t.noBaseTotal)}</p>`;
    $('dash-value').innerHTML=html||('<p class="muted">'+tr('dash.pricesHint')+'</p>');
  }
  function savePrices(){
    const u=VAULT.unit||'oz';
    const toG=v=>{v=(v||'').trim();if(v==='')return '';const n=parseFloat(v);if(isNaN(n))return '';return String(u==='oz'?n/OZ_G:n);};
    // Tausenderpunkt (v3.10.1): „74.091,07“ steht als „74.09107“ im Feld. Ein Kurs in €/BTC oder €/oz hat höchstens zwei Nachkommastellen;
    // in Gramm keine Prüfung (Anzeige mit vier Stellen). Ein solcher Kurs wird NICHT gespeichert — der alte bleibt, also auch kein Preisstand
    // (Audit: nur „kein Preisstand“ reichte nicht, renderDash schrieb das Goldfeld gerundet neu, „3.76“, und der nächste Tastendruck nahm es an).
    // Das Feld behält den getippten Text (renderDash überschreibt es nicht), bis er korrigiert ist. „Alt“ = Stand beim Betreten des Feldes
    // (erster Tastendruck je Fokus), nicht der vorige Tastendruck und nicht der Anfang eines Tipp-Schubs: mit einer Pause von 400 ms nach „74.09“
    // hätte der Zeitgeber den Zwischenstand gespeichert und er wäre zum „alten Kurs“ geworden (Audit-Nachprüfung N1). So setzt der nächste
    // Zeitgeber den Kurs zurück, und snapPrices ersetzt den Zwischenpunkt des Tages.
    const fe=document.activeElement;
    if(savePrices._f!==fe){ savePrices._f=fe; savePrices._base=VAULT.prices||{}; savePrices._baseDay=VAULT.pricesDay; }
    const old=savePrices._base||{};
    priceBad={}; ['price-btc','price-gold','price-silver'].forEach(id=>{ if(decs($(id).value)>2&&(id==='price-btc'||u==='oz')) priceBad[id]=true; });
    VAULT.prices={btc:priceBad['price-btc']?(old.btc||''):$('price-btc').value,
      gold:priceBad['price-gold']?(old.gold||''):toG($('price-gold').value), silver:priceBad['price-silver']?(old.silver||''):toG($('price-silver').value)};
    // Tag der Kursänderung (Backup-Vergleich, run-11 a-4) gemessen am Ausgangsstand dieses Fokus: endet ein Tippen wieder beim Ausgangsstand (abgewiesener
    // Tausenderpunkt, zurückgetippt), gilt auch wieder der alte Tag — Zwischenstände allein machen ein älteres Backup nicht „älter“.
    if(['btc','gold','silver'].some(k=>(old[k]||'')!==VAULT.prices[k])) markPricesDay(todayStr());
    else if(savePrices._baseDay===undefined) delete VAULT.pricesDay; else VAULT.pricesDay=savePrices._baseDay;
    setPriceMsg(Object.keys(priceBad).length?'price.dots':'');
    // Das gerade getippte Feld ist zurückgesetzt: sofort in den Verlauf, sonst bliebe ein Zwischenpunkt des Tages („74.09“ nach einer Pause)
    // stehen, wenn vor dem nächsten Zeitgeber gesperrt oder beendet wird (Audit R2-2). Nur für dieses Feld — andere könnten mitten im Tippen sein.
    if(fe&&priceBad[fe.id]) snapPrices();
    persist();clearTimeout(savePrices._t);savePrices._t=setTimeout(()=>{savePrices._t=null;if(!VAULT)return;snapPrices();renderDash();},400);
  }
  // Einheitenwechsel und übernommene Kurszeile verwerfen zurückgewiesenen Text: die Felder zeigen danach wieder die gespeicherten Kurse
  function dropPriceBad(){ const a=document.activeElement; if(a&&priceBad[a.id]) a.blur(); priceBad={}; savePrices._f=null; savePrices._base=null; savePrices._baseDay=undefined; setPriceMsg(''); }   // blur: renderDash überschreibt kein fokussiertes Feld
  // Feld verlassen = nächster Fokus merkt sich einen neuen Ausgangsstand (sonst gälte nach erneutem Betreten der Stand vom ersten Mal)
  // focusout feuert auch beim Fensterwechsel (Alt+Tab, am Handy App-Wechsel), dann bleibt activeElement das Feld — dort NICHT zurücksetzen,
  // sonst würde der nächste Tastendruck einen gültigen Zwischenstand zum Ausgangsstand machen (Audit R2-1). focusin fängt den Wechsel ab, der ohne
  // focusout geschieht, während das Fenster weg ist.
  document.addEventListener('focusout',ev=>{ if(ev.target===savePrices._f&&document.activeElement!==ev.target){ savePrices._f=null; savePrices._base=null; } });
  document.addEventListener('focusin',ev=>{ if(savePrices._f&&ev.target!==savePrices._f){ savePrices._f=null; savePrices._base=null; } });
  // Tag der letzten Kursänderung (v3.11, run-11 a-4): der Backup-Import vergleicht mit dem neueren aus Verlauf und diesem Tag — tippte man einen Kurs und
  // sperrte innerhalb der 400-ms-Entprellung, stand der Kurs gespeichert, der Preisstand des Tages aber fehlte, und ein älteres Backup galt als neuer.
  function markPricesDay(d){ if(VAULT&&validDay(d)) VAULT.pricesDay=d; }
  function setPriceMsg(key){ priceMsgKey=key||''; const m=$('price-msg'), t=priceMsgKey?tr(priceMsgKey):''; if(m&&m.textContent!==t) m.textContent=t; }
  // Datierter Preisstand fuer die Wertlinie. Laeuft NUR aus dem entprellten Timer von savePrices —
  // sonst landete jeder Tastendruck ("5", "58", "580") als eigener Stand in der Historie.
  // Ein Eintrag je Kalendertag, der letzte des Tages gewinnt; unveraenderte Preise erzeugen keinen Punkt.
  function snapPrices(){
    if(!VAULT) return;
    const p=VAULT.prices||{};
    if(!p.btc && !p.gold && !p.silver) return;
    if(!Array.isArray(VAULT.priceHistory)) VAULT.priceHistory=[];
    const h=VAULT.priceHistory, d=todayStr();
    if(!validDay(d)) return;                                 // unbrauchbare Geraeteuhr -> lieber kein Stand
    const snap={d, btc:p.btc||'', gold:p.gold||'', silver:p.silver||''};
    // Den Stand DES TAGES suchen, nicht das letzte Array-Element: nach einem Import steht dort nicht
    // zwingend heute, und die Zusicherung "ein Eintrag je Kalendertag" broeckelte (Audit run-3).
    const i=h.findIndex(x=>x&&x.d===d), last=i>=0?h[i]:(h.length?h[h.length-1]:null);
    const same=a=>a&&a.btc===snap.btc&&a.gold===snap.gold&&a.silver===snap.silver;
    if(same(last)) return;                                   // Preise unveraendert -> kein neuer Punkt
    if(i>=0) h[i]=snap; else h.push(snap);
    h.sort((a,b)=>String(a&&a.d).localeCompare(String(b&&b.d)));
    if(h.length>PRICE_HIST_MAX) h.splice(0,h.length-PRICE_HIST_MAX);
    persist().catch(()=>{});
  }
  // Kurszeile aus Mission Control (v3.9): parseRateLine (Sentinel-Region) prüft streng, ask() zeigt die Werte, erst
  // „Übernehmen“ schreibt. Die Rückfrage öffnet NUR ein echtes Einfügen (paste-Listener unten, ersetzt den ganzen Feldinhalt)
  // oder ein Block von ≥ 20 neuen Zeichen auf einmal (Zwischenablage-Vorschlag der Tastatur, Ziehen) — erkannt am tatsächlich
  // eingefügten Teil (gemeinsamer Anfang/Ende von altem und neuem Inhalt, run-9 R2-3/R2-4), nicht an der Längendifferenz.
  // Tippen und Löschen aktualisieren nur die Meldung — sonst öffnete schon „btc=581“ die Rückfrage (run-9 A-1); getippt: Enter.
  // Nur gelieferte Preise werden ersetzt; Gold/Silber kommen in €/oz und landen wie in savePrices intern als €/g.
  // Der Wechselkurs steht nur im Dialog — der Tresor speichert und nutzt ihn nicht (DATEN-INVARIANTEN).
  // Das Feld wird vor der Rückfrage geleert (OK wie Abbrechen), der Preisstand bekommt wie immer das heutige Datum.
  const RATE_JUMP=15;   // Prozent, ab dem die Rückfrage vor einem Kurssprung warnt
  const rateLabel=k=>k==='silver'?tr('rates.silver'):({btc:'Bitcoin',gold:'Gold',usdeur:'USD/EUR'})[k]||'';
  const pasteMsgText=()=>pasteMsgKey?tr(pasteMsgKey).replace('{k}',rateLabel(pasteMsgArg)):'';
  // Live-Region (role=status): nur bei geändertem Text schreiben, sonst sagt ein Screenreader sie je Taste neu an (run-9 R2-5)
  function setPasteMsg(key,arg){ pasteMsgKey=key||''; pasteMsgArg=arg||''; const m=$('price-paste-msg'), t=pasteMsgText(); if(m&&m.textContent!==t) m.textContent=t; }
  // Neu hinzugekommener Teil zwischen gemeinsamem Anfang und gemeinsamem Ende von a (vorher) und b (jetzt)
  function insertedPart(a,b){ const n=Math.min(a.length,b.length); let i=0; while(i<n&&a[i]===b[i]) i++;
    let j=0; while(j<n-i&&a[a.length-1-j]===b[b.length-1-j]) j++; return b.slice(i,b.length-j); }
  // how: undefined = input-Ereignis (Tippen, Löschen, Tastatur-Vorschlag, Ziehen), true = paste-Ereignis, 'enter' = Enter im Feld
  async function pasteRates(how){
    const el=$('price-paste'); let raw=el.value, pasted=how===true;
    if(how===undefined){ const ins=insertedPart(pasteLast,raw);
      if(ins.length>=20){ pasted=true;   // Block auf einmal: gilt der ganze Inhalt nicht, aber der eingefügte Teil, dann nur dieser (vor oder hinter einem Rest)
        if(!parseRateLine(raw).ok&&parseRateLine(ins).ok){ raw=ins.trim(); el.value=raw; } } }
    pasteLast=raw;
    if(!raw.trim()){ setPasteMsg(''); return; }
    const r=parseRateLine(raw);
    if(!r.ok){ setPasteMsg(pasted||how==='enter'||raw.trim().length>=12?'rates.'+r.err:'', r.key); return; }   // kurzes Tippen meckert nicht sofort
    if(!pasted&&how!=='enter'){ setPasteMsg('rates.typed'); return; }
    setPasteMsg(''); el.value=''; pasteLast='';
    const when=new Date(r.t).toLocaleString(LANG==='en'?'en-GB':'de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const L=[tr('rates.ask'),tr('rates.when').replace('{d}',when),''];
    // je Wert alt → neu mit Änderung in Prozent, ab RATE_JUMP Warnzeile (Audit Alien Analyzer run-2 E5, v3.12); alt = gespeicherter Preis (€/BTC, Metalle €/g)
    const pv=(VAULT&&VAULT.prices)||{}, jumps=[];
    const rateRow=(k,neu,unit)=>{ const n=parseFloat(pv[k]), alt=n>0?(k==='btc'?n:n*OZ_G):null;
      if(alt==null) return rateLabel(k)+': '+fmtEur(neu)+unit;
      const pct=Math.round((neu/alt-1)*1000)/10;   // auf die angezeigte Stelle gerundet, sonst warnt +15,0 % nicht (92000/80000−1 liegt knapp unter 0,15)
      if(Math.abs(pct)>=RATE_JUMP) jumps.push(rateLabel(k));
      return rateLabel(k)+': '+fmtNum(alt,2)+' › '+fmtEur(neu)+unit+' ('+(pct<0?'−':'+')+fmtNum(Math.abs(pct),1)+' %)'; };
    if(r.btc!=null) L.push(rateRow('btc',r.btc,'/BTC'));
    if(r.gold!=null) L.push(rateRow('gold',r.gold,'/oz'));
    if(r.silver!=null) L.push(rateRow('silver',r.silver,'/oz'));
    if(jumps.length) L.push('',tr('rates.jump').replace('{k}',jumps.join(', ')));
    if(r.usdeur!=null&&(r.gold!=null||r.silver!=null)) L.push('',tr('rates.fx').replace('{r}',r.usdeur.toLocaleString(numLoc(),{minimumFractionDigits:4,maximumFractionDigits:8})));
    if(r.btc==null||r.gold==null||r.silver==null) L.push('',tr('rates.keep'));
    const age=Date.now()-r.t, h=Math.floor(age/3600000);
    if(age>24*3600000) L.push('',tr(h<48?'rates.staleH':'rates.staleD').replace('{n}',h<48?h:Math.floor(h/24)));
    else if(age<-10*60000) L.push('',tr('rates.future'));
    if(!(await ask(L.join('\n'),{ok:'dlg.takeRates'})) || !VAULT) return;   // Sperre beantwortet die Frage mit false
    clearTimeout(savePrices._t); savePrices._t=null;                        // offener Debounce aus savePrices: Preisstand/Neuzeichnen kommt gleich ohnehin
    const before=VAULT.prices, p=Object.assign({btc:'',gold:'',silver:''},before);
    if(r.btc!=null) p.btc=String(r.btc);
    if(r.gold!=null) p.gold=String(r.gold/OZ_G);
    if(r.silver!=null) p.silver=String(r.silver/OZ_G);
    const beforeDay=VAULT.pricesDay; VAULT.prices=p; markPricesDay(todayStr());   // Tag der Kursänderung (run-11 a-4)
    try{ await persist(); }
    catch(_){ if(VAULT&&VAULT.prices===p){ VAULT.prices=before; if(beforeDay===undefined) delete VAULT.pricesDay; else VAULT.pricesDay=beforeDay; renderDash(); } return; }   // gesperrt oder Speicherfehler (persist meldet selbst)
    if(!VAULT) return;
    dropPriceBad(); snapPrices(); renderDash(); toast(tr('rates.taken'));
  }
  function pasteRatesEnter(){ return pasteRates('enter'); }
  function setMetalUnit(u){VAULT.unit=u;dropPriceBad();persist();renderDash();}   // in Gramm würde „3.76263“ sonst ungeprüft als Grammpreis gelesen
  function setBtcUnit(u){VAULT.btcUnit=(u==='sat'?'sat':'btc');setInputBtcUnit(VAULT.btcUnit);persist();renderDash();}   // rechnet den Formularwert mit um (Audit v3.10.1: vorher wurden 21000 Sats still 21000 BTC)
  function setAutolock(v){VAULT.autolock=parseInt(v)||0;persist();resetIdle();toast(VAULT.autolock?tr('toast.autolockPrefix')+VAULT.autolock+' '+tr('unit.min'):tr('toast.autolockOff'));}

  /* ---------- render list ---------- */
  function setFilter(f){listFilter=f;document.querySelectorAll('#list-filter button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));renderList();}
  function renderList(){
    const rows=VAULT.entries.filter(e=>listFilter==='all'||e.type===listFilter).sort((a,b)=>b.date.localeCompare(a.date));
    const tb=$('list-tbl').querySelector('tbody'), th=$('list-tbl').querySelector('thead');
    if(!rows.length){$('list-tbl').classList.add('hidden');show('list-empty');return;}
    $('list-tbl').classList.remove('hidden');hide('list-empty');
    // Dubletten zählen (über alle Einträge, nicht nur die gefilterten)
    const dupCount={};VAULT.entries.forEach(e=>{const k=dupKey(e);dupCount[k]=(dupCount[k]||0)+1;});
    th.innerHTML=`<tr><th>${tr('col.date')}</th><th>${tr('col.dir')}</th><th>${tr('col.type')}</th><th>${tr('col.amount')}</th><th>${tr('col.detail')}</th><th>${tr('col.eur')}</th><th>${tr('col.src')}</th><th></th></tr>`;
    tb.innerHTML=rows.map(e=>{
      const d=entryDir(e);
      const isDup=dupCount[dupKey(e)]>1;
      const dirPill = d==='buy'?'<span class="pill dir-buy">＋ '+tr('dir.buy')+'</span>'
        : d==='sell'?'<span class="pill dir-sell">－ '+tr('dir.sell')+'</span>'
        : '<span class="pill dir-wd sym-out">'+tr('dir.withdraw')+'</span>';
      const sgn = d==='buy'?'':'−';
      // Alle Eintragsfelder escapen — Einträge können aus importierten .vault-Dateien stammen
      const esc=escapeHtml, idSafe=String(e.id||'').replace(/[^0-9a-zA-Z_-]/g,'');
      let menge,detail,pill;
      if(e.type==='btc'){menge=sgn+fmtBtc(e.btc);
        detail = d==='buy'?(e.kyc?'<span class="pill kyc">KYC</span>':'<span class="pill nokyc">noKYC</span>')
               : d==='sell'?(e.noKyc?'<span class="pill nokyc">'+tr('pill.nokycHold')+'</span>':'<span class="pill kyc">'+tr('pill.kycHold')+'</span>')
               : '';
        pill='<span class="pill btc">BTC</span>';}
      else{const totU=e.grams/unitFactor(e.unit);menge=sgn+fmtNum(totU,e.unit==='g'?2:4)+' '+esc(e.unit);detail=(e.count?esc(String(e.count))+'× ':'')+fmtNum(e.qty,e.unit==='g'?0:4)+' '+esc(e.unit)+(e.form?' '+esc(formLabel(e.form)):'')+(e.fineness?' · '+fmtFine(e.fineness)+'‰':'');pill=`<span class="pill ${e.type==='gold'?'gold':'silver'}">${e.type==='gold'?tr('pill.gold'):tr('pill.silver')}</span>`;}
      const eurCell = d==='withdraw'?'<span class="muted">–</span>'
        :fmtMoney(e.eur,entryCur(e))+((entryCur(e)!=='EUR'&&e.eurRef>0)?' <span class="muted" style="font-size:.85em;white-space:nowrap">≈ '+fmtEur(e.eurRef)+'</span>':'');
      const dupBadge = isDup?' <span class="pill dup" title="'+tr('pill.dupTitle')+'"><svg class="ic" viewBox="0 0 24 24" style="width:.85em;height:.85em"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4"/><path d="M12 17h.01"/></svg> '+tr('pill.dupQ')+'</span>':'';
      return `<tr${isDup?' class="dup-row"':''}><td>${esc(e.date)}</td><td>${dirPill}</td><td>${pill}</td><td>${menge}</td><td>${detail}${e.note?' · '+esc(e.note):''}${dupBadge}</td><td>${eurCell}</td><td>${esc(e.source||'')}</td><td style="white-space:nowrap"><button class="del-x sym-edit" title="${tr('tip.edit')}" aria-label="${tr('tip.edit')}" data-action="editEntry" data-arg="${idSafe}"></button> <button class="del-x sym-x" title="${tr('tip.del')}" aria-label="${tr('tip.del')}" data-action="delEntry" data-arg="${idSafe}"></button></td></tr>`;
    }).join('');
  }
  function escapeHtml(s){return (s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

  /* ---------- Verlauf / Vermögensentwicklung (reines SVG, keine Netzabfrage) ---------- */
  // Zwei Reihen: der Einstand (kumuliertes Netto-Kapital aus den Buchungen) und — sobald Preisstände
  // vorliegen — der Wert (Bestand × selbst eingetragener Preis aus VAULT.priceHistory). Die App fragt
  // NIE einen Kurs ab (CSP connect-src 'none'); die Wertlinie ist so dicht wie die eigene Preispflege.
  const dayT = d => Date.parse(d+'T12:00:00Z');
  const isoOf = ts => new Date(ts).toISOString().slice(0,10);
  // Ein Datum muss nicht nur die FORM stimmen, sondern auch existieren: '9999-99-99' passt auf die
  // Regex, ergibt aber NaN und zieht NaN-Koordinaten durch den ganzen Chart. Und ein Preisstand aus
  // der Zukunft ergibt fachlich nie Sinn — er bliebe fuer immer der letzte Punkt der Wertreihe
  // (Audit run-3, Fund B-2/C-1: falsch gehende Geraeteuhr oder praeparierte .vault).
  function validDay(d){
    if(typeof d!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const t=dayT(d);
    return isFinite(t) && isoOf(t)===d;
  }
  const notFuture = d => validDay(d) && d<=todayStr();
  let chartState=null;                     // Zeichen-Geometrie für den Tooltip (Pointer -> Datenpunkt)

  function setChartSeries(s){chartSeries=s;document.querySelectorAll('#chart-series button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));renderVerlauf();}
  function setChartRange(r){chartRange=r;renderVerlauf();}
  function seriesMeta(){
    const u=VAULT.unit||'oz', uL=u==='oz'?'oz':'g';
    return {
      invested:{label:tr('series.invested'),color:'var(--neon)',fmt:v=>fmtEur(v)},
      btc:{label:tr('series.btc'),color:'var(--btc)',fmt:v=>fmtBtc(v)},
      gold:{label:tr('series.gold'),color:'var(--gold)',fmt:v=>fmtNum(u==='oz'?v/OZ_G:v,u==='oz'?3:2)+' '+uL},
      silver:{label:tr('series.silver'),color:'var(--silver)',fmt:v=>fmtNum(u==='oz'?v/OZ_G:v,u==='oz'?3:2)+' '+uL},
    }[chartSeries];
  }
  function cumSeries(){
    // kumulative Zeitreihe aus den Buchungen (nach Datum sortiert). Werte intern: invested in EUR-Basis
    // (Fremdwährung nur mit EUR-Gegenwert — sonst übersprungen und gezählt), Metall in Feingramm.
    const evs=VAULT.entries.slice().sort((a,b)=>a.date.localeCompare(b.date));
    let cum=0, skippedFx=0; const pts=[];
    for(const e of evs){
      const d=entryDir(e); let delta=0;
      if(chartSeries==='invested'){                                  // Entnahme bewegt kein Kapital
        if(d==='buy'||d==='sell'){ const b=eurBasis(e); if(b==null) skippedFx++; else delta=(d==='buy'?b:-b); }
      }
      else if(chartSeries===e.type){
        const amt = e.type==='btc'? e.btc : e.grams*((e.fineness||1000)/1000);
        delta = signedAmt(e, amt);
      }
      cum+=delta; pts.push({t:dayT(e.date), val:cum, date:e.date});
    }
    // bei mehreren Buchungen am selben Tag nur den letzten Kumulwert je Tag behalten
    const byDay=new Map(); for(const p of pts) byDay.set(p.date,p);
    return {pts:Array.from(byDay.values()).sort((a,b)=>a.t-b.t), skippedFx};
  }
  function holdSeries(){
    // kumulierte Netto-Bestände je Buchungstag über alle drei Typen (Metalle in Feingramm)
    const evs=VAULT.entries.slice().sort((a,b)=>a.date.localeCompare(b.date));
    const acc={btc:0,gold:0,silver:0}; const byDay=new Map();
    for(const e of evs){
      const amt = e.type==='btc'? e.btc : e.grams*((e.fineness||1000)/1000);
      acc[e.type]+=signedAmt(e, amt);
      byDay.set(e.date,{t:dayT(e.date), date:e.date, btc:acc.btc, gold:acc.gold, silver:acc.silver});
    }
    return Array.from(byDay.values()).sort((a,b)=>a.t-b.t);
  }
  function priceSnaps(){
    // Lesepfad-Riegel: heilt auch Tresore, in denen schon ein unsinniger Stand liegt.
    const h=Array.isArray(VAULT.priceHistory)?VAULT.priceHistory:[];
    return h.filter(s=>s&&notFuture(s.d)).slice().sort((a,b)=>a.d.localeCompare(b.d));
  }
  function valueSeries(){
    // Stichtage = Preisstände + Buchungstage ab dem ersten Preisstand + heute.
    // Bewertet wird mit dem letzten bekannten Preis vor oder an diesem Tag (der Preis hält).
    const snaps=priceSnaps();
    if(!snaps.length) return {pts:[], missing:0, first:''};
    const hold=holdSeries();
    if(!hold.length) return {pts:[], missing:0, first:''};   // ohne Buchungen gibt es keinen Bestand und damit keinen Wert
    const days=new Set(snaps.map(s=>s.d));
    for(const h of hold) if(h.date>=snaps[0].d) days.add(h.date);
    days.add(todayStr());
    let hi=-1, si=-1, cur={btc:0,gold:0,silver:0}; const pts=[];
    for(const d of Array.from(days).sort()){
      while(hi+1<hold.length && hold[hi+1].date<=d){ hi++; cur=hold[hi]; }
      while(si+1<snaps.length && snaps[si+1].d<=d) si++;
      if(si<0) continue;                                   // Tag liegt vor dem ersten Preisstand
      const sn=snaps[si];
      const pb=parseFloat(sn.btc)||0, pg=parseFloat(sn.gold)||0, ps=parseFloat(sn.silver)||0;
      pts.push({t:dayT(d), date:d, val:(cur.btc||0)*pb+(cur.gold||0)*pg+(cur.silver||0)*ps});
    }
    // Bestände ohne Preis fehlen still in der Summe -> zählen und darunter ehrlich ausweisen
    const lastSnap=snaps[snaps.length-1], lastHold=hold.length?hold[hold.length-1]:null;
    let missing=0;
    if(lastHold) for(const k of ['btc','gold','silver'])
      if((lastHold[k]||0)>0.0000001 && !(parseFloat(lastSnap[k])>0)) missing++;
    return {pts, missing, first:snaps[0].d};
  }
  function rangeFrom(r){
    const n=new Date();
    if(r==='ytd') return Date.UTC(n.getFullYear(),0,1);
    const y={y1:1,y3:3,y5:5}[r];
    return y?Date.UTC(n.getFullYear()-y, n.getMonth(), n.getDate()):null;   // 'max' = alles
  }
  function clipPts(pts, from){
    // Der erste Punkt eines Fensters ist der Stand ZU BEGINN des Fensters, nicht die erste Buchung
    // darin — sonst startet der Verlauf fälschlich bei null.
    if(from==null || !pts.length) return pts;
    const inside=pts.filter(p=>p.t>=from);
    let before=null; for(const p of pts) if(p.t<from) before=p;
    if(before) inside.unshift({t:from, date:isoOf(from), val:before.val, edge:true});
    return inside;
  }
  function updateRangeButtons(pts){
    document.querySelectorAll('#chart-range button').forEach(b=>{
      const f=rangeFrom(b.dataset.r);
      const n=f==null?pts.length:clipPts(pts,f).length;
      b.disabled = n<2 && b.dataset.r!=='max';
      b.classList.toggle('on', b.dataset.r===chartRange);
    });
  }
  function renderVerlauf(){
    const m=seriesMeta(), {pts,skippedFx}=cumSeries();
    const withValue = chartSeries==='invested';
    const vs = withValue ? valueSeries() : {pts:[], missing:0, first:''};
    const head=$('chart-head'), wrap=$('chart-wrap'), empty=$('chart-empty');
    let from=rangeFrom(chartRange);
    let cp=clipPts(pts,from), cv=clipPts(vs.pts,from);
    if(from!=null && cp.length<2 && cv.length<2){ chartRange='max'; from=null; cp=pts; cv=vs.pts; }
    updateRangeButtons(pts.concat(vs.pts));

    const cur = cp.length? cp[cp.length-1].val : 0;
    const peakPts = (withValue && cv.length>1) ? cv : cp;               // Höchststand der Reihe, die auch gezeichnet wird
    const peak = peakPts.length? Math.max(...peakPts.map(p=>p.val)) : 0;
    let cards=`<div class="stat"><div class="k">${withValue?tr('ov.invested'):m.label+' '+tr('ov.now')}</div><div class="v" style="color:${withValue&&cv.length?'var(--text-mid)':m.color}">${m.fmt(cur)}</div></div>`;
    if(withValue && cv.length){
      const val=cv[cv.length-1].val, pl=val-cur, sg=pl>=0?'+':'', col=pl>=0?'var(--neon)':'var(--red)';
      const pct=cur>0?' ('+sg+fmtNum(pl/cur*100,1)+' %)':'';
      cards+=`<div class="stat total"><div class="k">${tr('ov.value')}</div><div class="v" style="color:var(--neon)">${fmtEur(val)}</div><div class="sub" style="color:${col}">${sg}${fmtEur(pl)}${pct}</div></div>`;
    }
    cards+=`<div class="stat"><div class="k">${tr('ov.peak')}</div><div class="v">${m.fmt(peak)}</div><div class="sub">${peakPts.length} ${tr(peakPts.length===1?'ov.datapoint':'ov.datapoints')}</div></div>`;
    head.innerHTML=cards;

    let hint='';
    if(chartSeries==='invested'&&skippedFx>0) hint+=note(tr('verlauf.noBaseHint').replace('{n}',skippedFx));
    if(withValue){
      if(!vs.pts.length) hint+=note(tr('verlauf.priceNone'));
      else if(cv.length<2) hint+=note(tr('verlauf.priceFirst').replace('{d}',fmtDay(dayT(vs.first))));
      else{
        hint+=note(tr('verlauf.priceHint').replace('{n}',priceSnaps().length).replace('{d}',fmtDay(dayT(vs.first))));
        if(vs.missing>0) hint+=note(tr('verlauf.priceMissing').replace('{n}',vs.missing));
      }
    }
    if(cp.length<2 && cv.length<2){ chartState=null; wrap.innerHTML=hint; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    const lines=[], both=cv.length>1;
    // Nur nicht-leere Reihen zeichnen: eine Reihe ohne Punkte liess buildChartSVG auf p[0] laufen
    // und riss den ganzen Verlauf-Tab mit (Audit run-3, Fund A-1).
    // Reihenfolge: Einstand unten, Wert obenauf — liegen beide fast deckungsgleich, bleibt die
    // durchgezogene Wertlinie sichtbar statt unter den Strichen des Einstands zu verschwinden.
    if(cp.length) lines.push({pts:cp, color:both?'var(--text-mid)':m.color, fill:!both, dash:both, key:'invested'});
    if(both) lines.push({pts:cv, color:'var(--neon)', fill:true,  key:'value'});
    if(!lines.length){ chartState=null; wrap.innerHTML=hint; empty.classList.remove('hidden'); return; }
    const legend = both ? `<div class="chart-legend"><span><i></i>${tr('series.value')}</span><span><i class="dash"></i>${tr('series.invested')}</span></div>` : '';
    wrap.innerHTML = buildChartSVG(lines, m) + '<div id="chart-tip" class="chart-tip hidden"></div>' + legend + hint;
  }
  const note = t => `<p class="muted" style="font-size:.78rem;margin-top:6px">${t}</p>`;
  const fmtDay = ts => {const d=new Date(ts),s=LANG==='en'?'/':'.';return String(d.getUTCDate()).padStart(2,'0')+s+String(d.getUTCMonth()+1).padStart(2,'0')+s+String(d.getUTCFullYear()).slice(2);};
  function buildChartSVG(lines, m){
    lines=lines.filter(l=>l&&l.pts&&l.pts.length);        // Riegel gegen jede kuenftige leere Reihe
    const W=600,H=240, pad={l:64,r:14,t:14,b:26};
    const all=lines.reduce((a,l)=>a.concat(l.pts),[]);
    const tMin=Math.min(...all.map(p=>p.t)), tMax=Math.max(...all.map(p=>p.t)), tSpan=(tMax-tMin)||1;
    let vMin=Math.min(0,...all.map(p=>p.val)), vMax=Math.max(...all.map(p=>p.val));
    if(vMax===vMin) vMax=vMin+1;
    const vSpan=vMax-vMin;
    const X=t=>pad.l+(t-tMin)/tSpan*(W-pad.l-pad.r);
    const Y=v=>pad.t+(1-(v-vMin)/vSpan)*(H-pad.t-pad.b);
    chartState={W,H,pad,tMin,tMax,tSpan,lines:lines.map(l=>({key:l.key,pts:l.pts}))};
    // Gridlines + Y-Labels (0, Mitte, Max)
    const yVals=[vMin, vMin+vSpan/2, vMax].filter((v,i,a)=>a.indexOf(v)===i);
    if(vMin<0 && vMax>0 && !yVals.includes(0)) yVals.push(0);
    const eur = chartSeries==='invested';
    let grid='', ylab='';
    for(const v of yVals){ const y=Y(v).toFixed(1);
      grid+=`<line class="chart-grid" x1="${pad.l}" y1="${y}" x2="${W-pad.r}" y2="${y}"/>`;
      ylab+=`<text class="chart-lbl" x="${pad.l-6}" y="${(+y+3).toFixed(1)}" text-anchor="end">${eur?Math.round(v).toLocaleString(numLoc()):shortNum(chartSeries==='btc'?(btcUnit()==='sat'?v*SATS:v):((VAULT.unit||'oz')==='oz'? v/OZ_G : v))}</text>`;
    }
    let paths='';
    lines.forEach((l,i)=>{
      const p=l.pts;
      // Stufen-Pfad (Wert hält bis zur nächsten Buchung bzw. zum nächsten Preisstand)
      let d=`M ${X(p[0].t).toFixed(1)} ${Y(p[0].val).toFixed(1)}`;
      for(let k=1;k<p.length;k++){ d+=` L ${X(p[k].t).toFixed(1)} ${Y(p[k-1].val).toFixed(1)} L ${X(p[k].t).toFixed(1)} ${Y(p[k].val).toFixed(1)}`; }
      const lastP=p[p.length-1];
      // Die Stufe hält bis zum rechten Rand: eine Reihe ohne neue Buchung endet sonst mitten im Bild,
      // obwohl der Einstand bis heute unverändert gilt.
      if(lastP.t<tMax) d+=` L ${X(tMax).toFixed(1)} ${Y(lastP.val).toFixed(1)}`;
      if(l.fill){
        const cid='cg'+chartSeries+i;
        paths+=`<defs><linearGradient id="${cid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${l.color}" stop-opacity="0.18"/><stop offset="100%" stop-color="${l.color}" stop-opacity="0"/></linearGradient></defs>`;
        paths+=`<path d="${d} L ${X(Math.max(lastP.t,tMax)).toFixed(1)} ${Y(vMin).toFixed(1)} L ${X(p[0].t).toFixed(1)} ${Y(vMin).toFixed(1)} Z" fill="url(#${cid})" stroke="none"/>`;
      }
      paths+=`<path d="${d}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round"${l.dash?' stroke-dasharray="5 4"':''} style="filter:drop-shadow(0 0 4px ${l.color})"/>`;
      paths+=`<circle cx="${X(lastP.t).toFixed(1)}" cy="${Y(lastP.val).toFixed(1)}" r="3.2" fill="${l.color}"/>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${m.label}">
      ${grid}
      <line class="chart-axis" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${H-pad.b}"/>
      <line class="chart-axis" x1="${pad.l}" y1="${H-pad.b}" x2="${W-pad.r}" y2="${H-pad.b}"/>
      ${paths}
      <line id="chart-cursor" class="chart-cursor hidden" x1="0" y1="${pad.t}" x2="0" y2="${H-pad.b}"/>
      ${ylab}
      <text class="chart-lbl" x="${pad.l}" y="${H-8}" text-anchor="start">${fmtDay(tMin)}</text>
      <text class="chart-lbl" x="${W-pad.r}" y="${H-8}" text-anchor="end">${fmtDay(tMax)}</text>
    </svg>`;
  }
  // Tooltip: der SVG skaliert mit preserveAspectRatio="none", X und Y werden also unterschiedlich
  // gestreckt. Für die Rückrechnung reicht die X-Achse — gesucht ist der Punkt zum angetippten Tag.
  function chartPoint(ev){
    if(!chartState || !VAULT) return;
    // Desktop: mit gedrückter Taste (Maus, Stift — Markieren durchs Diagramm, Doppelklick) kein Tooltip — sein Text käme mitten in die Markierung, nachdem
    // Chromium sie schon in PRIMARY gelegt hat: Meldung ≠ PRIMARY, die Achsenwerte blieben liegen (gemessen 10.10.2026 in der echten Hülle, Audit run-10;
    // Stift: Runde 1 a-2/b-2). Ohne Taste friert er ein, solange eine Markierung das Diagramm schneidet (chartFrozen). Touch unverändert.
    if(DESK&&ev.pointerType!=='touch'&&ev.buttons){ chartHideTip(); return; }
    if(chartFrozen()) return;
    const wrap=$('chart-wrap'), tip=$('chart-tip'), svg=wrap&&wrap.querySelector('svg');
    if(!wrap||!tip||!svg) return;
    const r=svg.getBoundingClientRect(); if(!r.width) return;
    const st=chartState, ux=(ev.clientX-r.left)/r.width*st.W;
    const frac=(ux-st.pad.l)/(st.W-st.pad.l-st.pad.r);
    const t=st.tMin+Math.min(1,Math.max(0,frac))*st.tSpan;
    const vals=[];
    for(const l of st.lines){
      let hit=null; for(const p of l.pts) if(p.t<=t+43200000) hit=p;    // letzter Punkt bis zu diesem Tag
      if(hit) vals.push({key:l.key, p:hit});
    }
    if(!vals.length) return;
    const day=vals.reduce((a,b)=>a.p.t>b.p.t?a:b).p;
    const m=seriesMeta();
    const inv=vals.find(v=>v.key==='invested'), val=vals.find(v=>v.key==='value');
    let html=`<b>${fmtDay(day.t)}</b>`;
    if(val){
      const pl=val.p.val-(inv?inv.p.val:0), sg=pl>=0?'+':'', col=pl>=0?'var(--neon)':'var(--red)';
      html+=`<span>${tr('series.value')}: ${fmtEur(val.p.val)}</span>`;
      if(inv) html+=`<span>${tr('ov.invested')}: ${fmtEur(inv.p.val)}</span><span style="color:${col}">${tr('ov.diff')}: ${sg}${fmtEur(pl)}</span>`;
    } else if(inv) html+=`<span>${m.label}: ${m.fmt(inv.p.val)}</span>`;
    tip.innerHTML=html; tip.classList.remove('hidden');
    const cur=svg.querySelector('#chart-cursor');
    if(cur){ const cx=st.pad.l+(day.t-st.tMin)/st.tSpan*(st.W-st.pad.l-st.pad.r); cur.setAttribute('x1',cx); cur.setAttribute('x2',cx); cur.classList.remove('hidden'); }
    const wr=wrap.getBoundingClientRect();
    const left=Math.min(Math.max(8, ev.clientX-wr.left-tip.offsetWidth/2), Math.max(8, wr.width-tip.offsetWidth-8));
    tip.style.left=left+'px';
  }
  // Desktop: steht eine (nicht leere) Markierung im Diagramm, ändert sich der Tooltip nicht — weder Text noch Sichtbarkeit. Sonst trug die Markierung in PRIMARY
  // den alten Tooltip, die nächste Meldung (keyup nach Umschalt+Pfeil, jede Taste per Capture-keydown) den neuen: kein Hash passte, und nach 8 verschiedenen
  // Fassungen fiel der richtige aus dem Ring (Audit run-10 Runde 1 a-2/b-1). Ein Mausdruck baut die Markierung neu auf — der blendet weiter aus (chartPoint).
  function chartFrozen(){ if(!DESK) return false; const g=window.getSelection(), w=$('chart-wrap');
    return !!(g&&g.rangeCount&&!g.isCollapsed&&w&&g.containsNode(w,true)); }
  // nachMarkierung: Aufruf durch Verlassen des Diagramms oder Escape — respektiert chartFrozen; Klick daneben, Sperre usw. blenden immer aus
  function chartHideTip(nachMarkierung){
    if(nachMarkierung===true&&chartFrozen()) return;
    const tip=$('chart-tip'); if(tip) tip.classList.add('hidden');
    const cur=document.getElementById('chart-cursor'); if(cur) cur.classList.add('hidden');
  }
  function shortNum(v){const a=Math.abs(v);if(a>=1e6)return decSep((v/1e6).toFixed(1))+'M';if(a>=1000)return decSep((v/1000).toFixed(1))+'k';if(a>=1)return decSep(v.toFixed(a<10?2:1));return decSep(v.toFixed(3));}

  /* ---------- CSV export ---------- */
  function downloadFile(name, content, type, bom){
    // BOM hilft Excel bei CSV-Umlauten, hat in der JSON-.vault aber nichts verloren
    // (strenge JSON-Parser brechen daran) -> nur setzen, wenn nicht explizit abgewählt.
    const parts = bom===false ? [content] : ['﻿'+content];
    const blob=new Blob(parts,{type:type||'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  // Steuertool erwartet EUR: Fremdwährungs-Buchungen nur mit erfasstem EUR-Gegenwert
  // exportieren, sonst auslassen und sichtbar warnen (nie stillschweigend falsche Beträge).
  function exportTaxCsv(entries, name, header, flagOf){
    $('export-msg').textContent='';                 // alte Meldung/Warnung nicht stehen lassen
    let csv=header, skipped=0, rows=0;
    for(const e of entries.sort((a,b)=>a.date.localeCompare(b.date))){
      const b=eurBasis(e); if(b==null){skipped++;continue;}
      const note=(e.source?e.source:'')+(e.note?(e.source?' — ':'')+e.note:'');
      csv+=`${e.date},${e.btc.toFixed(8)},${b.toFixed(2)},${csvCell(note)},${flagOf(e)?'ja':''}\n`;
      rows++;
    }
    const warn=skipped?tr('exp.fxSkipped').replace('{n}',skipped):'';
    if(!rows){ $('export-msg').textContent=warn; return toast(tr('toast.failed')); }
    const s=VAULT; saveCsv(name,csv).then(ok=>{ if(ok&&warn&&deskAlive(s)){const m=$('export-msg'); m.textContent=(m.textContent?m.textContent+' — ':'')+warn;} });
  }
  function exportSteuertool(){
    const buys=VAULT.entries.filter(e=>e.type==='btc'&&entryDir(e)==='buy');
    if(!buys.length)return toast(tr('exp.noBuys'));
    exportTaxCsv(buys,'manual_buys.csv','date,btc_amount,eur_amount,note,kyc\n',e=>e.kyc);
  }
  function exportSales(){
    const sales=VAULT.entries.filter(e=>e.type==='btc'&&entryDir(e)==='sell');
    if(!sales.length)return toast(tr('exp.noSales'));
    exportTaxCsv(sales,'manual_sales.csv','date,btc_amount,eur_amount,note,no_kyc\n',e=>e.noKyc);
  }
  function exportMetals(){
    const m=VAULT.entries.filter(e=>e.type==='gold'||e.type==='silver');
    if(!m.length)return toast(tr('exp.noMetals'));
    let csv='date,vorgang,metall,form,feinheit,stueckzahl,gewicht_je_stueck,einheit,gewicht_g_gesamt,fein_g_gesamt,fein_oz_gesamt,betrag,waehrung,eur_gegenwert,quelle_ziel,notiz\n';
    const dirDe={buy:'Kauf',sell:'Verkauf',withdraw:'Entnahme'};
    for(const e of m.sort((a,b)=>a.date.localeCompare(b.date))){
      const fine=e.grams*((e.fineness||1000)/1000);
      csv+=`${e.date},${dirDe[entryDir(e)]},${e.type==='gold'?'Gold':'Silber'},${csvCell(e.form||'')},${e.fineness||''},${e.count||''},${e.qty},${e.unit},${e.grams.toFixed(3)},${fine.toFixed(3)},${(fine/OZ_G).toFixed(4)},${e.eur.toFixed(2)},${entryCur(e)},${e.eurRef>0?e.eurRef.toFixed(2):''},${csvCell(e.source||'')},${csvCell(e.note||'')}\n`;
    }
    saveCsv('edelmetalle.csv',csv);
  }
  // Formel-Injection neutralisieren (=,+,@ am Zellanfang würde in Excel/Calc als Formel laufen)
  function csvCell(s){s=(s||'').replace(/"/g,'""');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r\t;]/.test(s)?'"'+s+'"':s;}

  /* ---------- vault file export/import (Syncthing) ---------- */
  // Capacitor (native App) erkennen — dann Dateien übers OS speichern/teilen statt Browser-Download.
  const CAP = window.Capacitor || null;
  const isNative = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  async function nativeSaveAndShare(name, content, dir, shareText){
    const FS = CAP.Plugins && CAP.Plugins.Filesystem;
    if(!FS) throw new Error('Filesystem-Plugin fehlt');
    // dir default DOCUMENTS (verschlüsseltes .vault-Backup, das der Nutzer selbst ablegt).
    // Klartext-Exporte (CSV) + 2FA-QR kommen mit dir='CACHE' (app-intern, nicht world-readable) → nur transient teilen.
    const w = await FS.writeFile({ path:name, data:content, directory:dir||'DOCUMENTS', encoding:'utf8', recursive:true });
    // shareText: Was Empfaenger bekommen, die Text statt Datei nehmen (Drucker-Apps). Default bleibt
    // der Kurztext; der Nachlass-Anhang uebergibt seinen Blattinhalt, sonst druckt die App nur den Titel.
    try{ const SH = CAP.Plugins && CAP.Plugins.Share; if(SH) await SH.share({ title:name, text:(shareText!==undefined?shareText:'Sachwert-Tresor Backup'), url:w.uri }); }catch(_){}
    return w.uri;
  }
  function blobToBase64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob);});}
  // CSV-Export native-aware: App -> Filesystem+Share, Web -> Download (mit BOM für Excel-Umlaute).
  const exportErr=e=>(LANG==='en'?'Export failed: ':'Export fehlgeschlagen: ')+((e&&e.message)||e);
  // Desktop-Klartext ZWEISTUFIG (v3.11, Vorlage Alien Notes 1.12 run-10 b-1, gemessen run-11 sichern): erst der Speichern-Dialog (pick → Kennung), dann prüft
  // die App, ob sie noch dieselbe offene Sitzung ist, und erst dann geht der Text an die Hülle (write). Sperrt sie, während der Dialog offen ist, wird nichts
  // geschrieben und es gesagt — gleich, wenn schon wieder entsperrt, sonst nach dem nächsten Entsperren (Notes d2-1). Meldungen nur bei offener Sitzung.
  // Liefert den Dateinamen oder null (abgebrochen/verworfen/Fehler, Meldung schon gesetzt). Der Text entsteht VOR dem Dialog (Aufrufer) — er bleibt im Speicher
  // der Seite wie bisher, verlässt sie aber erst nach der Prüfung.
  let exportDropped=false, deskExportBusy=false;
  const deskAlive=s=>!!DEK&&VAULT===s;
  async function deskSaveText(name, content, m){ const s=VAULT;
    if(deskExportBusy) return null; deskExportBusy=true;   // ein Klartext-Dialog zur Zeit, auch über CSV/TXT/PDF hinweg (die Hülle meldete sonst „busy“ als Fehler, run-11 a-9/d-7)
    try{ const tok=await DESK.saveText.pick(name); if(!tok) return null;
      if(!deskAlive(s)){ if(DEK) toast(tr('exp.dropped'),{ms:8000}); else exportDropped=true; return null; }
      const n=await DESK.saveText.write(tok, content); return deskAlive(s)?n:null; }
    catch(e){ if(deskAlive(s)){ if(m) m.textContent=exportErr(e); toast(tr('toast.failed')); } return null; }
    finally{ deskExportBusy=false; } }
  // Liefert true nur bei Erfolg in derselben offenen Sitzung — der Aufrufer hängt dann ggf. seine Warnung an (v3.11, run-11 a-5: sonst stand sie nach einer
  // Sperre bei offenem Dialog bzw. nach Abbrechen in der App). Meldungen nur bei offener Sitzung (run-11 a-6, auch Android nach dem Teilen-Dialog).
  async function saveCsv(name, csv){
    const m=$('export-msg'), s=VAULT;
    if(isNative){
      try{ const uri=await nativeSaveAndShare(name, '﻿'+csv, 'CACHE'); if(!deskAlive(s)) return false;
        if(m) m.textContent=name+' ('+uri+')'+tr('exp.savedShareSfx'); toast(tr('toast.exported')); return true;
      }catch(e){ if(deskAlive(s)){ if(m) m.textContent=exportErr(e); toast(tr('toast.failed')); } return false; }
    } else if(DESK){   // Desktop: Speichern-Dialog (Portal), Downloads sind in der Hülle gesperrt. BOM für Excel setzt die App, nie die Hülle.
      const n=await deskSaveText(name, '﻿'+csv, m); if(n){ if(m) m.textContent=n+tr('exp.savedDesk'); toast(tr('toast.exported')); return true; } return false;
    } else { downloadFile(name, csv); toast(tr('toast.exported')); return true; }
  }
  // Backup (v3.11, Release-Audit run-11 c-1/d-1): Die Exportdatei entsteht aus einer GESTEMPELTEN KOPIE des Tresors (der Stempel wandert mit in die Datei —
  // anders als Alien Pass), im Tresor gespeichert wird er aber erst NACH dem Erfolg. Bis v3.10.1 stand er schon vor dem Dialog in der Datei und wurde bei
  // Abbruch oder Fehler zurückgenommen — nach einer Sperre im Dialog ging das nicht mehr, und die Backup-Erinnerung verschwand ohne Datei (auch nach Absturz).
  // Gelingt das Speichern erst nach einer Sperre, holt enterApp() den Stempel nach (`backupLate`, nur im RAM; endet die App vorher, fehlt er — die sichere
  // Richtung: eine Mahnung zu viel). Ein Fehler nach der Sperre wird beim Entsperren genannt. `wipeLocal` verwirft den Nachtrag.
  let backupLate=null;
  const vaultSid=()=>KDF&&KDF.salt?bufToB64(KDF.salt):'';   // Kennung des Tresors für den Nachtrag: Salz der Datei (run-11 n-1)
  function applyBackupStamp(u){ VAULT.lastBackup=u.day; VAULT.lastBackupCount=u.count; delete VAULT.needsFreshBackup; }   // Backup im neuen Format liegt vor
  // Nachtrag nur für DENSELBEN Tresor und nie über einen gleich alten oder neueren Stempel (run-11 n-1: sonst bekam ein nach dem Löschen neu eingerichteter
  // Tresor den Stempel des alten, und ein später Nachtrag überschrieb ein inzwischen echt gemachtes Backup)
  function lateStamp(u){ if(!VAULT||u.sid!==vaultSid()||(VAULT.lastBackup&&VAULT.lastBackup>=u.day)) return; applyBackupStamp(u); persist().catch(()=>{}); renderDash(); }
  function runBackupLate(){ const u=backupLate; backupLate=null; if(!u||!VAULT) return;
    if(u.err){ if(u.sid===vaultSid()) toast((LANG==='en'?'Backup failed: ':'Backup fehlgeschlagen: ')+u.err,{ms:8000}); }
    else lateStamp(u); }
  async function exportVault(){
    if(exportVault._busy||!VAULT) return;
    const v0=VAULT, dek=DEK, kdf=KDF, wrap=WRAP; if(!dek||!kdf||!wrap) return;
    const stamp={day:todayStr(), count:VAULT.entries.length, sid:bufToB64(kdf.salt)};
    const copy=Object.assign({},VAULT,{lastBackup:stamp.day,lastBackupCount:stamp.count}); delete copy.needsFreshBackup;
    const fail=m=>(LANG==='en'?'Backup failed: ':'Backup fehlgeschlagen: ')+m;
    // gespeichert, aber die Sitzung ist nicht mehr dieselbe: schon wieder entsperrt → sofort (gleicher Tresor), sonst beim nächsten Entsperren
    const late=()=>{ if(VAULT) lateStamp(stamp); else backupLate={...stamp}; };
    // Erfolg in derselben Sitzung: Stempel in den Tresor. Fällt die Sperre in dieses persist(), holt enterApp ihn nach — keine Fehlermeldung (run-11 n-2)
    const done=async()=>{ applyBackupStamp(stamp); try{ await persist(); }catch(e){ if(e&&e.locked){ late(); return; } } if(VAULT===v0) renderDash(); };
    exportVault._busy=true;
    try{
      let raw; try{ raw=serializeFile(kdf,wrap,await encryptBody(copy,dek,kdf)); }catch(_){ return; }
      if(VAULT!==v0||DEK!==dek||KDF!==kdf||WRAP!==wrap) return;   // während des Verschlüsselns gesperrt oder Passphrase gewechselt: nichts anbieten
      const name=`sachwert-tresor-${stamp.day}.vault`;
      if(DESK){
        let n; try{ n=await DESK.saveBackup(name, raw); }
        catch(e){ const m=(e&&e.message)||String(e);
          if(VAULT!==v0){ if(VAULT){ if(stamp.sid===vaultSid()) toast(fail(m),{ms:8000}); } else backupLate={err:m,sid:stamp.sid}; return; }   // keine Meldung in die gesperrte App (a-6)
          $('export-msg').textContent=fail(m); return; }
        if(!n){ if(VAULT===v0) $('export-msg').textContent=''; return; }   // abgebrochen: kein Stempel
        if(VAULT!==v0){ late(); return; }                                    // während des Dialogs gesperrt: Stempel nachholen (c-1/d-1)
        await done(); if(VAULT===v0){ $('export-msg').textContent=tr('exp.vaultSavedDesk').replace('{n}',n); toast(tr('toast.saved')); }
        return;
      }
      if(isNative){
        let uri; try{ uri=await nativeSaveAndShare(name, raw); }
        catch(e){ if(VAULT===v0) $('export-msg').textContent=fail((e&&e.message)||e); return; }
        if(VAULT!==v0){ late(); return; }                                    // gesperrt, während der Teilen-Dialog offen war (d-3): Datei liegt
        await done(); if(VAULT===v0){ $('export-msg').textContent=tr('exp.backupSavedPre')+uri+')'+tr('exp.vaultSavedNative'); toast(tr('toast.saved')); }
      } else {
        downloadFile(name, raw, 'application/octet-stream', false);
        await done(); if(VAULT===v0) $('export-msg').textContent=tr('exp.vaultSavedWeb');
      }
    } finally { exportVault._busy=false; }
  }
  // CSV-Bulk-Import im Tresor-Eigenformat (manual_buys.csv = Käufe, manual_sales.csv = Verkäufe).
  // CSV nur im Tresor-Format (date,btc_amount,eur_amount,…). Broker-CSVs gehoeren ins Steuertool, nicht hierher.
  function importCsv(ev){
    const f=ev.target.files[0]; if(!f) return;
    if(!VAULT){ deferFile(ev); return; }   // gesperrt (Picker war offen): nur den Verweis merken, nachgeholt in enterApp() (v3.6)
    if(f.size>MAX_FILE_BYTES){ $('export-msg').textContent=tr('err.fileLarge'); ev.target.value=''; return; }   // VOR dem Lesen (Audit run-6 #1)
    const session=VAULT;   // Sitzung pinnen wie doImportVault: Sperre + neues Entsperren während des Lesens → verwerfen (run-6 #6)
    const r=new FileReader();
    r.onerror=()=>{ if(VAULT) $('export-msg').textContent=tr('msg.readErr'); ev.target.value=''; };   // geänderte/ersetzte Datei liest Chromium nicht (run-6 #2)
    r.onload=()=>{
      if(!VAULT||VAULT!==session){ ev.target.value=''; return; }   // währenddessen gesperrt → abbrechen
      try{
        const rows=parseCsv(r.result, MAX_CSV_ROWS);
        if(rows.length<2) throw new Error(tr('csv.errEmpty'));
        const dir=csvKind(rows[0]); if(!dir) throw new Error(tr('csv.errFormat'));
        let added=0,dups=0,bad=0; const newIds=[], add=[], seen=new Set(VAULT.entries.map(dupKey));   // O(n) statt findDuplicate je Zeile
        for(let n=1;n<rows.length;n++){
          const e=csvRowToEntry(dir, rows[n], cryptoId()); if(!e){ bad++; continue; }
          const k=dupKey(e); if(seen.has(k)){ dups++; continue; } seen.add(k); add.push(e);
        }
        if(VAULT.entries.length+add.length>MAX_ENTRIES) throw new Error('toomany');   // Deckel VOR dem Einfügen: nichts halb übernommen
        for(const e of add){ VAULT.entries.push(e); newIds.push(e.id); added++; }
        persist().then(()=>{ renderAll();
          $('export-msg').textContent=`${tr('csv.resultPre')} (${dir==='buy'?tr('lbl.buys'):tr('lbl.sells')}): ${added} ${tr('csv.new')}, ${dups} ${tr('csv.dupsSkipped')}${bad?`, ${bad} ${tr('csv.badRows')}`:''}.`;
          toast(added?(added+' '+(LANG==='en'?'imported':'importiert')):tr('msg.upToDate'));
        }).catch(ex=>{   // Speicherfehler: neue Zeilen aus dem RAM zurückrollen (Anzeige == Speicher, wie addEntry/delEntry)
          if(ex&&ex.locked) return;
          const del=new Set(newIds); VAULT.entries=VAULT.entries.filter(x=>!del.has(x.id)); renderAll();
        });
      }catch(e){ const m=e&&e.message; $('export-msg').textContent=tr('csv.failPre')+(m==='toomany'?tr('err.tooMany'):(m||'Format?')); }
      ev.target.value='';
    };
    r.readAsText(f);
  }
  // Preisstände aus einer importierten .vault übernehmen — Feld-Whitelist und Typprüfung wie in
  // sanitizeEntry. Ohne das ginge die Wertlinie beim Umzug auf ein neues Gerät verloren.
  function sanitizeSnaps(arr){
    if(!Array.isArray(arr)) return [];
    const num=v=>{const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)&&n>0?String(n):'';};
    const out=[];
    for(const r of arr){
      if(!r||typeof r!=='object') continue;
      if(!notFuture(r.d)) continue;                        // existierendes Datum, nicht in der Zukunft
      const sn={d:r.d, btc:num(r.btc), gold:num(r.gold), silver:num(r.silver)};
      if(!sn.btc&&!sn.gold&&!sn.silver) continue;
      out.push(sn);
    }
    return out;
  }
  function mergeSnaps(local, incoming){
    const byDay=new Map(sanitizeSnaps(local).map(sn=>[sn.d,sn]));
    for(const sn of sanitizeSnaps(incoming)) if(!byDay.has(sn.d)) byDay.set(sn.d,sn);   // lokaler Stand gewinnt
    return Array.from(byDay.values()).sort((a,b)=>a.d.localeCompare(b.d)).slice(-PRICE_HIST_MAX);
  }
  // Einträge zusammenführen: Vereinigung über die eindeutige id (keine Daten gehen verloren)
  function mergeEntries(local, incoming){
    const byId=new Map(local.map(e=>[e.id,e]));
    let added=0;
    for(const raw of (incoming||[])){ const e=sanitizeEntry(raw); if(e&&!byId.has(e.id)){ byId.set(e.id,e); added++; } }
    return {entries:Array.from(byId.values()), added};
  }
  let pendingImportBlob=null;   // Text der gewählten .vault wartet auf Passphrase-Eingabe (der Systemdialog „prompt“ geht in der App-WebView nicht)
  function importVault(ev){
    const f=ev.target.files[0];
    if(f&&!VAULT){ deferFile(ev); return; }   // gesperrt (Picker war offen): nur den Verweis merken, nachgeholt in enterApp() (v3.6)
    ev.target.value='';            // erlaubt erneute Auswahl derselben Datei
    if(!f)return;
    if(f.size>MAX_FILE_BYTES){ $('export-msg').textContent=tr('err.fileLarge'); return; }   // VOR dem Lesen; parseFile prüft sonst erst nach 20 MB (run-6 #1)
    const r=new FileReader();
    r.onerror=()=>{ if(VAULT) $('export-msg').textContent=tr('msg.readErr'); };   // geänderte/ersetzte Datei (Syncthing) → Meldung statt Stille (run-6 #2)
    r.onload=()=>{
      if(!VAULT) return;           // währenddessen gesperrt → abbrechen (clearRendered hat pendingImportBlob geräumt)
      try{
        const text=String(r.result);
        // AISV2 streng prüfen (Grenzen VOR jeder KDF-Arbeit); Alt-Backups bewusst locker (ct+salt), damit frühe Dateien nicht an einem Magic scheitern
        try{ parseFile(text); }
        catch(e){ if(e&&e.message!=='format'){ $('export-msg').textContent=fileErrMsg(e); return; }
          const blob=JSON.parse(text); if(!blob||!blob.ct||!blob.salt) throw 0; }
        pendingImportBlob=text;
        $('import-pass').value='';
        show('import-pass-box');
        $('export-msg').textContent='';
        $('import-pass').focus();
      }catch(e){$('export-msg').textContent=tr('msg.notValidVault');}
    };
    r.readAsText(f);
  }
  function cancelImport(){ pendingImportBlob=null; hide('import-pass-box'); $('import-pass').value=''; }
  async function doImportVault(_, btnEl){
    if(!pendingImportBlob)return;
    const btn=btnEl||null; const orig=btn&&btn.textContent;
    const pass=$('import-pass').value;
    if(!pass){$('export-msg').textContent=tr('msg.enterPass');return;}
    if(btn){btn.disabled=true;btn.textContent=tr('busy.decrypting');}
    const session=VAULT;                   // Import gehört zu DIESER Sitzung (Audit run-4, Hinweis 4)
    try{
      if(!await argonCheck()){ $('export-msg').textContent=tr('err.noArgon2'); return; }
      const v=(await openVaultText(pendingImportBlob, pass)).vault;   // entschlüsselt = Passphrase korrekt (AISV2 oder Alt-Format)
      if(!VAULT||VAULT!==session) return;  // während der Ableitung gesperrt (auch: gesperrt und neu entsperrt)
      // Zusammenführen statt ersetzen — deine lokale Passphrase (DEK/KDF/WRAP) bleibt unverändert
      // Zustand vor dem Zusammenfuehren merken: scheitert persist(), darf die Anzeige nicht fremde
      // Buchungen zeigen, die nie gespeichert wurden — der naechste persist() schriebe sie sonst
      // dauerhaft fest (Audit run-3, Fund B-3; gleiches Muster wie importCsv seit run-2).
      const beforeEntries=VAULT.entries, beforeSnaps=VAULT.priceHistory, beforePrices=VAULT.prices, beforeDay=VAULT.pricesDay;
      // Kurse (v3.11, Nutzer 12.10.2026): Der Verlauf übernahm Preisstände schon immer, die Kursfelder (Wert, G/V der Übersicht) nie — nach einem Backup vom
      // Handy zeigte der Verlauf am Desktop den neuen Kurs, die Übersicht den alten. Ist der neueste Preisstand des Backups von einem NEUEREN Tag als der neueste
      // lokale, kommen seine Kurse in die Felder, nur nicht-leere (ein leeres Silber im Backup löscht das lokale nicht). Ein älteres oder gleich altes Backup
      // ändert die Kurse nie (sonst Rückfall beim Wiederherstellen); Zukunftsdaten fallen schon in sanitizeSnaps weg.
      const pd=typeof VAULT.pricesDay==='string'&&notFuture(VAULT.pricesDay)?VAULT.pricesDay:'';   // Tag der letzten Kursänderung (a-4), Zukunft zählt nicht
      const localDay=sanitizeSnaps(VAULT.priceHistory).reduce((m,x)=>x.d>m?x.d:m,pd);
      let top=sanitizeSnaps(v.priceHistory).reduce((m,x)=>!m||x.d>m.d?x:m,null);
      // Backup-Seite von a-4 (run-11 d-4): trägt das Backup einen neueren Tag der letzten Kursänderung als seinen neuesten Preisstand (Kurs getippt, Sperre in der
      // Entprellung), gelten seine Kursfelder mit diesem Tag — bereinigt wie ein Preisstand (sanitizeSnaps: gültiger Tag, nicht in der Zukunft, Zahlen > 0)
      const vp=v.prices&&typeof v.pricesDay==='string'?sanitizeSnaps([{d:v.pricesDay,btc:v.prices.btc,gold:v.prices.gold,silver:v.prices.silver}])[0]:null;
      // gleicher Tag: die Kursfelder sind neuer als der Preisstand (n-3); leere Felder ergänzt der neueste Preisstand des Backups
      if(vp&&(!top||vp.d>=top.d)) top={d:vp.d, btc:vp.btc||(top?top.btc:''), gold:vp.gold||(top?top.gold:''), silver:vp.silver||(top?top.silver:'')};
      const takePrices=!!top&&top.d>localDay;
      const {entries, added}=mergeEntries(VAULT.entries, v.entries);
      VAULT.entries=entries;
      VAULT.priceHistory=mergeSnaps(VAULT.priceHistory, v.priceHistory);
      if(takePrices){ const p={btc:'',gold:'',silver:'',...(VAULT.prices||{})}; ['btc','gold','silver'].forEach(k=>{ if(top[k]) p[k]=top[k]; }); VAULT.prices=p; markPricesDay(top.d); }
      // Die Aegis-Hürde (VAULT.totp) fasst der Import NIE an (seit v3.4, Muster Alien Pass): Sie gilt nur auf diesem Gerät.
      // Bis v3.3 konnte ein Backup sie nach Rückfrage mitbringen — wer den Aegis-Eintrag nicht mehr hatte, sperrte sich damit
      // beim Wiederherstellen selbst aus. Jetzt bleibt ein Backup immer der Notausgang: neu einrichten, importieren, ohne Code.
      try{ await persist(); }
      catch(ex){
        if(ex&&ex.locked) return;   // inzwischen gesperrt: keine Meldung in die gesperrte App (run-11 a-6)
        VAULT.entries=beforeEntries; VAULT.priceHistory=beforeSnaps; VAULT.prices=beforePrices; if(beforeDay===undefined) delete VAULT.pricesDay; else VAULT.pricesDay=beforeDay; renderAll(); renderDash();
        $('export-msg').textContent=tr('msg.importSaveFailed');
        return;
      }
      pendingImportBlob=null; hide('import-pass-box'); $('import-pass').value='';
      $('export-msg').textContent=`${tr('msg.merged')}: ${added} ${tr('msg.entriesNew')} (${tr('msg.total')} ${VAULT.entries.length}). ${tr('msg.passKept')}`+(takePrices?' '+tr('msg.pricesTaken').replace('{d}',top.d):'');
      if(takePrices) dropPriceBad();   // zurückgewiesener Kurstext darf die übernommenen Kurse nicht verdecken (renderDash überspringt priceBad-Felder)
      renderAll();renderDash();toast(added?(added+' '+tr('msg.entriesNew')):takePrices?tr('msg.pricesTaken').replace('{d}',top.d):tr('msg.upToDate'));
    }catch(e){ if(!(e&&e.locked)&&VAULT===session) $('export-msg').textContent=openErrMsg(e,'msg.importBad'); }
    finally{ if(btn){btn.disabled=false;btn.textContent=orig;} }
  }

  /* ---------- TOTP setup ---------- */
  let pendingSecret=null;
  function totpStart(){
    const bytes=crypto.getRandomValues(new Uint8Array(20));
    pendingSecret=base32Encode(bytes);
    App._otpauth=`otpauth://totp/Sachwert-Tresor:Alien%20Investor?secret=${pendingSecret}&issuer=Sachwert-Tresor&algorithm=SHA1&digits=6&period=30`;
    $('totp-secret').textContent=pendingSecret;
    drawQR($('totp-qr'), App._otpauth);
    hide('totp-off');show('totp-setup');hide('totp-on');
    $('totp-verify').value='';err('totp-setup-err');
  }
  function drawQR(canvas, text){
    if(typeof qrMatrix!=='function'){canvas.style.display='none';return;}
    let m; try{ m=qrMatrix(text); }catch(e){ canvas.style.display='none'; return; }
    canvas.style.display='';
    const quiet=4, n=m.size, scale=8, dim=(n+quiet*2)*scale;
    canvas.width=dim; canvas.height=dim;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,dim,dim);
    ctx.fillStyle='#000';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(m.modules[r][c])ctx.fillRect((c+quiet)*scale,(r+quiet)*scale,scale,scale);
  }
  function saveQR(){
    if(DESK) return toast(tr('toast.qrDesk'));   // Desktop: Knopf ausgeblendet, Downloads gesperrt — die PNG wäre eine bleibende Klartextdatei mit dem TOTP-Geheimnis
    const c=$('totp-qr');
    if(!c||c.style.display==='none'||!c.width)return toast(tr('toast.noQr'));
    // Als Datei speichern (zuverlässig auch auf GrapheneOS) -> in Aegis aus Galerie/Bild importieren
    c.toBlob(async blob=>{
      const fname='sachwert-tresor-2fa-qr.png';
      if(isNative){
        try{ const b64=await blobToBase64(blob);
          const FS=CAP.Plugins&&CAP.Plugins.Filesystem;
          const w=await FS.writeFile({path:fname,data:b64,directory:'CACHE',recursive:true});
          const SH=CAP.Plugins&&CAP.Plugins.Share; if(SH) await SH.share({title:fname,url:w.uri});
          toast(tr('toast.qrSaved'));
        }catch(e){ toast(tr('toast.qrSaveFail')); }
      } else {
        const url=URL.createObjectURL(blob);const a=document.createElement('a');
        a.href=url;a.download=fname;a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        toast(tr('toast.qrSaved'));
      }
    },'image/png');
  }
  function copyQR(){
    if(DESK) return toast(tr('toast.qrDesk'));   // Desktop: navigator.clipboard ist ohne Berechtigung tot; Bild-Kopie läuft nicht über die Brücke
    const c=$('totp-qr');
    if(!c||c.style.display==='none'||!c.width)return toast(tr('toast.noQr'));
    if(!(navigator.clipboard && window.ClipboardItem))return toast(tr('toast.clipUnavail'));
    c.toBlob(blob=>navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
      .then(()=>toast(tr('toast.qrCopied'))).catch(()=>toast(tr('toast.copyFail'))),'image/png');
  }
  async function totpConfirm(){
    err('totp-setup-err');
    const code=$('totp-verify').value.trim();
    if(!await totpValid(pendingSecret,code))return err('totp-setup-err',tr('err.totpSetupBad'));
    VAULT.totp={enabled:true,secret:pendingSecret};
    await persist();pendingSecret=null;renderSettings();toast(tr('toast.totpOn'));
  }
  function totpCancel(){pendingSecret=null;renderSettings();/(?:)/.exec('');}   // RegExp-Statics leeren (Aegis-Schlüssel aus base32Decode) — vorsorglich (v3.11, Pass run-12 a-3)
  async function totpDisable(){ if(!VAULT||!VAULT.totp||!(await ask(tr('confirm.totpDisable'),{ok:'dlg.disable',danger:true}))) return; if(!VAULT||!VAULT.totp) return;
    const before=VAULT.totp; VAULT.totp=null; try{ await persist(); }catch(e){ if(!(e&&e.locked)&&VAULT) VAULT.totp=before; return; } renderSettings(); toast(tr('toast.totpOff')); }
  /* ---------- Fingerabdruck-Entsperren (nur Android-App, seit v3.0 — Port aus Alien Pass v1.2 inkl. Audit run-3) ----------
     Der DEK wird zusätzlich unter einem 32-Byte-Zufallsschlüssel verpackt (Rolle 'bio', Blob in localStorage, nie in der .vault).
     Den Zufallsschlüssel verwahrt der Android-Keystore, gebunden an einen starken Fingerabdruck (Freigabe pro Nutzung; ein neu
     eingerichteter Fingerabdruck macht ihn ungültig). Nach einem Neustart verweigert das Plugin den Keystore-Teil: Passphrase-Pflicht,
     danach wird der Slot mit frischem Zufall neu bewaffnet. Ehrlich: Regel im Code, keine kryptografische Garantie — siehe Hilfe.
     Invarianten: BIO-INVARIANTEN.md. Fingerabdruck-Fehlversuche zählen NICHT in die Passphrase-Bremse (Android sperrt selbst). */
  const BIO = (isNative && CAP.Plugins && CAP.Plugins.Biometric) ? CAP.Plugins.Biometric : null;   // Plugin aus patch-hardening.mjs; Web: kein Slot
  const BIO_KEY='ai-sachwert-bio', BIO_REARM_KEY='ai-sachwert-bio-rearm', BIO_HOLD_KEY='ai-sachwert-bio-hold';   // Marker (keine Geheimnisse)
  // bioKeep (v3.2) ist NUR Anzeige: die Wahrheit steht im Slot des Plugins und hängt in dessen GCM-AAD (boot+"|keep"). Geändert wird sie
  // ausschließlich durch Deaktivieren + neu Aktivieren — hier wird sie aus status()/enroll() übernommen, nie gesetzt.
  let bioArmed=false, bioNeedsRearm=false, bioRearmDek=null, bioGen=0, bioAuto=true, bioKeep=false, bioMismatch=false, bioInval=false;   // bioInval: letzte Antwort des Plugins war 'invalidated' (nur RAM, run-13 R2b-1); bioMismatch: Knopf nur wegen wrapMismatch aus (Z2, v3.12)
  function bioBlob(){ try{ return parseBioBlob(localStorage.getItem(BIO_KEY)); }catch(_){ return null; } }
  // Alten Blob (ohne `k`) an den KDF-Kopf binden, sobald ein Auspacken den Kopf bestätigt hat — keep-Slots würden sonst nie neu bewaffnet (Notes a3-1)
  function bioAddK(kdf, w){ try{ const raw=localStorage.getItem(BIO_KEY), o=JSON.parse(raw); if(!o||o.k!=null||o.w!==w||!parseBioBlob(raw)) return;
      o.k=dec.decode(aad(kdf,'wrap')); const s=JSON.stringify(o); if(parseBioBlob(s)) localStorage.setItem(BIO_KEY,s); }catch(_){} }
  function bioMarker(){ try{ return localStorage.getItem(BIO_REARM_KEY)==='1'; }catch(_){ return false; } }
  function setBioMarker(on){ try{ if(on) localStorage.setItem(BIO_REARM_KEY,'1'); else localStorage.removeItem(BIO_REARM_KEY); }catch(_){} }
  // Riegel: „Jetzt sperren“ = bewusst gesperrt → beim nächsten Start nur die Passphrase (kein Knopf, kein Prompt); Schlüsselmaterial bleibt,
  // nach der Passphrase gilt der Fingerabdruck ohne Neu-Aktivierung wieder. Überlebt App-Neustart (localStorage).
  function bioHold(){ try{ return localStorage.getItem(BIO_HOLD_KEY)==='1'; }catch(_){ return false; } }
  function setBioHold(on){ try{ if(on) localStorage.setItem(BIO_HOLD_KEY,'1'); else localStorage.removeItem(BIO_HOLD_KEY); }catch(_){} }
  function bioMsg(t){ const n=$('bio-msg'); if(!n) return; n.textContent=t||''; n.classList.toggle('hidden',!t); }
  // Warnung „neuer Fingerabdruck im System“ (Audit run-5 #1): bleibt stehen, bis der Nutzer sie liest oder bewusst neu aktiviert —
  // ein Toast (2,2 s) ging beim Aufbau der Übersicht unter (Gerätetest 19.09.2026). Nur ein Marker, nichts Geheimes.
  const BIO_ALERT_KEY='ai-sachwert-bio-alert';
  function bioAlert(){ try{ return localStorage.getItem(BIO_ALERT_KEY)==='1'; }catch(_){ return false; } }
  let bioAlertSeq=0;   // zählt jedes Setzen der Warnung: bioArm erkennt damit eine Warnung, die WÄHREND seines Dialogs neu entstand
  function setBioAlert(on){ if(on) bioAlertSeq++; try{ if(on) localStorage.setItem(BIO_ALERT_KEY,'1'); else localStorage.removeItem(BIO_ALERT_KEY); }catch(_){} if(VAULT){ renderDash(); renderSettings(); } }
  // „Gelesen“: erst jetzt verwirft das Plugin seinen Nachweis (ungültige Kanarie samt Merker) — bis dahin meldet status() den neuen Finger bei jedem Start erneut
  // (v3.13, Audit run-13 b-1). Nie bei lebendem Slot: forget() löscht auch ihn.
  function bioAlertOk(){ setBioAlert(false); if(BIO&&!bioPresent()&&!bioArm._busy){ bioInval=false; try{ BIO.forget().catch(()=>{}); }catch(_){} } }
  function bioAlertHtml(){ return bioAlert() ? '<div class="warn sym-warn" id="bio-alert-dash" style="grid-column:1/-1">'+escapeHtml(tr('bio.alert'))+'<br><button class="btn ghost sm" style="margin-top:8px" data-action="bioAlertOk">'+escapeHtml(tr('bio.alertOk'))+'</button></div>' : ''; }
  function renderBioGate(){ const b=$('bio-btn'); if(b){ b.classList.toggle('hidden',!bioArmed||bioHold()); b.disabled=!!doUnlock._busy; } }   // Riegel: Knopf verborgen
  // Slot verwerfen: JS-Blob + Marker immer, Keystore-Teil auf Wunsch (bei ungültigem Schlüssel hat das Plugin ihn schon selbst gelöscht).
  // bioGen++ lässt laufende enroll/unlock-Vorgänge verfallen. native=true → disable() = NUR der Slot, die Kanarie bleibt (v3.13: sonst fiele ein neuer Finger, der
  // nach dem Deaktivieren registriert wird, beim nächsten Aktivieren nicht auf); all=true → forget() = Slot, Kanarie und ihr Merker — nur beim Löschen des Tresors
  // und bei der Einrichtung ohne Tresor (vollständiger Neuanfang). Der Passphrase-Wechsel behält die Kanarie.
  function bioDrop(native, all){ bioClear(); bioGen++; if(native&&BIO){ try{ (all?BIO.forget():BIO.disable()).catch(()=>{}); }catch(_){} } renderBioGate(); }
  // nur die JS-Seite verwerfen, OHNE die Generation zu erhöhen: bioProbe, doBio und verspätete Antworten dürfen eine laufende Passphrase-Ableitung nicht still
  // verwerfen (v3.13, wie Alien Pass v1.25 — bioGen++ ließ doUnlock das richtige Ergebnis ohne Meldung fallen)
  function bioClear(){ try{ localStorage.removeItem(BIO_KEY); }catch(_){} setBioMarker(false); setBioHold(false); bioArmed=false; bioNeedsRearm=false; bioRearmDek=null; bioKeep=false; bioMismatch=false; renderBioGate(); }
  function bioDisableNative(){ if(BIO){ try{ BIO.disable().catch(()=>{}); }catch(_){} } }   // nativer Slot weg, ebenfalls ohne bioGen++
  // „vorhanden“ = bewaffnet ODER JS-Blob ODER Neu-Einrichtungs-Marker (v3.13): die Karte zeigt nie „aus“ ohne Deaktivieren-Knopf, solange ein Slot den nächsten
  // Sperrbildschirm öffnen könnte (Sensor kurz nicht verfügbar, offene Neu-Einrichtung). Ein Blob, der nicht zur offenen Datei passt (wrapMismatch), öffnet nie und zählt nicht.
  function bioPresent(){ if(bioArmed||bioMarker()) return true; const bb=bioBlob(); return !!bb&&(!WRAP||bioWrapOk(bb,WRAP,KDF)); }
  // Sperrbildschirm: nativen Zustand abgleichen. auto = Prompt sofort zeigen (nicht nach manuellem Sperren, nie im Hintergrund)
  async function bioProbe(auto){
    bioArmed=false; renderBioGate();
    if(!BIO){ if(bioBlob()||bioMarker()) bioDrop(false); return; }                     // Web-Build: kein Slot, Reste wegräumen
    const gen=bioGen, blob=bioBlob(), marker=bioMarker(); let braw=null; try{ braw=localStorage.getItem(BIO_KEY); }catch(_){}
    let st; try{ st=await BIO.status(); }catch(_){ st={enabled:false,reason:'error'}; }
    const reason=st&&st.reason;
    // Neue Registrierung im System schlägt Neustart (Audit run-5 #1): das Plugin prüft den Kanarien-Schlüssel VOR der Boot-Kennung.
    // Kein automatisches Neu-Bewaffnen — der Nutzer aktiviert bewusst neu (und sieht, dass sich etwas geändert hat).
    // VOR dem Generations-Riegel (v3.13): das Plugin hat den Slot schon gelöscht; die Warnung soll sofort kommen, auch wenn die Passphrase schneller war,
    // und nicht erst beim nächsten Start (die ungültige Kanarie meldet sich bis zur Bestätigung weiter). Den Blob nur verwerfen, wenn er noch der abgefragte ist; bioClear statt bioDrop, siehe dort.
    if(reason==='invalidated'){ try{ if(localStorage.getItem(BIO_KEY)===braw||gen===bioGen) bioClear(); }catch(_){} bioInval=true; setBioAlert(true); if(gen===bioGen&&!DEK&&!pendingUnlock) bioMsg(tr('bio.reset')); return; }
    if(gen!==bioGen) return;
    if(st&&st.enabled) bioKeep=!!st.keep;   // nur Anzeige (v3.2): gilt der Slot über einen Neustart hinaus? Auch aus einer Antwort nach der Passphrase (run-13 b-9)
    // verspätetes 'reboot' bei offener Sitzung DERSELBEN Generation: nativ ist der Slot weg — Marker setzen, damit die nächste Passphrase neu einrichtet. Nach einer
    // Sperre oder „Tresor löschen“ ist die Generation eine andere (sonst richtete der Marker für den neuen Tresor ungefragt ein).
    if(DEK||pendingUnlock){ if(reason==='reboot'){ try{ localStorage.removeItem(BIO_KEY); }catch(_){} setBioMarker(true); if(VAULT) renderSettings(); } return; }
    if(reason==='reboot'||(!blob&&marker&&reason==='none')){                             // Neustart: nativ ist der Slot schon weg; JS-Blob verwerfen, Marker + Kanarie bleiben
      if(blob||reason==='reboot') bioClear(); setBioMarker(true); bioNeedsRearm=true; bioMsg(tr('bio.afterReboot')); return; }   // nativ hat status() den Slot schon gelöscht; die Kanarie muss den Neustart überleben (run-5 #1)
    if(!blob){ if(marker&&(reason==='unavailable'||reason==='error')){ bioNeedsRearm=true; bioMsg(tr('bio.afterReboot')); return; }   // Keystore gerade gestört: vorgemerkt lassen (run-13 R2b-5)
      if(st&&st.enabled){ bioDisableNative();                                    // Keystore-Rest ohne JS-Blob: aufräumen
        // Marker noch da = eine Neu-Einrichtung ohne gespeicherten Blob: vorgemerkt lassen (run-13 b-3)
        if(marker){ bioNeedsRearm=true; setBioHold(false); bioMsg(tr('bio.afterReboot')); return; } }
      setBioMarker(false); setBioHold(false); return; }
    if(st&&st.enabled&&bioHold()){ bioArmed=true; bioNeedsRearm=false; setBioMarker(false); renderBioGate(); bioMsg(tr('bio.held')); return; }   // Riegel: Slot gilt, aber kein Knopf, kein Prompt
    if(st&&st.enabled){ bioArmed=true; bioNeedsRearm=false; setBioMarker(false); renderBioGate(); if(auto&&!document.hidden) doBio(); return; }
    if(reason==='unavailable'||reason==='error'){ bioMsg(tr('bio.naNow')); return; }     // vorübergehend (Keystore beschäftigt): Slot behalten, Passphrase
    bioClear(); bioMsg(tr('bio.gone'));                                                   // Schlüssel weg: bewusst neu aktivieren. Ein neuer Finger meldet sich immer als 'invalidated'
  }
  // Slot (neu) bewaffnen: braucht einen EXTRAHIERBAREN DEK-Handle (WebCrypto-Objekt, nie Rohbytes), der danach fallen gelassen wird;
  // wrap (ct + iv) bindet den Slot an den Passphrase-Slot der Datei
  // keep (v3.2) = „Fingerabdruck auch nach Neustart“: nur beim bewussten Aktivieren wählbar (ab Werk aus), nie beim Rearm — das Plugin
  // schreibt die Wahl in den Slot und authentisiert sie in der AAD; ändern geht nur über Deaktivieren + neu Aktivieren.
  async function bioArm(dekX, kdf, wrap, rearm, keep, a0){
    // Ein Fingerabdruck-Dialog zur Zeit (v3.13): ein zweiter Aufruf ließe den ersten offen. Eine Neu-Einrichtung bleibt über den Marker vorgemerkt.
    if(bioArm._busy||doBio._busy) return false;
    bioArm._busy=true;
    // hs: beim Start schon versteckt → jede Antwort gilt als Unterbrechung. al0/as0: Stand der Warnung beim Start (beim bewussten Aktivieren schon VOR dem ersten
    // Plugin-Aufruf gemerkt, a0): der Erfolg löscht nur eine Warnung, die der Nutzer vorher gesehen hat, nie eine, die während des Dialogs entstand.
    const gen=bioGen, hs=document.hidden?-1:hideSeq, secret=rand(32), wantKeep=!!keep&&!rearm, al0=a0?a0.al:bioAlert(), as0=a0?a0.as:bioAlertSeq;
    let braw=null; try{ braw=localStorage.getItem(BIO_KEY); }catch(_){}
    try{
      // Bewusst neu aktiviert, NACHDEM der Nutzer die Warnung gesehen hat: den nativen Nachweis verwerfen, sonst lehnte enroll() weiter ab (run-13 b-1). Nur genau
      // den gemeldeten (bioInval): nach einem abgebrochenen Versuch wacht schon eine neue Kanarie, ein weiterer neuer Finger muss wieder auffallen (run-13 R2b-1)
      if(!rearm&&al0&&bioAlertSeq===as0&&bioInval&&BIO){ bioInval=false; await BIO.forget(); }
      const key=await bioKey(secret); const blob=await wrapDek(dekX, key, kdf, 'bio'); const ser=serializeBioBlob(blob, wrap.ct, wrap.iv, kdf);   // seit v3.2 mit `wi` (Alien-Pass-Audit run-8 #1), seit v3.12 mit `k`
      // Das Plugin richtet nur mit gültigem Kanarien-Schlüssel ein (rearm:true ohne Kanarie und jedes Aktivieren bei ungültiger Kanarie → 'invalidated')
      await BIO.enroll({secret:bufToB64(secret), rearm:!!rearm, keep:wantKeep, title:tr('bio.promptTitle'), subtitle:tr(rearm?'bio.promptRearm':'bio.promptEnroll'), negative:tr('btn.cancel')});
      // zwischendurch gesperrt / Passphrase gewechselt: den eben angelegten Slot nativ verwerfen. Den Marker einer Neu-Einrichtung NICHT löschen (v3.13): disable()
      // lässt die Kanarie stehen, die nächste Passphrase richtet neu ein; wer ihn inzwischen bewusst verworfen hat (bioDrop), bekommt ihn hier nicht zurück.
      if(gen!==bioGen||!VAULT){ bioDisableNative(); if(!rearm) setBioMarker(false); toast(tr('bio.aborted')); return false; }
      localStorage.setItem(BIO_KEY, ser); setBioMarker(false); bioArmed=true; bioNeedsRearm=false; bioKeep=wantKeep; if(!rearm&&al0&&bioAlertSeq===as0) setBioAlert(false); return true;   // bewusst neu aktiviert: die gesehene Warnung ist erledigt
    }catch(e){ const c=e&&e.message;
      // Antwort einer toten Sitzung (gesperrt, deaktiviert, Passphrase gewechselt, Tresor gelöscht; v3.13): NIE bioGen++ — sonst verwürfe eine gleichzeitig laufende
      // Passphrase-Ableitung ihr richtiges Ergebnis still. Das Plugin hat selbst aufgeräumt; endgültig ist nur 'invalidated' (neuer Finger): bleibende Warnung,
      // der Blob nur, wenn unverändert, und der Marker (ohne Kanarie kann die Neu-Einrichtung nicht mehr gelingen). Sonst gilt, was die Gegenseite gesetzt hat.
      if(gen!==bioGen||!VAULT){ if(c==='invalidated'){ try{ if(localStorage.getItem(BIO_KEY)===braw) localStorage.removeItem(BIO_KEY); }catch(_){} setBioMarker(false); bioNeedsRearm=false; bioInval=true; setBioAlert(true); } return false; }
      // Keystore vorübergehend nicht bereit ('unavailable', Kurz-Review C), Sensor nach Fehlversuchen gesperrt ('lockout') ODER unterbrochen ('interrupted': Ausschalttaste,
      // Home, Zeitablauf; 'cancel' bei versteckter App als zweite Schicht; v3.13, run-13 b-4/b-5) ODER nicht bereit ('sensor', R2b-3): Neu-Einrichtung beim nächsten Entsperren erneut versuchen —
      // Kanarie und Marker bleiben. Nur der Knopf „Abbrechen“ bei sichtbarer App schaltet ab; 'error' kann dauerhaft sein und schaltet
      // mit Hinweis ab statt bei jedem Entsperren erneut zu scheitern (die Kanarie bleibt auch dann).
      const interrupted=c==='interrupted'||(c==='cancel'&&(hideSeq!==hs||document.hidden));
      if(rearm&&(c==='unavailable'||c==='lockout'||c==='sensor'||interrupted)){ bioArmed=false; setBioMarker(true); bioNeedsRearm=true; toast(tr(interrupted?'bio.pending':c==='lockout'?'bio.lockout':'bio.naNow'),interrupted?{ms:5000}:undefined); return false; }
      bioClear(); bioDisableNative(); if(c==='invalidated'){ bioInval=true; setBioAlert(true); }
      toast(tr(c==='invalidated'?(rearm?'bio.rearmRefused':'bio.enableRefused'):(c==='cancel'||interrupted)?'bio.cancelled':c==='lockout'?'bio.lockout':c==='sensor'?'bio.naNow':'bio.failed'), c==='invalidated'?{ms:8000}:undefined); return false; }
    finally{ secret.fill(0); bioArm._busy=false; }
  }
  // Sperrbildschirm: Fingerabdruck → Keystore gibt den Zufallsschlüssel heraus → DEK auspacken → gleicher Abschluss wie die Passphrase
  // (afterGate: Aegis-Hürde bleibt davor). Die Passphrase-Bremse blockiert den Fingerabdruck nicht und zählt ihn nicht.
  async function doBio(){
    if(doBio._busy||bioArm._busy||doUnlock._busy||openSession._busy||!BIO||!bioArmed||bioHold()||DEK||pendingUnlock) return; err('lock-err');   // Riegel: Passphrase-Pflicht
    let raw; try{ raw=vaultGet(); }catch(_){ return err('lock-err', tr('err.storeRead')); }   // (am Desktop unerreichbar: BIO ist dort null)
    if(!raw) return boot();
    let f; try{ f=parseFile(raw); }catch(e){ return err('lock-err',fileErrMsg(e)); }
    const blob=bioBlob(); if(!blob){ bioClear(); bioDisableNative(); return; }   // ohne Generationswechsel wie der catch unten
    if(!bioWrapOk(blob,f.wrap,f.kdf)){ bioArmed=false; bioMismatch=true; renderBioGate(); return bioMsg(tr('bio.wrapMismatch')); }   // fremder/veränderter Passphrase-Slot (ct ODER iv): nie übernehmen, Blob behalten (Backup-Restore heilt)
    const gen=bioGen; doBio._busy=true; let secret=null, h0=null, braw=null; try{ braw=localStorage.getItem(BIO_KEY); }catch(_){}
    try{
      const r=await BIO.unlock({title:tr('bio.promptTitle'), subtitle:tr('bio.promptUnlock'), negative:tr('bio.usePass')});
      h0=awayMark();                                                      // Wegzeit erst ab dem Fingerabdruck: ein lange offener Dialog ist kein Grund zu sperren (v3.13)
      secret=b64Bytes(r&&r.secret); /(?:)/.exec('');   // b64Bytes prüft per Regex: das Keystore-Geheimnis stand sonst in RegExp.input (v3.12, Pass run-13 b-1 / Notes)
      if(!secret||secret.length!==32) throw new Error('invalid');
      const key=await bioKey(secret); secret.fill(0);
      const dek=await unwrapDek(blob, key, f.kdf, false, 'bio');
      if(!blob.k) bioAddK(f.kdf, blob.w);                                   // bio-AAD hat den Kopf bestätigt (v3.12)
      let v; try{ v=await decryptBody(f.body, dek, f.kdf); }catch(_){ throw new Error('body'); }   // Slot hat ausgepackt: Datei verändert, Slot bleibt (v3.12, Notes a-1)
      checkVault(v);
      if(gen!==bioGen||DEK||pendingUnlock) return;                        // zwischendurch gesperrt oder anders entsperrt
      pendingUnlock={legacy:false, vault:v, dek, kdf:f.kdf, wrap:f.wrap};
    }catch(e){
      const c=e&&e.message;
      // verspätet (gesperrt, Passphrase gewechselt): nur verwerfen, was nativ nichts ändert. invalidated/tampered hat das Plugin schon verarbeitet — die Warnung gilt auch jetzt (v3.13)
      if(gen!==bioGen){ if(c==='invalidated'||c==='tampered'){ try{ if(localStorage.getItem(BIO_KEY)===braw) localStorage.removeItem(BIO_KEY); }catch(_){} if(c==='invalidated') bioInval=true; setBioAlert(true); } return; }
      if(c==='cancel'||c==='interrupted') return; if(c==='lockout') return err('lock-err',tr('bio.lockout'));
      if(c==='body'||c==='newer') return err('lock-err',fileErrMsg(e));    // Inhalt verändert bzw. neuere App-Version: kein Slot-Verlust, kein Fehlversuch (v3.12)
      // Ab hier OHNE Generationswechsel aufräumen (v3.13, wie Alien Pass v1.25): bioDrop() ließe eine gleichzeitig laufende Passphrase-Ableitung ihr richtiges Ergebnis still verwerfen
      if(c==='reboot'){ bioClear(); setBioMarker(true); bioNeedsRearm=true; return bioMsg(tr('bio.afterReboot')); }   // Slot hat unlock() selbst gelöscht, Kanarie bleiben lassen
      // 'error'/'sensor' = Fehler bzw. Sensor nicht bereit im Dialog: unlock() lässt den Slot nativ stehen → hier auch nichts löschen (Rückmeldung aus Alien Pass v1.6.1, N1)
      if(c==='error'||c==='sensor'){ err('lock-err',tr('bio.naNow')); return; }
      // 'tampered' = GCM-Tag der Slot-Datei falsch (boot/keep im Klartext verändert): nie „vorübergehend“ — JS-Blob weg, bleibende Warnung,
      // Keystore-Teil bleibt bis zum nächsten bioProbe (dort räumt „enabled ohne Blob“ auf; kein Wipe HIER: das gäbe eine Lösch-Primitive
      // im Fehlerpfad, N1; Alien-Pass-Audit run-8 #16). Die Warnung bleibt unabhängig davon stehen.
      if(c==='tampered'){ bioClear(); setBioAlert(true); return bioMsg(tr('bio.tampered')); }
      if(c==='invalidated'){ bioInval=true; setBioAlert(true); }                            // neuer Finger während die App gesperrt im Hintergrund lag: bleibende Warnung (Kurz-Review A)
      bioClear(); if(c!=='invalidated'&&c!=='none') bioDisableNative(); return bioMsg(tr(c==='invalidated'?'bio.reset':'bio.gone'));   // ungültiger Schlüssel, alter/fremder Blob, Manipulation
    }finally{ doBio._busy=false; if(secret) secret.fill(0); /(?:)/.exec(''); }
    if(h0&&awayTooLong(h0)){ lock(); toast(tr('toast.autolocked')); return; }   // während des Auspackens zu lange weg: gleich wieder sperren (v3.13)
    afterGate();
  }
  // Einstellungen: aktivieren (Passphrase bestätigen → extrahierbarer DEK-Handle nur für das Verpacken) / deaktivieren
  async function bioEnable(){
    if(bioEnable._busy||!VAULT||!BIO) return; err('bio-err');
    if(changePass._busy) return err('bio-err',tr('bio.busy'));
    const btn=$('bio-btn-on'), orig=btn.textContent; bioEnable._busy=true; btn.disabled=true; btn.textContent=tr('busy.checking');   // Guard VOR dem ersten await
    const a0={al:bioAlert(), as:bioAlertSeq};                              // Warnstand VOR dem ersten Plugin-Aufruf (v3.13): available() kann schon hinter einem hängenden status() warten
    try{
      let av; try{ av=await BIO.available(); }catch(_){ av={ok:false,reason:'error'}; }
      if(!av||!av.ok) return err('bio-err',tr(av&&av.reason==='noneEnrolled'?'bio.naEnrolled':(av&&(av.reason==='noHardware'||av.reason==='noStrong'))?'bio.naHardware':'bio.naNow'));
      const pass=$('bio-pass').value; if(!pass) return err('bio-err',tr('err.passEmpty'));   // leer: eigene Meldung, keine Ableitung (v3.13)
      let dekX; try{ const kek=await deriveKek(passBytes(pass), KDF); dekX=await unwrapDek(WRAP, kek, KDF, true); }catch(e){ return err('bio-err',openErrMsg(e,'err.cpWrong')); }
      if(!VAULT||!DEK) return; $('bio-pass').value='';
      const keep=!!($('bio-keep')&&$('bio-keep').checked);   // Wahl gilt nur für DIESE Aktivierung; danach wieder ab Werk aus
      if(bioArm._busy||doBio._busy) return err('bio-err',tr('bio.busy'));   // noch ein Dialog offen: nicht still enden (run-13 b-12)
      if(await bioArm(dekX, KDF, WRAP, false, keep, a0)){ toast(tr('bio.on')); const k=$('bio-keep'); if(k) k.checked=false; }
    }finally{ bioEnable._busy=false; btn.disabled=false; btn.textContent=orig; $('bio-pass').value=''; maskInputs(); if(VAULT) renderSettings(); }
  }
  // bioPresent statt bioArmed (v3.13): auch ein Slot, den status() gerade nicht bestätigen konnte, bzw. eine offene Neu-Einrichtung lässt sich abschalten
  async function bioDisable(){ if(!VAULT||!bioPresent()||!(await ask(tr('confirm.bioDisable'),{ok:'dlg.disable',danger:true}))) return; if(!VAULT||!bioPresent()) return; bioDrop(true); toast(tr('bio.off')); renderSettings(); }

  function renderSettings(){
    const on=VAULT.totp&&VAULT.totp.enabled;
    $('totp-off').classList.toggle('hidden',on);$('totp-on').classList.toggle('hidden',!on);hide('totp-setup');
    const soft=document.documentElement.getAttribute('data-theme')==='soft';
    $('th-dark').classList.toggle('on',!soft);$('th-soft').classList.toggle('on',soft);
    $('set-autolock').value=String(VAULT.autolock==null?5:VAULT.autolock); syncCombo('set-autolock');
    const bc=$('bio-card'); if(bc){ bc.classList.toggle('hidden',!BIO); const bp=bioPresent(); $('bio-off').classList.toggle('hidden',bp); $('bio-on').classList.toggle('hidden',!bp);
      const ba=$('bio-alert'); if(ba){ ba.textContent=bioAlert()?tr('bio.alert'):''; ba.classList.toggle('hidden',!bioAlert()); }
      // drei fertige Texte statt eines zusammengesetzten: alle tragen data-i18n, applyI18n übersetzt sie, hier wird nur umgeschaltet (v3.2)
      const bt=$('bio-on-text'), bk=$('bio-on-text-keep'); const bv=$('bio-on-text-pending'); if(bt&&bk&&bv){ const pend=!bioArmed&&bioMarker();   // Neu-Einrichtung steht aus: kein Slot, also nicht „Aktiv“ (run-13 R2b-4)
        const bi=$('bio-on-ic'); if(bi) bi.classList.toggle('hidden',pend); bv.classList.toggle('hidden',!pend); bt.classList.toggle('hidden',pend||bioKeep); bk.classList.toggle('hidden',pend||!bioKeep); } }
    $('about-line').textContent=tr('about').replace('{v}',APP_VERSION)+(DESK?' · Linux-Desktop (Flatpak)':'');   // Versionszeile ganz unten (einheitlich mit Alien Pass)
  }

  /* ---------- change passphrase ---------- */
  async function changePass(){
    if(changePass._busy) return;
    err('cp-err');
    if(bioEnable._busy) return err('cp-err',tr('bio.busy'));        // nicht parallel zum Fingerabdruck-Aktivieren (Alien Pass Audit run-3 #5)
    const cur=$('cp-cur').value, p1=$('cp1').value, p2=$('cp2').value;
    if(!cur)return err('cp-err',tr('err.passEmpty'));   // aktuelle Passphrase leer: nicht ableiten (v3.13)
    if(p1.length<12)return err('cp-err',tr('err.cpShort'));
    if(p1!==p2)return err('cp-err',tr('err.cpMismatch'));
    const btn=$('cp-btn'), orig=btn.textContent;
    changePass._busy=true; btn.disabled=true; btn.textContent=tr('busy.changing');
    try{
      // 1) aktuelle Passphrase gegen den Slot der laufenden Sitzung prüfen (echtes Auspacken, kein Vergleich)
      const vault=VAULT, old={DEK, KDF, WRAP};
      if(!vault) return;
      try{ const kOld=await deriveKek(passBytes(cur), old.KDF); await unwrapDek(old.WRAP, kOld, old.KDF, false); }
      catch(e){ return err('cp-err',openErrMsg(e,'err.cpWrong')); }
      // 2) DEK-Rotation unter neuer Passphrase (frischer Salt, frischer DEK). Alles erst LOKAL bauen, dann DEK/KDF/WRAP
      //    in einem synchronen Schritt tauschen: ein persist() während Argon2 schriebe sonst einen gemischten Stand.
      // Parameter der geöffneten Datei nur übernehmen, wenn sie mindestens dem Standard entsprechen — eine selbstgebaute
      // Datei mit m=8192/t=1 trüge sonst schwache Parameter in jede neue Passphrase weiter (Audit run-4, Hinweis 3).
      const strong=old.KDF.m>=KDF_DEFAULT.m&&old.KDF.t>=KDF_DEFAULT.t;
      const kdf={m:strong?old.KDF.m:KDF_DEFAULT.m, t:strong?old.KDF.t:KDF_DEFAULT.t, p:strong?old.KDF.p:KDF_DEFAULT.p, salt:rand(16)};
      let wrap, dek;
      try{ const kNew=await deriveKek(passBytes(p1), kdf);
        wrap=await wrapDek(await newDek(), kNew, kdf); dek=await unwrapDek(wrap, kNew, kdf, false); }
      catch(e){ return err('cp-err',tr('err.kdfFailed')); }
      if(!DEK||VAULT!==vault) return;   // während der Ableitung gesperrt: neuen Schlüssel nicht zurück in den RAM holen
      DEK=dek; KDF=kdf; WRAP=wrap;
      try{ await persist(); }
      catch(e){ if(!(e&&e.locked)){ DEK=old.DEK; KDF=old.KDF; WRAP=old.WRAP; } return; }   // Speicher hält weiter die alte Passphrase — RAM passend zurück
      dropPre3();                        // Sicherungskopie trüge noch die alte Passphrase
      const hadBio=bioArmed||!!bioBlob()||bioMarker(); if(hadBio) bioDrop(true); bioGen++;   // neuer DEK/Salt: alter Slot passt nicht mehr; bioGen++ lässt einen laufenden enroll verfallen
      $('cp-cur').value=$('cp1').value=$('cp2').value='';
      toast(tr(hadBio?'toast.passChangedBio':'toast.passChanged')); renderSettings();
      /(?:)/.exec('');   // RegExp-Statics leeren (neue Passphrase aus passStrength) — vorsorglich wie nach dem Einrichten (v3.11, Pass run-12 a-3)
    }finally{ changePass._busy=false; btn.disabled=false; btn.textContent=orig; /(?:)/.exec(''); }   // auch in den Fehlerzweigen (v3.12, wie Pass)
  }

  /* ---------- misc ---------- */
  function theme(t){if(t==='soft'){document.documentElement.setAttribute('data-theme','soft');localStorage.setItem('alien-theme','soft');}else{document.documentElement.removeAttribute('data-theme');localStorage.setItem('alien-theme','dark');}renderSettings();}
  // Desktop: nur über die Brücke (Kopie mit KDE-Hinweis, Löschen nach CLIP_FRIST_MS, beim Sperren und Beenden) — kein Rückfall auf die Web-API, die schriebe
  // ohne Hinweis und Klipper hielte das TOTP-Geheimnis im Verlauf. Scheitert die Brücke: „Manuell kopieren“. Kommt die Kopie erst nach dem Sperren an
  // während der IPC — entsperrt abgeschickt, gesperrt angekommen), wird sie sofort wieder gelöscht. Auf dem Sperr-/Einrichtungsbildschirm selbst kopiert
  // Strg+C normal mit Frist (Release-Audit v3.7 B-1: sonst verschwand z. B. eine zum Sichern kopierte neue Passphrase still); enterApp() löscht beim Verlassen.
  // Frist schon VOR der IPC scharf (B-2): sonst konnte eine ablaufende Frist die gerade geschriebene Kopie löschen und der Toast versprach trotzdem 30 s.
  // Scheitert die Brücke, gilt der alte clipCopied-Stand wieder (R2-2: sonst schützte eine Kopie, die es nie gab, Markierungen vor dem Sofort-Löschen).
  // Grenze (bewusst): liegt gesperrt eine ECHTE Kopie in der Frist, räumen Fensterwechsel/Minimieren auch eine Markierung erst mit dieser Frist.
  function copy(text,msg){ if(DESK){ const was=!!DEK, prevCopied=clipCopied; armClip(); clipCopied=true;
      DESK.clip.write({text}).then(()=>{ if(was&&!DEK){ clearClip(); return; } armClip(); clipCopied=true; clipGateSel=false; toast(msg+tr('copy.desk30')); },()=>{ clipCopied=prevCopied; toast(tr('copy.manual')); }); return; }
    navigator.clipboard?navigator.clipboard.writeText(text).then(()=>toast(msg)):toast(tr('copy.manual'));}
  /* ---------- Desktop: Frist für Kopie und X11-Auswahl (v3.7, Fassung Alien Notes v1.7 — Regeln UI-INVARIANTEN.md „X11-Auswahl am Desktop“) ----------
     Der Tresor hat keine Einstellung „Zwischenablage leeren nach“ wie Notes: am Desktop gilt fest CLIP_FRIST_MS (Notes-Standard 30 s). clearClip() lässt die
     Hülle NUR eigene Inhalte löschen (gesalzene Hashes in main.js) — fremde Kopien/Markierungen bleiben. Ohne Hülle (Android, Browser) läuft hier nichts. */
  const CLIP_FRIST_MS=30000;
  // clipOwned: seit dem letzten Löschen hat die App kopiert oder eine Markierung gemeldet; clipCopied: darunter eine echte KOPIE (Notes R2-N1) —
  // gesperrt räumen Fensterwechsel und Minimieren bloße Markierungen sofort, eine bewusste Kopie bleibt bis zur Frist (zum Einfügen im anderen Fenster)
  // clipGateSel: die letzte Meldung kam aus einem Gate-Feld (GATE_IDS) — dann räumt auch entsperrt der Fensterwechsel (Notes v1.8 B-1). report setzt es je Meldung
  // frisch, eine Kopie auf false; clearClip setzt es bewusst NICHT zurück (Notes R2-A1: sonst nähme ein Löschen einer neueren Gate-Markierung das Flag).
  let clipTimer=null, clipOwned=false, clipCopied=false, clipGateSel=false;
  // Desktop (gesetzt im Zwischenablage-Block, nur mit DESK): reportSel meldet die aktuelle Markierung sofort an die Hülle — für Strg+A in deskKey (wie Alien Pass v1.21),
  // seit v3.12 auch in lock(), onHidden() und beim Fensterwechsel (Markierung bei gehaltener Maustaste). selReset/selForget räumen die Merker des Markierungs-Blocks.
  let reportSel=null, selReset=null, selForget=null;
  const numField=a=>!!a&&a.tagName==='INPUT'&&a.type==='number';   // Zahlenfeld: kein selectionStart, Markierung nur über getSelection() lesbar (v3.10)
  // Mausrad über einem FOKUSSIERTEN Zahlenfeld (v3.11, Audit v3.10.1 Q2, gemessen run-11 m311): Chromium zählt den Wert hoch oder runter — beim Scrollen der Seite
  // änderte sich so unbemerkt ein Betrag im Formular oder ein Kurs der Übersicht (savePrices speichert ihn sofort). Am Desktop nimmt das Rad dem Feld nur den Fokus;
  // der nächste Dreh scrollt die Seite wie gewohnt.
  if(DESK) document.addEventListener('wheel',ev=>{ const a=ev.target; if(numField(a)&&a===document.activeElement){ ev.preventDefault(); a.blur(); } },{capture:true,passive:false});
  function armClip(){ clearTimeout(clipTimer); clipOwned=true; clipTimer=setTimeout(clearClip,CLIP_FRIST_MS); }
  function clearClip(){ clearTimeout(clipTimer); clipTimer=null; clipOwned=false; clipCopied=false;
    if(DESK) try{ const p=DESK.clip.clear(); if(p&&p.catch) p.catch(()=>{}); }catch(_){} }   // die Hülle schreibt ohne Fokus — kein Vertagen wie bei der Web-API in Notes
  // X11-Auswahl: mit der Maus oder per Tastatur Markiertes landet ohne Strg+C in PRIMARY (Mittelklick fügt ein) — auch aus type=password im KLARTEXT
  // (Messung Alien Pass 23.09.2026, Electron 44, X11). Am Desktop der Hülle melden und mit der Frist mitlöschen; läuft schon eine Frist, gilt diese.
  if(DESK&&DESK.clip&&typeof DESK.clip.selected==='function'){
    // Liegt der Fokus nicht im Feld (Klick auf einen Knopf), liefert getSelection() für ein markiertes Passwortfeld dessen PUNKTE — als Meldung überschrieben
    // sie den Hash des echten Werts in PRIMARY (Alien Pass Gerätetest 03.10.2026). Chromium beschreibt diese Auswahl als LEERE Range an der Stelle des Feldes:
    // dann das Feld dort auflösen und seinen echten markierten Wert nehmen — so stimmt der Hash, und Strg+C/Strg+X laufen weiter über die Brücke.
    let selFrom=null;   // Feld, aus dem selText zuletzt gelesen hat (für clipGateSel)
    const selText=()=>{ const a=document.activeElement; selFrom=null;
      if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&typeof a.selectionStart==='number'){ selFrom=a; return a.value.substring(a.selectionStart,a.selectionEnd); }
      // Zahlenfeld (type=number, kein selectionStart): Chromium legt den ANGEZEIGTEN Text in PRIMARY, am deutschen Desktop mit Komma („0,0421“, value „0.0421“) —
      // String(getSelection()) liefert genau diesen Text (gemessen 10.10.2026 in der echten Hülle, Audit run-10). Bis v3.9 meldeten Zahlenfelder nie (v3.10, a2-1).
      if(numField(a)){ selFrom=a; return String(window.getSelection()); }
      const g=window.getSelection(); if(!g||!g.rangeCount) return '';
      const r=g.getRangeAt(0);
      if(r.collapsed){ const n=r.startContainer&&r.startContainer.childNodes?r.startContainer.childNodes[r.startOffset]:null;
        if(n&&(n.tagName==='INPUT'||n.tagName==='TEXTAREA')&&typeof n.selectionStart==='number'&&n.selectionStart!==n.selectionEnd){ selFrom=n; return n.value.substring(n.selectionStart,n.selectionEnd); }
        return ''; }
      return String(g); };
    // Auch auf Sperr-/Einrichtungsbildschirm (DEK null): Frist läuft, beim Verlassen (enterApp) und beim Minimieren im gesperrten Zustand wird gelöscht.
    // Frist SYNCHRON vor der Meldung scharf machen: ein Klick auf „Jetzt sperren“ meldet per mouseup und sperrt im selben Klick — die IPC ist geordnet,
    // das clear() der Sperre kommt in der Hülle (eine Kette) nach dieser Meldung an (Notes Release-Audit v1.7 B-N2).
    // Nach der Antwort ZUSÄTZLICH nachschärfen (Alien Pass Release-Audit v1.19 B-1, dort lief ein ok() des laufenden Löschens nach). Im Tresor gibt clearClip
    // synchron frei, den Wettlauf gibt es hier nicht — bleibt als Abwehr, ein überzähliges Löschen ist harmlos (die Hülle löscht nur Eigenes).
    // peek (v3.12): die Hülle liest PRIMARY nur bei EIGENEM Ziehen und merkt dann auch den Hash eines älteren Stands derselben Markierung (s. u., main.js)
    const report=(t,from,peek)=>{ if(!t) return;
      clipGateSel=!!(from&&GATE_IDS.includes(from.id));
      if(!clipOwned) armClip();
      let p=null; try{ p=DESK.clip.selected(t,peek===true); }catch(_){ p=null; }
      if(p&&p.then) p.then(()=>{ if(!clipOwned) armClip(); },()=>{}); };
    /* --- Markierungs-Block (v3.12, Port aus Alien Notes v1.15 — dort run-12 b-1/b2-1/b2-2/b3-1/b3-2/r4-1/r4-2, run-13 a-2/a-4/r2a-1, Pass run-13 a-1/r2a-1/r2a-2/
       na-1/na-2; in der Tresor-Hülle gemessen: verify-desktop [2l]–[2z]). Abweichungen zu Notes: Zahlenfelder (kein selectionStart) zählen beim Vergleich wie die
       Seite (getSelection() bleibt dort beim Ziehen zusammengeklappt → selMoved() falsch, kein reselect und kein peek; Text kurz, run-12 d-H1) und werden beim
       Merken über getSelection() gelesen wie in selText; Strg+A meldet deskKey selbst (kein selAllUp). ---
       peek (Notes run-12 b3-1/b3-2): die Hülle liest PRIMARY nur bei EIGENEM Ziehen (Maustaste gehalten oder Loslassen nach einem Ziehen) — dann hat Chromium es
       gerade selbst geschrieben, das Lesen ist lokal. Läse sie bei jeder Meldung, hinge sie an einem eingefrorenen fremden Besitzer (eine von Klipper gespiegelte
       Kopie bliebe nach Frist, Sperre und Beenden stehen) und merkte eine fremde Auswahl, die zufällig Anfang/Ende der Markierung ist. Und nur, wenn diese
       Mausbedienung die Markierung tatsächlich geändert hat (r4-1): ein Klick mit Zittern, ein dragstart oder ein fehlendes mouseup läsen PRIMARY sonst, ohne dass
       Chromium es gerade geschrieben hätte. */
    let selHeld=false;
    // Letzte nicht leere Markierung während des Drückens (Pass run-13 r2a-2/Notes v1.15): zog man bei gedrückter Taste zurück zum Anfang, meldete onSel nur den
    // leeren Endstand (report bricht bei '' ab) — PRIMARY behielt den letzten nicht leeren Stand nach Frist und Sperre. Ist der Endstand leer, wird dieser gemeldet.
    // Seite: den Text der AUSWAHL merken, nicht die Range (String(Range) weicht an Elementgrenzen in den Zeilenumbrüchen ab, Chromium legt String(Selection) nach
    // PRIMARY). Feld: den markierten TEXT beim Ziehen merken, nicht [feld,s,e] (Notes run-13 a-2: leert eine Pforte das Gate-Feld, während die Maus darin noch eine
    // Markierung hält, läse lastText() beim Loslassen das leere Feld). Die Kopie lebt nur bis zum nächsten Loslassen, dragstart oder selReset (Sperre).
    let selLast=null;   // {t:Text, f:Feld|null}
    const lastText=()=>selLast?selLast.t:'';
    // peek für die gemerkte Meldung (Pass run-13 na-1): nach Nachrollen + Zurückziehen stand der gemerkte Stand nie in PRIMARY — die Hülle merkt den kürzeren
    // PRIMARY-Stand, wenn er Anfang oder Ende der Meldung ist. lp===false: OHNE peek melden (Notes run-13 r2a-1: nach einem verlorenen mouseup hat Chromium
    // nicht gerade geschrieben). selFrom nach jeder Meldung freigeben: hielt sonst ein abgehängtes Feld samt Wert über die Sperre (v3.11, Pass run-12 a-4).
    const onSel=(pk,lp)=>{ const t=selText(), f=selFrom; selFrom=null; if(!t&&selLast){ const l=lastText(), lf=selLast.f; if(l) report(l,lf,lp!==false); }
      report(t,f,pk===true||(selHeld&&selMoved())); };
    reportSel=()=>onSel();   // Strg+A in deskKey, lock(), onHidden(), Fensterwechsel
    // Markieren bis an den Rand (Notes run-12 b-1 MITTEL; im Tresor gemessen 13.11.2026, verify-desktop [2l]: Handbuch bis an den Rand markiert, Maus 3 s ruhig →
    // PRIMARY 1458 statt 8620 Zeichen, clear() löschte nichts, das Nachlass-Blatt mit den Beständen ebenso): rollt Chromium beim Ziehen nach, während die Maus ruht,
    // wächst die Markierung ohne Eingabeereignis — PRIMARY behält den Stand der letzten Mausbewegung, die Meldung trägt den Endstand, die Hashes passten nie, und
    // PRIMARY wurde weder nach der Frist noch beim Sperren gelöscht. Darum im mouseup (noch im Eingabeereignis) die Markierung einmal neu setzen: Chromium schreibt
    // PRIMARY dann mit dem Endstand. Feld: Cursor kurz zusammen, dann wieder aufziehen, Rollstand zurück; Seite: collapse auf den Anker, extend zum Fokus.
    const reselect=()=>{ try{ const a=document.activeElement;
        if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&typeof a.selectionStart==='number'){ const s0=a.selectionStart, e0=a.selectionEnd, d0=a.selectionDirection; if(s0===e0) return;
          const st=a.scrollTop, sl=a.scrollLeft; a.setSelectionRange(s0,s0); a.setSelectionRange(s0,e0,d0); a.scrollTop=st; a.scrollLeft=sl; return; }
        const g=window.getSelection(); if(!g||!g.rangeCount||g.isCollapsed||!g.anchorNode||!g.focusNode) return;
        const an=g.anchorNode, ao=g.anchorOffset, fn=g.focusNode, fo=g.focusOffset; g.collapse(an,ao); g.extend(fn,fo); }catch(_){} };
    // Nur nach einem ZIEHEN neu setzen (Notes run-12 b2-1, Rückschritt aus b-1): im mouseup läuft reselect vor Chromiums eigener Behandlung des Loslassens — bei
    // einem Klick ohne Bewegung (in eine Markierung, Doppelklick, Umschalt+Klick) klappte Chromium die Markierung danach nicht mehr zusammen, Weitertippen
    // überschrieb den markierten Text. Ohne Mausbewegung gibt es kein Nachrollen, dort bleibt alles bei Chromium.
    // Und nur, wenn sich die Markierung seit dem Drücken geändert hat (Notes run-12 b3 H-1): ein Klick mit Zittern oder ein Ziehen über einen Knopf schrieb eine
    // stehende, nach der Frist schon gelöschte Markierung sonst neu nach PRIMARY.
    // Beim Drücken BEIDE Darstellungen merken (Seiten-Range und [s,e] des fokussierten und des Ziel-Feldes) und gleich mit gleich vergleichen (Pass run-13 a-1):
    // wanderte der Fokus zwischen Drücken und Loslassen (Zitter-Klick auf einen Knopf bei markiertem Feld, in ein Feld mit verdeckter Markierung), verglich die
    // erste Fassung Feld mit Seiten-Range → immer „geändert“ → reselect und peek ohne eigenes Ziehen (alte Markierung wieder in PRIMARY, Spiegel blieb stehen).
    let selDrag=false, selAtDown=[[],[]];
    const isFld=a=>!!a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&typeof a.selectionStart==='number';
    const pgKey=()=>{ const g=window.getSelection(); return g&&g.rangeCount?[g.anchorNode,g.anchorOffset,g.focusNode,g.focusOffset]:[]; };
    const selKeyAt=t=>{ try{ return [pgKey(),[document.activeElement,t].filter(isFld).map(a=>[a,a.selectionStart,a.selectionEnd])]; }catch(_){ return [[],[]]; } };
    const selSame=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
    const selMoved=()=>{ try{ const a=document.activeElement;
        if(isFld(a)){ const o=selAtDown[1].find(x=>x[0]===a); return !o||o[1]!==a.selectionStart||o[2]!==a.selectionEnd; }
        return !selSame(selAtDown[0],pgKey()); }catch(_){ return true; } };
    // selAtDown nach jedem Loslassen, Ziehen-und-Ablegen und beim Sperren leeren (Notes run-12 r4-2): es hielt sonst nach der Sperre einen losgelösten Knoten samt
    // Text bis zum nächsten Drücken fest (Klasse selFrom).
    selReset=()=>{ selAtDown=[[],[]]; selHeld=false; selDrag=false; selLast=null; };
    // Nach der Meldung beim Fensterwechsel/Verstecken (vor clearGateInputs) den Schnappschuss verwerfen (Notes run-13 r2a-1): er hielt sonst die Passphrase
    // (V8-Teilstring auf den ganzen Feldwert) bis zur nächsten Mausbewegung und meldete sie danach erneut mit peek
    selForget=()=>{ selLast=null; };
    document.addEventListener('mousedown',ev=>{ if(ev.button===0){ selDrag=false; selHeld=true; selLast=null; selAtDown=selKeyAt(ev.target); } },true);
    // Zahlenfeld: wie selText über getSelection() (angezeigter Text, kein selectionStart)
    const merkLast=()=>{ try{ const a=document.activeElement; if(isFld(a)){ if(a.selectionStart!==a.selectionEnd) selLast={t:a.value.substring(a.selectionStart,a.selectionEnd),f:a}; }
        else if(numField(a)){ const t=String(window.getSelection()); if(t) selLast={t,f:a}; }
        else { const g=window.getSelection(); if(g&&g.rangeCount&&!g.isCollapsed) selLast={t:String(g),f:null}; } }catch(_){} };
    // Je Mausbewegung zweimal merken: im Capture (VOR Chromiums Schritt — der Stand, den PRIMARY beim Zurückziehen bis zum Anfang behält) und gleich danach
    // (setTimeout 0, NACH dem Schritt — beim Vergrößern legt Chromium diesen Stand nach PRIMARY; Notes run-13 a-2). NICHT bei selectionchange: das Nachrollen ohne
    // Mausbewegung ändert die Markierung ohne PRIMARY — eine selectionchange-Fassung merkte in Notes diese Zwischenstände, [2y] zurnach wurde rot (gemessen).
    document.addEventListener('mousemove',ev=>{ if((ev.buttons&1)&&selHeld){ merkLast(); setTimeout(()=>{ if(selHeld) merkLast(); },0); } },true);
    // Beim ERSTEN Bewegen den Stand nach Chromiums Fokuswechsel neu merken (Pass run-13 r2a-1, Rückschritt durch a-1 allein): hatte ein Feld noch eine verdeckte
    // Vollmarkierung [0,len] (Tab-Fokus, Strg+A, select()) und lag der Fokus anderswo, ergab erneutes Ziehen vom Anfang bis zum Ende Endstand = gemerkter Stand → kein reselect.
    // Mausbewegung OHNE Taste bei noch gehaltenem Zustand = das mouseup ging verloren (Notes run-13 a-4): wie ein Loslassen behandeln, gemeldet OHNE peek — sonst
    // überlebte selLast, und jeder spätere Tastendruck bei leerer Markierung meldete den alten Stand mit peek (PRIMARY-Lesen am fremden Besitzer)
    document.addEventListener('mousemove',ev=>{ if(ev.buttons&1){ if(selHeld&&!selDrag) selAtDown=selKeyAt(document.activeElement); selDrag=true; }
      else if(selHeld){ selHeld=false; selDrag=false; onSel(false,false); selAtDown=[[],[]]; selLast=null; } },true);
    document.addEventListener('mouseup',ev=>{ const pk=ev.button===0&&selDrag&&selMoved(); if(pk) reselect(); if(ev.button===0){ selDrag=false; selHeld=false; } onSel(pk); if(ev.button===0){ selAtDown=[[],[]]; selLast=null; } });
    // Ziehen-und-Ablegen einer Markierung schluckt das mouseup: drückt man auf den Aegis-Schlüssel (.secret-box, user-select:all markiert schon beim Drücken
    // alles) und bewegt die Maus, startet Chromium ein Ziehen — der Schlüssel lag ungemeldet in PRIMARY (v3.11, wie Alien Pass v1.22 run-12 c-2; gemessen run-11 m311)
    document.addEventListener('dragstart',()=>{ const m=selHeld&&selMoved(); selHeld=false; selDrag=false; onSel(m); selAtDown=[[],[]]; selLast=null; });
    // Rückgängig/Wiederholen holt in einem Eingabefeld eine überschriebene Markierung zurück, und Chromium legt sie in PRIMARY — ohne Taste, die sie meldet.
    // Lief die Frist zwischen Überschreiben und Strg+Z ab, kannte die Hülle den Hash nicht mehr: die Markierung (auch aus type=password) blieb nach Frist und
    // Sperre stehen (v3.11, Alien Pass v1.22 run-12 c-1; gemessen run-11 m311). Beim input steht die Auswahl schon. Nur das fokussierte Feld (Notes R3a-3).
    document.addEventListener('input',ev=>{ const a=ev.target, t=ev.inputType; if((t!=='historyUndo'&&t!=='historyRedo')||!a||a!==document.activeElement) return;
      if(numField(a)) report(String(window.getSelection()),a);   // Zahlenfeld: angezeigter Text über getSelection (kein selectionStart; run-11 a-2)
      else if((a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&typeof a.selectionStart==='number') report(a.value.substring(a.selectionStart,a.selectionEnd),a); });
    // Strg+C auf Markiertem: nicht Chromium kopieren lassen (ohne KDE-Hinweis, ohne Löschen → Klipper-Verlauf), sondern über die Brücke
    document.addEventListener('copy',ev=>{ const t=selText(); selFrom=null; if(!t) return; ev.preventDefault(); copy(t,tr('copy.sel')); });
    // Strg+X / Shift+Entf ebenso; danach die Markierung im Feld entfernen: execCommand('delete') hält Rückgängig intakt. Nur aus Textfeldern
    // (Fokus auf Knopf/Kästchen: nur kopieren — setRangeText warf dort, Notes Release-Audit v1.7 B-N1)
    // Zahlenfelder (v3.10) ebenso — dort gibt es kein setRangeText, execCommand('delete') reicht (gemessen in der Hülle, Audit run-10)
    document.addEventListener('cut',ev=>{ const a=document.activeElement, t=selText(); selFrom=null; if(!t) return; ev.preventDefault(); copy(t,tr('copy.sel'));
      const num=numField(a);
      if(!a||(a.tagName!=='INPUT'&&a.tagName!=='TEXTAREA')||(typeof a.selectionStart!=='number'&&!num)||a.readOnly||a.disabled) return;
      let done=false; try{ done=document.execCommand('delete'); }catch(_){}
      if(!done&&!num){ a.setRangeText('',a.selectionStart,a.selectionEnd,'end'); a.dispatchEvent(new Event('input',{bubbles:true})); } });
    // Strg+A auch am Tastencode 65: bei nicht-lateinischer Belegung ist ev.key „ф“/„α“ (seit v3.10 übernimmt deskKey Strg+A und meldet selbst — hier Abwehr)
    document.addEventListener('keyup',ev=>{ if(ev.shiftKey||ev.key==='Shift'||((ev.ctrlKey||ev.metaKey)&&((ev.key||'').toLowerCase()==='a'||ev.keyCode===65))) onSel(); });
    // Fokus in ein gefülltes Feld (Tab, focus()/select()) markiert dessen ganzen Inhalt — Chromium legt ihn auch aus type=password in PRIMARY (Alien Pass v1.18 B-1).
    // Nach JEDER Fokusbewegung melden, im Timer direkt vom Feld gelesen (ein Feld behält seine Markierung nach dem Blur). Nur Textfelder.
    document.addEventListener('focusin',ev=>{ const a=ev.target;
      if(numField(a)){ setTimeout(()=>{ try{ if(document.activeElement===a) report(String(window.getSelection()),a); }catch(_){} },0); return; }   // Zahlenfeld (v3.10): angezeigter Text, nur solange fokussiert
      if(!a||(a.tagName!=='INPUT'&&a.tagName!=='TEXTAREA')||typeof a.selectionStart!=='number') return;
      setTimeout(()=>{ try{ report(a.value.substring(a.selectionStart,a.selectionEnd),a); }catch(_){} },0); });
    // Zahlen-Pfeile (Audit run-10 Runde 1 a-1, gemessen 11.10.2026 in der echten Hülle): ein Klick auf den Pfeil eines GEFÜLLTEN Zahlenfelds markiert in Chromium
    // erst den ganzen Wert (PRIMARY: „0,0421“ bzw. „2500“) und schaltet dann einen Schritt weiter — beides im mousedown; danach sieht die App nur noch einen
    // Cursor, gemeldet wurde nichts. Darum: Capture-mousedown merkt den Wert, kommt im selben Mausdruck ein input OHNE inputType (= Pfeil-Schritt; Tippen,
    // Ausschneiden, Einfügen haben einen), den alten Wert melden — mit Punkt und mit Komma (Chromium zeigt ihn je nach Gebietsschema so oder so an).
    // Rest: ungültige Eingabe (value leer) und eine Anzeige, die vom Wert abweicht („2500,“ oder „+5“ sind gültig, value „2500“/„5“ — Audit run-10 d-1).
    // Am Minimum ohne Schritt bleibt die Markierung stehen und läuft über mouseup.
    // Der Pfeil-Schritt fällt in die mousedown-Aufgabe; danach gilt der gemerkte Wert nicht mehr: verworfen beim nächsten Zeitgeber-Lauf, bei jeder Taste,
    // jedem Mausrad (Abwehr — headless kam das Rad stets nach dem Zeitgeber, Runde 4 e-1) und beim mouseup (Chromium lässt Tasten vor Zeitgebern laufen:
    // Fenster 0–10 ms, Runde 3 d-2). Sonst meldete eine Pfeiltaste oder das Rad bei gehaltener Taste den alten Wert, ohne dass
    // etwas markiert war — und `report` nahm einer markierten Passphrase das Gate-Flag (Audit run-10 Runde 2 c-1, Runde 3 d-2)
    let spin=null;
    document.addEventListener('mousedown',ev=>{ const a=ev.target, sp=(ev.button===0&&numField(a)&&a.value)?{a,v:a.value}:null; spin=sp;
      if(sp) setTimeout(()=>{ if(spin===sp) spin=null; },0); },true);
    document.addEventListener('keydown',()=>{ spin=null; },true);
    document.addEventListener('wheel',()=>{ spin=null; },{capture:true,passive:true});
    document.addEventListener('input',ev=>{ const sp=spin; if(!sp||ev.target!==sp.a||ev.inputType) return; spin=null;
      report(sp.v,sp.a); if(sp.v.includes('.')) report(sp.v.replace('.',','),sp.a); },true);
    document.addEventListener('mouseup',()=>{ spin=null; },true);
    // Vor jeder Taste synchron (Capture, vor der Standardaktion): Weitertippen klappt die Markierung zusammen, PRIMARY behält sie aber (Pass-Audit Runde 3)
    document.addEventListener('keydown',()=>onSel(),true);
  }
  async function wipeLocal(){ if(!VAULT||!(await ask(tr('confirm.wipe'),{ok:'dlg.wipe',danger:true}))) return; if(!VAULT) return; bioDrop(true,true); backupLate=null;try{localStorage.removeItem(BIO_ALERT_KEY);}catch(_){}
    try{ vaultDel(); }catch(_){ return toast(tr('err.wipeFailed')); }   // Desktop-Datei ließ sich nicht löschen: Tresor bleibt, nicht sperren
    dropPre3();lock();}
  // Nachgeholter Import (v3.6, Port aus Alien Pass v1.10, Gerätetest 26.09.2026): der Datei-Picker ist eine fremde Android-Activity (am Desktop
  // der Portal-Dialog), und die Sperre läuft währenddessen weiter — Wegzeit-Prüfung in onShown() und der Inaktivitäts-Timer. Sperrt die App, während
  // der Picker offen ist, kam die Datei bisher in eine gesperrte App: importCsv lief auf VAULT=null (TypeError, still), importVault las die Datei
  // trotzdem ein. Jetzt: nur den Dateiverweis merken (Handle, kein Inhalt — nichts wird gelesen, solange die App zu ist), Toast auf dem
  // Sperrbildschirm, nach dem Entsperren (enterApp, also auch nach dem Aegis-Code) im Export-Tab denselben Handler mit derselben Datei aufrufen.
  // Verfällt nach PENDING_FILE_MS ohne Entsperren, wird IMMER verbraucht (nie zweimal). Die Sperr-Regel selbst bleibt unangetastet — bewusst
  // KEINE Schonfrist mit offenem Schlüssel, solange der Picker offen ist (Entscheidung Nutzer 26.09.2026, Alien Pass).
  let pendingFile=null; const PENDING_FILE_MS=5*60000;
  function deferFile(ev){ const t=ev&&ev.target, f=t&&t.files&&t.files[0]; if(!f||VAULT) return false;
    pendingFile={id:t.id, file:f, at:Date.now()}; try{ t.value=''; }catch(_){} toast(tr('imp.deferred'),{ms:8000}); return true; }
  function runPendingFile(){ const p=pendingFile; pendingFile=null; if(!p||!VAULT) return;   // Frist: enterApp()
    const fn=p.id==='csv-file'?importCsv:p.id==='vault-file'?importVault:null; if(!fn) return;
    tab('export'); fn({target:{id:p.id, files:[p.file], value:''}}); }
  function pickFile(id){const el=$(id);if(el)el.click();}
  function copySecret(){copy($('totp-secret').textContent,tr('msg.keyCopied'));}
  function copyOtpauth(){copy(App._otpauth,tr('msg.otpauthCopied'));}
  // Passphrase-Stärke (rein lokal, heuristisch: Länge + Wortfolge). Nur Orientierung, kein Zwang.
  function passStrength(p){
    const words=p.trim().split(/[\s\-_.,;]+/).filter(w=>w.length>=3).length, len=p.length;
    if(len<12) return 0;
    if(len>=24||(len>=18&&words>=4)) return 3;
    if(len>=16||words>=3) return 2;
    return 1;
  }
  function renderMeter(inId,outId){
    const p=$(inId).value, el=$(outId); if(!el) return;
    if(!p){el.textContent='';return;}
    const st=passStrength(p); /(?:)/.exec('');   // split() legt die Passphrase in die RegExp-Statics, auch unter 12 Zeichen (v3.12, Pass run-13 b-3/Punkt 8)
    const col=['var(--red)','var(--orange)','var(--text-mid)','var(--neon)'][st];
    el.innerHTML='<span style="color:'+col+'"><span class="meter-bars" aria-hidden="true">'+'<i class="on"></i>'.repeat(st+1)+'<i></i>'.repeat(3-st)+'</span>'+tr('pass.s'+st)+'</span>';
  }
  function meterSetup(){renderMeter('setup-pass1','setup-meter');}
  function meterCp(){renderMeter('cp1','cp-meter');}
  // Backup-Erinnerung: nie gesichert ODER neue Buchungen und Export älter als 14 Tage
  function backupHintHtml(){
    if(VAULT.needsFreshBackup) return '<div class="warn sym-warn" style="grid-column:1/-1">'+tr('bk.fresh')+'</div>';
    const n=VAULT.entries.length; if(!n) return '';
    if(!VAULT.lastBackup) return '<div class="warn sym-warn" style="grid-column:1/-1">'+tr('bk.never')+'</div>';
    const newSince=Math.max(0,n-(VAULT.lastBackupCount||0));
    const days=Math.floor((Date.now()-Date.parse(VAULT.lastBackup+'T12:00:00Z'))/86400000);
    if(newSince>0&&days>=14) return '<div class="warn sym-warn" style="grid-column:1/-1">'+tr('bk.stale').replace('{d}',days).replace('{n}',newSince)+'</div>';
    return '';
  }
  /* ---------- Nachlass-Anhang (Bestandsliste fürs Erben-Paket) ----------
     Anhang-Prinzip (Beschluss 2026-08-28): Der Nachlassplaner bleibt blind für Beträge,
     dieses Blatt liegt ihm als Klasse-B-Anlage bei. Nur Mengen — keine Preise, keine
     Quellen/Händler, keine Standorte (die gehören handschriftlich in den Planer). */
  function nlToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function nlFassung(){const f=$('nl-fassung');return (f&&f.value.trim())||'1';}
  // Stückelung: Netto-Stückzahl je (Metall, Form, Gewicht je Stück, Einheit, Feinheit)
  function nlDenoms(type){
    const m=new Map();
    for(const e of VAULT.entries){
      if(e.type!==type) continue;
      const key=[e.form||'',e.qty||0,e.unit||'g',e.fineness||''].join('|');
      const cnt=(parseInt(e.count,10)||1)*(entryDir(e)==='buy'?1:-1);
      const g=m.get(key)||{form:e.form||'',qty:e.qty||0,unit:e.unit||'g',fineness:e.fineness||null,count:0};
      g.count+=cnt; m.set(key,g);
    }
    return [...m.values()].filter(g=>g.count>0).sort((a,b)=>toGrams(b.qty,b.unit)-toGrams(a.qty,a.unit));
  }
  // Ein Datenmodell für Bildschirm, Druck und .txt — Freitexte (form) werden erst beim Rendern escaped.
  function nlData(){
    const t=totals();
    const metal=(type,fine)=>({fineG:fine,fineOz:fine/OZ_G,denoms:nlDenoms(type)});
    return {fassung:nlFassung(),date:nlToday(),btc:t.btc,gold:metal('gold',t.gold),silver:metal('silver',t.silver)};
  }
  function nlDenomLine(g){
    const q=fmtNum(g.qty,g.unit==='g'?0:4)+' '+g.unit;
    return g.count+' × '+q+(g.form?' '+formLabel(g.form):'')+(g.fineness?' · '+fmtFine(g.fineness)+'‰':'');
  }
  function renderNachlass(){
    const el=$('nl-sheet'); if(!el||!VAULT) return;
    const d=nlData();
    const metalBlock=(title,m)=>{
      let h=`<h2>${title}</h2><table><tr><td>${tr('nl.netFine')}</td><td>${fmtNum(m.fineG,2)} g (${fmtNum(m.fineOz,3)} oz)</td></tr></table>`;
      if(m.denoms.length){ h+=`<div class="hint" style="margin-top:6px">${tr('nl.denomHead')}</div><ul>`+m.denoms.map(g=>`<li>${escapeHtml(nlDenomLine(g))}</li>`).join('')+'</ul>'; }
      else if(m.fineG>0.0005) h+=`<div class="hint">${tr('nl.noDenom')}</div>`;
      return h;
    };
    el.innerHTML=`<h1>${tr('nl.sheetTitle')}</h1><span class="klasse">${tr('nl.klasse')}</span>
      <table>
        <tr><td>${tr('nl.fassung')}</td><td>${escapeHtml(d.fassung)}</td></tr>
        <tr><td>${tr('nl.stand')}</td><td>${d.date}</td></tr>
        <tr><td>${tr('nl.replaces')}</td><td><span class="line"></span></td></tr>
        <tr><td>${tr('nl.source')}</td><td>${tr('nl.sourceVal')}</td></tr>
      </table>
      <h2>Bitcoin</h2><table><tr><td>${tr('nl.netHold')}</td><td>${fmtNum(d.btc,8)} BTC (${fmtNum(Math.round(d.btc*SATS),0)} sats)</td></tr></table>
      ${metalBlock('Gold',d.gold)}${metalBlock(tr('nl.silver'),d.silver)}
      <h2>${tr('nl.heirHead')}</h2><ul>${['nl.h1','nl.h2','nl.h3','nl.h4','nl.h5'].map(k=>`<li>${tr(k)}</li>`).join('')}</ul>
      <div class="hint">${tr('nl.destroy')} <span class="line"></span></div>`;
  }
  function nachlassText(){
    const d=nlData(), L=[];
    const metal=(title,m)=>{ L.push('',title.toUpperCase(),tr('nl.netFine')+': '+fmtNum(m.fineG,2)+' g ('+fmtNum(m.fineOz,3)+' oz)');
      if(m.denoms.length){ L.push(tr('nl.denomHead')); m.denoms.forEach(g=>L.push('  '+nlDenomLine(g))); }
      else if(m.fineG>0.0005) L.push(tr('nl.noDenom')); };
    L.push(tr('nl.sheetTitle').toUpperCase(), tr('nl.klasse'), '',
      tr('nl.fassung')+': '+d.fassung, tr('nl.stand')+': '+d.date, tr('nl.replaces')+': ____________', tr('nl.source')+': '+tr('nl.sourceVal'),
      '', 'BITCOIN', tr('nl.netHold')+': '+fmtNum(d.btc,8)+' BTC ('+fmtNum(Math.round(d.btc*SATS),0)+' sats)');
    metal('Gold',d.gold); metal(tr('nl.silver'),d.silver);
    L.push('', tr('nl.heirHead').toUpperCase()); ['nl.h1','nl.h2','nl.h3','nl.h4','nl.h5'].forEach(k=>L.push('- '+tr(k)));
    L.push('', tr('nl.destroy')+' ____________');
    return L.join('\n')+'\n';
  }
  function nlRemember(){ const f=nlFassung(); if(VAULT.nlFassung!==f){ VAULT.nlFassung=f; persist().catch(()=>{}); } }
  function openNachlass(){ if(!VAULT) return; const f=$('nl-fassung'); if(f&&!f.value&&VAULT.nlFassung) f.value=VAULT.nlFassung; const m=$('nl-msg'); if(m) m.textContent=''; renderNachlass(); show('nachlass-overlay'); const o=$('nachlass-overlay'); if(o) o.scrollTop=0; }
  function closeNachlass(){ hide('nachlass-overlay'); const el=$('nl-sheet'); if(el) el.innerHTML=''; }
  // Nur Desktop (Knopf .only-desk): window.print() liefe im Flatpak ohne cups-Socket ins Leere, im Android-WebView tut es nichts (Gerätetest 16.10.2026;
  // dort druckt „Als Datei speichern“ → Drucker-App). Die Hülle rendert die Seite mit dem Druck-CSS als PDF und speichert über den Portal-Dialog.
  function printNachlass(){ if(!DESK) return; renderNachlass(); nlRemember();
    if(deskExportBusy) return; deskExportBusy=true; const m=$('nl-msg'), s=VAULT;
    // zweistufig (v3.11): erst der Dialog, dann rendert die Hülle das offene Blatt — nur, wenn die Sitzung noch dieselbe und das Blatt noch offen ist
    (async()=>{ try{ const tok=await DESK.savePdf.pick('nachlass-anhang-'+nlToday()+'.pdf'); if(!tok) return;
        if(!deskAlive(s)){ if(DEK) toast(tr('exp.dropped'),{ms:8000}); else exportDropped=true; return; }
        if($('nachlass-overlay').classList.contains('hidden')) return;   // Blatt zu: nichts rendern (der Dialog ist modal, praktisch nur über die Sperre erreichbar)
        const n=await DESK.savePdf.write(tok); if(n&&deskAlive(s)){ if(m) m.textContent=n+tr('nl.pdfSaved'); toast(tr('toast.exported')); } }
      catch(e){ if(deskAlive(s)){ if(m) m.textContent=exportErr(e); toast(tr('toast.failed')); } }
      finally{ deskExportBusy=false; } })(); }
  async function exportNachlassTxt(){
    renderNachlass(); nlRemember();
    const name='nachlass-anhang-'+nlToday()+'.txt', txt=nachlassText(), m=$('nl-msg');
    if(isNative){ const s=VAULT;   // Meldungen nur in derselben offenen Sitzung (run-11 d-3)
      try{ const uri=await nativeSaveAndShare(name, txt, 'CACHE', txt); if(deskAlive(s)){ if(m) m.textContent=name+' ('+uri+')'+tr('exp.savedShareSfx'); toast(tr('toast.exported')); } }
      catch(e){ if(deskAlive(s)){ if(m) m.textContent=exportErr(e); toast(tr('toast.failed')); } }
    } else if(DESK){   // Klartext ohne BOM, nur per Dialog
      const n=await deskSaveText(name, txt, m); if(n){ if(m) m.textContent=n+tr('nl.savedWeb'); toast(tr('toast.exported')); }
    } else { downloadFile(name, txt, 'text/plain;charset=utf-8', false); if(m) m.textContent=name+tr('nl.savedWeb'); toast(tr('toast.exported')); }
  }
  function openHelp(){show('help-overlay');const o=$('help-overlay');if(o)o.scrollTop=0;}
  function closeHelp(){hide('help-overlay');}
  function toggleLang(){ setLang(LANG==='de'?'en':'de'); }
  function relabel(){ meterSetup(); if(!VAULT) return; meterCp(); {   // Stärke-Balken folgen der Sprache, auch auf dem Einrichtungsbildschirm (v3.12, Pass r2b-5; setzt den Reset in renderMeter voraus)
     const m=$('price-paste-msg'); if(m) m.textContent=pasteMsgText(); } setPriceMsg(priceMsgKey); refreshAddLabels(); if(!editId) $('add-btn').textContent=tr('add.btnAdd'); renderDash(); renderList(); renderSettings(); if(!$('tab-verlauf').classList.contains('hidden')) renderVerlauf(); if(!$('nachlass-overlay').classList.contains('hidden')) renderNachlass(); }
  function renderAll(){renderDash();renderList();renderSettings();}

  return {boot,doSetup,doUnlock,doTotp,lock,lockNow,cancelTotp,doBio,bioEnable,bioDisable,bioAlertOk,tab,setAddType,setAddDir,addEntry,editEntry,cancelEdit,delEntry,setFilter,onDenomChange,onCurChange,updateMetalPreview,
    exportSteuertool,exportSales,exportMetals,exportVault,importVault,doImportVault,cancelImport,importCsv,savePrices,pasteRates,pasteRatesEnter,setMetalUnit,setBtcUnit,setInputBtcUnit,setAutolock,setChartSeries,setChartRange,chartPoint,chartHideTip,
    totpStart,totpConfirm,totpCancel,totpDisable,saveQR,copyQR,changePass,theme,copy,wipeLocal,openHelp,closeHelp,toggleLang,relabel,
    openNachlass,closeNachlass,printNachlass,exportNachlassTxt,renderNachlass,
    pickFile,copySecret,copyOtpauth,meterSetup,meterCp,closeMenus,syncCombos,toggleCombo,chooseOpt,togglePass,enhancePassFields,deskKey,
    ask,dialogOk,dialogCancel,dialogOpen,dialogKey,hideToast,toastAction,_otpauth:''};
})();

/* ---------- Event-Delegation ----------
   CSP ohne 'unsafe-inline' in script-src: KEINE Inline-Handler mehr (auch nicht in
   per innerHTML erzeugtem Markup) — alles läuft über data-Attribute + diese Listener. */
document.addEventListener('click',ev=>{
  // Klick außerhalb eines Auswahlfelds schließt jedes offene Menü
  if(!ev.target.closest('.combo')) App.closeMenus();
  const sp=ev.target.closest('[data-showpass]');
  if(sp){ App.togglePass(null,sp); return; }
  const el=ev.target.closest('[data-action]'); if(!el) return;
  const fn=App[el.dataset.action];
  if(typeof fn==='function') fn(el.dataset.arg, el, ev);   // ev: Arm-Sperre der Rückfrage (v3.13)
});
// Auge: Fokus bleibt im Passwortfeld (Tastatur klappt nicht zu, Cursor bleibt stehen)
document.addEventListener('mousedown',ev=>{ if(ev.target.closest('.pw-eye')) ev.preventDefault(); });
document.addEventListener('change',ev=>{
  const el=ev.target.closest('[data-change]'); if(!el) return;
  const a=el.dataset.change;
  if(a==='setAutolock') return App.setAutolock(el.value);
  if(a==='importCsv'||a==='importVault') return App[a](ev);
  const fn=App[a]; if(typeof fn==='function') fn();
});
// Kurszeile (v3.9): ein echtes Einfügen ersetzt den ganzen Feldinhalt (kein Anhängen an einen abgewiesenen Rest, Audit run-9 A-2)
// und darf die Rückfrage öffnen. Ohne lesbaren Text bleibt es beim Standard (das input-Ereignis zählt dann als Block).
document.addEventListener('paste',ev=>{
  const el=ev.target; if(!el||el.id!=='price-paste') return;
  let txt=ev.clipboardData?ev.clipboardData.getData('text'):''; if(!txt) return;
  txt=txt.slice(0,2000).replace(/\r\n|[\r\n]/g,' ');   // Umbrüche wie beim nativen Einfügen zu Leerzeichen (value= würde sie still löschen, run-9 R2-2)
  ev.preventDefault(); el.value=txt; App.pasteRates(true);
});
document.addEventListener('input',ev=>{
  const el=ev.target.closest('[data-input]'); if(!el) return;
  const fn=App[el.dataset.input]; if(typeof fn==='function') fn();
});
// Verlauf-Tooltip: Antippen/Ziehen zeigt den Stand des Tages, Verlassen blendet ihn aus
document.addEventListener('pointerdown',ev=>{ if(ev.target.closest('#chart-wrap')) App.chartPoint(ev); else App.chartHideTip(); });
document.addEventListener('pointermove',ev=>{ if(ev.target.closest('#chart-wrap')) App.chartPoint(ev); });
document.addEventListener('keydown',ev=>{
  if(App.deskKey(ev)){ ev.preventDefault(); return; }   // Desktop: Strg+L sperrt (ohne Hülle immer false)
  if(App.dialogKey(ev)){ ev.preventDefault(); return; }   // offener Dialog: Escape bricht ab, Tab pendelt (v3.5)
  if(ev.key==='Escape'){ App.closeMenus(); App.chartHideTip(true); return; }
  if(ev.key!=='Enter') return;
  const el=ev.target.closest('[data-enter]'); if(!el) return;
  ev.preventDefault();   // sonst klickte Enter nach einem Fokuswechsel (Dialog schließt, Fokus geht zurück) den Knopf dahinter erneut (Alien Pass v1.9)
  const fn=App[el.dataset.enter]; if(typeof fn==='function') fn();
});

window.addEventListener('DOMContentLoaded',()=>{
  // Ohne WebCrypto keine Verschlüsselung: nur die Meldung, sonst nichts (seit v3.11 ohne Browser-Hinweise — es gibt nur noch App und Flatpak)
  if(!window.crypto||!crypto.subtle){ const d=document.createElement('div'); d.className='card warn'; d.textContent=LANG==='en'?'Encryption (WebCrypto) is not available here. Nothing in the vault was changed. Please update the app and the system.':'Die Verschlüsselung (WebCrypto) steht hier nicht zur Verfügung. Am Tresor wurde nichts verändert. Bitte App und System aktualisieren.';
    const c=document.createElement('div'); c.className='container'; c.appendChild(d); document.body.replaceChildren(c); return; }
  const cw=document.getElementById('chart-wrap');
  if(cw) cw.addEventListener('pointerleave',()=>App.chartHideTip(true));   // bubbelt nicht: feuert nur beim Verlassen des Containers
  App.enhancePassFields();   // vor applyI18n: setzt die Augen-Beschriftung
  applyI18n();
  // Tippen auf den Hintergrund = Abbrechen (v3.5) — seit v3.11 nur, wenn auch das Drücken dort begann: im Dialog gedrückt und über dem Hintergrund
  // losgelassen (Text markieren, vom Knopf gerutscht) landet der click auf #dlg und brach die Rückfrage ab (Kit-Regel, wie Alien Pass v1.22 H-4; gemessen run-11)
  const dg=document.getElementById('dlg'); if(dg){ let dgDown=null; dg.addEventListener('pointerdown',ev=>{ dgDown=ev.target; }); dg.addEventListener('click',ev=>{ const d=dgDown; dgDown=null; if(ev.target===dg&&d===dg) App.dialogCancel(null,null,ev); }); }
  // Toast über einer offenen Auswahl-Liste (v3.12, Querfund Alien Notes v1.15 c-1 / Alien Pass v1.24): der Toast (z 200) liegt über offenen Kombi-Menüs (z 60) und
  // fing Tipps auf Einträge unter seiner Meldung ab (gemessen: „15 Minuten“ der Auto-Sperre nach „Auto-Lock: 1 Min“). Er bleibt undurchlässig — ein Tipp auf die
  // Meldung geht NUR an einen Eintrag einer offenen Liste genau darunter. NICHT die Pass-Regel per CSS (durchlässig, solange irgendeine Liste offen ist): die ließ
  // in Notes auch „OK“ einer Rückfrage und Knöpfe der Einstellungen durch. Läuft vor der globalen Klick-Delegation; „Rückgängig“ bleibt unberührt (verify-v312 [1]).
  const tst=document.getElementById('toast'); if(tst) tst.addEventListener('click',ev=>{ if(ev.target.closest('#toast-btn')) return;
    tst.style.visibility='hidden'; let h=null; try{ h=document.elementFromPoint(ev.clientX,ev.clientY); }catch(_){ h=null; } tst.style.visibility='';
    const o=h&&h.closest('.combo-menu:not(.hidden) .combo-opt'); if(o) o.click(); });
  App.boot();
});
