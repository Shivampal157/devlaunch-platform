import { MetadataRoute } from "next"
import { allRoadmaps } from "@/lib/roadmaps/dsa"

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://devlaunch.io"

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: BASE_URL, changeFrequency: "daily" as const, priority: 1 },
    { url: `${BASE_URL}/internships`, changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${BASE_URL}/hackathons`, changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${BASE_URL}/oss-programs`, changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${BASE_URL}/roadmaps`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${BASE_URL}/notes`, changeFrequency: "daily" as const, priority: 0.7 },
    { url: `${BASE_URL}/tools`, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: `${BASE_URL}/blog`, changeFrequency: "daily" as const, priority: 0.8 },
  ]

  const roadmapPages = allRoadmaps.map((r) => ({
    url: `${BASE_URL}/roadmaps/${r.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  return [...staticPages, ...roadmapPages]
}
