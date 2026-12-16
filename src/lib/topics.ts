import {
  ArrowDownUpIcon,
  BookOpenIcon,
  BriefcaseBusinessIcon,
  CalculatorIcon,
  ChartNetworkIcon,
  DatabaseIcon,
  FlagIcon,
  GlobeIcon,
  Grid3x3Icon,
  HandHelpingIcon,
  HandshakeIcon,
  LandmarkIcon,
  LanguagesIcon,
  LaptopIcon,
  LayersIcon,
  LightbulbIcon,
  MapIcon,
  MessageSquareTextIcon,
  MonitorIcon,
  NetworkIcon,
  PuzzleIcon,
  ScrollTextIcon,
  ServerIcon,
  ShapesIcon,
  ShuffleIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  ShieldIcon,
  SplitIcon,
  TrendingUpIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { TEST_TYPES } from "./config";

import type { Section, Topic } from "./practice/types";

type TopicInfo = { title: string; description: string; icon: LucideIcon };

// Judul pendek untuk kartu di beranda; nama lengkapnya tersimpan di database.
const topics: Record<string, TopicInfo> = {
  P01: { title: "Layanan TI", description: "Manajemen layanan TI", icon: UsersIcon },
  P02: { title: "Pengelolaan data", description: "Data dan basis data", icon: DatabaseIcon },
  P03: { title: "Risiko TI", description: "Manajemen risiko TI", icon: LayersIcon },
  P04: { title: "Infrastruktur TI", description: "Server dan jaringan", icon: ServerIcon },
  P05: { title: "IT Enterprise", description: "Arsitektur enterprise", icon: NetworkIcon },
  P06: { title: "Sistem informasi", description: "Sistem informasi dan multimedia", icon: MonitorIcon },
  // SKD: TWK
  W01: { title: "Nasionalisme", description: "Cinta tanah air", icon: FlagIcon },
  W02: { title: "Integritas", description: "Jujur dan bertanggung jawab", icon: ShieldCheckIcon },
  W03: { title: "Bela negara", description: "Peran warga menjaga negara", icon: ShieldIcon },
  W04: { title: "Pancasila", description: "Sila dan pengamalannya", icon: LandmarkIcon },
  W05: { title: "UUD 1945", description: "Pembukaan, pasal, amendemen", icon: ScrollTextIcon },
  W06: { title: "NKRI", description: "Bentuk negara dan wilayah", icon: MapIcon },
  W07: { title: "Bhinneka Tunggal Ika", description: "Keberagaman dan persatuan", icon: HandshakeIcon },
  W08: { title: "Bahasa Indonesia", description: "Penggunaan bahasa yang baik", icon: LanguagesIcon },
  // SKD: TIU
  I01: { title: "Silogisme", description: "Kesimpulan dari premis", icon: SplitIcon },
  I02: { title: "Penalaran induktif", description: "Pola dari contoh", icon: LightbulbIcon },
  I03: { title: "Analitis", description: "Urutan, posisi, dan syarat", icon: ChartNetworkIcon },
  I04: { title: "Berhitung", description: "Operasi hitung, pecahan, persen", icon: CalculatorIcon },
  I05: { title: "Deret angka", description: "Melanjutkan pola bilangan", icon: TrendingUpIcon },
  I06: { title: "Perbandingan", description: "Membandingkan dua nilai", icon: ArrowDownUpIcon },
  I07: { title: "Soal cerita", description: "Hitungan dalam cerita", icon: MessageSquareTextIcon },
  I08: { title: "Serial gambar", description: "Urutan pola gambar", icon: ShapesIcon },
  I09: { title: "Analogi gambar", description: "Pasangan gambar sepadan", icon: PuzzleIcon },
  I10: { title: "Penalaran matriks", description: "Pola dalam kotak", icon: Grid3x3Icon },
  // SKD: TKP
  K01: { title: "Pelayanan publik", description: "Melayani dengan sigap", icon: HandHelpingIcon },
  K02: { title: "Jejaring kerja", description: "Kerja sama dan relasi", icon: NetworkIcon },
  K03: { title: "Sosial budaya", description: "Hidup di masyarakat majemuk", icon: GlobeIcon },
  K04: { title: "Teknologi informasi", description: "Teknologi untuk bekerja", icon: LaptopIcon },
  K05: { title: "Profesionalisme", description: "Bekerja sesuai tanggung jawab", icon: BriefcaseBusinessIcon },
  K06: { title: "Anti radikalisme", description: "Menangkal paham kekerasan", icon: ShieldAlertIcon },
  // Latihan satu subtes: soal dicampur dari semua topiknya.
  TWK: { title: "Semua TWK", description: "Campuran semua topik TWK", icon: ShuffleIcon },
  TIU: { title: "Semua TIU", description: "Campuran semua topik TIU", icon: ShuffleIcon },
  TKP: { title: "Semua TKP", description: "Campuran semua topik TKP", icon: ShuffleIcon },
};

export function getTopicInfo(code: string, name: string): TopicInfo {
  return topics[code] ?? { title: name, description: "", icon: BookOpenIcon };
}

// Indeks warna di `components/home/topic-card.tsx`. Topik SKD sewarna per subtes: TWK biru, TIU ungu, TKP jingga.
const sectionToneIndex: Record<string, number> = { W: 0, I: 1, K: 3, TWK: 0, TIU: 1, TKP: 3 };

/** Indeks warna topik menurut kodenya; kode yang tidak dikenal memakai warna pertama. */
export function topicToneIndex(code: string): number {
  // Kode subtes (TIU) dicocokkan utuh, kode topik (I01) lewat huruf depannya.
  for (const key of [code, code.charAt(0)]) {
    if (Object.hasOwn(sectionToneIndex, key)) return sectionToneIndex[key];
  }
  const index = Number(code.slice(1)) - 1;
  return index >= 0 ? index : 0;
}

/** Topik inti selalu tampil; topik tambahan hanya bila sudah punya soal. */
export function splitTopics(all: Topic[]) {
  return {
    core: all.filter((topic) => topic.category === "core"),
    supplementary: all.filter((topic) => topic.category === "supplementary" && topic.available > 0),
  };
}

/** Topik per jenis tes, urut sesuai `TEST_TYPES`; jenis tes tanpa topik tidak ikut. */
export function groupByTestType<T extends { test_type_code: string }>(topics: T[]) {
  return TEST_TYPES.map(({ code, label }) => ({
    label,
    topics: topics.filter((topic) => topic.test_type_code === code),
  })).filter((group) => group.topics.length > 0);
}

/** Topik per subtes menurut urutan `sections`; subtes tanpa topik tidak ikut. */
export function groupBySection(topics: Topic[], sections: Section[]) {
  return sections
    .map((section) => ({ section, topics: topics.filter((topic) => topic.sectionCode === section.code) }))
    .filter((group) => group.topics.length > 0);
}
