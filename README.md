# 微信 AI 助手

在 WeFlow（本地微信聊天记录工具）里加了一个 AI 助手侧边栏：微信来消息 → 本地过滤 → 大模型想回复 → 自动发回微信。数据都在自己电脑上，不往外传。

现在主线是 `weflow-bot/` 这套魔改安装版。最新 **v4.1**：[下载](https://github.com/sgh6029/wechat-ai-assistant/releases/tag/4.1) · [更新说明](weflow-bot/docs/RELEASE-4.1.md)。装完桌面快捷方式点开就用，Bot 内置，不用另装插件。

根目录的 `bot.py` / `wechat_ai_gui.py` 是早期 Python + Ollama 版本，留着存档，见 [2.0](https://github.com/sgh6029/wechat-ai-assistant/releases/tag/2.0)。

## 能干什么

- 收微信消息自动回（WeFlow 实时推送 + 轮询兜底），连续消息合并成一条回
- 名单：白名单 / 黑名单 / 不管，本地判断
- 群裡被 @、被拍一拍、命中关键词才回；可以按群单独设；被 @ 后一段时间内继续接话
- 回复太长自动拆条发完；自己发的消息不会触发自己
- 上下文超了自动压缩成摘要，用户原话单独留一份免得被模型认成自己说的
- 聊天记录归档到本地 NDJSON，能搜；定时发消息；表情包；插件；docx/pptx 解析
- 联网用 DeepSeek 官方搜索或百炼 enable_search，也能接自己的搜索接口
- 模型随便接：DeepSeek / 百炼 / OpenAI 兼容 / 本地 Ollama

## 装和用

1. 下 release 里的 `WeFlow-4.1-x64-Setup.exe` 安装。
2. 电脑微信保持登录，启动 WeFlow，跟向导选数据目录、解密钥。
3. Bot → 设置，填自己的 API Key、模型、提示词，开监听。

安装包不含任何人的 key 和聊天记录。

## 自己打包

```powershell
.\weflow-bot\build-installer.ps1 -WeFlowDir <魔改WeFlow便携目录> -OutDir <输出目录> -Version 4.1.0
```

## 目录

```
weflow-bot/src/       hook.js(侧车) ui.js(面板) send.ps1(发送) lib/ plugins/
weflow-bot/tools/     asar 补丁、检测补丁、缩图
weflow-bot/docs/      更新说明
weflow-bot/build-installer.ps1
bot.py 等             早期 Python 版（存档）
```

## 限制

只支持 Windows、微信 4.x。发送靠键盘/剪贴板模拟，微信窗口要能正常激活。朋友圈图片不支持。上游那些要受保护组件的高级导出不在魔改范围。

基于上游 WeFlow（hicccc77/WeFlow），保留原作者信息，按原项目协议。有问题提 issue。
