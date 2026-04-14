# MediaPipe Vision Studio

> 基于 [MediaPipe Tasks Vision](https://developers.google.com/mediapipe/solutions/vision) 的浏览器端实时视觉 AI 演示平台，使用 Vue 3 + TypeScript 构建。

## 功能概览

| 模块 | 路由 | 说明 | 状态 |
|------|------|------|------|
| 控制台 | `/dashboard` | 项目总览与导航入口 | ✅ 可用 |
| 人脸检测 | `/face-detect` | 基于 BlazeFace 的实时人脸检测与边界框绘制 | ✅ 可用 |
| 手势识别 | `/gesture` | 21 个手部关键点追踪 + 手势分类（Thumb_Up、Victory 等） | ✅ 可用 |
| **姿态估计** | **`/pose`** | **33 个身体关键点的实时人体骨架追踪与可视化** | ⚠️ **尚未调试成功** |
| 个人中心 | `/profile` | 用户信息管理 | ✅ 可用 |

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | **Vue 3** (Composition API `<script setup>`) |
| 构建工具 | **Vite 6** |
| 语言 | **TypeScript ~5.6** |
| UI 组件库 | **Element Plus** |
| 样式 | **SCSS** (BEM + 设计令牌变量) |
| 路由 | **Vue Router 4** |
| 状态管理 | **Pinia** |
| AI 引擎 | **@mediapipe/tasks-vision ^0.10.34** |

## 项目结构

```
mediapipe/
├── src/
│   ├── views/                  # 页面组件
│   │   ├── Dashboard.vue       # 控制台首页
│   │   ├── FaceDetect.vue      # 人脸检测（BlazeFace）
│   │   ├── Gesture.vue         # 手势识别（GestureRecognizer）
│   │   ├── Pose.vue            # 姿态估计（PoseLandmarker）
│   │   ├── Login.vue           # 登录页
│   │   ├── Register.vue        # 注册页
│   │   └── Profile.vue         # 个人中心
│   ├── utils/
│   │   ├── faceDetector.ts     # 人脸检测器工厂函数
│   │   ├── gestureRecognizer.ts# 手势识别器工厂函数
│   │   └── poseLandmarker.ts   # 姿态估计器工厂函数
│   ├── api/                    # 后端 API 接口层
│   ├── stores/                 # Pinia 状态管理
│   ├── router/                 # Vue Router 配置 & 路由守卫
│   ├── styles/
│   │   └── variables.scss      # 全局设计变量（颜色、字体、mixin）
│   ├── components/layout/      # 布局组件
│   ├── App.vue                 # 根组件
│   └── main.ts                 # 应用入口
├── public/                     # 静态资源
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── env.d.ts
```

## 快速开始

### 环境要求

- **Node.js** >= 18
- **pnpm**（推荐）或 npm
- 现代浏览器（Chrome / Edge / Safari），需支持：
  - `navigator.mediaDevices.getUserMedia`（摄像头访问）
  - WebGL（GPU 推理加速）

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

启动后自动在浏览器打开 `http://localhost:3000`

### 构建生产版本

```bash
pnpm build
```

### 预览生产构建

```bash
pnpm preview
```

## 各模块详细说明

### 1️⃣ 人脸检测 (`/face-detect`)

- **模型**: BlazeFace Short Range
- **功能**: 实时检测视频流中的人脸，绘制边界框和 6 个面部关键点
- **特性**: 最多支持 10 张人脸同时检测，GPU 加速推理，置信度显示

### 2️⃣ 手势识别 (`/gesture`)

- **模型**: GestureRecognizer
- **功能**: 追踪每只手 21 个关键点，识别常见手势类别
- **支持手势**: Thumb_Up, Thumb_Down, Open_Palm, Victory, Pointing_Up, Closed_Fist 等
- **特性**: 最多同时检测 2 只手，手部骨架连线可视化，手势标签实时叠加显示

### 3️⃣ 姿态估计 (`/pose`) ⚠️

> **⚠️ 当前状态：尚未调试成功**

- **模型**: Pose Landmark Heavy (Pose Landmarker)
- **预期功能**: 33 个身体关键点的实时人体姿态追踪与骨架可视化
- **关键点分布**: 面部 10 点 + 手臂 14 点 + 躯干 4 点 + 腿部 20 点
- **已知问题**: 该模块目前处于开发调试阶段，可能存在以下问题之一或组合：
  - 模型加载失败（网络问题或 CDN 资源不可用）
  - 检测结果未正确渲染到 Canvas
  - 关键点坐标映射异常
  - 性能问题导致帧率过低

**相关文件**:
- 视图: `src/views/Pose.vue`
- 工具函数: `src/utils/poseLandmarker.ts`

### 4️⃣ 用户系统

- 登录 / 注册页面
- 路由守卫（`router/guards.ts`）保护需要认证的页面
- 后端 API 对接（`src/api/index.ts`）

## 开发注意事项

- 项目使用 **SCSS Modules** 风格，全局样式变量定义在 `src/styles/variables.scss`
- 所有视觉 AI 模块均通过 `utils/` 目录下的工厂函数创建 detector 实例
- 摄像头分辨率默认设置为 **1280x720**
- 使用 `requestAnimationFrame` 驱动检测循环，并内置 FPS 计数器

## License

MIT
