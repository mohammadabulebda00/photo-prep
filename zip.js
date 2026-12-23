const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});

async function createZip(entries) {
  if (entries.length > 65535) throw new Error('ZIP entry limit exceeded');
  const encoder = new TextEncoder();
  const local = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;

  for (const { name, blob } of entries) {
    const filename = encoder.encode(name);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    crc = (crc ^ 0xffffffff) >>> 0;
    if (offset + bytes.length > 0xffffffff) throw new Error('ZIP size limit exceeded');

    const localHeader = new DataView(new ArrayBuffer(30));
    localHeader.setUint32(0, 0x04034b50, true);
    localHeader.setUint16(4, 20, true);
    localHeader.setUint16(6, 0x800, true);
    localHeader.setUint16(12, 0x21, true);
    localHeader.setUint32(14, crc, true);
    localHeader.setUint32(18, bytes.length, true);
    localHeader.setUint32(22, bytes.length, true);
    localHeader.setUint16(26, filename.length, true);
    local.push(localHeader.buffer, filename, blob);

    const centralHeader = new DataView(new ArrayBuffer(46));
    centralHeader.setUint32(0, 0x02014b50, true);
    centralHeader.setUint16(4, 20, true);
    centralHeader.setUint16(6, 20, true);
    centralHeader.setUint16(8, 0x800, true);
    centralHeader.setUint16(14, 0x21, true);
    centralHeader.setUint32(16, crc, true);
    centralHeader.setUint32(20, bytes.length, true);
    centralHeader.setUint32(24, bytes.length, true);
    centralHeader.setUint16(28, filename.length, true);
    centralHeader.setUint32(42, offset, true);
    central.push(centralHeader.buffer, filename);
    centralSize += centralHeader.byteLength + filename.length;
    offset += localHeader.byteLength + filename.length + bytes.length;
  }

  if (offset + centralSize > 0xffffffff) throw new Error('ZIP size limit exceeded');
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...local, ...central, end.buffer], { type: 'application/zip' });
}
