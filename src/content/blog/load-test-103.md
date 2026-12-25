---
title: 文章性能测试 103
description: 文章加载测试条目 103
pubDate: 2024-04-13
heroImage: /images/uploads/blog-placeholder-3.jpg
tags:
  - 测试
  - 压测
---

这是用于加载速度测试的文章 **103**。

正文里放一张图，封面和内容都走 uploads 缓存。

![测试图 103](/images/uploads/blog-placeholder-3.jpg)

第二段用来撑开页面高度，方便观察图片懒加载和预取。重复内容不会进入生产环境，测完可以删掉 `load-test-` 开头的文件。
