const INFO_KEY = "hm_shopping_info";
export const getInfo = () => {
  const defaultObj = { token: "", userId: "" };
  const result = localStorage.getItem(INFO_KEY);
  return result ? JSON.parse(result) : defaultObj;
};

export const setInfo = (obj) => {
  localStorage.setItem(INFO_KEY, JSON.stringify(obj));
};

// 移除个人信息
export const removeInfo = () => {
  localStorage.removeItem(INFO_KEY);
};

const HISTORY_KEY = "hm_history_list";

export const getHistoryList = () => {
  const result = localStorage.getItem(HISTORY_KEY);
  return result ? JSON.parse(result) : [];
};

// 设置搜索历史
export const setHistoryList = (arr) => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(arr));
};
