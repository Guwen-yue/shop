import { getInfoSync, setInfo, removeInfo } from "@/utils/storage";

export default {
  namespaced: true,
  state() {
    return {
      userInfo: getInfoSync(),
    };
  },
  mutations: {
    setUserInfo(state, obj) {
      state.userInfo = obj;
      setInfo(obj);
    },
    clearUserInfo(state) {
      state.userInfo = { token: "", userId: "" };
      removeInfo();
    },
  },
  actions: {
    logout({ commit }) {
      commit("clearUserInfo");
    },
  },
  getters: {},
};
