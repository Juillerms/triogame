export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

export function isValidRoomCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}
