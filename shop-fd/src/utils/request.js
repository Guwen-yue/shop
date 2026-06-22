import store from "@/store";
import axios from "axios";
import { Toast } from "vant";

// ========== SWR 缓存层 ==========
const cacheMap = new Map();
const CACHE_TTL = 30 * 1000;

function getCacheKey(config) {
  return `${config.url}?${JSON.stringify(config.params || {})}${JSON.stringify(config.data || {})}`;
}

function getCache(key) {
  const entry = cacheMap.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cacheMap.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key, data) {
  cacheMap.set(key, { data, timestamp: Date.now() });
}

// ========== 请求去重 ==========
const pendingMap = new Map();

function getPendingKey(config) {
  return `${config.method}:${config.url}:${JSON.stringify(config.params || {})}${JSON.stringify(config.data || {})}`;
}

// ========== 弱网重试 ==========
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ========== 创建 axios 实例 ==========
const instance = axios.create({
  baseURL: "http://localhost:3000/api",
  timeout: 5000,
});

// ========== 请求拦截器 ==========
instance.interceptors.request.use(
  function (config) {
    Toast.loading({
      message: "加载中...",
      forbidClick: true,
      loadingType: "spinner",
      duration: 0,
    });

    const token = store.getters.token;
    if (token) {
      config.headers["Access-Token"] = token;
      config.headers.platform = "H5";
    }

    // SWR：GET 请求标记缓存 key
    if (config.method === "get") {
      config._swrCacheKey = getCacheKey(config);
    }

    // 请求去重
    if (config.method === "get") {
      const pendingKey = getPendingKey(config);
      if (pendingMap.has(pendingKey)) {
        config._reusedRequest = pendingMap.get(pendingKey);
      } else {
        const source = axios.CancelToken.source();
        config.cancelToken = source.token;
        pendingMap.set(pendingKey, source);
      }
    }

    config._retryCount = config._retryCount || 0;
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

// ========== 响应拦截器 ==========
instance.interceptors.response.use(
  function (response) {
    const pendingKey = getPendingKey(response.config);
    pendingMap.delete(pendingKey);

    const res = response.data;
    if (res.status !== 200) {
      Toast(res.message);
      return Promise.reject(res.message);
    } else {
      Toast.clear();
    }

    // SWR：更新缓存
    if (response.config._swrCacheKey) {
      setCache(response.config._swrCacheKey, res);
    }

    return res;
  },
  async function (error) {
    if (error.config) {
      const pendingKey = getPendingKey(error.config);
      pendingMap.delete(pendingKey);
    }

    // 弱网重试
    const config = error.config;
    if (
      config &&
      (error.code === "ECONNABORTED" || error.message.includes("timeout")) &&
      config._retryCount < MAX_RETRIES
    ) {
      config._retryCount += 1;
      await sleep(RETRY_DELAY * config._retryCount);
      return instance(config);
    }

    return Promise.reject(error);
  },
);

// ========== 包装导出（支持 SWR 快速返回缓存）==========
const wrappedInstance = async (config) => {
  if (config.method === "get" || (!config.method && config.url)) {
    const cacheKey = getCacheKey(config);
    const cached = getCache(cacheKey);
    if (cached) {
      instance(config).catch(() => {}); // 后台静默刷新
      return cached;
    }
  }
  return instance(config);
};

wrappedInstance.get = instance.get.bind(instance);
wrappedInstance.post = instance.post.bind(instance);
wrappedInstance.put = instance.put.bind(instance);
wrappedInstance.delete = instance.delete.bind(instance);
wrappedInstance.interceptors = instance.interceptors;
wrappedInstance.defaults = instance.defaults;

export default wrappedInstance;
