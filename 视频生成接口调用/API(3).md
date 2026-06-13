# app_video_generation API 文档

## 素材标签

```http
POST /get_material_tag
```

请求：

```json
{
  "material_type": "图片",
  "need_count": "true"
}
```

说明：

- `material_type=文案` 时查询文案素材标签。
- 其他类型查询 `material_type` 对应的素材库标签。
- `need_count=true` 时额外返回每个标签数量。

## 积分余额

```http
POST /api/credits/balance
```

响应中的视频生成计费规则固定为：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "balance_points": 100,
    "pricing_mode": "model_duration_tier",
    "duration_points": {
      "seedance_2": {
        "5": 17,
        "10": 34,
        "15": 45
      },
      "sora2": {
        "8": 10,
        "12": 12
      }
    }
  }
}
```

## 积分流水

```http
POST /api/credits/transactions
```

请求：

```json
{
  "biz_type": "video_generation",
  "page": 1,
  "page_size": 20
}
```

管理员可额外传 `target_user_unique_id` 查看其他用户流水；普通用户只能查看自己。

## 手动调整积分

```http
POST /api/credits/adjust
```

只有登录账号名为 `admin` 的账号可调用。

请求：

```json
{
  "target_user_unique_id": "user-unique-id",
  "change_points": 100,
  "reason": "手动充值"
}
```

`change_points` 为正数表示增加积分，为负数表示扣减积分。

## 创建视频生成任务

```http
POST /api/video-generation/tasks
```

### 单条 custom 任务

请求：

```json
{
  "source_type": "custom",
  "prompt": "展示产品的 10 秒短视频，包含自然口播。",
  "media_items": [
    {
      "type": "image",
      "role": "reference_image",
      "url": "https://example.com/product.jpg"
    }
  ],
  "model_name": "seedance2.0",
  "duration": 10,
  "ratio": "16:9",
  "publish_region": "美国"
}
```

### 单条 analysis_script 任务

请求：

```json
{
  "source_type": "analysis_script",
  "analysis_task_id": "analysis-task-id",
  "analysis_video_item_id": 123,
  "selected_script": {
    "label": "高转化脚本",
    "hook_text": "开场钩子",
    "analysis_report": {
      "video_meta": {},
      "winning_factors": [],
      "storyboard": []
    }
  },
  "media_items": [
    {
      "type": "image",
      "role": "reference_image",
      "url": "https://example.com/product.jpg"
    }
  ],
  "model_name": "seedance2.0",
  "duration": 15,
  "publish_region": "中国"
}
```

`analysis_script` 如果传入 `prompt`，服务会把它作为最终视频生成 prompt，跳过后续 prompt 生成步骤。

### 单条 sora2 custom 任务

请求：

```json
{
  "source_type": "custom",
  "prompt": "一段竖屏产品展示视频，节奏自然，突出产品质感。",
  "model_name": "sora2",
  "duration": 12,
  "ratio": "9:16",
  "watermark": false,
  "media_items": [
    {
      "type": "image",
      "url": "https://example.com/product.jpg"
    }
  ],
  "extra_parameters": {
    "private": false
  }
}
```

`sora2` 使用同一个视频生成 base url 和 token；handler 提交时会把图片 URL 转为 `images`，并根据 `ratio` 转为 `orientation`，`9:16` 为 `portrait`，其他默认 `landscape`。

### 批量 custom 任务

批量任务通过 `generation_items` 传入。接口返回的 `generation_task_id` 是不带 `-序号` 的主任务 ID；子任务 ID 使用 `{主任务ID}-{item_index}`。

请求：

```json
{
  "source_type": "custom",
  "generation_items": [
    {
      "item_index": "1-0",
      "prompt": "第 1 条视频 prompt",
      "model_name": "seedance2.0",
      "duration": 5,
      "ratio": "9:16",
      "publish_region": "美国",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/1.jpg"
        }
      ]
    },
    {
      "item_index": "1-1",
      "prompt": "第 2 条视频 prompt",
      "model_name": "sora2",
      "duration": 12,
      "ratio": "16:9",
      "publish_region": "中国",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/10.jpg"
        }
      ]
    }
  ]
}
```

说明：

- 批量模式下，视频生成参数必须放在 `generation_items[]` 每个 item 内，外层视频参数只对单任务生效。
- 不再从外层继承的视频参数包括：`model_name`、`duration`、`ratio`、`resolution`、`generate_audio`、`watermark`、`seed`、`publish_region`、`extra_parameters`。
- 批量 item 未传 `model_name` 时默认 `seedance2.0`，未传 `ratio` 时默认 `16:9`。
- 批量 item 未传 `duration` 时，`seedance2.0` 的 `custom` 默认 10 秒，`analysis_script` 优先从当前 item 最终使用的 `selected_script` 分镜推断，否则默认 10 秒；`sora2` 默认 12 秒。
- 每个 item 按自己的 `duration` 独立计算积分，批量提交时汇总所有子任务积分后统一扣除。
- `generation_items[].item_index` 可选，也兼容字段名 `index`。
- `item_index` 必须是 `数字-数字` 字符串，不能重复，例如 `1-0`、`1-1`、`2-0`。
- 未传 `item_index` 时服务自动分配 `1-0`、`2-0` 这类编号。
- 子任务 ID 例子：`f5b...-1-0`、`f5b...-1-1`。
- zip 归档内文件名使用子任务编号，例如 `1-0.mp4`、`1-1.mp4`。

### 批量 analysis_script 任务

批量 `analysis_script` 也通过 `generation_items` 传入。外层可放公共业务上下文，例如 `source_type`、`analysis_task_id`、`selected_script`；每个视频自己的生成参数放到 item 内。

请求：

```json
{
  "source_type": "analysis_script",
  "analysis_task_id": "analysis-task-id",
  "selected_script": {
    "label": "高转化脚本",
    "hook_text": "开场钩子",
    "analysis_report": {
      "video_meta": {},
      "winning_factors": [],
      "storyboard": []
    }
  },
  "generation_items": [
    {
      "item_index": "2-0",
      "analysis_video_item_id": 101,
      "model_name": "seedance2.0",
      "duration": 5,
      "ratio": "9:16",
      "publish_region": "美国",
      "media_items": [
        {
          "type": "image",
          "role": "reference_image",
          "url": "https://example.com/product-1.jpg"
        }
      ]
    },
    {
      "item_index": "2-1",
      "analysis_video_item_id": 102,
      "model_name": "sora2",
      "duration": 12,
      "ratio": "16:9",
      "publish_region": "中国",
      "media_items": [
        {
          "type": "image",
          "role": "reference_image",
          "url": "https://example.com/product-2.jpg"
        }
      ]
    }
  ]
}
```

### 公共字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `source_type` | 是 | `custom` 或 `analysis_script` |
| `prompt` | custom 必填 | 自定义视频生成 prompt；analysis_script 可作为最终 prompt |
| `media_items` | 按类型必填 | 媒体参考，图片不传 `role` 时默认 `reference_image` |
| `model_name` | 否 | `seedance2.0` 或 `sora2` |
| `duration` | 否 | `seedance2.0` 支持 5/10/15 秒分档；`sora2` 只支持 8/12 秒 |
| `ratio` | 否 | 默认 `16:9` |
| `resolution` | 否 | 透传给 handler |
| `generate_audio` | 否 | 是否生成音频 |
| `watermark` | 否 | 是否加水印 |
| `seed` | 否 | 随机种子 |
| `publish_region` | 否 | 映射为口播/字幕语言 |
| `extra_parameters` | 否 | 额外参数 JSON |

批量模式下，上表中的视频生成参数以 item 内字段为准；外层同名字段不会作为批量 item 的默认值。

创建任务会立即扣除积分：`seedance2.0` 的 5/10/15 秒分别扣 17/34/45 积分；`sora2` 的 8/12 秒分别扣 10/12 积分。余额不足时不会创建任务。

### publish_region 语言映射

`publish_region` 会映射为 `generation_language`，用于约束口播和字幕语言。

| publish_region | generation_language |
| --- | --- |
| 中国 | 中文（普通话） |
| 中国香港 | 中文（粤语） |
| 中国台湾 | 中文（台湾普通话） |
| 日本 | 日语 |
| 韩国 | 韩语 |
| 印度 | 印地语 |
| 泰国 | 泰语 |
| 越南 | 越南语 |
| 印度尼西亚 | 印尼语 |
| 英国 | 英语（英式） |
| 法国 | 法语 |
| 德国 | 德语 |
| 西班牙 | 西班牙语（欧洲） |
| 意大利 | 意大利语 |
| 俄罗斯 | 俄语 |
| 葡萄牙 | 葡萄牙语（欧洲） |
| 荷兰 | 荷兰语 |
| 美国 | 英语（美式） |
| 加拿大 | 英语（加拿大） |
| 墨西哥 | 西班牙语（拉美） |
| 巴西 | 葡萄牙语（巴西） |
| 阿根廷 | 西班牙语（拉美） |
| 沙特阿拉伯 | 阿拉伯语 |
| 阿拉伯联合酋长国 | 阿拉伯语 |
| 埃及 | 阿拉伯语 |
| 土耳其 | 土耳其语 |
| 南非 | 英语（南非） |
| 澳大利亚 | 英语（澳式） |
| 新西兰 | 英语（新西兰） |

## 实时生成视频 prompt

```http
POST /api/video-generation/prompts/generate
```

请求：

```json
{
  "analysis_task_id": "analysis-task-id",
  "analysis_video_item_id": 123,
  "selected_script": {
    "label": "高转化脚本",
    "hook_text": "开场钩子",
    "analysis_report": {
      "video_meta": {},
      "winning_factors": [],
      "storyboard": []
    }
  },
  "media_items": [
    {
      "type": "image",
      "url": "https://example.com/product.jpg"
    }
  ],
  "publish_region": "美国"
}
```

响应：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generated_prompt": "可直接用于视频生成的 prompt",
    "generation_language": "英语（美式）"
  }
}
```

该接口只返回 prompt，不创建任务、不扣积分。

## 任务详情和子任务列表

```http
POST /api/video-generation/tasks/detail
```

请求：

```json
{
  "generation_task_id": "batch-id",
  "page": 1,
  "page_size": 20
}
```

说明：

- 传单任务 ID 时返回单条任务详情。
- 传批量主任务 ID 时，同时匹配 `batch-id` 与 `batch-id-%`，返回批量聚合信息、归档信息和子任务分页列表。
- 不传 `generation_task_id` 时返回当前用户的视频生成任务明细列表。

批量任务响应示例：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "batch-id",
    "is_batch": true,
    "summary": {
      "is_batch": true,
      "total_count": 100,
      "success_count": 98,
      "failed_count": 2,
      "canceled_count": 0,
      "final_count": 100,
      "processing_count": 0,
      "generation_status": "archived",
      "archive_status": "success",
      "archive_url": "https://obs.example.com/upload_noDel/batch-id.zip",
      "archive_object_key": "upload_noDel/batch-id.zip",
      "archive_size": 12345678,
      "archive_error_message": null
    },
    "page": 1,
    "page_size": 20,
    "total": 100,
    "items": [
      {
        "generation_task_id": "batch-id-1",
        "generation_status": "success",
        "result_video_url": "https://obs.example.com/upload_noDel/video.mp4"
      }
    ]
  }
}
```

## 聚合任务列表

```http
POST /api/video-generation/tasks/summary
```

请求：

```json
{
  "source_type": "custom",
  "generation_status": "archived",
  "is_batch": true,
  "page": 1,
  "page_size": 20
}
```

`is_batch=true` 只返回批量任务，`is_batch=false` 只返回非批量任务，不传则返回全部。

响应条目示例：

```json
{
  "generation_task_id": "batch-id",
  "source_type": "custom",
  "is_batch": true,
  "total_count": 100,
  "success_count": 98,
  "failed_count": 2,
  "canceled_count": 0,
  "final_count": 100,
  "processing_count": 0,
  "generation_status": "archived",
  "archive_status": "success",
  "archive_url": "https://obs.example.com/upload_noDel/batch-id.zip",
  "archive_object_key": "upload_noDel/batch-id.zip",
  "archive_size": 12345678
}
```

批量聚合状态规则：

- 只要还有子任务未进入最终状态，聚合状态为 `processing`。
- 所有子任务都为 `canceled` 时，聚合状态为 `canceled`。
- 所有子任务都进入 `success`、`failed` 或 `canceled` 后，即认为批量子任务已完成。
- 如果没有成功子任务，聚合状态为 `completed`，不生成 zip。
- 如果有成功子任务，等待归档时为 `archiving`。
- 归档成功后为 `archived`。
- 归档失败后为 `archive_failed`。

## Token 用量

```http
POST /api/video-generation/token-usage
```

请求：

```json
{
  "generation_task_id": "batch-id",
  "start_date": "2026-05-01 00:00:00",
  "end_date": "2026-05-31 23:59:59",
  "page": 1,
  "page_size": 20
}
```

传批量主任务 ID 时，会同时匹配 `batch-id` 与 `batch-id-%`。

## 取消任务

```http
POST /api/video-generation/tasks/{generation_task_id}/cancel
```

说明：

- 只能取消未进入最终状态的单个任务。
- 取消成功后会按该任务已扣积分自动退款。
- 当前接口路径参数是具体任务 ID；批量任务如果需要取消多个子任务，需要逐个调用。

## 任务状态字段

子任务 `generation_status` 常见值：

| 状态 | 说明 |
| --- | --- |
| `pending` | 已创建，待 handler 处理 |
| `prompting` | 正在生成视频 prompt |
| `prompted` | prompt 已生成 |
| `submitting` | 正在提交模型任务 |
| `submitted` | 已提交模型任务 |
| `processing` | 模型处理中 |
| `success` | 生成成功 |
| `failed` | 生成失败 |
| `canceled` | 已取消 |

聚合接口额外可能返回：

| 状态 | 说明 |
| --- | --- |
| `completed` | 批量子任务全部结束，但没有成功视频可归档 |
| `archiving` | 批量子任务全部结束，等待或正在归档 |
| `archived` | zip 已上传 OBS |
| `archive_failed` | zip 归档失败 |
