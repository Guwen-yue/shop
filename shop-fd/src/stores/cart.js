import { defineStore } from "pinia";
import { changeCount, delSelect, getCartList } from "@/api/cart";
import { Toast } from "vant";

export const useCartStore = defineStore("cart", {
  state: () => ({
    cartList: [],
  }),

  getters: {
    cartTotal: (state) =>
      state.cartList.reduce((sum, item) => sum + item.goods_num, 0),

    selCartList: (state) => state.cartList.filter((item) => item.isChecked),

    selCount() {
      return this.selCartList.reduce((sum, item) => sum + item.goods_num, 0);
    },

    selPrice() {
      return this.selCartList
        .reduce((sum, item) => sum + item.goods_num * item.goods.goods_price_min, 0)
        .toFixed(2);
    },

    isAllChecked: (state) =>
      state.cartList.length > 0 && state.cartList.every((item) => item.isChecked),
  },

  actions: {
    toggleCheck(goodsId) {
      const goods = this.cartList.find((item) => item.goods_id === goodsId);
      if (goods) goods.isChecked = !goods.isChecked;
    },

    toggleAllCheck(flag) {
      this.cartList.forEach((item) => {
        item.isChecked = flag;
      });
    },

    changeCountLocal({ goodsId, goodsNum }) {
      const goods = this.cartList.find((item) => item.goods_id === goodsId);
      if (goods) goods.goods_num = goodsNum;
    },

    async getCartAction() {
      const { data } = await getCartList();
      data.list.forEach((item) => {
        item.isChecked = true;
      });
      this.cartList = data.list;
    },

    async changeCountAction({ goodsNum, goodsId, goodsSkuId }) {
      this.changeCountLocal({ goodsId, goodsNum });
      await changeCount(goodsId, goodsNum, goodsSkuId);
    },

    async delSelect() {
      const ids = this.selCartList.map((item) => item.id);
      await delSelect(ids);
      Toast("删除成功");
      await this.getCartAction();
    },
  },
});
