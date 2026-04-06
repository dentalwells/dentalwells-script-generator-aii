import crypto from "crypto";
export function generateAccessCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = crypto.randomBytes(8);
  let code = "DW-";
  for (let i = 0; i < 8; i++) code += chars[random[i] % chars.length];
  return code;
}
