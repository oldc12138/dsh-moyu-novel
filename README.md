# 书架

在 DeepSeek Harness（DSH）的右侧栏里看小说。

**切走窗口，右边那一列自己消失。**

![左边聊工作，右边在看小说](assets/screenshot-duo.png)

---

## 这是什么

DSH 的一个小插件。

装上以后，右侧栏「开始」页会多一张「书架」卡片。点开，就是书架。

上班时想看点闲书，又不想把一列字摊在屏幕上，就用它。

---

## 用起来是什么感觉

切到别的窗口，右栏整列收起来。回来点一下展开按钮，还是刚才那一章，滚到哪儿也还在。

![切走窗口，右栏整列收起](assets/screenshot-collapsed.png)

不用记快捷键。没有托盘图标。没有悬浮窗。

---

## 怎么装

**最快的一条**：DSH 左侧「插件」→ 插件市场 → 搜 `dsh-moyu-novel`（分类在「UI」）→ 安装。

市场搜不到或者连不上，就用地址装：

1. 打开 DSH
2. 插件 → 添加插件
3. 安装规格里贴这一行：

```text
https://github.com/oldc12138/dsh-moyu-novel/releases/download/v1.0.10/dsh-moyu-novel-1.0.10.tgz
```

4. 刷新页面

GitHub 打不开换这两条，都是同一个包：

```text
https://cdn.jsdelivr.net/gh/oldc12138/dsh-moyu-novel@main/dist/dsh-moyu-novel-1.0.10.tgz
https://raw.githubusercontent.com/oldc12138/dsh-moyu-novel/main/dist/dsh-moyu-novel-1.0.10.tgz
```

右栏「开始」页就有「书架」了。

![右栏「开始」页里的书架卡片](assets/screenshot-guide.png)

---

## 书从哪来

说你想要什么，让 AI 去办：

- 「帮我找《斗破苍穹》，下到书架」
- 「把 D:\书\某某.txt 导入书架」
- 给一个章节网址，或者整本书的单页 HTML

装过 dsh-novel 的话，书架下面还会有一个「从 dsh-novel 导入」，把它已经下好的书整本搬过来。没装也没关系，其他方式照常用。

---

## 看书的时候

上面一行是书名，和「读到第几章」。

下面一排按钮：上一章 · 目录 · 跳章 · Aa · 下一章。

目录能搜章节名。Aa 里能调字号、行距、段距、字体、纸张，有夜间模式。

看到最后，正文末尾还有一颗「下一章」。

---

## 整本下不完怎么办

不用管它。

下整本的时候先抓前 20 章给你看，剩下的在后台自己补。十分钟大概补五十章，你翻不到那么快。

想知道补到哪了，问 AI 一句就行。

---

## 书存在哪

`~/.dsh/moyu-novel/`

不上传，不同步。删掉这个目录就清空。

---

## 这几件事先说清楚

- 插件里**没有书源**。书是你自己找的，或者让 AI 找的。
- EPUB 只支持没加密的。
- 阅读进度存在这台电脑上，换电脑不同步。
- 我不是程序员，代码有疏漏，欢迎拍砖。

---

## 更多

- 更细的说明（功能、设置、抓取规则）：[docs/DETAIL.md](docs/DETAIL.md)
- 遇到问题：https://github.com/oldc12138/dsh-moyu-novel/issues

MIT License
