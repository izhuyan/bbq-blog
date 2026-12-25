---
title: 文章性能测试 001
description: 文章加载测试条目 001
pubDate: 2024-01-02
heroImage: /images/uploads/blog-placeholder-1.jpg
tags:
  - 生活
  - 压测
---

这是用于加载速度测试的文章 **001**。

正文里放一张图，封面和内容都走 uploads 缓存。

![测试图 001](/images/uploads/blog-placeholder-1.jpg)

第二段用来撑开页面高度，方便观察图片懒加载和预取。重复内容不会进入生产环境，测完可以删掉 `load-test-` 开头的文件。
