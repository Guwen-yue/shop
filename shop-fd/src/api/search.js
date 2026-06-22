import request from "@/utils/request";

// 获取搜索历史列表
export const getSearchHistory = () => {
  return request.get("/search/history");
};

// 添加搜索历史
export const addSearchHistory = (keyword) => {
  return request.post("/search/history", { keyword });
};

// 清空搜索历史
export const clearSearchHistory = () => {
  return request.delete("/search/history");
};
