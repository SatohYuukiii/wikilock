import { getShopItems } from "@/lib/deadlock";
import { getItemPatches } from "@/lib/patches";
import { slowJson } from "@/lib/staticBuild";

// Làm mới mỗi 3 ngày. Lúc build thì chép từ bản web trước (đã có phần AI dịch, xem slowJson)
export const dynamic = "force-static";
export const revalidate = 259200;
// Lần đầu có thể phải dịch bản mới (Gemini)
export const maxDuration = 60;

export async function generateStaticParams() {
  return (await getShopItems()).map((i) => ({ id: String(i.id) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isFinite(id)) return Response.json({ error: "Sai mã trang bị" }, { status: 400 });
  return slowJson(`/api/items/${id}/patches`, revalidate, () => getItemPatches(id));
}
