# 《玫瑰的名字》修道院漫游

基于小说空间描写的交互式三维复原。网页可通过键盘、鼠标或触屏摇杆探索。场景手记说明了原文依据与补绘部分。

## 入口

- [藏书馆迷宫](index.html)
- [修道院全景及平面图](abbey/index.html)
- [室内探访](chambers/index.html)

## 发布到 GitHub Pages

将本压缩包解压，把其中的文件和子目录一起上传到仓库根目录，保留目录结构。确保仓库首页可以直接看到 index.html、abbey 和 chambers。

在仓库 Settings → Pages 中选择 Deploy from a branch，指定存放文件的分支及 /(root)，保存。部署完成后，从同一页面打开站点。站点首页为藏书馆，可点「修道院全景」进入院区。

## 本地预览

在解压目录运行 python3 -m http.server 8000，然后在浏览器打开 http://localhost:8000/ 。

Three.js 随包提供，许可见 three-LICENSE.txt。所有场景资源均已包含，无需安装 npm 依赖。
