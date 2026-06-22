import { describe, it, expect, beforeEach } from "vitest";
import { getInfoSync, getHistoryListSync } from "@/utils/storage";

describe("storage utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("getInfoSync 返回默认值", () => {
    const result = getInfoSync();
    expect(result).toEqual({ token: "", userId: "" });
  });

  it("getHistoryListSync 返回默认空数组", () => {
    const result = getHistoryListSync();
    expect(result).toEqual([]);
  });

  it("localStorage 写入后 getInfoSync 能读取", () => {
    const data = { token: "test_token", userId: "123" };
    localStorage.setItem("hm_shopping_info", JSON.stringify(data));
    const result = getInfoSync();
    expect(result).toEqual(data);
  });

  it("localStorage 写入后 getHistoryListSync 能读取", () => {
    const data = ["手机", "电脑"];
    localStorage.setItem("hm_history_list", JSON.stringify(data));
    const result = getHistoryListSync();
    expect(result).toEqual(data);
  });
});
