import Vue from "vue";
import Vuex from "vuex";
import cart from "./modules/cart";
import user from "./modules/user";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {},
  getters: {
    token(state) {
      return state.user.userInfo.token;
    },
  },
  modules: {
    cart,
    user,
  },
});
