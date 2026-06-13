# 视频生成任务 summary/detail 前端对接说明

本文只说明 `app_video_generation` 中下面两个接口的最新职责和对接方式：

```http
POST /api/video-generation/tasks/summary
POST /api/video-generation/tasks/detail
```

## 接口职责

### summary：任务列表和状态概览

`/api/video-generation/tasks/summary` 用于展示“有哪些任务”和“任务当前状态”。

适合页面：

- 任务列表页
- 批量/非批量任务筛选
- 展示批量任务进度、成功数、失败数、归档状态

不适合用于：

- 查看视频参数
- 查看 prompt
- 查看 media_items
- 查看单个视频结果详情

这些完整信息请调用 `detail`。

### detail：任务完整详情

`/api/video-generation/tasks/detail` 用于查看某一个任务的完整详情。

适合页面：

- 单任务详情页
- 批量任务详情页
- 子任务列表分页
- 展示模型、时长、比例、prompt、媒体输入、结果视频、积分等完整信息

## POST /api/video-generation/tasks/summary

### 请求参数

```json
{
  "source_type": "custom",
  "generation_status": "archived",
  "is_batch": true,
  "page": 1,
  "page_size": 20
}
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `source_type` | 否 | `custom` 或 `analysis_script` |
| `generation_status` | 否 | 按聚合后的任务状态筛选 |
| `is_batch` | 否 | `true` 只查批量任务，`false` 只查非批量任务，不传查全部 |
| `page` | 否 | 页码，默认 1 |
| `page_size` | 否 | 每页数量，默认 20，最大 100 |

`is_batch` 兼容下面这些传法：

```json
true
false
"true"
"false"
1
0
"1"
"0"
```

### 非批量任务返回示例

请求：

```json
{
  "source_type": "custom",
  "is_batch": false,
  "page": 1,
  "page_size": 10
}
```

响应：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "page": 1,
    "page_size": 10,
    "total": 1,
    "items": [
      {
        "generation_task_id": "single-task-id",
        "source_type": "custom",
        "is_batch": false,
        "total_count": 1,
        "success_count": 1,
        "failed_count": 0,
        "canceled_count": 0,
        "final_count": 1,
        "processing_count": 0,
        "generation_status": "success",
        "archive_status": null,
        "archive_url": null,
        "archive_object_key": null,
        "archive_size": null,
        "archive_error_message": null,
        "created_at": "2026-05-31 12:00:00",
        "updated_at": "2026-05-31 12:10:00"
      }
    ]
  }
}
```

### 批量任务返回示例

请求：

```json
{
  "source_type": "custom",
  "is_batch": true,
  "page": 1,
  "page_size": 10
}
```

响应：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "page": 1,
    "page_size": 10,
    "total": 1,
    "items": [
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
        "archive_size": 12345678,
        "archive_error_message": null,
        "created_at": "2026-05-31 12:00:00",
        "updated_at": "2026-05-31 12:30:00"
      }
    ]
  }
}
```

### summary 不返回的内容

`summary` 不返回这些详情字段：

- `model_name`
- `duration`
- `ratio`
- `resolution`
- `generate_audio`
- `watermark`
- `seed`
- `generation_language`
- `extra_parameters`
- `input_prompt`
- `generated_prompt`
- `media_items`
- `result_video_url`
- `charged_points`
- `credit_status`

需要这些字段时，用 `detail`。

## POST /api/video-generation/tasks/detail

### 请求参数

```json
{
  "generation_task_id": "task-id-or-batch-id",
  "page": 1,
  "page_size": 20
}
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `generation_task_id` | 是 | 单任务 ID 或批量主任务 ID |
| `page` | 否 | 批量子任务分页页码，默认 1 |
| `page_size` | 否 | 批量子任务每页数量，默认 20，最大 100 |

`generation_task_id` 现在必填。不传会返回：

```json
{
  "code": 1,
  "msg": "generation_task_id 不能为空"
}
```

### 单任务详情返回示例

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "single-task-id",
    "item_index": null,
    "is_batch": false,
    "source_type": "custom",
    "generation_status": "success",
    "model_name": "sora-2",
    "duration": 12,
    "ratio": "9:16",
    "resolution": null,
    "generate_audio": null,
    "watermark": false,
    "seed": null,
    "generation_language": "英语（美式）",
    "extra_parameters": {},
    "input_prompt": "用户原始 prompt",
    "generated_prompt": null,
    "prompt_status": "skipped",
    "media_items": [
      {
        "type": "image",
        "role": "reference_image",
        "url": "https://example.com/product.jpg"
      }
    ],
    "result_video_url": "https://obs.example.com/upload_noDel/video.mp4",
    "result_video_urls": [
      "https://obs.example.com/upload_noDel/video.mp4"
    ],
    "charged_points": 12,
    "credit_status": "charged",
    "error": {
      "stage": null,
      "message": ""
    },
    "created_at": "2026-05-31 12:00:00",
    "updated_at": "2026-05-31 12:10:00",
    "completed_at": "2026-05-31 12:10:00"
  }
}
```

### 批量任务详情返回示例

请求：

```json
{
  "generation_task_id": "batch-id",
  "page": 1,
  "page_size": 20
}
```

响应：

```json
{
  "code": 0,
  "msg": "success",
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
      "archive_error_message": null,
      "created_at": "2026-05-31 12:00:00",
      "updated_at": "2026-05-31 12:30:00"
    },
    "page": 1,
    "page_size": 20,
    "total": 100,
    "items": [
      {
        "generation_task_id": "batch-id-1-0",
        "item_index": "1-0",
        "source_type": "custom",
        "generation_status": "success",
        "model_name": "sora-2",
        "duration": 12,
        "ratio": "9:16",
        "resolution": null,
        "generate_audio": null,
        "watermark": false,
        "seed": null,
        "generation_language": "英语（美式）",
        "extra_parameters": {},
        "input_prompt": "用户原始 prompt",
        "generated_prompt": null,
        "prompt_status": "skipped",
        "media_items": [],
        "result_video_url": "https://obs.example.com/upload_noDel/video-1-0.mp4",
        "result_video_urls": [
          "https://obs.example.com/upload_noDel/video-1-0.mp4"
        ],
        "charged_points": 12,
        "credit_status": "charged",
        "error": {
          "stage": null,
          "message": ""
        },
        "created_at": "2026-05-31 12:00:00",
        "updated_at": "2026-05-31 12:10:00"
      }
    ]
  }
}
```

## 批量任务 ID 规则

新批量任务子任务 ID 格式：

```text
{batch_generation_task_id}-{item_index}
```

其中 `item_index` 是 `数字-数字`：

```text
batch-id-1-0
batch-id-1-1
batch-id-2-0
```

后端现在只用 `主ID-数字-数字` 判断批量子任务，不再把 `主ID-数字` 当成批量任务，避免普通任务 ID 被误判。

## 前端迁移建议

列表页：

1. 使用 `/api/video-generation/tasks/summary`。
2. 筛选批量任务传 `is_batch: true`。
3. 筛选非批量任务传 `is_batch: false`。
4. 点击某个任务后，把 `generation_task_id` 传给 `detail`。

详情页：

1. 使用 `/api/video-generation/tasks/detail`。
2. 单任务展示返回对象本身。
3. 批量任务展示 `data.summary` 和 `data.items`。
4. 批量任务翻页继续传同一个批量主任务 ID，并修改 `page/page_size`。

