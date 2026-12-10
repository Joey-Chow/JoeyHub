# JoeyHub V1.0 · 时光之屋

## 视觉方向

西温海岸风格的虚拟家庭别墅。按参考图建模的三层现代住宅，包含错落的白色体块、深灰平屋檐、木饰面、转角落地窗、石柱门廊及玻璃栏杆。长沙滩沿连续的海岸线延伸，别墅、花园和泳池坐在面海的岩台上。木栈道从岩台下到沙滩，再向水面延伸成码头。宽阔的院子用树篱围合，内有枫树、樱花树、桦树、步道和儿童游乐角。游乐角有蹦床、双座秋千和滑梯，小女孩会在蹦床、秋千和滑梯之间随机切换。别墅后方是针叶林和两层错落的雪山山脉。日景展示材质，夜景用暖光照亮露台。

## 当前原型

- 别墅由 Three.js 在 `src/models/villa.js` 中建模，背面和室内依据参考图的风格补全。雪山使用本地 GLB 模型。海面、连续的陆地与沙滩、松林、码头、加宽的泳池和三位家庭角色使用程序化几何。
- 游艇、面向车行大门的 Model Y 与皮卡、庭院植栽、环绕树篱和两道门由 Three.js 在 `src/models/estate.js` 和 `src/models/vehicles.js` 中建模。
- 每次载入随机安排 Joey、Sarah 和小女孩的活动，也有机会看到三人一起沿沙滩散步。泳池旁有三把躺椅。
- 鼠标或触控旋转与缩放。可直接切换海岸、花园、露台视角。
- 日景与夜景切换。遵循系统减少动态效果设置。
- 点击小女孩或「照片相框」打开照片。语音和其他家庭资料可作为后续互动内容接入。

## 视觉制作顺序

1. 按参考图建立别墅模型，用连续地形布置海岸，用现成 GLB 布置雪山。
2. 用 Blender 精修植物、人物和建筑细节，导出分区 GLB。
3. 做材质和照明测试，调整玻璃、露台照明及水面。重点测试手机取景和操作。
4. 建立人物和道具热点，关联照片、文字与按需播放的声音。

## 项目结构

| 位置 | 职责 |
|---|---|
| `index.html` | HTML 入口和 Three.js 路径映射 |
| `src/main.js` | 组装场景、视角、光照及动画循环 |
| `src/scene/` | 海岸、海面、针叶林和雪山的加载与摆放 |
| `src/models/` | 用代码生成的别墅、庭院、车辆与游艇、家庭角色和小狗 |
| `src/interactions/hotspot.js` | 3D 对象的点击、遮挡判断、触屏容差和悬停提示 |
| `src/ui/` | 照片相框与页面样式 |
| `assets/` | 浏览器读取的 GLB、照片和缩略图 |

新增用代码生成的对象时，把生成函数放在 `src/models/`，再到 `src/main.js` 组装。导入的 GLB、贴图和音频放在 `assets/`。现有照片互动通过 `bindHotspot` 配置对象、提示元素和点击回调，可用同样的方式为其他对象接入互动。

## 模型来源

| 文件 | 来源 | 许可 |
|---|---|---|
| `assets/snowy-mountain-peak.glb` | [Snowy Mountain Peak · Mint](https://mint.gg/free-3d-models/snowy-mountain-peak) | CC0 1.0 |

模型由 Three.js 的 GLTFLoader 从项目目录读取。雪山加载一次，在场景中复用。

## 技术栈和运行

当前使用 Three.js、WebGL、GLSL、原生 HTML/CSS/JavaScript 与 npm。开发服务器由 Python 3 提供。

```sh
npm ci
npm run dev
```

打开 http://127.0.0.1:4173/ 。后续模型采用 Blender 与 glTF/GLB。家庭内容接入后再增加身份认证和私有媒体存储。

## Hostinger 部署

以静态站点上传 `index.html`、`src/` 与需要公开的 `assets/`，保持目录层级。如果使用先前部署包中的 `vendor/three/`，将部署副本 `index.html` 的 import map 中两处 `./node_modules/three/` 改为 `./vendor/three/`。Three.js 的附加模块通过同一份 import map 解析。
