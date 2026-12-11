# JoeyHub · 时光之屋

JoeyHub 是一个以西温海岸为灵感的互动个人网站。首页是一栋面朝太平洋的 3D 家庭别墅，访客可以旋转视角、拉近观察，也可以切换到花园、露台和室内房间。

- **探索别墅** · 拖动旋转、滚轮或双指缩放，使用底部按钮切换视角、进入房间或打开夜景。
- **Viola 相册** · 点击场景中的 Viola 或顶部「Viola」，打开照片相框。
- **Joey 简介** · 点击场景中的 Joey 或顶部「Joey」，进入 `/joey/` 查看个人简介和作品。点击简介左上角的「JoeyHub」返回首页。

首页使用 Three.js、WebGL 和原生 JavaScript。Joey 简介使用 React 和 Vite。两个页面使用同域链接，在本地和线上都可以直接往返。

## 本地启动

需要 Node.js、npm、Python 3 和支持 WebGL 2 的浏览器。在项目根目录 `JoeyHub/` 首次运行以下命令。前两条分别安装首页和 Joey 简介的依赖。

```sh
npm ci
npm --prefix joey ci
npm run dev
```

启动后打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。也可以直接访问 [http://127.0.0.1:4173/joey/](http://127.0.0.1:4173/joey/)。

修改首页后刷新浏览器即可。修改 Joey 简介时，可以重启开发服务器，或在另一个终端运行以下命令，等重新构建完成后刷新。

```sh
npm --prefix joey run build -- --watch
```

## 构建和部署

```sh
npm run build
```

构建产物位于 `dist/`，包含首页、场景资源和 `joey/` 简介。部署到 Hostinger 时，把 **`dist/` 里面的内容**上传到 `public_html/`，使 `index.html` 位于 `public_html/` 的第一层。

场景设计、目录结构和模型来源见 [project.md](project.md)。
