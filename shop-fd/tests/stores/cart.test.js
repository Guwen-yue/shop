import { describe, it, expect, beforeEach, vi } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useCartStore } from "@/stores/cart";

vi.mock("@/api/cart", () => ({
  getCartList: vi.fn().mockResolvedValue({
    data: {
      list: [
        {
          id: "1",
          goods_id: "g1",
          goods_sku_id: "s1",
          goods_num: 2,
          goods: { goods_name: "测试商品", goods_image: "", goods_price_min: 99 },
        },
      ],
    },
  }),
  changeCount: vi.fn().mockResolvedValue({}),
  delSelect: vi.fn().mockResolvedValue({}),
}));

describe("Pinia cart store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("初始状态 cartList 为空", () => {
    const store = useCartStore();
    expect(store.cartList).toEqual([]);
    expect(store.cartTotal).toBe(0);
  });

  it("toggleCheck 切换选中状态", () => {
    const store = useCartStore();
    store.cartList = [
      { goods_id: "g1", isChecked: false, goods_num: 1, goods: { goods_price_min: 10 } },
    ];
    store.toggleCheck("g1");
    expect(store.cartList[0].isChecked).toBe(true);
  });

  it("selPrice 计算选中商品总价", () => {
    const store = useCartStore();
    store.cartList = [
      { goods_id: "g1", isChecked: true, goods_num: 2, goods: { goods_price_min: 50 } },
      { goods_id: "g2", isChecked: false, goods_num: 1, goods: { goods_price_min: 100 } },
    ];
    expect(store.selPrice).toBe("100.00");
  });

  it("isAllChecked 全选判断", () => {
    const store = useCartStore();
    store.cartList = [
      { goods_id: "g1", isChecked: true, goods_num: 1, goods: { goods_price_min: 10 } },
      { goods_id: "g2", isChecked: true, goods_num: 1, goods: { goods_price_min: 10 } },
    ];
    expect(store.isAllChecked).toBe(true);
    store.toggleCheck("g1");
    expect(store.isAllChecked).toBe(false);
  });
});
