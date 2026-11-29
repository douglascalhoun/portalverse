import { paintAtlas } from './atlas';

self.onmessage = async () => {
  const bytes = await paintAtlas(async () => {});
  self.postMessage(bytes.buffer, { transfer: [bytes.buffer] });
};
