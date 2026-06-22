## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"] --> B["虚拟滚动网格组件"]
        A --> C["状态管理 (Zustand)"]
        A --> D["样式系统 (Tailwind CSS)"]
        B --> E["Canvas 渲染 / DOM 复用"]
        C --> F["画布数据 Store"]
        C --> G["UI 状态 Store"]
    end
    
    subgraph "数据层"
        H["JSON 画布数据 (Mock)"] --> I["类型定义 (JSON Schema)"]
        J["Mock 数据生成器"] --> H
    end
    
    subgraph "算法层"
        K["错区判定算法"] --> L["相邻进度差检测"]
        K --> M["孤岛检测算法"]
    end
    
    subgraph "部署层"
        N["Vite 构建产物"] --> O["Node.js 静态服务"]
        O --> P["Docker Compose 打包"]
    end
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **图标库**：lucide-react
- **虚拟滚动**：自定义虚拟滚动实现（支持双向滚动）
- **部署方式**：Docker Compose + Node.js express 静态服务

## 3. 目录结构

```
tl-0140-1/
├── src/
│   ├── components/
│   │   ├── grid/              # 网格相关组件
│   │   │   ├── VirtualGrid.tsx      # 虚拟滚动主组件
│   │   │   ├── GridCell.tsx         # 单个格子
│   │   │   ├── RowHighlighter.tsx   # 行高亮层
│   │   │   └── SelectionOverlay.tsx # 框选遮罩
│   │   ├── detail/            # 详情弹窗
│   │   │   └── CellDetailModal.tsx
│   │   ├── layout/            # 布局组件
│   │   │   ├── Header.tsx
│   │   │   ├── CategoryBar.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── ZoomControl.tsx
│   │   │   └── StatusBar.tsx
│   │   └── common/            # 通用组件
│   ├── hooks/                 # 自定义 hooks
│   │   ├── useVirtualScroll.ts
│   │   ├── useGridSelection.ts
│   │   └── useSearchPulse.ts
│   ├── store/                 # Zustand stores
│   │   ├── canvasStore.ts
│   │   └── uiStore.ts
│   ├── types/                 # TypeScript 类型
│   │   └── canvas.ts
│   ├── utils/                 # 工具函数
│   │   ├── mockData.ts
│   │   ├── detection.ts       # 错区判定算法
│   │   └── schema.ts          # JSON Schema
│   ├── pages/
│   │   └── ProgressWall.tsx   # 主页面
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── server/                    # Node 静态服务
│   └── server.js
├── docker-compose.yml
├── Dockerfile
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 4. 核心算法与数据模型

### 4.1 JSON Schema

```json
{
  "canvas": {
    "rows": 120,
    "cols": 80,
    "categories": [
      { "id": "landscape", "name": "风景", "rowRange": [0, 40] },
      { "id": "portrait", "name": "人物", "rowRange": [40, 80] },
      { "id": "text", "name": "文字", "rowRange": [80, 120] }
    ]
  },
  "legend": {
    "symbolMap": {
      "A1": { "drillCode": "DMC-601", "color": "#FF6B6B", "name": "珊瑚红" },
      "B2": { "drillCode": "DMC-702", "color": "#4ECDC4", "name": "薄荷绿" }
    }
  },
  "cells": [
    { "row": 0, "col": 0, "symbol": "A1", "progress": 0.75, "totalDrills": 200 }
  ],
  "drillOrder": ["A1", "B2", "C3"]
}
```

### 4.2 错区判定伪代码

```
函数 检测相邻进度差(格子矩阵, 阈值=0.3):
    风险边界列表 = 空数组
    
    对于 每行 i 从 0 到 行数-1:
        对于 每列 j 从 0 到 列数-1:
            当前进度 = 格子[i][j].进度
            
            // 检查右边相邻
            如果 j < 列数-1:
                右邻进度 = 格子[i][j+1].进度
                如果 |当前进度 - 右邻进度| > 阈值:
                    将 (i,j) 与 (i,j+1) 加入风险边界
            
            // 检查下边相邻
            如果 i < 行数-1:
                下邻进度 = 格子[i+1][j].进度
                如果 |当前进度 - 下邻进度| > 阈值:
                    将 (i,j) 与 (i+1,j) 加入风险边界
    
    返回 风险边界列表

函数 检测孤岛(格子矩阵, 高进度阈值=0.7, 低进度阈值=0.3):
    孤岛列表 = 空数组
    
    对于 每行 i 从 0 到 行数-1:
        对于 每列 j 从 0 到 列数-1:
            当前进度 = 格子[i][j].进度
            
            如果 当前进度 >= 高进度阈值:
                低进度邻居数 = 0
                邻居总数 = 0
                
                对于 四个方向 (上、下、左、右):
                    如果 邻居在矩阵范围内:
                        邻居总数 += 1
                        如果 邻居进度 <= 低进度阈值:
                            低进度邻居数 += 1
                
                // 超过一半邻居是低进度，则判定为孤岛
                如果 邻居总数 > 0 且 低进度邻居数 / 邻居总数 > 0.5:
                    将 (i,j) 加入孤岛列表
    
    返回 孤岛列表
```

### 4.3 虚拟滚动策略

- **首屏 40×30 = 1200 格**，目标渲染 < 350ms
- **可视区外缓冲**：上下各 2 行，左右各 3 列，避免快速滚动时白屏
- **格子复用**：使用 DOM 元素池复用，减少 GC 压力
- **渲染优化**：
  - 使用 `will-change: transform` 提升合成层
  - 格子使用绝对定位 + transform 偏移
  - 进度条使用 CSS 渐变，避免重绘

## 5. 性能指标

| 指标 | 目标 | 测量方式 |
|------|------|----------|
| 首屏渲染（40×30） | < 350ms | Chrome Performance 面板 |
| 滚动帧率 | ≥ 55fps | Chrome DevTools FPS 仪表 |
| 框选响应延迟 | < 50ms | 鼠标按下到遮罩显示 |
| 搜索定位延迟 | < 100ms | 输入到 scrollIntoView |

## 6. 部署方案

### 6.1 Docker Compose 配置

- **服务名**：diamond-progress-wall
- **镜像构建**：多阶段构建（构建阶段 + 运行阶段）
- **端口映射**：宿主机 8080 → 容器 3000
- **静态服务**：Node.js Express 提供构建产物
- **健康检查**：`/health` 端点返回 200

### 6.2 构建流程

1. 前端 `npm run build` 生成 dist 目录
2. Docker 构建阶段复制源码，安装依赖，执行构建
3. 运行阶段仅复制 dist + server 目录
4. Node express 监听 3000 端口提供静态文件
