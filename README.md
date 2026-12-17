# GateMate

机场室内步行引导客户端，使用 Expo、React Native 和 TypeScript。iOS、Android、Web 共用同一个工程。

当前版本使用虚构的 T2 出发层平面图，从 3 号安检口出发。点标题可切换 B12、B16、B20，点「下一步」手动确认进度。距离为示例值，预计时间按每分钟 60 米估算。**没有实时定位或真实机场数据，不能用于现场导航。**

## 开始开发

使用 Node.js 24 LTS（至少 24.3）和 npm。在仓库根目录执行以下命令，无需账号或 API Key。

```sh
npm ci
npm run web
```

手机预览用 `npm start`。手机和开发机需要网络互通，并安装支持当前 Expo SDK 的 Expo Go。远程云环境的二维码可能无法直接连接，可以先用 Web 验证流程。接入自定义原生模块后需要改用 development build。

## 工程结构

| 路径 | 职责 |
| --- | --- |
| `index.ts`、`src/App.tsx` | 注册应用，选择数据源和地图，处理加载、空结果、失败与重试 |
| `src/navigation/routes.ts` | 前端路线模型，计算当前步骤、剩余距离和预计时间 |
| `src/features/guidance/` | 引导界面、登机口切换和可替换的示意图 |
| `src/integrations/airport/` | 机场模拟数据、HTTP 请求与响应解码入口 |
| [src/integrations/outdoor/](src/integrations/outdoor/) | 高德与室内导航的衔接计划，尚未接入 SDK |
| `tests/` | 路线、HTTP 单元测试和浏览器交互测试 |
| [CI 工作流](.github/workflows/ci.yml)、[EAS 配置](eas.json) | 自动检查与手动云构建 |

## 接入机场后端

`Route` 仅是界面使用的数据结构，后端可独立设计协议。联调时先拿到测试地址、鉴权方式、一条成功路线和错误示例，确认入口与登机口 ID、楼层、距离单位、地图坐标及位置更新方式。

1. 在 `src/integrations/airport/` 新增真实适配器。若为 HTTP JSON，可使用 `createRouteLoader(request, decode)`。在 `request` 中构造请求并向 fetch 传递 signal。在 `decode` 中验证原始响应，转换为前端路线。检查唯一 ID、非空路段、合法方向和正数距离。
2. 根据真实地图与定位协议扩展模型和地图组件。当前 `DemoMap` 仅理解内置的三个登机口，不能直接接收真实路线。
3. 在 `src/App.tsx` 同时更换加载函数、地图组件与演示标志。真实服务报错时显示错误并提供重试，避免混入模拟导航。保留演示入口供测试，使用脱敏数据为适配器补测试。
4. 客户端可公开的服务地址可用 `EXPO_PUBLIC_*` 变量。打包后这些值对用户可见。服务端密钥、签名文件和个人凭证不要提交到 Git 或打入客户端。

## 验证和交付

[GitHub Actions](https://github.com/panzersaikou/gatemate_V1/actions) 在提交到 main、发起或更新 PR 时运行，也可手动触发。本地复现顺序如下。

```sh
npm ci
npm run check
npm run bundle
npx playwright install --only-shell chromium
npm run test:e2e
```

- `check` 依次执行 ESLint、TypeScript 和 Node 单元测试。
- `bundle` 导出 iOS、Android 和 Web 资源到 `dist/`，不生成签名安装包。
- Playwright 启动本地 4173 端口测试导出的 Web 页面。修改代码后先重新导出。在已有 Chromium 的 Linux 机器上可跳过浏览器下载，使用 `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e`。

### 手动构建安装包

CI 不触发付费构建或发布。首次构建前由项目负责人使用 Expo 账号运行 `npx eas-cli login` 和 `npx eas-cli init`，在 app.json 中设置团队确认的 `ios.bundleIdentifier` 和 `android.package`，再配置签名。iOS 真机内测需 Apple 开发者团队和设备注册。

```sh
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile preview --platform ios
```

`preview` 用于内部安装，Android 输出 APK。商店构建用 `production`，提交审核是独立步骤。详见 [Expo EAS Build](https://docs.expo.dev/build/setup/)。
