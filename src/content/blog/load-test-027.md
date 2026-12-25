---
title: 文章性能测试 027
description: 文章加载测试条目 027
pubDate: 2024-01-28
heroImage: /images/uploads/blog-placeholder-2.jpg
tags:
  - 测试
  - 压测
---

这是用于加载速度测试的文章 **027**。

正文里放一张图，封面和内容都走 uploads 缓存。

![测试图 027](/images/uploads/blog-placeholder-2.jpg)

第二段用来撑开页面高度，方便观察图片懒加载和预取。重复内容不会进入生产环境，测完可以删掉 `load-test-` 开头的文件。
