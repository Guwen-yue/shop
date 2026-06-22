const { defineConfig } = require("@vue/cli-service");
const WorkboxPlugin = require("workbox-webpack-plugin");

module.exports = defineConfig({
  publicPath: "./",
  transpileDependencies: true,
  configureWebpack: {
    plugins: [
      ...(process.env.NODE_ENV === "production"
        ? [
            new WorkboxPlugin.GenerateSW({
              clientsClaim: true,
              skipWaiting: true,
              runtimeCaching: [
                {
                  urlPattern: /^https:\/\/smart-shop\.itheima\.net\/.*$/,
                  handler: "NetworkFirst",
                  options: {
                    cacheName: "api-cache",
                    expiration: { maxEntries: 50, maxAgeSeconds: 5 * 60 },
                  },
                },
                {
                  urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
                  handler: "CacheFirst",
                  options: {
                    cacheName: "image-cache",
                    expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
                  },
                },
              ],
            }),
          ]
        : []),
    ],
  },
});
