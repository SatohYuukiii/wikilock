import { getAbilityMax } from "@/lib/abilityMax";
import { getHeroes } from "@/lib/deadlock";
import { onLiveSite, slowJson } from "@/lib/staticBuild";
import { STATS_MODES, isStatsMode } from "@/lib/statsMode";

// Lần đầu phải đọc cả giai đoạn từ deadlock-api (5–7 giây CPU), các lần sau chỉ đọc mấy ngày mới → giữ 7 ngày, lần build nào cũng chép từ bản web trước (slowJson)
export const dynamic = "force-static";
export const revalidate = 604800;
// Tải + gộp phản hồi lớn có thể mất chục giây ở lần đầu
export const maxDuration = 60;

const pathOf = (p: { id: string | number; mode: string }) => `/api/heroes/${p.id}/ability-max/${p.mode}`;

export async function generateStaticParams() {
  const heroes = await getHeroes();
  // Chép riêng từng chế độ: chế độ mới thêm chưa có trên web thì không làm các chế độ kia bị bỏ theo
  const found = await Promise.all(STATS_MODES.map((m) => onLiveSite(heroes.map((h) => ({ id: String(h.id), mode: m.id as string })), pathOf)));
  return found.flat();
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; mode: string }> }) {
  const p = await params;
  const id = Number(p.id);
  const mode = p.mode;
  if (!Number.isFinite(id) || !isStatsMode(mode)) return Response.json({ error: "Sai tham số" }, { status: 400 });
  // Lỗi thì ném ra (500) để Next không giữ kết quả hỏng; lần sau thử lại
  return slowJson(pathOf({ id, mode }), revalidate, () => getAbilityMax(id, mode));
}
