// Données de démarrage MOVAH.
// Sources publiques (articles BE-PAL, BCN Retail, sites constructeurs) consultées en 2026-12.
// Les champs inconnus restent `null` : le site affiche « 未登録 » au lieu d'inventer.
// À faire valider par chaque fabricant avant la mise en ligne publique.

export type CategoryId = "trailer" | "tiny" | "unit" | "cabin";
export type UsageId = "residence" | "villa" | "glamping" | "office" | "shop" | "pet" | "disaster";

export const categories: { id: CategoryId; label: string; description: string }[] = [
  { id: "trailer", label: "トレーラーハウス", description: "車台（シャーシ）に載った移動可能な住まい" },
  { id: "tiny", label: "タイニーハウス", description: "小さく軽量で牽引しやすい小屋" },
  { id: "unit", label: "ユニットハウス", description: "工場で製作し、トラックで運ぶ箱型の建物" },
  { id: "cabin", label: "モバイルキャビン", description: "移設可能な木造キャビン" },
];

export const usages: { id: UsageId; label: string; icon: string }[] = [
  { id: "residence", label: "住まい・セカンドハウス", icon: "🏠" },
  { id: "villa", label: "別荘・週末住宅", icon: "🌲" },
  { id: "glamping", label: "グランピング・宿泊施設", icon: "⛺" },
  { id: "office", label: "事務所・ワークスペース", icon: "💼" },
  { id: "shop", label: "店舗・カフェ", icon: "☕" },
  { id: "pet", label: "ペットと暮らす", icon: "🐾" },
  { id: "disaster", label: "防災・仮設住宅", icon: "🛟" },
];

export type Manufacturer = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  specialties: string[];
  strengths: string[];
  serviceAreas: string | null;
  warranty: string | null;
  afterSales: string | null;
  leadTime: string | null;
  references: string | null;
  sponsored: boolean;
  color: string;
};

export type Product = {
  id: string;
  name: string;
  manufacturerId: string;
  category: CategoryId;
  usages: UsageId[];
  priceJpy: number | null;
  priceNote: string;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  areaM2: number | null;
  weightKg: number | null;
  chassis: string | null;
  materials: string | null;
  insulation: string | null;
  layout: string | null;
  capacity: string | null;
  customization: string | null;
  warranty: string | null;
  delivery: string | null;
  license: string | null;
  features: string[];
  popular: boolean;
  isNew: boolean;
  sponsored: boolean;
  sourceUrl: string;
};

export const manufacturers: Manufacturer[] = [
  {
    id: "toei",
    name: "トーエイ（TOEI）",
    tagline: "高断熱・積雪対応のトレーラーハウス",
    description:
      "トレーラーハウスの企画・製造を行うメーカー。ペットと暮らせるモデル「elmo」など、用途に特化したトレーラーハウスを展開しています。",
    address: null,
    phone: null,
    website: "https://toei-trailer.com/",
    specialties: ["トレーラーハウス", "ペット共生住宅", "宿泊施設"],
    strengths: ["切妻屋根で積雪に対応", "フェノバボードによる高断熱設計", "独自のチップアウト構造で室内を拡張"],
    serviceAreas: null,
    warranty: null,
    afterSales: null,
    leadTime: null,
    references: null,
    sponsored: true,
    color: "#7a2e2e",
  },
  {
    id: "bess",
    name: "BESS（IMAGO）",
    tagline: "無垢材でつくる“小屋”のある暮らし",
    description:
      "ログハウスで知られるBESSのブランド。IMAGOシリーズの「イーテル」は国産スギの無垢材を使った牽引型の小屋です。",
    address: null,
    phone: "03-3462-7000",
    website: "https://www.bess.jp/",
    specialties: ["木の小屋", "トレーラー型キャビン", "ログハウス"],
    strengths: ["厚さ70mmの国産スギ無垢材", "四面の大きな窓", "無塗装納品で自由に仕上げ可能"],
    serviceAreas: "全国（各地のBESS展示場）",
    warranty: null,
    afterSales: null,
    leadTime: null,
    references: null,
    sponsored: false,
    color: "#5b4a2f",
  },
  {
    id: "tiny-house-japan",
    name: "タイニーハウスジャパン",
    tagline: "軽自動車でも引ける曲げ木のタイニーハウス",
    description:
      "特許取得の曲げ木構造による軽量タイニーハウス「アイム・フリッカ」を製作。暖炉付きでアウトドアにも対応します。",
    address: null,
    phone: "080-6747-2178",
    website: null,
    specialties: ["タイニーハウス", "軽量トレーラー"],
    strengths: ["特許の曲げ木構造", "約660kgの軽さ", "暖炉を標準装備"],
    serviceAreas: null,
    warranty: null,
    afterSales: null,
    leadTime: null,
    references: null,
    sponsored: false,
    color: "#2f5b4a",
  },
  {
    id: "sankyo-frontier",
    name: "三協フロンテア",
    tagline: "ユニットハウスの大手メーカー",
    description:
      "ユニットハウス・モバイルスペースの製造販売・レンタルを全国で展開。「MS Nomad」は4サイズから選べる移動可能な小空間です。",
    address: "千葉県柏市",
    phone: "0120-865-390",
    website: "https://www.sankyofrontier.com/",
    specialties: ["ユニットハウス", "仮設建物", "レンタル"],
    strengths: ["全国の営業拠点", "4サイズの規格ラインナップ", "購入・レンタルの両方に対応"],
    serviceAreas: "全国",
    warranty: null,
    afterSales: "全国拠点によるサポート",
    leadTime: null,
    references: null,
    sponsored: true,
    color: "#2f4a7a",
  },
  {
    id: "jutaku-eco",
    name: "住宅エコ工房",
    tagline: "珪藻土の壁が心地よい木の箱",
    description: "木造の小さな建物「木箱 mini+plus」を製作。3サイズ・4色の外装から選べます。",
    address: null,
    phone: "053-465-8731",
    website: null,
    specialties: ["小型木造ユニット", "離れ・書斎"],
    strengths: ["無垢材フレーム", "珪藻土の内壁", "110万円台からの価格"],
    serviceAreas: null,
    warranty: null,
    afterSales: null,
    leadTime: null,
    references: null,
    sponsored: false,
    color: "#7a6a2f",
  },
  {
    id: "kodama",
    name: "コダマプロジェクト",
    tagline: "ヒノキ床の移動式キャビン",
    description: "移動可能な木造キャビン「コダマベース」を製作。断熱材入りで、約5.5畳の空間を提供します。",
    address: null,
    phone: "052-795-1101",
    website: null,
    specialties: ["モバイルキャビン", "木造小屋"],
    strengths: ["ヒノキの床", "断熱材入り", "約8.8m²の広さ"],
    serviceAreas: null,
    warranty: null,
    afterSales: null,
    leadTime: null,
    references: null,
    sponsored: false,
    color: "#4a2f7a",
  },
  {
    id: "snow-peak",
    name: "スノーピーク",
    tagline: "アウトドアブランドの牽引トレーラー",
    description: "アウトドアブランドのスノーピークが開発した「フィールドトレーラー」。普通免許で牽引できる宿泊用トレーラーです。",
    address: "新潟県三条市",
    phone: "0120-010-660",
    website: "https://www.snowpeak.co.jp/",
    specialties: ["キャンプ用トレーラー", "アウトドア用品"],
    strengths: ["普通免許で牽引可能", "4人就寝", "530kgの軽量設計"],
    serviceAreas: "全国",
    warranty: null,
    afterSales: "全国の直営店",
    leadTime: null,
    references: null,
    sponsored: false,
    color: "#2f2f2f",
  },
];

export const products: Product[] = [
  {
    id: "toei-elmo",
    name: "elmo（エルモ）",
    manufacturerId: "toei",
    category: "trailer",
    usages: ["pet", "villa", "glamping", "residence"],
    priceJpy: 9_680_000,
    priceNote: "納車・設置・諸費用別途",
    lengthCm: null,
    widthCm: null,
    heightCm: null,
    areaM2: null,
    weightKg: null,
    chassis: "トレーラーシャーシ",
    materials: null,
    insulation: "高断熱設計（フェノバボード使用）",
    layout: "人の居住スペースと犬のスペースを間仕切りで分離",
    capacity: null,
    customization: "チップアウトで空間拡張（犬の寝室・収納）",
    warranty: null,
    delivery: "納車・設置は別途費用",
    license: null,
    features: ["切妻屋根（積雪対応）", "屋根付き玄関デッキ", "足洗い場・温水シャワー", "消臭壁紙・クッションフロア"],
    popular: true,
    isNew: true,
    sponsored: true,
    sourceUrl: "https://www.bcnretail.com/market/detail/20250331_504963.html",
  },
  {
    id: "imago-etel",
    name: "イーテル（12ftモデル）",
    manufacturerId: "bess",
    category: "cabin",
    usages: ["villa", "glamping", "office"],
    priceJpy: 4_422_000,
    priceNote: "税込・諸費用別途",
    lengthCm: 347,
    widthCm: 245,
    heightCm: 345,
    areaM2: 6.51,
    weightKg: 2300,
    chassis: "牽引式トレーラー",
    materials: "国産スギ無垢材（厚さ70mm）",
    insulation: null,
    layout: "ワンルーム・四面に大きな窓",
    capacity: "4〜5人",
    customization: "無塗装納品・キャンバス屋根",
    warranty: null,
    delivery: null,
    license: "牽引第一種免許が必要",
    features: ["無垢材の木の香り", "四面の大窓", "自分で塗装できる"],
    popular: true,
    isNew: false,
    sponsored: false,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
  {
    id: "flicker-wide",
    name: "アイム・フリッカ ワイドサイズ",
    manufacturerId: "tiny-house-japan",
    category: "tiny",
    usages: ["glamping", "villa"],
    priceJpy: 5_506_600,
    priceNote: "税込",
    lengthCm: 419,
    widthCm: 178,
    heightCm: 201,
    areaM2: 5.21,
    weightKg: 660,
    chassis: "軽量トレーラー",
    materials: "赤身柾目のスギ無垢材（曲げ木構造・特許）",
    insulation: null,
    layout: "室内318×164cm",
    capacity: "3人",
    customization: "マリン塗装（色はオプション）",
    warranty: null,
    delivery: null,
    license: "軽自動車でも牽引可能",
    features: ["暖炉付き", "曲げ木の美しい外観", "軽量で移動しやすい"],
    popular: false,
    isNew: true,
    sponsored: false,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
  {
    id: "ms-nomad",
    name: "MS Nomad",
    manufacturerId: "sankyo-frontier",
    category: "unit",
    usages: ["office", "shop", "disaster", "villa"],
    priceJpy: 3_451_000,
    priceNote: "税込・最小構成からの価格",
    lengthCm: 400,
    widthCm: 232,
    heightCm: 280,
    areaM2: 8.56,
    weightKg: null,
    chassis: "なし（トラック輸送）",
    materials: null,
    insulation: null,
    layout: "ワンルーム（全4サイズ）",
    capacity: null,
    customization: "4サイズから選択",
    warranty: null,
    delivery: "トラック輸送・クレーン設置",
    license: null,
    features: ["4サイズ展開", "移設・再利用が可能", "店舗・事務所にも"],
    popular: true,
    isNew: false,
    sponsored: true,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
  {
    id: "kibako-mini-plus",
    name: "木箱 mini+plus（5.5畳）",
    manufacturerId: "jutaku-eco",
    category: "unit",
    usages: ["office", "villa", "residence"],
    priceJpy: 1_097_800,
    priceNote: "税込・最小構成からの価格",
    lengthCm: 292,
    widthCm: 201,
    heightCm: 215,
    areaM2: 9,
    weightKg: null,
    chassis: "なし（トラック輸送）",
    materials: "無垢材フレーム・木質系内装",
    insulation: null,
    layout: "5.5畳ワンルーム（全3サイズ）",
    capacity: null,
    customization: "外装色4色",
    warranty: null,
    delivery: null,
    license: null,
    features: ["珪藻土の壁", "100万円台から", "書斎・離れに最適"],
    popular: false,
    isNew: false,
    sponsored: false,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
  {
    id: "kodama-base",
    name: "コダマベース",
    manufacturerId: "kodama",
    category: "cabin",
    usages: ["villa", "glamping", "office"],
    priceJpy: 3_300_000,
    priceNote: "税込",
    lengthCm: 500,
    widthCm: 210,
    heightCm: 280,
    areaM2: 8.8,
    weightKg: null,
    chassis: "移動式",
    materials: "ヒノキ床・針葉樹合板の壁",
    insulation: "断熱材入り",
    layout: "約5.5畳ワンルーム",
    capacity: null,
    customization: null,
    warranty: null,
    delivery: null,
    license: null,
    features: ["ヒノキの床", "断熱材入り", "移設可能"],
    popular: false,
    isNew: true,
    sponsored: false,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
  {
    id: "field-trailer",
    name: "フィールドトレーラー",
    manufacturerId: "snow-peak",
    category: "trailer",
    usages: ["glamping", "disaster"],
    priceJpy: 2_618_000,
    priceNote: "税込",
    lengthCm: 238,
    widthCm: 172,
    heightCm: 99,
    areaM2: null,
    weightKg: 530,
    chassis: "牽引トレーラー（縞鋼板の床）",
    materials: "210Dファブリック（本体・ルーフ）",
    insulation: "遮光性・断熱性に配慮（詳細未公表）",
    layout: "ルーフテント内寸 約200×320cm",
    capacity: "4人",
    customization: null,
    warranty: null,
    delivery: null,
    license: "普通免許で牽引可能",
    features: ["最大積載200kg", "普通免許OK", "キャンプ・防災に"],
    popular: true,
    isNew: false,
    sponsored: false,
    sourceUrl: "https://www.bepal.net/archives/398652",
  },
];

export const NA = "未登録";

export function getManufacturer(id: string) {
  return manufacturers.find((m) => m.id === id);
}

export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}

export function productsOf(manufacturerId: string) {
  return products.filter((p) => p.manufacturerId === manufacturerId);
}

export function categoryLabel(id: CategoryId) {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function usageLabel(id: UsageId) {
  return usages.find((u) => u.id === id)?.label ?? id;
}

export function formatYen(v: number | null) {
  if (v == null) return NA;
  return `${Math.round(v / 10_000).toLocaleString("ja-JP")}万円`;
}

export function formatDims(p: Product) {
  if (p.lengthCm == null && p.widthCm == null && p.heightCm == null) return NA;
  const f = (v: number | null) => (v == null ? "?" : v);
  return `L${f(p.lengthCm)} × W${f(p.widthCm)} × H${f(p.heightCm)} cm`;
}

export function show(v: string | number | null | undefined, unit = "") {
  if (v == null || v === "") return NA;
  return `${typeof v === "number" ? v.toLocaleString("ja-JP") : v}${unit}`;
}
