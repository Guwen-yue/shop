import Vue from "vue";
import VueRouter from "vue-router";

import Home from "@/views/layout/home.vue";
import Category from "@/views/layout/category.vue";
import Cart from "@/views/layout/cart.vue";
import User from "@/views/layout/user.vue";
import Layout from "@/views/layout/index.vue";

const SearchIndex = () => import("@/views/search/index.vue");
const SearchList = () => import("@/views/search/list.vue");
const Login = () => import("@/views/login/index.vue");
const ProDetail = () => import("@/views/prodetail/index.vue");
const Pay = () => import("@/views/pay/index.vue");
const MyOrder = () => import("@/views/myorder/index.vue");

import store from "@/store";

Vue.use(VueRouter);

const router = new VueRouter({
  routes: [
    { path: "/login", component: Login },
    { path: "/search", component: SearchIndex },
    { path: "/searchlist", component: SearchList },
    { path: "/prodetail/:id", component: ProDetail },
    {
      path: "/",
      component: Layout,
      redirect: "/home",
      children: [
        { path: "/home", component: Home },
        { path: "/category", component: Category },
        { path: "/cart", component: Cart },
        { path: "/user", component: User },
      ],
    },
    { path: "/layout", component: Layout },
    { path: "/myorder", component: MyOrder },
    { path: "/pay", component: Pay },
  ],
});

const authUrls = ["/pay", "/myorder"];
router.beforeEach((to, form, next) => {
  if (!authUrls.includes(to.path)) {
    // 非权限页面，直接放行
    next();
    return;
  }

  // 是权限页面，需要判断token
  const token = store.getters.token;
  if (token) {
    next();
  } else {
    next("/login");
  }
});
export default router;
