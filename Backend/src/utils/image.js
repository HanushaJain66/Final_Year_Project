function base64ToBuffer(base64) {
  if (!base64) return undefined;
  const cleaned = base64.replace(/^data:.*;base64,/, '');
  return Buffer.from(cleaned, 'base64');
}

module.exports = { base64ToBuffer };
