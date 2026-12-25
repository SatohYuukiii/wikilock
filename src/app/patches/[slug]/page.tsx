import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatchView } from "@/components/patches/PatchView";
import { getPatch, getPatchList } from "@/lib/patches";
import { og } from "@/lib/seo";
import { expireIn } from "@/lib/staticBuild";

// Lúc build có đọc web đang chạy (câu AI đã dịch) nên phải ép tĩnh
export const dynamic = "force-static";
// Bản cũ hầu như không đổi nên giữ 7 ngày; bản mới nhất thì ngắn hơn (xem PatchPage)
export const revalidate = 604800;
// Đủ thời gian cho việc dịch AI chạy tiếp ở nền sau khi trả trang
export const maxDuration = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPatchList()).filter((p) => p.hasPage).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPatch((await params).slug);
  if (!data) return { title: "Cập nhật" };
  const p = data.patch;
  const desc = [p.nerf && `${p.nerf} giảm sức mạnh`, p.adjust && `${p.adjust} điều chỉnh`, p.buff && `${p.buff} tăng sức mạnh`, p.general && `${p.general} thay đổi chung`]
    .filter(Boolean)
    .join(" · ");
  return { title: p.title, description: desc || p.snippet, openGraph: og(`/patches/${p.slug}`, `${p.title} · Deadlock Builds`, desc || p.snippet) };
}

export default async function PatchPage({ params }: Props) {
  const data = await getPatch((await params).slug);
  if (!data) notFound();
  // Bản mới nhất: mỗi ngày xem đã có bản kế tiếp để hiện nút chuyển chưa, đang chờ AI dịch thì mỗi giờ. Bản cũ còn câu chưa dịch: mỗi ngày
  if (!data.newer || data.pending) await expireIn(!data.newer && data.pending ? 3600 : 86400);
  return <PatchView patch={data.patch} newer={data.newer} older={data.older} />;
}
