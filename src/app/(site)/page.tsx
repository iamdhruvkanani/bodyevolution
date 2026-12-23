import { HomeV2 } from "@/components/home-v2/HomeV2";
import { HomeV1 } from "@/components/home/HomeV1";
import { features } from "@/config/features";

/** Which Home page shows is set by `homeVersion` in src/config/features.ts. Both are kept. */
export default function Home() {
  return features.homeVersion === "v1" ? <HomeV1 /> : <HomeV2 />;
}
