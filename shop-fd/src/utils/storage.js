import localforage from "localforage";

// 创建 localforage 实例（IndexedDB，自动降级 localStorage）
const store = localforage.createInstance({
  name: "hm_shopping",
  storeName: "app_data",
});

const INFO_KEY = "hm_shopping_info";
const HISTORY_KEY = "hm_history_list";

// ========== 用户登录信息（异步 API）==========

export const getInfo = async () => {
  const defaultObj = { token: "", userId: "" };
  try {
    const result = await store.getItem(INFO_KEY);
    return result || defaultObj;
  } catch {
    return defaultObj;
  }
};

export const setInfo = async (obj) => {
  syncSet(INFO_KEY, obj);
  await store.setItem(INFO_KEY, obj);
};

export const removeInfo = async () => {
  localStorage.removeItem(INFO_KEY);
  await store.removeItem(INFO_KEY);
};

// ========== 搜索历史（异步 API）==========

export const getHistoryList = async () => {
  try {
    const result = await store.getItem(HISTORY_KEY);
    return result || [];
  } catch {
    return [];
  }
};

export const setHistoryList = async (arr) => {
  syncSet(HISTORY_KEY, arr);
  await store.setItem(HISTORY_KEY, arr);
};

// ========== 兼容层：同步 API ==========
// Vuex store 初始化需要同步值，localforage 是异步的
// 首次从 localStorage 快速读取，后台再从 IndexedDB 同步

const syncGet = (key, defaultVal) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch {
    return defaultVal;
  }
};

const syncSet = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

export const getInfoSync = () => syncGet(INFO_KEY, { token: "", userId: "" });

export const getHistoryListSync = () => syncGet(HISTORY_KEY, []);

// 后台同步：IndexedDB -> localStorage（保持双端一致）
export const syncFromIndexedDB = async () => {
  try {
    const info = await store.getItem(INFO_KEY);
    if (info) syncSet(INFO_KEY, info);
    const history = await store.getItem(HISTORY_KEY);
    if (history) syncSet(HISTORY_KEY, history);
  } catch {
    // 降级场景，localStorage 已有值
  }
};
