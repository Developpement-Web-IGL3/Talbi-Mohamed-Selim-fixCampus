export const toId = (value) => /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
