# app_video_generation 近期新增和调整接口

本文档只说明 `app_video_generation` 近期新增或调整的视频生成接口。
未涉及的登录、素材标签和积分管理接口继续参考 `API.md`。

## 1. 通用约定

除 `/token` 和 `/health` 外，请求头需要携带登录接口返回的 Token：

```http
accept-token: <access_token>
Content-Type: application/json
```

业务响应统一使用：

```json
{
  "code": 0,
  "msg": "success",
  "data": {}
}
```

- `code=0`：成功。
- `code=1`：业务失败，具体原因见 `msg`。
- 当前用户等级来自主账号 `user_accounts.user_level`，子账号继承主账号等级。

## 2. 获取视频生成模型

```http
POST /api/video-generation/models
```

请求体可以为空：

```json
{}
```

模型、能力、可选比例和积分均从数据库读取。服务端根据登录 Token
识别用户及其等级，接口只返回该用户实际需要扣除的积分。

### 2.1 按时长计费模型

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "items": [
      {
        "model_name": "sd-2.0",
        "display_name": "Seedance 2.0",
        "remark": "适合通用短视频生成，支持 5/10/15 秒分档。",
        "prompt_hint": "提示词必须小于1500字",
        "max_prompt_length": 1500,
        "duration_options": [
          {
            "duration": 5,
            "points": 17
          },
          {
            "duration": 10,
            "points": 28
          },
          {
            "duration": 15,
            "points": 36
          }
        ],
        "ratio_options": ["16:9", "9:16", "1:1"],
        "supports_image": true,
        "supports_video": true,
        "supports_audio": true,
        "supports_custom": true,
        "supports_analysis_script": true
      }
    ]
  }
}
```

### 2.2 固定计费模型

`sd2` 和 `sd2-fast` 不按视频时长分档扣费：

| model_name | 供应商模型 | 固定积分 |
| --- | --- | ---: |
| `sd2` | `videos` | 65 |
| `sd2-fast` | `seedance-2.0` | 45 |

固定计费模型示例：

```json
{
  "model_name": "sd2",
  "display_name": "SD2 Videos",
  "points": 65,
  "duration_options": [],
  "duration_range": {
    "min": 4,
    "max": 15
  },
  "ratio_options": ["16:9", "9:16", "1:1"]
}
```

说明：

- 数据库价格记录的 `duration=0` 表示固定计费，不是视频生成时长。
- 创建任务时传入的 `duration` 必须是真实生成时长；未传时使用模型默认时长。
- 任务详情始终返回真实时长，不会返回价格记录中的 `0`。
- 接口不返回 `user_level`、基础积分、价格来源和内部计费模式。
- 前端展示价格以该接口为准，但创建任务时服务端会重新计算，不信任前端价格。

## 3. 创建视频生成任务

```http
POST /api/video-generation/tasks
```

支持单任务和 `generation_items` 批量任务。创建成功后立即扣除积分；余额不足时不创建任何任务。

### 3.1 单任务

```json
{
  "source_type": "custom",
  "prompt": "产品从暗色背景中缓慢出现，镜头环绕展示细节。",
  "model_name": "sd2",
  "duration": 6,
  "ratio": "16:9",
  "media_items": [
    {
      "type": "image",
      "role": "reference_image",
      "url": "https://example.com/product.jpg"
    }
  ],
  "publish_region": "美国"
}
```

该示例使用 `sd2`，即使真实生成时长为 6 秒，也固定扣除 65 积分。

成功响应：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generation_task_id": "task-id",
    "generation_task_ids": ["task-id"],
    "total": 1,
    "items": [
      {
        "generation_task_id": "task-id",
        "source_type": "custom",
        "prompt_status": "skipped",
        "generation_status": "pending",
        "generation_language": "英语（美式）",
        "duration": 6,
        "charged_points": 65,
        "credit_status": "charged"
      }
    ],
    "credit": {
      "charged_points": 65,
      "balance_points": 935,
      "pricing_mode": "user_level_override_or_base"
    },
    "duration": 6,
    "charged_points": 65,
    "credit_status": "charged"
  }
}
```

### 3.2 批量任务

```json
{
  "source_type": "custom",
  "generation_items": [
    {
      "item_index": "1-0",
      "prompt": "第一条视频",
      "model_name": "sd2",
      "duration": 6,
      "ratio": "16:9",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/1.jpg"
        }
      ]
    },
    {
      "item_index": "1-1",
      "prompt": "第二条视频",
      "model_name": "sd2-fast",
      "duration": 10,
      "ratio": "9:16",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/2.jpg"
        }
      ]
    }
  ]
}
```

本次批量任务总扣费为 `65 + 45 = 110` 积分。

批量任务规则：

- 返回的 `generation_task_id` 是批量主任务 ID。
- 子任务 ID 格式为 `{主任务ID}-{item_index}`。
- `item_index` 可选，也兼容字段名 `index`。
- 显式传入时必须为 `数字-数字`，例如 `1-0`、`1-1`，且不能重复。
- 未传时自动生成 `1-0`、`2-0` 等编号。
- 批量模式下，模型、时长、比例和媒体等生成参数必须放在每个 item 内。
- 批量 item 不继承外层的 `model_name`、`duration`、`ratio`、`resolution`、`generate_audio`、`watermark`、`seed`、`publish_region` 和 `extra_parameters`。
- 每个 item 独立计算积分，校验全部通过后汇总并在同一事务中扣费。

### 3.3 创建字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `source_type` | 是 | `custom` 或 `analysis_script` |
| `prompt` | 视类型 | `custom` 必填；`analysis_script` 传入后作为最终 Prompt |
| `generation_items` | 否 | 非空时进入批量模式 |
| `analysis_task_id` | 视类型 | `analysis_script` 与 `analysis_video_item_id` 至少传一个 |
| `analysis_video_item_id` | 视类型 | 来源分析视频 ID |
| `selected_script` | 视类型 | `analysis_script` 使用的脚本和分镜 |
| `media_items` | 视类型 | 图片、视频或音频素材数组 |
| `model_name` | 否 | 使用模型列表接口返回的 `model_name` |
| `duration` | 否 | 真实生成时长；固定计费模型也必须使用真实时长 |
| `ratio` | 否 | 默认 `16:9` |
| `resolution` | 否 | 分辨率 |
| `generate_audio` | 否 | 是否生成音频 |
| `watermark` | 否 | 是否加水印 |
| `seed` | 否 | 随机种子 |
| `publish_region` | 否 | 映射为口播和字幕语言 |
| `extra_parameters` | 否 | 模型扩展参数 |

`media_items[]` 字段：

| 字段 | 说明 |
| --- | --- |
| `type` | `image`、`video` 或 `audio` |
| `url` | 素材 URL，必填 |
| `role` | 仅图片可传；未传时默认为 `reference_image` |

## 4. 实时生成视频 Prompt

```http
POST /api/video-generation/prompts/generate
```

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

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generated_prompt": "可直接用于视频生成的 Prompt",
    "generation_language": "英语（美式）"
  }
}
```

- 只生成 Prompt，不创建任务，也不扣积分。
- `analysis_task_id` 和 `analysis_video_item_id` 至少传一个。
- 当前要求至少上传一张图片，且不接受视频或音频。

## 5. 聚合任务列表

```http
POST /api/video-generation/tasks/summary
```

```json
{
  "source_type": "custom",
  "generation_status": "processing",
  "is_batch": true,
  "page": 1,
  "page_size": 20
}
```

请求字段：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `source_type` | 否 | `custom` 或 `analysis_script` |
| `generation_status` | 否 | 按聚合状态过滤 |
| `is_batch` | 否 | `true` 只查批量，`false` 只查单任务 |
| `page` | 否 | 默认 1 |
| `page_size` | 否 | 默认 20，最大 100 |

`is_batch` 兼容布尔值、`0/1` 及字符串形式。

响应只返回任务概览：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "page": 1,
    "page_size": 20,
    "total": 1,
    "items": [
      {
        "generation_task_id": "batch-id",
        "source_type": "custom",
        "is_batch": true,
        "total_count": 2,
        "success_count": 1,
        "failed_count": 0,
        "canceled_count": 0,
        "final_count": 1,
        "processing_count": 1,
        "generation_status": "processing",
        "archive_status": null,
        "archive_url": null,
        "created_at": "2026-06-14 10:00:00",
        "updated_at": "2026-06-14 10:01:00"
      }
    ]
  }
}
```

## 6. 任务详情

```http
POST /api/video-generation/tasks/detail
```

```json
{
  "generation_task_id": "batch-id",
  "page": 1,
  "page_size": 20
}
```

- `generation_task_id` 必填。
- 传单任务 ID 时返回单条完整详情。
- 传批量主任务 ID 时返回聚合信息和子任务分页列表。
- 批量子任务只识别 `{主任务ID}-数字-数字` 格式。

单任务关键字段示例：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "task-id",
    "item_index": null,
    "is_batch": false,
    "source_type": "custom",
    "generation_status": "success",
    "model_name": "videos",
    "duration": 6,
    "ratio": "16:9",
    "input_prompt": "用户原始 Prompt",
    "generated_prompt": null,
    "media_items": [],
    "result_video_url": "https://example.com/video.mp4",
    "charged_points": 65,
    "credit_status": "charged",
    "error": {
      "stage": null,
      "message": ""
    }
  }
}
```

注意：任务详情中的 `model_name` 是提交供应商使用的模型名，例如：

| 创建接口 model_name | 任务详情 model_name |
| --- | --- |
| `sd-2.0` | `seedance_2` |
| `sora2` | `sora-2` |
| `sd2` | `videos` |
| `sd2-fast` | `seedance-2.0` |

## 7. 取消任务

```http
POST /api/video-generation/tasks/{generation_task_id}/cancel
```

请求体为空。路径参数必须是具体任务 ID；批量任务需要逐个取消子任务。

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "refunded_points": 65,
    "balance_points": 100
  }
}
```

- `success`、`failed`、`canceled` 状态不能取消。
- 已扣积分且取消成功时自动退款，任务积分状态改为 `refunded`。

## 8. Token 用量查询

```http
POST /api/video-generation/token-usage
```

```json
{
  "generation_task_id": "batch-id",
  "start_date": "2026-06-01 00:00:00",
  "end_date": "2026-06-30 23:59:59",
  "page": 1,
  "page_size": 20
}
```

传入批量主任务 ID 时，同时匹配该主 ID 和所有 `{主ID}-%` 子任务。

## 9. 批量聚合状态

| 状态 | 说明 |
| --- | --- |
| `processing` | 仍有子任务未进入最终状态 |
| `canceled` | 所有子任务均已取消 |
| `completed` | 子任务全部结束，但没有成功视频可归档 |
| `archiving` | 存在成功视频，等待或正在生成 ZIP |
| `archived` | ZIP 已上传 OBS |
| `archive_failed` | ZIP 归档失败 |

子任务的最终状态包括 `success`、`failed` 和 `canceled`。部分子任务失败不会直接将整个批量任务标记为失败。
