import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LANGUAGE_KEY = "memocard.language.v1";
const LanguageContext = createContext(null);

const en = {
  "学习工作台": "Learning workspace", "主导航": "Main navigation", "首页": "Home", "学习资料": "Study materials", "AI 问答": "AI chat", "闪卡": "Flashcards", "今日复习": "Review today", "复习日历": "Review calendar", "编辑个人资料": "Edit profile", "退出登录": "Sign out", "个人空间": "Personal space", "MEMOCARD AI · 学习空间": "MEMOCARD AI · LEARNING SPACE", "你好，{name}": "Hello, {name}", "把今天学到的内容，慢慢变成自己的知识。": "Turn what you learn today into lasting knowledge.", "今日学习": "TODAY'S STUDY", "继续今天的复习": "Continue today's review", "正在读取你的复习安排…": "Loading your review schedule…", "暂时无法读取复习安排，请重试或打开复习日历。": "Your review schedule is unavailable. Try again or open the calendar.", "逾期 {overdue} 张 · 今天 {today} 张 · 未来 7 天 {upcoming} 张": "{overdue} overdue · {today} due today · {upcoming} in the next 7 days", "查看复习日历": "View review calendar", "开始复习": "Start review", "查看复习安排": "View schedule", "下一张：{date}": "Next card: {date}", "重新加载": "Reload", "打开复习日历 →": "Open review calendar →", "学习资料入口已开放": "Your study space is ready", "资料上传、AI 问答、闪卡管理、间隔复习和复习日历都已接入。": "Materials, AI chat, flashcards, spaced review, and the calendar are ready.", "前往学习资料 →": "Go to study materials →", "个人资料": "Profile", "管理你的账号信息": "Manage your account", "关闭个人资料": "Close profile", "姓名": "Name", "邮箱": "Email", "时区": "Time zone", "取消": "Cancel", "正在保存…": "Saving…", "保存修改": "Save changes", "姓名不能为空。": "Name cannot be blank.", "请填写有效的时区，例如 Asia/Kuala_Lumpur。": "Enter a valid time zone, such as Asia/Kuala_Lumpur.",
  "PERSONAL LEARNING WORKSPACE": "PERSONAL LEARNING WORKSPACE", "把每一份资料，\n变成长期记忆。": "Make what you\nstudy stick.", "从课程资料出发，整理知识、提出问题，再慢慢建立适合自己的复习节奏。": "Organize course materials, ask questions, and build a review rhythm that works for you.", "给学习留一点持续向前的空间": "Make room for steady progress", "欢迎来到你的学习空间": "WELCOME TO YOUR LEARNING SPACE", "创建账号": "Create account", "欢迎回来": "Welcome back", "建立账号，开始整理你的学习内容。": "Create an account to organize your learning.", "登录后继续你的学习计划。": "Sign in to continue your learning plan.", "登录或注册": "Sign in or create an account", "登录": "Sign in", "注册": "Sign up", "你希望我们怎么称呼你": "What should we call you?", "至少 12 个字符": "At least 12 characters", "请输入你的密码": "Enter your password", "隐藏密码": "Hide password", "显示密码": "Show password", "隐藏": "Hide", "显示": "Show", "请稍候…": "Please wait…", "注册或登录即开始使用 MemoCard AI 学习工作台。": "Sign up or sign in to start using your MemoCard AI workspace.", "姓名不能为空。": "Name cannot be blank.",
  "MEMOCARD AI · 学习资料": "MEMOCARD AI · STUDY MATERIALS", "整理你的课程资料": "Organize your course materials", "先把资料收好；处理完成后，就能用它们进行带来源的问答。": "Upload your materials. Once processed, ask questions with source citations.", "私人资料空间": "Private study space", "你的资料": "Your materials", "文件只对你的账号开放。": "Your files are private to your account.", "上传资料": "Upload materials", "正在上传…": "Uploading…", "选择要上传的学习资料": "Choose study materials to upload", "支持 PDF、UTF-8 TXT 和 PPTX": "PDF, UTF-8 TXT, and PPTX supported", "单个文件最大 15 MiB。旧式 PPT 暂不支持。": "Maximum 15 MiB per file. Legacy PPT is not supported.", "正在安全上传": "Uploading securely", "正在提取文字并整理来源": "Extracting text and organizing sources", "读取资料…": "Loading materials…", "这里还没有资料": "No materials yet", "上传一份课程资料，之后就能在学习空间中继续整理和复习。": "Upload course material to organize and review it in your workspace.", "学习资料列表": "Study materials list", "删除资料": "Delete material", "确定删除这份资料？": "Delete this material?", "取消删除": "Cancel deletion", "将从你的资料列表中移除，文件也会从私有存储清理。": " will be removed from your materials and deleted from private storage.", "保留资料": "Keep material", "确认删除": "Confirm deletion", "正在清理…": "Cleaning up…", "删除": "Delete", "下载": "Download", "重试清理": "Retry cleanup", "重试处理": "Retry processing", "开始处理": "Process", "处理中…": "Processing…", "清理中…": "Cleaning up…", "等待处理": "Waiting to process", "可用于问答": "Ready for chat", "文字已提取，等待索引": "Text extracted; waiting to index", "处理失败": "Processing failed", "等待完成删除": "Deletion pending", "状态未知": "Unknown status", "文件已从资料列表中停用，存储清理尚未完成。": "This file is hidden from your materials; storage cleanup is still pending.",
  "MEMOCARD AI · 学习问答": "MEMOCARD AI · AI CHAT", "结合已处理的课程资料回答，并附上可核对的来源。": "Answers are grounded in processed course materials and include sources.", "新建对话": "New chat", "AI 问答工作区": "AI chat workspace", "对话历史": "Chat history", "对话": "Chats", "条消息": "messages", "发送第一个问题后，对话会显示在这里。": "Your chats will appear here after you ask a question.", "开始一个新对话": "Start a new chat", "已选择 {count} 份资料": "{count} materials selected", "搜索全部已就绪资料 · {count} 份": "Search all {count} ready materials", "收起资料选择": "Hide material selection", "选择资料": "Choose materials", "选择本次对话资料": "Choose materials for this chat", "默认搜索全部已就绪资料。勾选后，只搜索选中的资料。": "By default, all ready materials are searched. Select items to limit the search.", "恢复搜索全部资料": "Search all materials again", "你想从资料里了解什么？": "What would you like to learn from your materials?", "先准备一份学习资料": "Start by adding study material", "我会先查找相关内容，再根据找到的片段回答并标出来源。": "I'll find relevant passages, answer from them, and cite the sources.", "上传并处理 PDF、TXT 或 PPTX 后，就可以针对内容提问。": "Upload and process a PDF, TXT, or PPTX to ask questions about it.", "前往学习资料": "Go to study materials", "你": "You", "生成闪卡": "Generate flashcards", "正在查找资料并整理回答…": "Searching your materials and preparing an answer…", "输入关于课程资料的问题…": "Ask a question about your course materials…", "处理好学习资料后即可提问": "Process study materials before asking questions", "输入问题": "Enter a question", "回答中…": "Answering…", "发送": "Send", "Enter 发送 · Shift + Enter 换行": "Enter to send · Shift + Enter for a new line", "来自 AI 回答": "FROM AI ANSWER", "检查闪卡草稿": "Review flashcard draft", "关闭闪卡草稿": "Close flashcard draft", "正在根据回答和引用整理闪卡…": "Creating flashcards from the answer and citations…", "移除此卡": "Remove card", "引用来源：": "Sources: ", "没有可保存的草稿。": "No draft cards to save.", "重试生成": "Try again", "保存 {count} 张闪卡": "Save {count} flashcards", "问题": "Question", "答案": "Answer", "保存": "Save", "查看 {count} 个资料来源": "View {count} sources", " · 第 {page} 页": " · page {page}", " · 第 {slide} 张": " · slide {slide}",
  "MEMOCARD AI · 知识卡片": "MEMOCARD AI · KNOWLEDGE CARDS", "管理从学习问答中保存的卡片；复习与排期已接入。": "Manage cards saved from AI chat; reviews and scheduling are included.", "闪卡统计": "Flashcard statistics", "张卡片": "cards", "张待复习": "due", "正在加载闪卡…": "Loading flashcards…", "还没有保存的闪卡": "No saved flashcards yet", "在 AI 问答中选择一条有资料引用的回答，生成并保存闪卡草稿。": "Choose an answer with citations in AI chat to create and save flashcards.", "保存修改": "Save changes", "下次复习：": "Next review: ", "编辑": "Edit", "删除这张卡？": "Delete this card?", "确认": "Confirm",
  "MEMOCARD AI · 间隔复习": "MEMOCARD AI · SPACED REVIEW", "先回想答案，再按记忆难度评分，系统会安排下一次复习。": "Recall the answer, then rate its difficulty. Your next review will be scheduled automatically.", "张": "cards", "刷新复习列表": "Refresh review list", "正在整理待复习卡片…": "Preparing cards for review…", "暂时无法加载复习内容": "Review content is unavailable", "重新加载": "Reload", "显示答案": "Show answer", "你记得怎么样？": "How well did you remember?", "0–2 表示没能回忆，3–5 表示答对；评分会调整下一次复习间隔。": "0–2 means you couldn't recall it; 3–5 means you got it right. Your rating adjusts the next interval.", "完全忘记": "Forgot completely", "几乎没想起": "Barely remembered", "想起一点": "Remembered a little", "很困难": "Difficult", "有些犹豫": "Hesitated", "轻松记得": "Easy", "保存中…": "Saving…", "重试": "Retry", "今天的复习完成了": "You're done for today", "还没有可复习的闪卡": "No flashcards due for review", "全部完成。下一张卡片安排在 {date}。": "All done. Your next card is scheduled for {date}.", "先去 AI 问答中生成并保存闪卡，卡片到期后会出现在这里。": "Create and save flashcards in AI chat. They'll appear here when due.", "第 {count} 张": "Card {count}", "答案": "Answer", "问题": "Question", "{score} 分：{label}": "{score}: {label}",
  "MEMOCARD AI · 学习节奏": "MEMOCARD AI · LEARNING RHYTHM", "按你的账号时区查看已安排的闪卡复习。": "Scheduled flashcard reviews shown in your account time zone.", "张逾期待复习": "overdue", "张今天到期": "due today", "正在加载复习日历…": "Loading review calendar…", "复习日期": "Review dates", "上一个月": "Previous month", "下一个月": "Next month", "一": "Mon", "二": "Tue", "三": "Wed", "四": "Thu", "五": "Fri", "六": "Sat", "日": "Sun", "{date}，{count} 张待复习": "{date}, {count} cards due", "有待复习卡片": "Cards due", "所选日期": "Selected date", "正在加载当天卡片…": "Loading cards for this day…", "这一天没有安排复习。": "No reviews scheduled for this day.",
  "没有可用日历": "Calendar unavailable", "登录状态已失效，请重新登录后再试。": "Your session expired. Please sign in again.", "暂时无法连接日历服务，请检查网络后重试。": "Can't connect to the calendar service. Check your connection and try again.", "日历暂时无法加载，请稍后重试。": "Calendar couldn't load. Please try again later.", "闪卡操作失败，请稍后重试。": "Flashcard action failed. Please try again.", "暂时无法完成请求，请稍后重试。": "Couldn't complete the request. Please try again later.", "无法连接资料服务，请检查网络后重试。": "Can't connect to the materials service. Check your connection and try again.", "无法连接复习服务，请检查网络后重试。": "Can't connect to the review service. Check your connection and try again.", "这个邮箱已经注册过了，请直接登录。": "This email is already registered. Please sign in.", "邮箱或密码不正确，请检查后再试。": "Email or password is incorrect. Please try again.", "密码至少需要 12 个字符。": "Password must be at least 12 characters.", "请输入有效的邮箱地址。": "Enter a valid email address.", "请填写你的姓名。": "Enter your name.", "请填写有效时区，例如 Asia/Kuala_Lumpur。": "Enter a valid time zone, such as Asia/Kuala_Lumpur.", "请检查填写的内容后再试。": "Check your information and try again.", "认证服务暂时无法完成请求，请稍后再试。": "The authentication service couldn't complete your request. Try again later.", "学习摘要暂时无法加载。": "Your learning summary is temporarily unavailable.", "暂无安排": "Not scheduled", "文件超过 15 MiB 上限，请选择较小的文件。": "File exceeds the 15 MiB limit. Choose a smaller file.", "目前支持 PDF、UTF-8 TXT 和 PPTX。": "Supported formats are PDF, UTF-8 TXT, and PPTX.", "文件内容与 PDF 格式不匹配，请检查文件后重试。": "The file content doesn't match PDF format. Check the file and try again.", "文件不是有效的 PPTX 演示文稿。": "This is not a valid PPTX presentation.", "TXT 文件需要使用 UTF-8 编码。": "TXT files must use UTF-8 encoding.", "请检查文件是否为空或名称是否有效。": "Check that the file isn't empty and has a valid name.", "私有文件存储暂时不可用，请稍后重试。": "Private file storage is temporarily unavailable. Try again later.", "暂时无法完成操作，请稍后重试。": "Couldn't complete the action. Please try again later.", "无法加载学习资料。": "Couldn't load study materials.", "无法连接问答服务。": "Can't connect to the chat service.", "AI 暂时无法回答，请重试。": "AI couldn't answer right now. Please try again.", "无法安全创建复习请求，请更新浏览器后重试。": "Can't securely create a review request. Update your browser and try again.", "当前浏览器无法安全创建复习请求，请更新浏览器后重试。": "Can't securely create a review request. Update your browser and try again.", "这张卡已经不在待复习状态，请刷新列表后继续。": "This card is no longer due. Refresh the list to continue.", "复习结果暂时无法保存，请重试。": "Couldn't save your review. Please try again.", "上次评分尚未确认保存，请用相同评分重试，避免重复记账。": "The previous rating hasn't been confirmed. Retry with the same rating to avoid a duplicate review.",
};

Object.assign(en, {
  "MemoCard AI 账号": "MemoCard AI account", "密码": "Password", "时区": "Time zone", "正在打开你的学习空间…": "Opening your learning space…", "布里布里左卫门手绘图": "Hand-drawn Buriburizaemon illustration", "你提供的布里布里左卫门手绘图": "Your hand-drawn Buriburizaemon illustration", "资料上传、AI 问答、闪卡管理、间隔复习和复习日历都已接入。": "Materials, AI chat, flashcards, spaced review, and the calendar are ready.", "管理你的账号信息": "Manage your account", "将从你的资料列表中移除，文件也会从私有存储清理。": " will be removed from your materials and deleted from private storage.",
  "整理你的课程资料": "Organize your course materials", "先把资料收好；处理完成后，就能用它们进行带来源的问答。": "Upload your materials. Once processed, ask questions with source citations.", "私人资料空间": "Private study space", "你的资料": "Your materials", "支持 PDF、UTF-8 TXT 和 PPTX": "PDF, UTF-8 TXT, and PPTX supported", "正在读取资料…": "Loading materials…", "删除资料": "Delete material", "确定删除这份资料？": "Delete this material?", "取消删除": "Cancel deletion", "清理中…": "Cleaning up…", "文件已从资料列表中停用，存储清理尚未完成。": "This file is hidden from your materials; storage cleanup is still pending.", "你的资料列表中移除，文件也会从私有存储清理。": " will be removed from your materials and deleted from private storage.",
  "MEMOCARD AI · 学习问答": "MEMOCARD AI · AI CHAT", "AI 问答": "AI chat", "结合已处理的课程资料回答，并附上可核对的来源。": "Answers are grounded in processed course materials and include sources.", "开始一个新对话": "Start a new chat", "AI 问答工作区": "AI chat workspace", "条消息": "messages", "已选择 {count} 份资料": "{count} materials selected", "搜索全部已就绪资料 · {count} 份": "Search all {count} ready materials", "收起资料选择": "Hide material selection", "选择资料": "Choose materials", "选择本次对话资料": "Choose materials for this chat", "默认搜索全部已就绪资料。勾选后，只搜索选中的资料。": "By default, all ready materials are searched. Select items to limit the search.", "恢复搜索全部资料": "Search all materials again", "你想从资料里了解什么？": "What would you like to learn from your materials?", "先准备一份学习资料": "Start by adding study material", "我会先查找相关内容，再根据找到的片段回答并标出来源。": "I'll find relevant passages, answer from them, and cite the sources.", "上传并处理 PDF、TXT 或 PPTX 后，就可以针对内容提问。": "Upload and process a PDF, TXT, or PPTX to ask questions about it.", "输入问题": "Enter a question", "回答中…": "Answering…", "Enter 发送 · Shift + Enter 换行": "Enter to send · Shift + Enter for a new line", "来自 AI 回答": "FROM AI ANSWER", "检查闪卡草稿": "Review flashcard draft", "关闭闪卡草稿": "Close flashcard draft", "卡片 {count}": "Card {count}", "引用来源：": "Sources: ", "来源 {rank}": "Source {rank}", "没有可保存的草稿。": "No draft cards to save.", "重试生成": "Try again", "保存 {count} 张闪卡": "Save {count} flashcards", " · 第 {page} 页": " · page {page}", " · 第 {slide} 张": " · slide {slide}", "查看 {count} 个资料来源": "View {count} sources",
  "问题": "Question", "答案": "Answer", "保存修改": "Save changes", "张卡片": "cards", "张待复习": "due", "还没有保存的闪卡": "No saved flashcards yet", "管理从学习问答中保存的卡片；复习与排期已接入。": "Manage cards saved from AI chat; reviews and scheduling are included.", "下次复习：": "Next review:", "删除这张卡？": "Delete this card?", "确认": "Confirm", "MEMOCARD AI · 知识卡片": "MEMOCARD AI · KNOWLEDGE CARDS",
  "MEMOCARD AI · 间隔复习": "MEMOCARD AI · SPACED REVIEW", "先回想答案，再按记忆难度评分，系统会安排下一次复习。": "Recall the answer, then rate its difficulty. Your next review will be scheduled automatically.", "张": "cards", "第 {count} 张": "Card {count}", "刷新复习列表": "Refresh review list", "暂时无法加载复习内容": "Review content is unavailable", "显示答案": "Show answer", "你记得怎么样？": "How well did you remember?", "0–2 表示没能回忆，3–5 表示答对；评分会调整下一次复习间隔。": "0–2 means you couldn't recall it; 3–5 means you got it right. Your rating adjusts the next interval.", "保存中…": "Saving…", "今天的复习完成了": "You're done for today", "还没有可复习的闪卡": "No flashcards due for review", "全部完成。下一张卡片安排在 {date}。": "All done. Your next card is scheduled for {date}.", "MEMOCARD AI · 学习节奏": "MEMOCARD AI · LEARNING RHYTHM", "按你的账号时区查看已安排的闪卡复习。": "Scheduled flashcard reviews shown in your account time zone.", "张逾期待复习": "overdue", "张今天到期": "due today", "正在加载复习日历…": "Loading review calendar…", "复习日期": "Review dates", "上一个月": "Previous month", "下一个月": "Next month", "一": "Mon", "二": "Tue", "三": "Wed", "四": "Thu", "五": "Fri", "六": "Sat", "日": "Sun", "{date}，{count} 张待复习": "{date}, {count} cards due", "有待复习卡片": "Cards due", "所选日期": "Selected date", "正在加载当天卡片…": "Loading cards for this day…", "这一天没有安排复习。": "No reviews scheduled for this day.", "复习日历": "Review calendar", "按你的账号时区查看已安排的闪卡复习。": "Scheduled flashcard reviews shown in your account time zone.",
  "完全忘记": "Forgot completely", "几乎没想起": "Barely remembered", "想起一点": "Remembered a little", "很困难": "Difficult", "有些犹豫": "Hesitated", "轻松记得": "Easy", "今天的复习完成了": "You're done for today", "正在整理待复习卡片…": "Preparing cards for review…", "你的资料": "Your materials", "文件只对你的账号开放。": "Your files are private to your account.", "单个文件最大 15 MiB。旧式 PPT 暂不支持。": "Maximum 15 MiB per file. Legacy PPT is not supported.", "支持 PDF、UTF-8 TXT 和 PPTX": "PDF, UTF-8 TXT, and PPTX supported", "有待复习卡片": "Cards due", "提交": "Submit"
});

Object.assign(en, {
  "闪卡列表": "Flashcard list", "已经注册": "Already registered", "学习问答": "AI chat", "新对话": "New chat", "对话": "Chats", "对话历史": "Chat history", "请输入你的姓名": "Enter your name", "学习资料入口已开放": "Your study space is ready", "今日学习": "TODAY'S STUDY", "个人空间": "Personal space", "今天的复习完成了": "You're done for today", "当前浏览器无法安全创建复习请求，请更新浏览器后重试。": "Can't securely create a review request. Update your browser and try again.", "文件超过 15 MiB 上限，请选择较小的文件。": "File exceeds the 15 MiB limit. Choose a smaller file.", "目前支持 PDF、UTF-8 TXT 和 PPTX。": "Supported formats are PDF, UTF-8 TXT, and PPTX.", "文件内容与 PDF 格式不匹配，请检查文件后重试。": "The file content doesn't match PDF format. Check the file and try again.", "文件不是有效的 PPTX 演示文稿。": "This is not a valid PPTX presentation.", "TXT 文件需要使用 UTF-8 编码。": "TXT files must use UTF-8 encoding.", "请检查文件是否为空或名称是否有效。": "Check that the file isn't empty and has a valid name.", "私有文件存储暂时不可用，请稍后重试。": "Private file storage is temporarily unavailable. Try again later.", "无法连接资料服务，请检查网络后重试。": "Can't connect to the materials service. Check your connection and try again.", "暂时无法连接复习服务，请检查网络后重试。": "Can't connect to the review service. Check your connection and try again.", "暂时无法连接日历服务，请检查网络后重试。": "Can't connect to the calendar service. Check your connection and try again.", "日历暂时无法加载，请稍后重试。": "Calendar couldn't load. Please try again later.", "复习结果暂时无法保存，请重试。": "Couldn't save your review. Please try again.", "邮箱或密码不正确，请检查后再试。": "Email or password is incorrect. Please try again.", "这个邮箱已经注册过了，请直接登录。": "This email is already registered. Please sign in.", "登录状态已失效，请重新登录。": "Your session expired. Please sign in again.", "登录状态已失效，请重新登录后再试。": "Your session expired. Please sign in again.", "认证服务暂时无法完成请求，请稍后再试。": "The authentication service couldn't complete your request. Try again later.", "认证": "Authentication"
});

Object.assign(en, {
  "正在整理你的对话…": "Loading your conversations…",
  "删除对话": "Delete chat",
  "确定删除这段对话？": "Delete this chat?",
  "及其中的消息会被移除；由它生成的闪卡会保留，可以继续复习。": " and its messages will be removed. Flashcards created from it are kept and stay reviewable.",
  "保留对话": "Keep chat",
  "正在删除…": "Deleting…",
  "删除对话：{title}": "Delete chat: {title}",
  "先自己写下答案，再由 AI 判断是否答对；复习间隔会自动安排。": "Write your answer first; the AI marks it, and the next interval is scheduled automatically.",
  "写下你的答案": "Write your answer",
  "用一句话或几个要点回答": "Answer in a sentence or a few key points",
  "不会，直接看答案": "Not sure — show the answer",
  "正在检查…": "Checking…",
  "提交答案": "Submit answer",
  "✓ 答对了": "✓ Correct",
  "✗ 还不对": "✗ Not quite",
  "暂时无法自动判断，请看参考答案后自己选择。": "The answer could not be checked automatically. Read the reference answer and decide.",
  "参考答案": "Reference answer",
  "继续": "Continue",
  "我答对了": "I got it right",
  "我答错了": "I missed it",
  "重试上次评分": "Retry the last rating",
  "上次评分尚未确认保存，请用相同评分重试，避免重复记账。": "Your last rating has not been confirmed yet. Retry with the same rating to avoid double counting.",
  "学习数据": "Learning data",
  "MEMOCARD AI · 学习数据": "MEMOCARD AI · LEARNING DATA",
  "查看正确率、卡片掌握程度和未来七天的复习负荷。": "See your accuracy, how well each card is known, and the next seven days of reviews.",
  "学习概览": "Learning overview",
  "次复习": "reviews",
  "正确率": "Accuracy",
  "天连续复习": "day streak",
  "复习满 5 次后开始显示正确率。": "Accuracy appears after 5 reviews.",
  "还没有复习记录，复习几次后这里会显示正确率。": "No reviews yet — do a few and your accuracy will appear here.",
  "逾期": "overdue",
  "今天到期": "due today",
  "逾期 {days} 天": "{days} days overdue",
  "天": "days",
  "天_1": "day",
  "{count} 张": "{count} cards",
  "删除整组": "Delete group",
  "收起对话历史": "Hide history",
  "对话历史 · {count}": "History · {count}",
  "连续复习": "Streak",
  "共 {count} 张": "{count} cards",
  "保存闪卡后，这里会显示掌握程度。": "Save cards and your mastery appears here.",
  "未来 7 天复习负荷": "Upcoming reviews",
  "接下来 7 天没有安排复习。": "Nothing scheduled yet — cards show up here once you start reviewing.",
  "学习概览": "Learning overview",
  "删除这个文件下的全部卡片？": "Delete every card from this file?",
  "的 {count} 张卡片都会被删除，删除后无法恢复。": " — all {count} cards will be removed and cannot be recovered.",
  "删除「{name}」的 {count} 张卡片？": "Delete all {count} cards from 「{name}」?",
  "掌握程度": "How well you know your cards",
  "新卡": "New",
  "学习中": "Learning",
  "已掌握": "Mastered",
  "未来 7 天复习负荷": "Next 7 days",
  "接下来 7 天没有安排复习。": "Nothing scheduled in the next 7 days.",
  "正在汇总学习数据…": "Summarizing your learning data…",
  "无法连接学习数据服务，请检查网络后重试。": "Can't connect to the learning data service. Check your connection and try again.",
  "学习数据暂时无法加载。": "Learning data couldn't load.",

  // Backend messages. Returning a code would be cleaner, but these documented strings
  // are translated here so a failure never surfaces as English inside a Chinese page.
  "The text was extracted but could not be indexed. Retry processing later.": "文字已提取，但索引没有完成。请重试处理。",
  "The extracted text could not be saved. Retry processing.": "提取到的文字没能保存，请重试处理。",
  "The private file is missing. Re-upload this document.": "私有文件已丢失，请重新上传。",
  "The private file could not be read. Retry processing later.": "暂时读不到私有文件，请稍后重试处理。",
  "The stored file does not match its upload metadata. Re-upload this document.": "存储的文件与上传记录不一致，请重新上传。",
  "The document could not be processed. Check the file and retry.": "这份文件无法处理，请检查后重试。",
  "No readable text chunks were produced from this document.": "这份文件里没有可读取的文字。",
  "The processing result could not be saved. Please retry later": "处理结果没能保存，请稍后重试。",
  "Document storage is temporarily unavailable": "文件存储暂时不可用。",
  "The upload could not be saved. Please try again": "上传没能保存，请重试。",
  "Files must be 15 MiB or smaller": "文件不能超过 15 MiB。",
  "Upload a PDF, UTF-8 TXT, or PPTX file": "请上传 PDF、UTF-8 TXT 或 PPTX 文件。",
  "The file is empty": "文件是空的。",
  "TXT files must be UTF-8 text": "TXT 文件需要使用 UTF-8 编码。",
  "TXT files must be UTF-8 encoded": "TXT 文件需要使用 UTF-8 编码。",
  "The file is not a valid PPTX presentation": "这不是有效的 PPTX 文件。",
  "The file does not contain a valid PDF header": "这个文件不是有效的 PDF。",
  "Document not found": "找不到这份资料。",
  "Deletion is pending. Retry cleanup from the document list": "删除还在等待清理，请在列表里重试。",
  "Chat is temporarily unavailable": "问答服务暂时不可用。",
  "Chat session not found": "找不到这段对话。",
  "Flashcard not found": "找不到这张闪卡。",
  "Flashcards are temporarily unavailable": "闪卡服务暂时不可用。",

  "单个文件最大 15 MiB。旧式 PPT 暂不支持。": "Maximum 15 MiB per file. Legacy PPT is not supported.",
  "正在提取文字并整理来源 · 已用 {seconds} 秒": "Extracting text and organizing sources · {seconds}s",
  "再练一遍": "Practise again",
  "练习模式": "Practice mode",
  "退出练习": "Leave practice",
  "练习不影响复习排期，随时可以退出。": "Practice does not change your schedule — leave whenever you like.",
  "下一张": "Next card",
  "结束练习": "Finish practice",
  "部分正确": "Partly right",
  "已记录，下次复习：{date}": "Saved. Next review: {date}",
  "先上传第一份资料": "Upload your first material",
  "上传课程资料后，这里会显示你的学习进度。": "Upload course material and your progress will appear here.",
  "选择时区": "Choose a time zone",
  "选择你所在的时区；设备时区：{zone}": "Choose your time zone. This device: {zone}",
  "使用设备时区": "Use this device's time zone",
  "退出": "Sign out",
});

Object.assign(en, {
  "正在加载对话…": "Loading chats…",
  "暂时无法加载对话列表。": "Couldn't load your chats.",
  "删除对话失败，请稍后重试。": "Couldn't delete the chat. Please try again.",
  "无法连接问答服务，请检查网络后重试。": "Can't connect to the AI chat service. Check your connection and try again.",
  "已选择 1 份资料": "1 material selected",
  "搜索全部已就绪资料 · 1 份": "Searching 1 ready material",
  "搜索全部已就绪资料 · {count} 份": "Searching {count} ready materials",
});

Object.assign(en, {
  "停止生成": "Stop",
  "你的答案": "Your answer",
  "参考答案": "Reference answer",
  "还差这些要点": "Key points you missed",
  "这次没有作答，直接看了答案。": "You skipped this card and went straight to the answer.",
  "本次复习进度": "Review progress",
  "快捷键：按 1 答错，按 2 答对": "Shortcuts: press 1 for missed, 2 for correct",
  "按 Enter 继续下一张": "Press Enter for the next card",
});

Object.assign(en, {
  "AI 暂时无法回答，请稍后重试；本次提问尚未保存。": "The AI couldn't answer right now. Please try again; this question was not saved.",
  "AI 服务当前较忙，请稍等几秒再试；本次提问尚未保存。": "The AI service is busy right now. Wait a few seconds and try again; this question was not saved.",
  "暂时无法完成回答，请稍后重试。": "Couldn't finish the answer. Please try again.",
  "没有可用于回答的已就绪资料，请先处理一份学习资料。": "No ready materials to answer from. Process a study material first.",
  "回答没有完整返回，请重试。": "The answer didn't finish. Please try again.",
  "暂时无法检查答案，请稍后重试。": "The answer couldn't be checked right now. Please try again.",
  "闪卡不存在": "Flashcard not found",
  "闪卡服务暂时不可用": "Flashcard service is temporarily unavailable",
  "闪卡暂时无法删除": "The flashcard couldn't be deleted right now",
  "闪卡暂时无法加载": "Flashcards couldn't load right now",
  "闪卡操作失败，请稍后重试。": "The flashcard action failed. Please try again.",
});

Object.assign(en, {
  "服务正在启动，请稍等几秒再试一次。": "The service is starting up. Please try again in a few seconds.",
  "服务有点忙，请稍后再试。": "The service is a little busy. Please try again shortly.",
});

function interpolate(value, params) {
  return value.replace(/\{(\w+)\}/g, (_, name) => String(params?.[name] ?? `{${name}}`));
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem(LANGUAGE_KEY) === "zh" ? "zh" : "en"; }
    catch { return "en"; }
  });

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* Keep the in-memory choice. */ }
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    locale: language === "zh" ? "zh-CN" : "en",
    t: (key, params) => interpolate(language === "zh" ? key : (en[key] || key), params),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}

export function LanguageToggle({ className = "" }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={`language-toggle ${className}`.trim()} role="group" aria-label={language === "zh" ? "选择语言" : "Choose language"}>
      <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>EN</button>
      <span aria-hidden="true">|</span>
      <button type="button" aria-pressed={language === "zh"} onClick={() => setLanguage("zh")}>中文</button>
    </div>
  );
}
