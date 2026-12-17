# 墨泽 MOZE · 雨停之后，去湖心拔刀

**在线试玩：<https://appjgdymbf.github.io/moze/play/>　·　项目主页：<https://appjgdymbf.github.io/moze/>　·　离线包：[Releases](https://github.com/appjgdymbf/moze/releases/latest)**

> 代码、场景、文案与截图 © 2026 云渡川（appjgdymbf），采用 **PolyForm Noncommercial License 1.0.0**：个人学习、研究、非商业游玩与分享皆可，**禁止商业用途**。全文见 [LICENSE](LICENSE)。

![雨后初晴的湖畔](shots/02_explore.jpg)
![彩墨刀扇击杀](shots/04_sabre_fan.jpg)
![听湖亭 · 曲瓦三重檐](shots/08_pavilion.jpg)
![湖心平台的观测站](shots/14_bridge_radar.jpg)

## 关于这场雨，和这把刀

雨刚停。湖面浮着薄雾，旧木桥、石灯、听湖亭和蓝花楹都还挂着水汽。沿着土路向前，一座橙黑相间的钢铁栈桥从岸边伸向湖心，暖灯映在湿透的钢格栅上。走过去，桥的尽头是缓慢旋转的雷达，和一盏仍亮着青色遥测屏的废弃观测站。

这是一个用 **Three.js / WebGL2** 做的动作小品。你可以在湖边走到任何想去的地方，也可以拔刀迎上从湖面飞来的虫群。每一刀都是一道完整的弯刀刀气；斩落的一瞬，十余把彩墨小刀从金色扇轴依次展开，像把一整扇秋风泼进湖里，随后散作墨滴、云雾和湖面彩环。

亭子是曲瓦飞檐的，桥是钢的，雨是刚停的，刀是用来斩破这片寂静的。

## 立即玩

- **在线直接玩**：打开 <https://appjgdymbf.github.io/moze/play/>，无需安装。
- **先看项目界面**：<https://appjgdymbf.github.io/moze/>。
- **下载离线包**：到 [Releases](https://github.com/appjgdymbf/moze/releases/latest) 下载 `moze-v8.zip`，解压后双击 `PLAY.cmd`（或在该目录执行 `node server.cjs`），浏览器打开 <http://127.0.0.1:8793/>。需要 Node.js 18+。不要直接双击 `index.html`。
- **从源码运行**：`npm install` → `node tools/build.cjs` → `node dist/server.cjs`。

### 操作

点击画面锁定鼠标，移动鼠标可 360° 环视；WASD 走动，Shift 奔跑；`空格` 或「拔刀」开战；战斗中**左键**斩（可预输入三连斩）、**右键**弹反、**Shift / 空格**闪避、**Q** 墨意满时放彩墨刀扇、`Esc` 松开鼠标。

## 湖边有什么

### 雨后初晴
雨停后的第一缕太阳从云缝里落下，木、石、瓦、叶、钢都还是湿的。村路、岸边、亭前与桥头散着二十二片积水：水面贴合地形，带着水波、天空和周围树影亭角的颜色，雨圈一圈圈荡开；亭檐与桥架还有雨珠不断滴下。

![雨后地面：积水、涟漪与湿润的光](shots/16_after_rain_ground.jpg)

### 彩墨刀扇
刀是单刃弯刀：弧背上翘，刀腹向刀尖渐宽再收尖。每次斩击与弹反都带出半透明刀气，冷银蓝的刀背过渡到暖金的刀锋，还有一道残影跟着掠过。击杀时展开彩墨刀扇——每把小刀都有金柄、椭圆刀镡、弧形刀腹、暗脊亮刃与枯笔飞白，青金、朱霞、紫电、翠玉、赤焰五套色盘轮换。墨意满时按 Q，二十三把彩墨刀组成更大的扇面倾泻而下。只有击杀与大招会出现彩墨。

### 钢铁栈桥与湖心观测站
从《零号站》搬来的工业纹理在这里落了地：MetalWalkway001 开孔钢格栅铺成桥心，透过网格能看见湖水；两侧是 DiamondPlate001 菱形花纹钢板。圆管栏杆、圆角钢梁、两座龙门架上的搪瓷吊灯与贯穿全桥的锈管铜管，把你引向湖心的圆形平台。平台上有一台会转的七叶散热风扇、拱顶罐体、弧形软管与盘线，也有桅杆上缓慢旋转的雷达、闪烁的红色航标灯，以及一台屏幕仍亮着的遥测控制柜。

![钢铁栈桥入口](shots/11_bridge_entry.jpg)
![开孔钢格栅桥面上的暖灯](shots/12_bridge_deck.jpg)

### 听湖亭、石灯和碑
听湖亭换了新屋顶：三重檐由曲面捏出举折，四角上翘，垂脊末端带卷珠与铜铃；每层每面有九根弧形木椽、十五枚瓦当，共 108 根椽子、180 枚瓦当。亭下是倒角石台、圆木梁与圆柱栏杆。四盏石灯被重做成圆塔式灯——圆形叠涩基座、锥收灯柱、八边纸窗与十六边石帽。墨泽石碑的倒角石板与圆润碑座立在去往西岸的路边。

![圆塔石灯与桥头](shots/10_lantern.jpg)
![墨泽石碑](shots/09_stele.jpg)

### 湖面与光
1024²、一百一十八个多尺度方向波的水面法线，让涟漪近细远密；平面倒影、4K HDRI、ACES、Bloom 与 4× MSAA 叠出雨后的通透天光。120,000 根风摆草叶、900 朵野花、六棵蓝花楹、四层远山与一层薄雾，让这片湖岸可以慢慢走、慢慢看。

## 一局怎么打

- 三阵共十八只虫：龙蜻蜓与蜉蝣，第三阵有更耐打的精英。
- 虫身亮起橙光蓄势时按右键弹反，可打断、使其眩晕并掉两格血；左键三段连斩，收招前再点会自动接下一刀。
- 命中、弹反、击杀积攒墨意；满 100 按 Q 放「万象 · 彩墨刀扇」。
- 清完三阵，湖面归于平静并结算连斩与得分；被咬三次也只是回到雨后的湖边，满血后可再次拔刀。

## 运行与兼容

- 桌面版 **Chrome / Edge / Firefox**，支持 WebGL2 并开启硬件加速即可。手机与平板能浏览项目主页，游戏以键盘鼠标操作为主。
- 在线版首次进入要读取约 95 MB 的场景素材（HDRI、模型、贴图），请给它几秒到十几秒。
- 游戏会根据设备自动选择画质：核心数或内存较小的设备会进入轻量模式（更低的内部渲染分辨率、较少草叶与更小的阴影/反射贴图）；也可手动在网址后加 `?quality=low` 强制轻量模式。运行中若帧率持续偏低，会自动降低渲染分辨率至稳定。
- 如果浏览器没有可用的 WebGL2，游戏入口会直接显示说明与操作建议，而不是停在黑屏加载；初始化失败时也会给出重试、换浏览器或下载离线包的入口。

## 版本记录

- **v8 · 雨后初晴**：积水加入环境立方体贴图倒影、径向羽化水边、收敛的雨圈与 64 颗檐角/桥架残滴；瓦顶补上弧形木椽与瓦当。
- **v7 · 雨后的湖**：默认改为雨后初晴；湿木湿石湿瓦湿钢、贴地积水与涟漪；听湖亭换上曲面三重檐瓦顶。
- **v6 · 刀与曲线**：直剑重做为单刃弯刀；击杀换成彩墨刀扇。钢桥、机舱、控制台、石灯、石碑与亭子全部去方块化，圆角机壳里装上会转的风扇。
- **v5 · 稳帧与新湖光**：修复开战卡顿（常驻剑补光、加载预热）；1024² 多尺度水面法线；输入缓冲连斩、命中火花、微顿帧与受击回弹。
- **v1–v4**：湖畔场景、3D 彩墨击杀、三阵战斗、古亭石碑，以及可走上去的 SECTOR 07 钢铁栈桥与湖心雷达平台。

## 技术与文件

| 项 | 说明 |
|---|---|
| 渲染 | Three.js r187、WebGL2、自定义 GLSL、PMREM HDRI、4× MSAA HalfFloat、ACES、UnrealBloom、调色与颗粒暗角 |
| 场景 | 约 60×32 m 可走湖岸 + 约 28 m 钢栈桥与湖心圆台；四层远山与 2600 m 湖面 |
| 天气 | `rain` 默认天光、湿材质组、22 片物理材质积水、雨圈与 64 颗滴水粒子 |
| 性能 | 分层剔除草与粒子出反射、空墨迹画布休眠、常驻补光、加载时真实预热、自适应像素倍率 |
| 自动测试 | `node tests/run_all.cjs`：7 组 Playwright 回归（真实键鼠操作、移动/闪避/大招、钢桥步行、弹反、通关与落败） |

```text
moze/
├─ dist/          可玩构建：index.html、main.js、main.css、assets/、PLAY.cmd、server.cjs
├─ src/           源码：main.js、sword.js、inkpaint.js、ink.js、steelbridge.js、architecture.js、wet.js、meadow.js、bugs.js、post.js、audio.js 等
├─ site/          项目界面（GitHub Pages 根首页的来源）
├─ shots/         1920×1080 实机截图 01–16 与 stats.json
├─ tests/         Playwright 自动化回归与 last_run.log
├─ tools/         build.cjs、make_shots.cjs、perf_probe.cjs、test_pages.cjs、test_compat.cjs 等
└─ release/       各版本离线包（不纳入 Git；成品见 Releases）
```

重建：`node tools/build.cjs`；截图：`node tools/make_shots.cjs`；回归：`node tests/run_all.cjs`；页面自检：`node tools/test_pages.cjs`（需本地预览在 8811 端口）。

## 许可协议

- 本项目原创的代码、着色器、程序化场景/模型、界面、文档与截图采用 **PolyForm Noncommercial License 1.0.0**（SPDX：`PolyForm-Noncommercial-1.0.0`），完整文本见 [LICENSE](LICENSE)。
- **可以**：为个人学习、研究、实验、非商业游玩等非商业目的使用、复制、修改与分享；分发时须附带协议与版权声明。
- **不可以**：商业产品、付费服务、广告变现、公司内部商业运营等任何商业用途；不可移除版权与许可声明或暗示作者背书。
- 商业授权请联系 GitHub [@appjgdymbf](https://github.com/appjgdymbf) 另行取得书面许可。

## 素材与致谢

- Poly Haven：Evening Road 01 (Pure Sky) HDRI；以及 jacaranda_tree、boulder_01、rock_moss_set_01、dead_tree_trunk、tree_stump_01、fern_02、shrub_03、wild_rooibos_bush、nettle_plant、grass_medium_01、modular_wooden_pier 模型（CC0）。
- ambientCG：Ground037、MetalWalkway001、DiamondPlate001、Metal038、MetalPlates006、PaintedMetal001、Concrete034（CC0）。其中六组工业纹理复用了旧项目 station-zero 的优化版。
- Three.js r187 与 examples 的 RoundedBoxGeometry（MIT）；水面法线、刀气、彩墨刀扇、钢桥、雷达平台、亭、石灯、石碑、草地、剑与弯刀、虫、界面及音效为本项目原创。完整列表见 [dist/assets/CREDITS.txt](dist/assets/CREDITS.txt)。