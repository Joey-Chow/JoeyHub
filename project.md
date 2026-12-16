# JoeyHub V1.0 · 时光之屋

## 视觉方向

西温海岸风格的虚拟家庭别墅。按参考图建模的三层现代住宅，包含错落的白色体块、顶层的深灰色双坡尖顶、两翼的平屋檐、木饰面、转角落地窗、石柱门廊及玻璃栏杆。海面位于别墅前方，另外三侧为连续陆地和丘陵，长沙滩沿海岸线延伸，别墅、花园和泳池坐在面海的岩台上。木栈道从岩台下到沙滩，再向水面延伸成码头。宽阔的院子用树篱围合，内有樱花、观赏树、步道和儿童游乐角。游乐角有蹦床、双座秋千和滑梯，小女孩会在蹦床、秋千和滑梯之间随机切换。别墅后方的草地覆盖针叶林，远处是加高、加宽的冰川雪山。日景为蓝天白云，夜景用暖光照亮露台。

## 当前原型

- 别墅由 Three.js 在 `src/models/villa.js` 中建模，背面和室内依据参考图的风格补全。雪山使用本地 GLB 模型。海面、连续的陆地与沙滩、码头、加宽的泳池和三位家庭角色使用程序化几何。
- 游艇、面向车行大门的 Model Y 与皮卡、庭院花坛、环绕树篱和两道门由 Three.js 在 `src/models/estate.js` 和 `src/models/vehicles.js` 中建模。
- 每次载入随机安排 Joey、Sarah 和小女孩的活动，也有机会看到三人一起沿沙滩散步。泳池旁有三把躺椅。
- 鼠标或触控旋转与缩放。可直接切换海岸、花园、露台视角。
- 日景与夜景切换。遵循系统减少动态效果设置。
- 点击 Viola 小人、人物边框或顶部「Viola」打开照片。点击 Joey 小人、人物边框或顶部「Joey」进入当前网站的 `/joey/`，点击简介左上角「Joey Chow」返回当前网站的首页。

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

新增用代码生成的对象时，把生成函数放在 `src/models/`，再到 `src/main.js` 组装。导入的 GLB、贴图和音频放在 `assets/`。通过 `bindHotspots` 配置可点击对象、边框提示元素和点击回调。

## 模型来源

| 文件 | 来源 | 许可 |
|---|---|---|
| `assets/mountain_glacier.glb` | [Mountain Glacier · solararchitect](https://sketchfab.com/3d-models/mountain-glacier-b649edc901764e40a7918964d1b76c5d) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |

模型由 Three.js 的 GLTFLoader 从项目目录读取。冰川模型调整了摆放比例，摆放在针叶林后方。白天的蓝天和云由 `src/scene/sky.js` 生成。

### 树木

围栏外的针叶林由 `src/scene/coast.js` 用几何体生成，以四批实例绘制。院内 8 处树木使用 `assets/tree/inside/` 内的四款模型。庭院树按原有种植位置缩放，同款模型共享几何和材质。

| 来源 | 许可 | 修改 |
|---|---|---|
| [Organics: Small Tree · ZoeChuiYan](https://sketchfab.com/3d-models/organics-small-tree-81f88945fc274c0da9fea9d777e8beb6) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 缩放，调整叶片透明度 |
| [Sakura · CubeModeller](https://sketchfab.com/3d-models/sakura-1c11b84612a247d59af523ef86c96d52) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 缩放，调整叶片透明度 |
| [Low Poly Big Old Tree · iGauravRajput](https://sketchfab.com/3d-models/low-poly-big-old-tree-3d-model-free-0fa336169ce544cd9125cb8103cc228c) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 缩放，合并网格 |
| [Mystical-[X]-Tree-II · -X-ScornGames](https://sketchfab.com/3d-models/mystical-x-tree-ii-699116310bfc4dcaae14f0bf9891a6e8) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 缩放，合并网格 |

## 技术栈和运行

当前使用 Three.js、WebGL、GLSL、原生 HTML/CSS/JavaScript 与 npm。开发服务器由 Python 3 提供。

```sh
npm ci
npm --prefix joey ci
npm run dev
```

打开 http://127.0.0.1:4173/ 。开发服务器从项目根目录提供首页，从 `joey/dist/` 提供 `/joey/`。每次启动会重新构建 Joey 简介。编辑简介期间，在另一个终端运行 `npm --prefix joey run build -- --watch`，构建结束后刷新浏览器即可查看修改。

## Hostinger 部署

按上面的步骤安装两处依赖后，在 JoeyHub 项目根目录运行 `npm run build`。生成的 `dist/` 包含首页、场景资源、Three.js 和 `joey/` 简介。每次成功构建都会更新整个 `dist/`。

把 `dist/` **里面的内容**上传到 Hostinger 的网站根目录 `public_html/`，保持 `index.html`、`joey/`、`assets/`、`src/` 和 `vendor/` 的相对位置。如果同一个 `public_html/` 里还托管了其他项目，只更新 JoeyHub 对应的文件和目录。

可通过 `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist` 在本地预览部署产物。Joey 简介的环境变量配置见 `joey/README.md`。

### 顶层主卧

从底部「主卧」进入室内视角，可拖动或用方向键环顾。双人床、床头柜和双人沙发来自 Quaternius 的 [Furniture Pack · Poly Pizza](https://poly.pizza/bundle/Furniture-Pack-pgvx8Zkq8v)，授权为 CC0。三个 GLB 文件位于 `assets/bedroom/`，首页打开后与雪山并行加载，外景可透过顶层窗户看到家具。现代衣柜、绿植、室内摆放、木地板和墙面饰面由 `src/models/bedroom.js` 定义。


### 家庭角色模型

`src/models/custom-character.js` 用 Three.js 几何体按照片设计三名风格化角色。Joey 穿黑色印花 T 恤、深蓝短裤和白鞋，Sarah 穿蓝紫色连衣裙和黑色腰带，Viola 穿彩色印花裙。三人均有髋部、躯干、头部和四肢的关节层级。动作与场景路线由 `src/models/family.js` 连接。照片用于服装和比例参考。

### Viola 的房间

二楼左翼为儿童房。从底部「Viola 的房间」按钮进入，拖动或按方向键环顾。木地板、彩虹装饰画、地毯、阅读坐垫和玩具箱由 `src/models/viola-room.js` 生成。下列 Poly Pizza 家具均为 CC0，已随项目保存于 `assets/viola-room/` 并在首页后台加载。

| 文件 | Poly Pizza 来源 |
| --- | --- |
| `bed.glb` | [Bed Single · Kenney](https://poly.pizza/m/sn8az3odMR) |
| `desk.glb` | [Desk · Quaternius](https://poly.pizza/m/V86Go2rlnq) |
| `chair.glb` | [Desk Chair · Kenney](https://poly.pizza/m/CKSz6PB1vO) |
| `bookcase.glb` | [Bookcase with Books · Quaternius](https://poly.pizza/m/tACDGJ4CGW) |

### 客厅

一楼左翼为客厅。底部「客厅」按钮进入室内，可拖动或按方向键环顾。木地板、电视柜、海岸挂画、地毯、绿植和照明由 `src/models/living-room.js` 定义。下列 CC0 家具随项目保存在 `assets/living-room/`，随首页后台加载。

| 文件 | Poly Pizza 来源 |
| --- | --- |
| `sofa.glb` | [Couch Large · Quaternius](https://poly.pizza/m/6MoOyPtetL) |
| `armchair.glb` | [Couch Small · Quaternius](https://poly.pizza/m/ZOPP3KzNIk)（由 FBX 转换） |
| `coffee-table.glb` | [Coffee Table · Kenney](https://poly.pizza/m/y4ZU5S7RuD) |
| `television.glb` | [Television · Kenney](https://poly.pizza/m/9trLeWoBek) |
| `floor-lamp.glb` | [Light Floor · Quaternius](https://poly.pizza/m/eBQtooeh43) |
