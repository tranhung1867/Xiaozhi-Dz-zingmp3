const fetch = require("node-fetch");

// Tìm trên trang kết quả của YouTube. Chỉ dùng để nhận ra đúng tên bài, KHÔNG tải âm thanh.
async function searchYouTube(query, limit = 5) {
  try {
    const res = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=vi&gl=VN`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "vi" },
      timeout: 5000,
    });
    const match = /var ytInitialData = (\{[\s\S]*?\});<\/script>/.exec(await res.text());
    if (!match) return [];

    const videos = [];
    const walk = (node) => {
      if (!node || typeof node !== "object" || videos.length >= limit) return;
      const v = node.videoRenderer;
      if (v && v.videoId && v.title && v.title.runs) {
        videos.push({
          videoId: v.videoId,
          title: v.title.runs.map((r) => r.text).join(""),
          author: (v.ownerText && v.ownerText.runs && v.ownerText.runs[0].text) || "",
        });
        return;
      }
      Object.values(node).forEach(walk);
    };
    walk(JSON.parse(match[1]));
    return videos;
  } catch (err) {
    console.warn("[YouTube] Lỗi tìm kiếm:", err.message);
    return [];
  }
}

module.exports = {
  searchYouTube,
};
