// Politique de confidentialité (texte juridique : à faire relire avant mise en ligne).
// Rédigée d'après ce que le site collecte réellement : formulaires, identifiant anonyme
// de navigateur (localStorage), événements de visite/clic, envoi des demandes aux constructeurs.
// Japonais = version de référence ; anglais et français = traductions. Autres langues : anglais.

export type PrivacyDoc = {
  title: string;
  updated: string;
  intro: string;
  sections: { h: string; items: string[] }[];
  note: string;
};

export const COMPANY = "MOVAH 株式会社";

const ja: PrivacyDoc = {
  title: "プライバシーポリシー",
  updated: "制定日：2026年12月9日",
  intro: `${COMPANY}（以下「当社」）は、トレーラーハウス・モバイルハウス比較プラットフォーム「MOVAH」（以下「本サービス」）における個人情報の取扱いについて、個人情報の保護に関する法律その他の関係法令を遵守し、以下のとおり定めます。`,
  sections: [
    {
      h: "1. 事業者",
      items: [`名称：${COMPANY}`, "お問い合わせ窓口：本サービスのお問い合わせフォーム"],
    },
    {
      h: "2. 取得する情報",
      items: [
        "お問い合わせフォーム：お名前、メールアドレス、電話番号、都道府県・住所、ご予算、利用目的、メッセージ、表示言語、お問い合わせ先のメーカー・製品。",
        "メーカー様向け掲載フォーム：会社情報、ご担当者のお名前・メールアドレス・電話番号、写真・ロゴ・図面などのファイル。",
        "閲覧データ：ブラウザごとにランダムに生成される匿名ID、閲覧したページ、メーカーの公式サイトや電話番号へのクリック、比較リストへの追加、表示言語、参照元ページ、日時。IPアドレスは保存しません。お問い合わせを送信した場合、その匿名IDはお問い合わせ内容と一緒に記録されます。",
      ],
    },
    {
      h: "3. 利用目的",
      items: [
        "お問い合わせをご指定のメーカーへ取り次ぎ、当社からご連絡するため。",
        "メーカー情報を審査し、本サービスに掲載するため。",
        "閲覧数・クリック数・お問い合わせ数を集計し、掲載メーカーへの利用料の請求に用いるため（メーカーに提供するのは集計した数値のみで、閲覧データの個票は提供しません）。",
        "本サービスの改善、不正利用やボットによるアクセスの防止のため。",
      ],
    },
    {
      h: "4. 第三者への提供",
      items: [
        "お問い合わせ内容（お名前・連絡先・メッセージなど）は、ご本人の同意を得たうえで、お問い合わせ先として選択されたメーカーへメールで送信します。",
        "上記のほか、法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供することはありません。",
      ],
    },
    {
      h: "5. 外部サービスの利用（委託）",
      items: [
        "当社は、本サービスの運営のため、次の事業者に個人情報の取扱いを委託しています：Supabase（データベース・ファイル保存）、Resend（メール送信）、Hostinger（サーバー）。",
        "これらの事業者のサーバーは日本国外にある場合があります。当社は、委託先において適切な安全管理措置が講じられるよう、必要かつ適切な監督を行います。",
      ],
    },
    {
      h: "6. ブラウザへの保存",
      items: [
        "本サービスは、表示言語の設定、比較リスト、上記の匿名IDをお使いのブラウザ（ローカルストレージ）に保存します。広告目的のCookieや外部のアクセス解析ツールは使用していません。",
        "ブラウザの設定から本サイトのデータを削除すると、これらの情報は消去されます。",
      ],
    },
    {
      h: "7. 保存期間と安全管理",
      items: [
        "個人情報は、利用目的の達成に必要な期間保存し、不要になった情報は削除します。",
        "アクセスできる担当者の限定、通信の暗号化など、漏えい・滅失・毀損を防ぐための措置を講じます。",
      ],
    },
    {
      h: "8. 開示・訂正・削除などのご請求",
      items: [
        "ご本人から、保有個人データの開示・訂正・追加・削除・利用停止などのご請求があった場合は、ご本人であることを確認したうえで、法令に従い遅滞なく対応します。お問い合わせフォームからご連絡ください。",
      ],
    },
    {
      h: "9. 改定",
      items: ["本ポリシーは、法令やサービス内容の変更に応じて改定することがあります。重要な変更がある場合は、本サービス上でお知らせします。"],
    },
  ],
  note: "",
};

const en: PrivacyDoc = {
  title: "Privacy policy",
  updated: "Effective: December 9, 2026",
  intro: `${COMPANY} (“we”) complies with Japan's Act on the Protection of Personal Information and related laws, and handles personal information on MOVAH, our trailer house and mobile home comparison platform (the “Service”), as follows.`,
  sections: [
    { h: "1. Operator", items: [`Name: ${COMPANY}`, "Contact: the Service's contact form"] },
    {
      h: "2. Information we collect",
      items: [
        "Contact form: name, email address, phone number, prefecture / address, budget, intended use, message, display language, and the manufacturers and products you contact.",
        "Listing form for manufacturers: company information, the contact person's name, email address and phone number, and files such as photos, logos and floor plans.",
        "Browsing data: an anonymous ID randomly generated for each browser, pages viewed, clicks to a manufacturer's website or phone number, items added to the comparison list, display language, referring page, and date and time. We do not store IP addresses. If you send an inquiry, this anonymous ID is recorded with it.",
      ],
    },
    {
      h: "3. Purposes of use",
      items: [
        "To forward your inquiry to the manufacturers you selected, and to contact you.",
        "To review manufacturer information and publish it on the Service.",
        "To count views, clicks and inquiries and bill listed manufacturers for the Service (manufacturers receive only aggregated figures, never individual browsing records).",
        "To improve the Service and prevent abuse and bot traffic.",
      ],
    },
    {
      h: "4. Disclosure to third parties",
      items: [
        "With your consent, the content of your inquiry (name, contact details, message, etc.) is sent by email to the manufacturers you selected.",
        "Apart from this, we do not provide personal information to third parties without your consent, except where required by law.",
      ],
    },
    {
      h: "5. Service providers",
      items: [
        "To operate the Service, we entrust the handling of personal information to the following providers: Supabase (database and file storage), Resend (email delivery) and Hostinger (hosting).",
        "Their servers may be located outside Japan. We supervise these providers as necessary and appropriate so that they take proper security measures.",
      ],
    },
    {
      h: "6. Storage in your browser",
      items: [
        "The Service stores your language setting, your comparison list and the anonymous ID above in your browser (local storage). We do not use advertising cookies or third-party analytics tools.",
        "Deleting this site's data in your browser settings erases this information.",
      ],
    },
    {
      h: "7. Retention and security",
      items: [
        "We keep personal information only as long as needed for the purposes above, and delete it when it is no longer needed.",
        "We limit who can access it and encrypt communications, among other measures, to prevent leaks, loss or damage.",
      ],
    },
    {
      h: "8. Your requests",
      items: [
        "If you ask us to disclose, correct, add to, delete or stop using your personal data, we will verify your identity and respond without delay in accordance with the law. Please contact us through the contact form.",
      ],
    },
    {
      h: "9. Changes",
      items: ["We may update this policy when laws or the Service change. We will announce important changes on the Service."],
    },
  ],
  note: "This is a translation. The Japanese version prevails.",
};

const fr: PrivacyDoc = {
  title: "Politique de confidentialité",
  updated: "En vigueur le 9 décembre 2026",
  intro: `${COMPANY} (« nous ») respecte la loi japonaise sur la protection des informations personnelles et les lois associées, et traite les informations personnelles sur MOVAH, sa plateforme de comparaison de trailer houses et de maisons mobiles (le « Service »), de la manière suivante.`,
  sections: [
    { h: "1. Responsable", items: [`Nom : ${COMPANY}`, "Contact : le formulaire de contact du Service"] },
    {
      h: "2. Informations collectées",
      items: [
        "Formulaire de contact : nom, adresse e-mail, numéro de téléphone, préfecture / adresse, budget, usage prévu, message, langue d'affichage, et les constructeurs et modèles contactés.",
        "Formulaire d'inscription des constructeurs : informations sur l'entreprise, nom, e-mail et téléphone de la personne à contacter, et fichiers (photos, logos, plans).",
        "Données de navigation : un identifiant anonyme généré au hasard pour chaque navigateur, les pages consultées, les clics vers le site ou le téléphone d'un constructeur, les ajouts au comparateur, la langue d'affichage, la page de provenance, la date et l'heure. Nous n'enregistrons pas les adresses IP. Si vous envoyez une demande, cet identifiant anonyme est enregistré avec elle.",
      ],
    },
    {
      h: "3. Finalités",
      items: [
        "Transmettre votre demande aux constructeurs choisis et vous recontacter.",
        "Vérifier les informations des constructeurs et les publier sur le Service.",
        "Compter les vues, clics et demandes pour facturer les constructeurs référencés (ils ne reçoivent que des chiffres agrégés, jamais le détail de la navigation).",
        "Améliorer le Service et empêcher les abus et le trafic des robots.",
      ],
    },
    {
      h: "4. Communication à des tiers",
      items: [
        "Avec votre accord, le contenu de votre demande (nom, coordonnées, message, etc.) est envoyé par e-mail aux constructeurs que vous avez choisis.",
        "En dehors de ce cas, nous ne communiquons pas vos informations personnelles à des tiers sans votre accord, sauf obligation légale.",
      ],
    },
    {
      h: "5. Prestataires",
      items: [
        "Pour faire fonctionner le Service, nous confions le traitement des informations personnelles aux prestataires suivants : Supabase (base de données et stockage de fichiers), Resend (envoi des e-mails) et Hostinger (hébergement).",
        "Leurs serveurs peuvent se trouver hors du Japon. Nous les supervisons de façon nécessaire et appropriée pour qu'ils prennent des mesures de sécurité adaptées.",
      ],
    },
    {
      h: "6. Stockage dans votre navigateur",
      items: [
        "Le Service enregistre dans votre navigateur (stockage local) votre langue, votre liste de comparaison et l'identifiant anonyme ci-dessus. Nous n'utilisons ni cookies publicitaires ni outils d'analyse externes.",
        "Supprimer les données de ce site dans les réglages de votre navigateur efface ces informations.",
      ],
    },
    {
      h: "7. Conservation et sécurité",
      items: [
        "Nous conservons les informations personnelles le temps nécessaire aux finalités ci-dessus, puis les supprimons.",
        "Nous limitons les personnes qui y ont accès et chiffrons les communications, entre autres mesures, pour éviter fuite, perte ou altération.",
      ],
    },
    {
      h: "8. Vos demandes",
      items: [
        "Si vous demandez l'accès, la correction, l'ajout, la suppression ou l'arrêt de l'utilisation de vos données, nous vérifions votre identité et répondons sans délai, conformément à la loi. Contactez-nous via le formulaire de contact.",
      ],
    },
    {
      h: "9. Modifications",
      items: ["Cette politique peut évoluer selon les lois ou le Service. Les changements importants seront annoncés sur le Service."],
    },
  ],
  note: "Ceci est une traduction. La version japonaise fait foi.",
};

export const privacyDocs: Record<string, PrivacyDoc> = { ja, en, fr };
