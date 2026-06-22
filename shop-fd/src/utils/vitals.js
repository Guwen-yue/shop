import { onFCP, onLCP, onFID, onCLS, onTTFB } from "web-vitals";

function sendToAnalytics(metric) {
  console.log(`[Perf] ${metric.name}: ${metric.value}`);
}

export function initVitals() {
  onFCP(sendToAnalytics);
  onLCP(sendToAnalytics);
  onFID(sendToAnalytics);
  onCLS(sendToAnalytics);
  onTTFB(sendToAnalytics);
}
