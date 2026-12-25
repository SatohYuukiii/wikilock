import type { NextConfig } from "next";
import { STATS_MODES, STATS_MODE_COOKIE } from "./src/lib/statsMode";

/** Các trang có số liệu: mỗi chế độ trận một bản dựng tĩnh ở src/app/m/[mode] */
const MODE_PAGES = ["/", "/meta", "/tool", "/items", "/items/:slug", "/heroes/:id"];

const nextConfig: NextConfig = {
  images: {
    // Ảnh game từ deadlock-api: Vercel thu nhỏ và đổi sang WebP. Chỉ một định dạng: thêm AVIF là mỗi ảnh tính hai lượt vào hạn mức 5.000 lượt đổi ảnh / tháng
    remotePatterns: [{ protocol: "https", hostname: "assets-bucket.deadlock-api.com", pathname: "/assets-api-res/**" }],
    formats: ["image/webp"],
    // Ảnh game hầu như không đổi → cache 1 năm (hết hạn là phải đổi lại, tính thêm lượt)
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 1080, 1920],
    imageSizes: [64, 96, 128, 256, 384, 640],
    qualities: [60, 75],
  },
  compress: true,
  /**
   * Chọn bản trang theo cookie chế độ trận ngay ở CDN: /meta → /m/ranked/meta. Nhờ vậy trang là file tĩnh, mở là có ngay;
   * trước đây trang tự đọc cookie nên lần mở nào máy chủ cũng phải dựng lại (và chờ số liệu nếu cache vừa bị xoá).
   */
  rewrites: async () => ({
    beforeFiles: MODE_PAGES.flatMap((source) => {
      const page = (mode: string) => `/m/${mode}${source === "/" ? "" : source}`;
      return [
        ...STATS_MODES.map((m) => m.id).filter((mode) => mode !== "all").map((mode) => ({
          source,
          has: [{ type: "cookie" as const, key: STATS_MODE_COOKIE, value: mode }],
          destination: page(mode),
        })),
        // Chưa chọn lần nào (hoặc cookie lạ): xem Tất cả
        { source, destination: page("all") },
      ];
    }),
    afterFiles: [],
    fallback: [],
  }),
  // Lần build đầu (web chưa có file bảng nào để chép) phải chờ deadlock-api vài phút
  staticPageGenerationTimeout: 900,
  experimental: {
    // Khôi phục bản sao lưu gửi cả bộ build (~2–3MB) qua server action (mặc định chỉ 1MB; Vercel cho tối đa 4,5MB)
    serverActions: { bodySizeLimit: "4mb" },
    // Dựng mọi trang trong một tiến trình để chúng dùng chung số liệu đã tải, không tiến trình nào gọi lại nguồn
    staticGenerationMinPagesPerWorker: 5000,
  },
};

export default nextConfig;
