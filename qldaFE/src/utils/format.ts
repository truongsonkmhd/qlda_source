export function formatCurrency(amount: number): string {
  return amount.toLocaleString('vi-VN');
}


// export function removeVietnameseTones(str: string): string {
//   return str
//     .normalize("NFD") 
//     .replace(/[\u0300-\u036f]/g, "") 
//     .replace(/đ/g, "d")
//     .replace(/Đ/g, "D")
//     .replace(/[^a-zA-Z0-9\s]/g, "") 
//     .toLowerCase();
// }

export function removeVietnameseTones(str: string): string {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^\p{L}\p{N}\s]/gu, "") // Giữ mọi chữ và số Unicode
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}


