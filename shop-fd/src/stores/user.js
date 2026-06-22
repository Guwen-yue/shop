import { defineStore } from "pinia";
import { getInfoSync, setInfo, removeInfo } from "@/utils/storage";

export const useUserStore = defineStore("user", {
  state: () => ({
    userInfo: getInfoSync(),
  }),

  getters: {
    token: (state) => state.userInfo.token,
    isLogin: (state) => !!state.userInfo.token,
  },

  actions: {
    setUserInfo(obj) {
      this.userInfo = obj;
      setInfo(obj);
    },
    async logout() {
      this.userInfo = { token: "", userId: "" };
      await removeInfo();
    },
  },

  persist: {
    key: "hm_shopping_user_pinia",
    storage: localStorage,
  },
});
