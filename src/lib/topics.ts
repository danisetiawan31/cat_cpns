import {
  BookOpenIcon,
  DatabaseIcon,
  LayersIcon,
  MonitorIcon,
  NetworkIcon,
  ServerIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import type { Topic } from "./practice/types";

type TopicInfo = { title: string; description: string; icon: LucideIcon };

// Judul pendek untuk kartu di beranda; nama lengkapnya tersimpan di database.
const topics: Record<string, TopicInfo> = {
  P01: { title: "Layanan TI", description: "Manajemen layanan TI", icon: UsersIcon },
  P02: { title: "Pengelolaan data", description: "Data dan basis data", icon: DatabaseIcon },
  P03: { title: "Risiko TI", description: "Manajemen risiko TI", icon: LayersIcon },
  P04: { title: "Infrastruktur TI", description: "Server dan jaringan", icon: ServerIcon },
  P05: { title: "IT Enterprise", description: "Arsitektur enterprise", icon: NetworkIcon },
  P06: { title: "Sistem informasi", description: "Sistem informasi dan multimedia", icon: MonitorIcon },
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
