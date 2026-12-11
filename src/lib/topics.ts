import {
  BookOpenIcon,
  ChartColumnIcon,
  CloudIcon,
  CompassIcon,
  DatabaseIcon,
  LayersIcon,
  LayoutGridIcon,
  MonitorIcon,
  NetworkIcon,
  SearchIcon,
  ServerIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import type { Topic } from "./practice/types";

type TopicInfo = { title: string; description: string; icon: LucideIcon };

// Judul pendek untuk kartu di beranda; nama lengkapnya tersimpan di database.
const topics: Record<string, TopicInfo> = {
  T01: { title: "Dasar hukum SPBE", description: "Prinsip, unsur, dan peraturan", icon: BookOpenIcon },
  T02: { title: "Tata kelola", description: "Rencana induk dan arsitektur", icon: SlidersHorizontalIcon },
  T03: { title: "Data dan informasi", description: "Satu Data Indonesia", icon: DatabaseIcon },
  T04: { title: "Infrastruktur", description: "Pusat data dan jaringan intra", icon: ServerIcon },
  T05: { title: "Aplikasi", description: "Aplikasi umum dan khusus", icon: LayoutGridIcon },
  T06: { title: "Keamanan", description: "Keamanan informasi", icon: ShieldCheckIcon },
  T07: { title: "Layanan", description: "Manajemen layanan SPBE", icon: UsersIcon },
  T08: { title: "Manajemen", description: "Risiko, aset, dan perubahan", icon: LayersIcon },
  T09: { title: "Audit TIK", description: "Infrastruktur dan aplikasi", icon: SearchIcon },
  T10: { title: "Arsitektur Nasional", description: "Domain dan inisiatif strategis", icon: CompassIcon },
  T11: { title: "Jabatan", description: "Tugas Penata Kelola Informatika", icon: UserIcon },
  T12: { title: "Evaluasi", description: "Pemantauan dan percepatan", icon: ChartColumnIcon },
  P01: { title: "Layanan TI", description: "Manajemen layanan TI", icon: UsersIcon },
  P02: { title: "Pengelolaan data", description: "Data dan informasi", icon: DatabaseIcon },
  P03: { title: "Risiko TI", description: "Manajemen risiko TI", icon: LayersIcon },
  P04: { title: "Komputasi awan", description: "Infrastruktur TI dan cloud", icon: CloudIcon },
  P05: { title: "Arsitektur enterprise", description: "IT Enterprise", icon: NetworkIcon },
  P06: { title: "Sistem informasi", description: "Sistem informasi dan multimedia", icon: MonitorIcon },
  P07: { title: "Keamanan siber", description: "Ancaman dan perlindungan", icon: ShieldCheckIcon },
  P08: { title: "Audit TI", description: "Audit dan pengendalian internal", icon: SearchIcon },
};

export function getTopicInfo(code: string, name: string): TopicInfo {
  return topics[code] ?? { title: name, description: "", icon: BookOpenIcon };
}

/** Topik inti selalu tampil; topik tambahan hanya bila sudah punya soal. */
export function splitTopics(all: Topic[]) {
  return {
    core: all.filter((topic) => topic.category === "core"),
    supplementary: all.filter((topic) => topic.category === "supplementary" && topic.available > 0),
  };
}
