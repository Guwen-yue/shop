<template>
  <div class="search">
    <van-nav-bar
      fixed
      title="商品列表"
      left-arrow
      @click-left="$router.go(-1)"
    />

    <van-search
      readonly
      shape="round"
      background="#ffffff"
      :value="searchLabel"
      show-action
      @click="$router.push('/search')"
    >
      <template #action>
        <van-icon class="tool" name="apps-o" />
      </template>
    </van-search>

    <!-- 排序选项按钮 -->
    <div class="sort-btns">
      <div
        class="sort-item"
        :class="{ active: sortType === 'default' }"
        @click="changeSort('default')"
      >
        综合
      </div>
      <div
        class="sort-item"
        :class="{ active: sortType === 'sales' }"
        @click="changeSort('sales')"
      >
        销量
      </div>
      <div
        class="sort-item"
        :class="{ active: sortType === 'price' }"
        @click="changeSort('price')"
      >
        价格
        <van-icon v-if="sortType === 'price'" :name="sortOrder === 'asc' ? 'arrow-up' : 'arrow-down'" />
      </div>
    </div>

    <div class="goods-list" v-if="proList.length">
      <GoodsItem
        v-for="item in proList"
        :key="item.goods_id"
        :item="item"
      ></GoodsItem>
    </div>

    <van-empty v-else-if="!loading" description="没有找到相关商品" />

    <div class="load-more" v-if="proList.length && !finished">
      <van-button block plain type="danger" :loading="loading" @click="loadMore">
        加载更多
      </van-button>
    </div>

    <div class="finished" v-if="proList.length && finished">没有更多了</div>
  </div>
</template>

<script>
import { getProList } from "@/api/product";
import GoodsItem from "@/components/GoodsItem1.vue";
export default {
  name: "SearchIndex",
  components: {
    GoodsItem,
  },
  computed: {
    querySearch() {
      return this.$route.query.search;
    },
    queryCategoryId() {
      return this.$route.query.categoryId;
    },
    searchLabel() {
      return this.querySearch || "搜索商品";
    },
  },
  data() {
    return {
      proList: [],
      page: 1,
      total: 0,
      lastPage: 1,
      loading: false,
      finished: false,
      sortType: "default",
      sortOrder: "desc",
    };
  },
  created() {
    this.getList(true);
  },
  watch: {
    "$route.query": {
      handler() {
        this.getList(true);
      },
    },
  },
  methods: {
    async getList(reset = false) {
      if (this.loading) return;
      if (reset) {
        this.page = 1;
        this.proList = [];
        this.finished = false;
      }

      this.loading = true;
      try {
        const {
          data: { list },
        } = await getProList({
          categoryId: this.queryCategoryId,
          goodsName: this.querySearch,
          page: this.page,
          sortType: this.sortType,
          sortOrder: this.sortOrder,
        });

        const rows = list.data || [];
        this.proList = reset ? rows : this.proList.concat(rows);
        this.total = list.total || 0;
        this.lastPage = list.last_page || 1;
        this.finished = this.page >= this.lastPage || this.proList.length >= this.total;
      } finally {
        this.loading = false;
      }
    },
    changeSort(type) {
      if (type === "price" && this.sortType === "price") {
        this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      } else {
        this.sortType = type;
        this.sortOrder = type === "price" ? "asc" : "desc";
      }
      this.getList(true);
    },
    loadMore() {
      if (this.loading || this.finished) return;
      this.page += 1;
      this.getList();
    },
  },
};
</script>

<style lang="less" scoped>
.search {
  padding-top: 46px;
  ::v-deep .van-icon-arrow-left {
    color: #333;
  }
  .tool {
    font-size: 24px;
    height: 40px;
    line-height: 40px;
  }

  .sort-btns {
    display: flex;
    height: 36px;
    line-height: 36px;
    background-color: #fff;
    position: sticky;
    top: 46px;
    z-index: 2;
    .sort-item {
      text-align: center;
      flex: 1;
      font-size: 16px;
      color: #333;
      &.active {
        color: #c21401;
        font-weight: 600;
      }
    }
  }
}

// 商品样式
.goods-list {
  background-color: #f6f6f6;
}

.load-more {
  padding: 12px 15px;
  background-color: #f6f6f6;
}

.finished {
  height: 42px;
  line-height: 42px;
  text-align: center;
  color: #999;
  font-size: 13px;
  background-color: #f6f6f6;
}
</style>
