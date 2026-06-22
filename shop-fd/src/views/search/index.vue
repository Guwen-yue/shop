<template>
  <div class="search">
    <van-nav-bar title="商品搜索" left-arrow @click-left="$router.push('/')" />

    <van-search
      v-model="search"
      show-action
      placeholder="请输入搜索关键词"
      clearable
      autofocus
      @search="goSearch"
    >
      <template #action>
        <div @click="goSearch(search)">搜索</div>
      </template>
    </van-search>

    <!-- 搜索历史 -->
    <div class="search-history" v-if="history.length > 0">
      <div class="title">
        <span>最近搜索</span>
        <van-icon name="delete-o" size="16" @click="clear" />
      </div>
      <div class="list">
        <div
          class="list-item"
          v-for="item in history"
          :key="item"
          @click="goHistory(item)"
        >
          {{ item }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getHistoryListSync, setHistoryList } from "@/utils/storage";
import { getSearchHistory, addSearchHistory, clearSearchHistory } from "@/api/search";
import { Toast } from "vant";
export default {
  name: "SearchIndex",
  data() {
    return {
      search: "",
      history: getHistoryListSync(),
    };
  },
  created() {
    this.loadHistory();
  },
  methods: {
    // 加载搜索历史
    async loadHistory() {
      const token = this.$store.getters.token;
      if (token) {
        try {
          const { data } = await getSearchHistory();
          this.history = data.map((item) => item.keyword);
          // 同步到本地存储
          setHistoryList(this.history);
        } catch (err) {
          console.error("加载搜索历史失败:", err);
        }
      }
    },
    // 保存搜索历史
    async saveHistory(key) {
      const token = this.$store.getters.token;
      if (token) {
        try {
          await addSearchHistory(key);
          // 重新加载历史列表
          await this.loadHistory();
        } catch (err) {
          console.error("保存搜索历史失败:", err);
          // 降级到本地存储
          this.sortHistoryLocal(key);
        }
      } else {
        // 未登录，使用本地存储
        this.sortHistoryLocal(key);
      }
    },
    // 本地存储历史（降级方案）
    sortHistoryLocal(key) {
      key = key.trim();
      if (!key) return;
      const index = this.history.indexOf(key);
      if (index !== -1) {
        this.history.splice(index, 1);
      }
      this.history.unshift(key);
      this.history = this.history.slice(0, 10);
      setHistoryList(this.history);
    },
    goHistory(key) {
      this.$router.push({
        path: "/searchlist",
        query: { search: key },
      });
    },
    goSearch(key) {
      key = (key || "").trim();
      if (!key) {
        Toast("请输入搜索关键词");
        return;
      }
      this.saveHistory(key);
      this.$router.push({
        path: "/searchlist",
        query: { search: key },
      });
    },
    async clear() {
      const token = this.$store.getters.token;
      if (token) {
        try {
          await clearSearchHistory();
        } catch (err) {
          console.error("清空搜索历史失败:", err);
        }
      }
      this.history = [];
      setHistoryList([]);
    },
  },
};
</script>

<style lang="less" scoped>
.search {
  .searchBtn {
    background-color: #fa2209;
    color: #fff;
  }
  ::v-deep .van-search__action {
    background-color: #c21401;
    color: #fff;
    padding: 0 20px;
    border-radius: 0 5px 5px 0;
    margin-right: 10px;
  }
  ::v-deep .van-icon-arrow-left {
    color: #333;
  }
  .title {
    height: 40px;
    line-height: 40px;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 15px;
  }
  .list {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    padding: 0 10px;
    gap: 5%;
  }
  .list-item {
    width: 30%;
    text-align: center;
    padding: 7px;
    line-height: 15px;
    border-radius: 50px;
    background: #fff;
    font-size: 13px;
    border: 1px solid #efefef;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    margin-bottom: 10px;
  }
}
</style>
