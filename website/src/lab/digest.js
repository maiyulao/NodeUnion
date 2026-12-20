import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
self.onmessage = async ({ data: file }) => {
  try {
    const hash = sha256.create();
    const step = 2 ** 21;
    for (let pos = 0; pos < file.size; pos += step) {
      hash.update(
        new Uint8Array(await file.slice(pos, pos + step).arrayBuffer()),
      );
      self.postMessage({
        percent: Math.min(100, Math.floor((100 * (pos + step)) / file.size)),
      });
    }
    self.postMessage({ digest: bytesToHex(hash.digest()) });
  } catch {
    self.postMessage({ failed: true });
  }
};
