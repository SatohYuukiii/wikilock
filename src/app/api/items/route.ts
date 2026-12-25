import { getShopItems } from "@/lib/deadlock";
import { requireData } from "@/lib/staticBuild";

// Danh sách trang bị shop (kèm tooltip) — tạo sẵn khi build, làm mới mỗi 3 ngày.
// Màn chọn tướng tải file này khi người dùng cuộn tới phần "Trang bị với …".
export const revalidate = 259200;

export async function GET() {
  const items = await getShopItems();
  await requireData({ "danh sách trang bị": items.length });
  return Response.json(items);
}
