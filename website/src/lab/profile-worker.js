import { inspectProfile } from "./profile.js";
self.onmessage = ({ data }) => {
  try {
    self.postMessage(inspectProfile(data));
  } catch {
    self.postMessage([["unsupported"]]);
  }
};
