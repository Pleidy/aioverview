export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/model-detail/index",
    "pages/platform-detail/index",
    "pages/compare/index",
    "pages/history/index",
    "pages/logs/index",
  ],
  window: {
    navigationBarTitleText: "AI Model Compare",
    navigationBarBackgroundColor: "#ffffff",
    navigationBarTextStyle: "black",
    backgroundColor: "#f5f5f5",
  },
  tabBar: {
    list: [
      { pagePath: "pages/index/index", text: "Home", iconPath: "assets/home.png", selectedIconPath: "assets/home-active.png" },
      { pagePath: "pages/logs/index", text: "Updates", iconPath: "assets/logs.png", selectedIconPath: "assets/logs-active.png" },
    ],
    color: "#999999",
    selectedColor: "#000000",
    backgroundColor: "#ffffff",
  },
});
