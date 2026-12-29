# Glash 官方插件仓库 (`gangz1o/glash-plugins`)

面向 **Glash** 控制中心的官方精选插件商店与社区插件联盟标准模板。

> **小白用户**：无需手动下载本仓库！直接打开 Glash 面板左侧 **「插件」** 即可一键浏览、安装、表单配置与更新。  
> **插件开发者**：只需 5 分钟，照着下方的最小规范写一个 `plugin.json` + `main.js`，即可提 PR 上架官方商店，或发布到自己的 GitHub 仓库加入 **Glash 插件联盟**！

---

## 目录结构规范

```text
glash-plugins/
├── registry.json                    # 由 GitHub Action 自动生成，请勿手动修改
├── alliance.json                    # 官方收录的社区联盟插件仓库名录
├── scripts/build-registry.mjs       # 规范校验 + SHA256 签名 + 索引生成脚本
├── .github/workflows/
│   └── build-registry.yml           # PR 自动检查 + 合并自动刷新 registry.json
└── plugins/
    └── <plugin-id>/                 # 2-49 位小写字母/数字/短横线
        ├── plugin.json              # 元数据、权限、表单 configSchema、更新日志
        ├── main.js                  # 插件逻辑（运行在 Glash 纯 Go Goja 沙箱）
        ├── icon.svg                 # 插件图标（推荐 64x64 SVG，支持 png/webp，≤128KB）
        └── README.md                # 使用说明（商店详情页直接渲染）
```

---

## 5 分钟开发一个 Glash 插件

### 1. 编写 `plugin.json`

```json
{
  "id": "my-first-plugin",
  "name": "我的第一个插件",
  "description": "一句话清晰描述插件用途",
  "icon": "icon.svg",
  "author": "你的名字",
  "authorUrl": "https://github.com/yourname",
  "homepage": "https://github.com/gangz1o/glash-plugins/tree/main/plugins/my-first-plugin",
  "version": "1.0.0",
  "minGlashVersion": "3.2.0",
  "labels": ["分流", "工具"],
  "capabilities": ["compile"],
  "permissions": [],
  "history": {
    "1.0.0": "初始版本发布"
  },
  "configSchema": [
    {
      "key": "targetGroup",
      "label": "目标策略组",
      "type": "proxy_group_select",
      "default": "🚀 节点选择"
    }
  ]
}
```

### 2. 编写 `main.js`

按 `capabilities` 声明导出对应顶层函数：

- **`compile`** → `function onCompile(config, ctx) { return config; }`
  - 严格离线纯函数，绝不开放网络权限；支持 `ctx.settings`、`ctx.profileName`、`ctx.helpers`。
  - 编译后经过安全审计：未声明 `config:add_proxies` 时不可新增外部代理节点，且永远不可篡改 `external-controller` / `secret` / `authentication`。
- **`cron`** → `function onCron(ctx) {}`
- **`action`** → `function onAction(actionId, payload, ctx) { return { message: "完成", refreshView: true }; }`
- **`notify`** → `function onNotify(event, ctx) {}`
- **`view`** → `function getView(ctx) { return { updatedAt, summary, alerts, tables }; }`

### 3. 本地校验与生成索引

```bash
node scripts/build-registry.mjs --check   # PR 规范与语法校验
node scripts/build-registry.mjs           # 重新生成 registry.json 与 SHA256
```

### 4. 加入「Glash 插件联盟」

如果你希望独立维护自己的插件仓库：
1. 复制本仓库结构（含 `scripts/build-registry.mjs` 与 `.github/workflows/build-registry.yml`）；
2. 在 Glash 面板 **「插件 → 仓库管理 → 添加第三方插件仓库」** 填入你的 GitHub 仓库地址即可直接使用；
3. 如希望推荐给所有 Glash 用户，欢迎提 PR 将你的仓库信息加入 `alliance.json`！
