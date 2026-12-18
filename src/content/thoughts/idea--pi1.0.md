---
title: "idea--pi1.0"
published: 2026-12-18
series: "偶得"
tags: ["随想"]
pinned: false
draft: false
---

大概前天晚上，看到Physical Intelligence（π）发布了新一代的机器人模型Pi1。

- [官方博客：π₁ — Expanding the Horizon of Physical Autonomy](https://link.zhihu.com/?target=https%3A//www.pi.website/blog/pi1%3Futm_source%3Dchatgpt.com)
- [技术论文：π₁ — Action-native Pre-training for Long-horizon Reasoning and Dexterous Control](https://link.zhihu.com/?target=https%3A//www.pi.website/download/pi1.pdf)

  

这代模型采用了新的 **Action-native Multimodal Pre-training（动作原生多模态预训练）范式，将机器人的动作与图像、视频、语言等模态并列进行联合预训练。**

正巧前几日 OpenAI 相继发布了 GPT-6.3 Astra 和 Skydive，便觉得此次 π₁ 的发布更有意义。于是便引发了我如下的一些思考。至于究竟如何，或许几年后甚至几个月之后便能看到答案了。


**1. 关于技术范式的收敛**

相较于前几代，π₁ 在架构和训练范式上都做了相当大的调整。从纯语言模型出发，自行训练视觉编码器，将连续动作生成与未来视频预测统一到同一个 Generation Expert 中。

与此同时，GPT-6.3 Astra 实现了原生音视频理解，Skydive 则从过去反复截图的交互方式转向了基于实时视频流的持续感知与操作。

尽管二者的技术实现和出发点存在显著差异，但似乎都在逐渐模糊感知、推理、预测与行动之间的边界，趋向融合。这种殊途同归的趋势（也或许不是），究竟是反映了当前工程实践的某种阶段性共识，还是踏入了智能的某种更为本质的规律？

**2. 关于基模与 Scaling**

π₁ 选择了纯语言模型 Qwen3-8B 作为底座，而如今看来，其与最新的前沿基础模型已存在极大的能力差距。

那么，如果将 π₁ 的训练范式应用于更强、更大规模的基础模型，具身能力是否也会表现出显著的 Scaling 效应？或者说，即使同为 8B 规模，使用更强的语言基模是否也能显著提升性能？

前两天看到《晚点》的《Astra 冲击后，通用模型会吃掉 Robotics 吗？》，联系 OpenAI 等公司在具身智能领域的持续投入，凭借着他们的深厚积累和充足的资金，当前具身智能领域的竞争格局是否会在不久后发生根本性的变化？

**3. 关于简化**

尽管 π₁ 在部分架构设计和训练范式上出现了相对明显的简化与统一化趋势，但具体实现中仍包含大量专门的精细化设计。这些复杂的设计在之后是否会逐渐被替代？

就像 Agent Harness 领域中，对于足够强大的大模型，足够简洁的 Harness 反而能更好地发挥它的能力。