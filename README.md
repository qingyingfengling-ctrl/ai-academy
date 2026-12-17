# AI Academy · 人工智能系统学习平台

**V0.1 Early Development** · 个人 AI 产品作品集 / Personal AI product portfolio

[在线 Demo / Live demo](https://qingyingfengling-ctrl.github.io/ai-academy/) · [版本记录](CHANGELOG.md) · [开发路线](ROADMAP.md) · [开发规范](AGENTS.md)

[中文](#中文) | [English](#english)

## 中文

### 项目背景

AI Academy 是面向非技术背景的企业数字化与 AI 应用从业者的中文学习平台，也是一个个人 AI 产品作品集。项目把底层原理、商业判断和动手实验放在同一课程中，帮助学习者把「知道一个 AI 名词」变成「能解释原理、识别适用场景、验证业务结果」。

项目关注三个学习障碍：

- 概念和工具割裂，学完术语仍难以解释为什么模型会产生某种答案。
- 通用示例与工作场景距离较大，学习者难以判断 AI 是否适合自己的业务问题。
- 只看讲解缺少可操作的验证过程，对模型能力、数据要求和错误边界容易形成误判。

### 项目演进与 AI 协作模式

项目早期曾让 ChatGPT 与 Codex 分别创作课程，再由用户对第二讲和第三讲的实际产出进行人工评估。两轮评估之后，用户决定停止优化 Codex 的教学内容创作能力，在 V3.0 中正式分离教学创作和网站工程。

- ChatGPT 负责课程设计、讲义、案例、漫画、互动实验与测验，交付完整课程资源包。
- 用户确认资源包后，Codex 将其集成到网站，核对内容完整性和功能，维护响应式页面、学习记录及 GitHub Pages 部署。

两轮评分是本项目的实际用户评价，不代表通用模型能力排名，也不能用于证明指令优化导致评分下降。 [原始评分与决策](docs/evaluation-report.md) · [开发规范 V3.0](AGENTS.md)

### 当前功能

- **三讲已上线。** [第一讲《AI 的前世今生》](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-handout)讲解 AI 的发展、主要技术概念和商业场景。[第二讲《大语言模型是如何思考的》](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-02)讲解分词、向量嵌入、注意力、生成与训练。[第三讲《Token 与上下文窗口》](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-03)练习词元计量、窗口预算和证据交接。目录共规划 30 讲，其余 27 讲为占位。
- **图文和互动学习。** 已上线课程均有导读漫画和案例。实验包括商品售罄率模拟、分词、注意力与下一词元预测。实验使用教学示意规则或数据。
- **测验与学习记录。** 有计分、逐题解析、学习心得和课程完成标记。第二讲提供外部课程打卡。进度、心得和部分测验记录保存在当前浏览器；第一讲课堂考试的成绩刷新后不会保留。
- **桌面与移动端。** 桌面使用侧栏，手机使用紧凑导航和可展开目录。漫画支持点击打开高清原图。

### 技术架构

| 层级 | 实现 |
| --- | --- |
| 页面与导航 | `index.html` 承载首页、课程目录和课程正文。 |
| 样式与交互 | 原生 HTML、CSS 和 JavaScript。第二讲的样式和脚本位于 `lessons/`，移动导航和漫画样式位于根目录。 |
| 素材 | 各讲的课程图片与漫画存放在 `assets/lesson-*/`。 |
| 数据 | 使用浏览器 `localStorage` 保存部分学习记录，目前无服务器端用户数据存储。 |
| 部署 | GitHub Pages 静态托管。无需安装运行时包、配置 API 密钥或执行构建。 |

### 使用方式

**在线学习。** 打开 [在线 Demo](https://qingyingfengling-ctrl.github.io/ai-academy/)，从课程目录选择已上线课程，按需完成互动实验和测验。学习记录与浏览器的站点数据绑定，换设备、换浏览器或清除站点数据时不会带走这些记录。

**本地运行。** 将仓库克隆到本地，用 Python 3 启动静态文件服务器：

```bash
git clone https://github.com/qingyingfengling-ctrl/ai-academy.git
cd ai-academy
python3 -m http.server 8000 --bind 127.0.0.1
```

在浏览器打开 `http://127.0.0.1:8000/`。本地和线上站点各自保存学习记录。

### 未来路线与资源政策

先完善课程、可访问性和回归测试。AI 答疑、检索增强生成（RAG）知识库、个性化学习和多用户同步均为未来探索，当前版本尚未提供这些功能。详见 [ROADMAP.md](ROADMAP.md)。

**自备资源原则。** 如果未来推出个性化学习或多用户同步，使用者或自行部署的组织须自备相应的模型账户、API 配额及计算资源，或身份服务、后端服务、数据库和云存储等资源。调用与存储等费用由资源使用者承担。平台不提供或补贴模型配额、云端基础设施及相关费用。现有静态课程不需要模型账户或 API 配额。

### 内容解释与许可

在适用法律、第三方许可和相关权利人的权利范围内，AI Academy 对外发布的所有项目自有内容的最终解释权归项目开发者所有。项目对外部资料的说明仅用于教学，不改变其来源、授权或权利归属。

本仓库目前公开可读，尚未选定通用开源许可证。自有课程和素材的再分发及改编授权需另行确认。第三方资产继续适用各自许可。例如，第二讲中的门店照片由 Steffen Mokosch 摄影，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 使用，网站版本调整了尺寸和文件格式。 [照片来源](https://commons.wikimedia.org/wiki/File:Clothing_store_interior_Son_Moro_Cala_Millor.jpg)

## English

### Project background

AI Academy is a Chinese-language learning platform for non-technical readers working with enterprise digital transformation and AI applications. It also serves as a personal AI product portfolio. It combines fundamentals, business judgment, and hands-on exercises to help learners explain how AI works, judge where it fits, and check its outputs against evidence.

The project addresses three learning barriers:

- Definitions and tools are often taught separately, leaving learners unsure why a model answers the way it does.
- Generic examples can make it difficult to judge whether AI fits a real business problem.
- Reading without experimentation makes it harder to recognize what a model can do, which data it needs, and where it can be wrong.

### Project evolution and AI collaboration

Early in the project, ChatGPT and Codex each produced teaching materials. The project owner evaluated their actual outputs for Lessons 2 and 3, then decided to stop optimizing Codex for instructional content creation. V3.0 formalizes the separation between course authoring and website engineering.

- ChatGPT designs the lessons and creates the teaching notes, cases, comics, interactive exercises, quizzes, and course resource packages.
- After the owner approves a package, Codex integrates it into the site, checks content fidelity and functionality, and maintains responsive layouts, learning records, and GitHub Pages deployment.

The scores reflect actual user evaluations for this project. They do not rank general model capability or establish that instruction optimization caused scores to fall. [Original scores and decision](docs/evaluation-report.md) · [Development guidelines V3.0](AGENTS.md)

### Current features

- **Three lessons are available.** [Lesson 1: The Evolution of Artificial Intelligence](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-handout) covers the history and major concepts of AI. [Lesson 2: How Do Large Language Models Work?](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-02) covers tokenization, embeddings, attention, generation, and training. [Lesson 3: Tokens and Context Windows](https://qingyingfengling-ctrl.github.io/ai-academy/#lesson-03) covers token measurement, context budgeting, and evidence handoffs. The 30-lesson outline includes 27 placeholders.
- **Illustrated and interactive learning.** Published lessons include introductory comics and practical examples. Browser-based demonstrations cover sell-through prediction, tokenization, attention, and next-token prediction. They use illustrative rules or data.
- **Quizzes and study records.** The site provides scoring, explanations, notes, and completion markers. Lesson 2 also offers check-ins for external learning resources. Progress, notes, and selected quiz records are stored in the current browser. The Lesson 1 classroom quiz score does not survive a page reload.
- **Desktop and mobile layouts.** Desktop uses a sidebar. Mobile has compact navigation and an expandable course menu. Readers can click or tap the comics to open their full-resolution images.

### Technical architecture

| Layer | Implementation |
| --- | --- |
| Page and navigation | `index.html` contains the homepage, course outline, and lesson content. |
| Styling and interaction | Plain HTML, CSS, and JavaScript. Lesson 2 has its own stylesheet and script under `lessons/`. Mobile navigation and comic styles are at the repository root. |
| Assets | Course images and comics live under `assets/lesson-*/`. |
| Data | Browser `localStorage` holds selected study records. There is currently no server-side learner data store. |
| Deployment | Static hosting on GitHub Pages. No build, runtime package installation, or API key is required. |

### Usage

**Learn online.** Open the [live demo](https://qingyingfengling-ctrl.github.io/ai-academy/) and choose an available lesson. Study records belong to the browser's site data. They do not follow the learner to a different device or browser and are lost if that site data is cleared.

**Run locally.** Clone the repository and start a static file server with Python 3:

```bash
git clone https://github.com/qingyingfengling-ctrl/ai-academy.git
cd ai-academy
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The local site and the published site keep separate study records.

### Roadmap and resource policy

The first priorities are more complete lessons, better accessibility, and repeatable regression tests. AI-powered Q&A, a retrieval-augmented generation (RAG) knowledge base, personalized learning, and multi-user synchronization are exploratory. The current version does not offer them. See the [roadmap](ROADMAP.md) for scope and prerequisites.

**Bring your own resources.** If personalized learning or multi-user synchronization is introduced, users or self-hosting organizations must supply the applicable model accounts, API quotas, compute, identity services, backend services, databases, and cloud storage. The users of those resources bear the associated usage and storage costs. AI Academy does not provide or subsidize model quotas, cloud infrastructure, or their fees. The current static lessons require no model account or API quota.

### Content interpretation and licensing

Subject to applicable law, third-party licenses, and the rights of relevant rights holders, the project developer retains final authority over the interpretation of all project-owned content published by AI Academy. Explanations of external materials are provided for teaching and do not change their attribution, licenses, or ownership.

The repository is publicly readable and has no general open-source license yet. Redistribution and adaptation rights for project-owned lessons and assets still need to be confirmed separately. Third-party assets retain their original licenses. For example, the retail photograph in Lesson 2 is by Steffen Mokosch and is used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The site uses a resized, format-converted copy. [Photo source](https://commons.wikimedia.org/wiki/File:Clothing_store_interior_Son_Moro_Cala_Millor.jpg)
