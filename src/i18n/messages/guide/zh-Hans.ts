export default {
    title: "使用指南",
    subtitle: "了解 Kalveriel 各项功能的使用方法，以及表达式语法和键盘快捷键。",
    toc: "目录",
    "sections.getting-started.title": "快速入门",
    "sections.getting-started.p1":
        "Kalveriel 是一款以离线使用为优先设计的数学应用。它支持渐进式 Web 应用（PWA），安装后可以添加到设备主屏幕。首次加载完成后，即使没有网络连接，也能继续正常使用。",
    "sections.getting-started.p2":
        "在宽屏设备上，各个页面显示在侧边栏中；在手机上，则显示在屏幕底部的导航栏中。你可以通过导航栏访问所有页面，也可以使用命令面板（Ctrl+K 或 Cmd+K）输入页面名称，快速跳转到对应页面。",
    "sections.solve.title": "数学求解",
    "sections.solve.p1":
        "你可以直接输入数学表达式或方程，也可以使用屏幕上的数学键盘构建表达式。可视化公式编辑器、拍照识别和手写输入功能都使用同一个输入框，因此在求解之前，你可以先检查并修改识别或输入的内容。",
    "sections.solve.category.label": "问题类型",
    "sections.solve.category.text":
        "默认情况下，系统会自动识别问题类型。你也可以手动指定代数、算术、微积分、三角函数或统计学。",
    "sections.solve.tutor.label": "引导学习模式",
    "sections.solve.tutor.text": "开启后，系统会逐步显示解题步骤，而不是一次性展示全部步骤。",
    "sections.solve.check.label": "检查我的解题过程",
    "sections.solve.check.text":
        "系统会将你输入的每一步与上一行进行比较，并标记第一个出现错误的步骤。",
    "sections.solve.systems":
        "输入多个以逗号或换行符分隔的方程，即可求解线性方程组。例如：`x + y = 3, x - y = 1`。",
    "sections.solve.results":
        "计算结果可以复制、通过链接分享、导出为 LaTeX 或 .tex 文件，也可以直接打印。已求解的题目还会自动显示在历史记录中。",
    "sections.graph.title": "函数绘图",
    "sections.graph.p1":
        "你可以同时绘制多个表达式，每条曲线都可以设置独立的颜色。自定义 x 轴和 y 轴的显示范围后，还可以缩放、平移、重置视图或追踪曲线。系统还会自动分析截距、极值点、交点和渐近线，并生成函数值表。",
    "sections.graph.p2":
        "表达式中的 a、b 和 c 会自动转换为参数滑块，方便你动态调整参数并观察图像变化。你也可以粘贴 CSV 数据进行回归拟合，并将图像导出为 SVG 或 PNG。",
    "sections.practice.title": "数学练习",
    "sections.practice.p1":
        "根据题目类别和难度生成练习题集，并在计时模式下完成练习。每道题都可以查看提示，练习过程中的成绩会通过图表实时记录。练习结束后，错题回顾会帮助你分析错误原因。",
    "sections.practice.p2":
        "保存的题集可以加入间隔重复复习计划。系统会显示每天需要复习的题目数量，并记录连续练习天数。答错的题目会更早再次出现，帮助你巩固薄弱知识点。",
    "sections.formulas.title": "公式库",
    "sections.formulas.p1":
        "公式库涵盖数学、物理、化学、统计学、工程学、金融和天文学等领域。每条公式都包含数学表达式、各个符号的含义，以及适用的单位和条件。你可以通过搜索或类别筛选快速找到需要的公式。",
    "sections.tools.title": "数学工具",
    "sections.tools.p1": "各种用途明确的计算工具分别收纳在独立的卡片中：",
    "sections.tools.item1": "单位换算器：支持多个类别的现代及历史计量单位换算。",
    "sections.tools.item2": "三角形求解器和线性方程组求解器。",
    "sections.tools.item3": "统计计算器和矩阵计算器。",
    "sections.tools.item4": "方程变形工具和几何计算器。",
    "sections.tools.item5": "数论工具、概率分布计算和金融计算工具。",
    "sections.science.title": "科学计算",
    "sections.science.p1":
        "科学相关功能分布在公式库和工具页面中，而不是单独放在一个页面里。公式库收录了物理学、化学和天文学领域的公式，每条公式均附有相应的单位及适用条件。工具页面还提供概率分布、金融计算和物理量单位换算等功能，方便你在公式、单位和数值计算结果之间灵活切换。",
    "sections.notebook.title": "数学笔记本",
    "sections.notebook.p1":
        "数学笔记本是一个支持实时联动的草稿区，方便你整理和推演数学问题。你可以添加表达式卡片、笔记卡片或绘图卡片，并对它们进行重命名、排序或删除。在一张卡片中定义一个变量（例如 `a = 3`）后，其他使用该变量的卡片也会立即更新。每张卡片都可以发送到求解器或绘图工具，也可以单独复制。整个笔记本还可以导出为 Markdown 或 HTML 文件，或通过链接分享。",
    "sections.notebook.p2":
        "笔记本内容仅保存在当前浏览器标签页的会话存储中。重新加载页面后，内容仍会保留；关闭标签页后，内容便会清除。通过分享链接可以恢复笔记本内容，整个过程不会将数据保存到服务器。",
    "sections.settings.title": "设置",
    "sections.settings.p1":
        "点击工具栏中的设置即可进入设置页面。你可以切换浅色和深色主题，选择小、中或大三种字体大小，使用六种界面语言之一，还可以将本地数据完整导出为 JSON 备份文件，或从备份文件导入数据。你也可以随时清除设备上的所有本地数据。",
    "sections.ocr-handwriting.title": "拍照识别与手写输入技巧",
    "sections.ocr-handwriting.photoTitle": "拍照扫描",
    "sections.ocr-handwriting.photo1": "尽量保持光线均匀，避免公式上出现阴影。",
    "sections.ocr-handwriting.photo2": "尽可能裁剪掉多余区域，让公式占据图片的主要部分。",
    "sections.ocr-handwriting.photo3": "保持纸张平整，并尽量使摄像头正对纸面拍摄。",
    "sections.ocr-handwriting.photo4": "浅色背景上的深色文字通常具有更好的识别效果。",
    "sections.ocr-handwriting.handTitle": "手写输入",
    "sections.ocr-handwriting.hand1": "尽量将字符写大一些，并在符号之间留出足够的间距。",
    "sections.ocr-handwriting.hand2": "每个输入区域尽量只写一个表达式，避免笔画相互重叠。",
    "sections.ocr-handwriting.hand3": "尽量让字符清晰、彼此分开，尤其要注意上标和分数的书写。",
    "sections.ocr-handwriting.hand4": "求解前，请检查输入框中的识别结果，并及时修正错误。",
    "sections.graph-syntax.title": "绘图表达式语法",
    "sections.graph-syntax.p1": "绘图工具支持直接输入常见的数学表达式：",
    "sections.graph-syntax.row1": "关于 x 的显函数。",
    "sections.graph-syntax.row2": "以曲线形式绘制的隐式方程。",
    "sections.graph-syntax.row3": "不等式会对满足条件的区域进行填充。",
    "sections.graph-syntax.row4": "极坐标曲线。",
    "sections.graph-syntax.row5": "以 t 为参数的参数曲线。",
    "sections.graph-syntax.row6": "a、b 和 c 会自动转换为参数滑块。",
    "sections.graph-syntax.functions":
        "支持的函数包括 `sin`、`cos`、`tan`、`sqrt`、`abs`、`exp`、`log`、`ln`、`floor`、`ceil`、`min` 和 `max`。支持的常数包括 `pi` 和 `e`。此外，还支持绝对值符号 `|x|` 和隐式乘法，例如 `2x`。",
    "sections.keyboard-shortcuts.title": "键盘快捷键",
    "sections.keyboard-shortcuts.row1": "打开或关闭命令面板。",
    "sections.keyboard-shortcuts.row2": "在命令面板的搜索结果中上下移动。",
    "sections.keyboard-shortcuts.row3": "打开当前选中的页面，或激活当前获得焦点的控件。",
    "sections.keyboard-shortcuts.row4": "关闭命令面板或对话框。",
    "sections.keyboard-shortcuts.row5": "当笔记本标签页获得焦点时，在不同笔记之间切换。",
    "sections.keyboard-shortcuts.row6": "将焦点移动到下一个或上一个可交互元素。",
    "sections.privacy.title": "隐私保护",
    "sections.privacy.p1":
        "所有功能均在你的设备上运行。无需注册账号，也不依赖服务器。求解器、OCR 识别模型和公式数据均已打包在本地。历史记录、练习记录和个人偏好设置保存在浏览器的 IndexedDB 数据库中，你可以随时在设置中导出或清除这些数据。",
    "sections.privacy.p2":
        "分享链接会将数学表达式直接放入 URL 中，因此任何获得该链接的人都可以查看其中的内容。笔记本数据不会保存到服务器。除此之外，你的其他数据均不会离开设备。",
    "sections.changelog.title": "更新日志",
} as const;
