---
title: "实操笔记"
date: "2026-09-02"
category: "人工智能"
tags: [人工智能]
---

# 实操笔记

## 文本P分类问题

样本：句子-> 标签（P类）

#### 超参数：
词向量维度：embedding_dim
句子张量长度：max_length
RNN中的隐藏层维度：hidden_dim
Dropout参数：每次忽略的参数比例
#### 一、构建词表
文字到序号的映射，词表长度 vocal_length

#### 二、准备数据loader

样本转化为max_length维数据向量+P维的结果向量

#### 三、模型

emmbedding层：
	输入：max_length的向量
	参数：vocal_length行，embedding_dim列
	输出：直接根据索引构造max_length行, embedding_dim列

RNN/LSTM:
	输入：(max_length, embedding_dim)
	中间隐藏状态：(hidden_dim, embedding_dim)	
	输入参数：（max_length, hidden_dim)
	中间状态参数：（hidden_dim, hidden_dim）
	输入*输入参数-> (hidden_dim,embedding_dim)
	隐藏状态*隐藏参数->(hidden_dim,embedding_dim)
	相加还是(hidden_dim,embedding_dim)
	输出参数: (hidden_dim,P) -> (P,embedding_dim)


归一化：BatchNorm

Dropout：torch处理

fc:(P,embedding_dim) (P, output_dim) ->
