// src/utils/authUtils.ts
export function getLocalUserName(): string | null {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;

    const user = JSON.parse(raw);
    return user?.username || null;
  } catch (error) {
    console.error("Lỗi khi lấy userName từ localStorage:", error);
    return null;
  }
}
