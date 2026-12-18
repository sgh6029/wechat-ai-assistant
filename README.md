# 微信 AI 助手 (WeChat AI Assistant)

本地微信 AI 自动回复助手。当前主线为 **WeFlow 魔改安装版**（`weflow-bot/`）：在 [WeFlow](https://github.com/hicccc77/WeFlow) 本地微信聊天记录工具内**内置完整 AI 助手侧边栏**，由 WeFlow 实时推送驱动，收消息→本地过滤→大模型回复→自动发回微信。全部数据仅在本机处理。

**最新版本：[v4.0](https://github.com/sgh6029/wechat-ai-assistant/releases/tag/4.0)** —— 标准 EXE 安装器，安装后桌面快捷方式直接用，AI 完全内置、无需手动装插件；安装包不含任何个人 Key/聊天记录。详见 [发布介绍](weflow-bot/docs/RELEASE-4.0.md)。

> 早期 Python + Ollama 版本（`bot.py` / `wechat_ai_gui.py`）仍保留在仓库根目录，见 [2.0](https://github.com/sgh6029/wechat-ai-assistant/releases/tag/2.0)，仅供历史参考。

## 主线功能（weflow-bot / v4.0）

- 🔔 SSE 实时消息推送 + 轮询兜底；消息合并缓冲、复读去重、回声抑制
- 🤖 多服务商：DeepSeek / 阿里云百炼 / OpenAI 兼容 / 本地 Ollama；原生联网搜索
- 📇 名单三模式（白/黑/关闭）本地裁决；群 @/关键词/拍一拍触发；按群单独覆盖；多人并发@；被@后持续激活
- 🧠 每会话上下文摘要、超限自动压缩；**用户原话逐字附录（source=user）**防模型认领
- 🗂️ 本地归档（按人文件夹 NDJSON）+ 本地检索 `search_history`；清空不复活
- ⏰ 内置定时消息调度（每天/每周/每月/间隔，规则无限）
- 🖼️ 视觉识图、表情包标记+语义挑选；长回复自动拆条；真人化发送延迟
- 🔌 插件子进程隔离（访问级别 off→full）；docx/pptx 解析、聊天纪要
- 🕵️ 一键关闭 WeFlow 自带上报；隐私干净出厂
- 🛠️ 修复自定义微信存储路径自动检测、重建 wcdb 读库 DLL 等

## 快速开始（安装版）

1. 从 [Releases](https://github.com/sgh6029/wechat-ai-assistant/releases) 下载 `WeFlow-4.0-x64-Setup.exe` 安装。
2. 保持电脑版微信登录；启动 WeFlow，按向导定位数据库目录/解密钥。
3. 侧边栏 **Bot → 设置** 填你自己的 API Key/模型/提示词，开启监听即自动回复。

## 从源码构建安装器

```powershell
.\weflow-bot\build-installer.ps1 -WeFlowDir <已魔改的WeFlow便携目录> -OutDir <输出目录> -Version 4.0
```

流程：干净 staging → 清个人数据 → 解包 app.asar → 检测补丁（`tools/patch-detect.js`）→ in-place 回写（`tools/patch-asar-file.js`）→ electron-builder NSIS。

## 目录

```
weflow-bot/
  src/          hook.js(主进程侧车) + ui.js(面板) + send.ps1(发送) + lib/ + plugins/
  tools/        patch-asar.ps1 / patch-detect.js / patch-asar-file.js / resize-image.ps1
  installer/    安装/卸载脚本
  docs/         RELEASE-4.0.md 等
  build-installer.ps1 / build-payload.ps1
bot.py / wechat_ai_gui.py   早期 Python 版（历史参考）
```

## 系统要求与限制
- Windows 10/11；微信 4.x（Qt，靠窗口标题+坐标定位）；发送依赖键盘/剪贴板自动化。
- 仅支持 Windows；朋友圈图片暂不支持；导出/年度报告等上游受保护功能不在魔改范围。

## 协议
个人自用工具，遵循上游 WeFlow 开源协议；保留原作者信息；不含任何 API Key、token 或个人数据。
