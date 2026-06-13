# 视频生成任务 API 对接说明

本文档面向前端对接，说明视频生成相关接口、请求字段、返回结构和状态流。

## 通用约定

所有接口都需要携带：

```http
accept-token: <登录 token>
Content-Type: application/json
```

统一返回格式：

```json
{
  "code": 0,
  "msg": "success",
  "data": {}
}
```

`code = 0` 表示接口调用成功，`code = 1` 表示失败，失败原因在 `msg`。

## 本次更新

- `analysis_script` 创建任务时支持直接传 `prompt`。如果传入，后端认为它已经是最终视频生成 prompt，会直接提交视频生成，不再二次生成 prompt。
- `generation_items[]` 中每个 item 也可以单独传 `prompt`，适合同一脚本批量生成多条视频时，每组产品使用自己的实时 prompt。
- `POST /api/video-generation/tasks/detail` 传 `generation_task_id = "890"` 时，会同时查询 `890` 和 `890-*`，用于查看 `add_task` 批量拆分出的 `890-1`、`890-2` 等子任务。
- `POST /api/video-generation/token-usage` 传 `generation_task_id = "890"` 时，也会统计 `890` 和 `890-*` 的 token 用量。

## 支持的任务类型

| source_type | 场景 | prompt 来源 |
| --- | --- | --- |
| `custom` | 用户直接输入 prompt 生成视频 | 前端传入 `prompt` |
| `analysis_script` | 使用分析脚本生成视频 | 可直接传最终视频 prompt；不传时后端根据脚本和参考图生成 |

## 模型名

前端只能传业务模型名：

| 前端传入 | 说明 |
| --- | --- |
| `WhaleSpirit1.0` | 默认模型 |
| `WhaleSpirit2.0` | 高质量模型 |

不传 `model_name` 时默认 `WhaleSpirit1.0`。不要传真实 Seedance 模型名。

## 发布地区与语言

创建任务和实时生成 prompt 时都可以传 `publish_region`。后端会返回对应的 `generation_language`，并在生成 prompt 时约束口播、字幕和屏幕文字语言。

常用映射：

| publish_region | generation_language |
| --- | --- |
| `中国` | `中文（普通话）` |
| `中国香港` | `中文（粤语）` |
| `中国台湾` | `中文（台湾普通话）` |
| `美国` | `英语（美式）` |
| `英国` | `英语（英式）` |
| `日本` | `日语` |
| `韩国` | `韩语` |
| `法国` | `法语` |
| `德国` | `德语` |
| `西班牙` | `西班牙语（欧洲）` |
| `巴西` | `葡萄牙语（巴西）` |

未传或未命中映射时，`generation_language` 返回 `null`，不会阻断任务创建。

## 状态字段

### prompt_status

| 状态 | 含义 |
| --- | --- |
| `pending` | 等待生成视频 prompt |
| `processing` | 正在生成视频 prompt |
| `success` | 视频 prompt 已生成 |
| `failed` | prompt 生成失败 |
| `skipped` | 不需要生成 prompt，通常用于 `custom` |

### generation_status

| 状态 | 含义 |
| --- | --- |
| `pending` | 等待提交生成任务 |
| `submitting` | 正在提交生成任务 |
| `submitted` | 已提交，等待轮询 |
| `polling` | 正在轮询生成结果 |
| `success` | 视频生成成功 |
| `failed` | 视频生成失败 |
| `canceled` | 已取消 |

## 积分计费

视频生成按时长扣积分：

```text
100 积分 = 1 秒视频
```

当前视频时长会按 5/10/15 秒分档，因此常见扣费为：

| duration | 扣费 |
| --- | --- |
| 5 | 500 积分 |
| 10 | 1000 积分 |
| 15 | 1500 积分 |

创建视频生成任务时会先检查当前账号积分。积分不足时，任务不会创建。

积分不足返回示例：

```json
{
  "code": 1,
  "msg": "积分不足，当前可用 800 积分，本次需要 1000 积分",
  "data": {
    "available_points": 800,
    "required_points": 1000
  }
}
```

## 1. 创建视频生成任务

```http
POST /api/video-generation/tasks
```

### 1.1 custom：纯文生视频

```json
{
  "source_type": "custom",
  "prompt": "生成一个 9:16 的产品展示短视频，镜头从产品正面缓慢推进，画面高级干净，突出金属质感和细节",
  "model_name": "WhaleSpirit1.0",
  "publish_region": "美国",
  "duration": 5,
  "ratio": "9:16"
}
```

### 1.2 custom：图片/视频/音频参考生成视频

```json
{
  "source_type": "custom",
  "prompt": "参考输入视频的节奏和运动方式，生成一个新的产品展示短片",
  "model_name": "WhaleSpirit1.0",
  "media_items": [
    {
      "type": "video",
      "url": "https://example.com/reference.mp4"
    },
    {
      "type": "audio",
      "url": "https://example.com/music.mp3"
    },
    {
      "type": "image",
      "url": "https://example.com/product.png"
    }
  ],
  "duration": 5,
  "ratio": "9:16"
}
```

### 1.3 analysis_script：单组产品生成视频

`analysis_script` 必须传：

- `analysis_task_id` 或 `analysis_video_item_id` 至少一个
- `selected_script`
- 至少一张图片类型的 `media_items`

如果前端已经先调用 `POST /api/video-generation/prompts/generate` 得到 `generated_prompt`，可以把它放到 `prompt` 字段。此时后端会跳过 prompt 生成流程，直接提交视频生成。

```json
{
  "source_type": "analysis_script",
  "analysis_task_id": "批量分析任务task_id",
  "analysis_video_item_id": 123,
  "model_name": "WhaleSpirit1.0",
  "publish_region": "美国",
  "prompt": "这里传实时生成接口返回的 generated_prompt；不传则由后端异步生成",
  "selected_script": {
    "label": "推荐脚本",
    "hook_text": "开场钩子文案",
    "analysis_report": {
      "video_meta": {
        "video_title": "脚本标题",
        "platform": "短视频平台",
        "positioning": "账号定位",
        "content_type": "内容类型",
        "goal": "视频目标",
        "套路": "脚本套路",
        "audience": "目标受众"
      },
      "winning_factors": [
        {
          "title": "爆款原因",
          "description": "原因说明"
        }
      ],
      "storyboard": [
        {
          "seq": 1,
          "shot_title": "产品出现",
          "timestamps": "00:00:00-00:00:05",
          "script_text": "用一句话突出产品核心卖点",
          "visual_description": "镜头从产品正面缓慢推进"
        }
      ]
    }
  },
  "media_items": [
    {
      "type": "image",
      "url": "https://example.com/product.png"
    }
  ],
  "ratio": "9:16"
}
```

### 1.4 analysis_script：同一脚本批量生成多条视频

同一个 `selected_script` 需要匹配多组产品/产品图时，使用 `generation_items`。顶层字段作为公共参数，每个 item 可以覆盖自己的 `media_items`、`prompt`、`duration`、`ratio`、`resolution`、`generate_audio`、`watermark`、`seed`、`extra_parameters`、`publish_region`。

每个 `generation_items[]` 可以单独传 `prompt`：

- 有 `prompt`：该子任务直接提交视频生成。
- 没有 `prompt`：该子任务仍由后端异步生成视频 prompt。

```json
{
  "source_type": "analysis_script",
  "analysis_task_id": "批量分析任务task_id",
  "model_name": "WhaleSpirit1.0",
  "publish_region": "美国",
  "selected_script": {
    "label": "推荐脚本",
    "hook_text": "开场钩子文案",
    "analysis_report": {
      "video_meta": {
        "video_title": "脚本标题",
        "platform": "短视频平台",
        "positioning": "账号定位",
        "content_type": "内容类型",
        "goal": "视频目标",
        "套路": "脚本套路",
        "audience": "目标受众"
      },
      "winning_factors": [
        {
          "title": "爆款原因",
          "description": "原因说明"
        }
      ],
      "storyboard": [
        {
          "seq": 1,
          "timestamps": "00:00:00-00:00:09",
          "script_text": "核心表达",
          "visual_description": "画面描述"
        }
      ]
    }
  },
  "generation_items": [
    {
      "prompt": "产品 A 对应的 generated_prompt",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/product-a.png"
        }
      ],
      "publish_region": "美国",
      "ratio": "9:16"
    },
    {
      "prompt": "产品 B 对应的 generated_prompt",
      "media_items": [
        {
          "type": "image",
          "url": "https://example.com/product-b.png"
        }
      ],
      "publish_region": "日本",
      "ratio": "9:16"
    }
  ]
}
```

### 创建成功返回

单任务和批量任务统一返回 `generation_task_ids` 和 `items`。如果只有一个任务，也会额外返回兼容旧格式的 `generation_task_id`。

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generation_task_ids": [
      "生成任务ID-1",
      "生成任务ID-2"
    ],
    "items": [
      {
        "generation_task_id": "生成任务ID-1",
        "source_type": "analysis_script",
        "prompt_status": "pending",
        "generation_status": "pending",
        "generation_language": "英语（美式）",
        "duration": 10,
        "charged_points": 1000,
        "credit_status": "charged"
      },
      {
        "generation_task_id": "生成任务ID-2",
        "source_type": "analysis_script",
        "prompt_status": "pending",
        "generation_status": "pending",
        "generation_language": "日语",
        "duration": 10,
        "charged_points": 1000,
        "credit_status": "charged"
      }
    ],
    "total": 2,
    "credit": {
      "charged_points": 2000,
      "balance_points": 3000,
      "points_per_second": 100
    }
  }
}
```

## 2. 实时生成视频 prompt

```http
POST /api/video-generation/prompts/generate
```

用于在创建任务前实时预览生成的视频 prompt。该接口只返回 prompt，不创建视频生成任务。

请求：

```json
{
  "analysis_task_id": "批量分析任务task_id",
  "analysis_video_item_id": 123,
  "publish_region": "美国",
  "selected_script": {
    "label": "推荐脚本",
    "hook_text": "开场钩子文案",
    "analysis_report": {
      "video_meta": {
        "video_title": "脚本标题",
        "platform": "短视频平台"
      },
      "winning_factors": [
        {
          "title": "爆款原因",
          "description": "原因说明"
        }
      ],
      "storyboard": [
        {
          "seq": 1,
          "timestamps": "00:00:00-00:00:05",
          "script_text": "核心表达",
          "visual_description": "画面描述"
        }
      ]
    }
  },
  "media_items": [
    {
      "type": "image",
      "url": "https://example.com/product.png"
    }
  ]
}
```

返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generated_prompt": "最终提交给 Seedance 的 prompt",
    "generation_language": "英语（美式）"
  }
}
```

## 3. 查询任务详情或列表

```http
POST /api/video-generation/tasks/detail
```

### 3.1 查询单个任务

```json
{
  "generation_task_id": "生成任务ID"
}
```

如果传入的是批量任务父级 ID，例如 `890`，接口会同时查询：

```text
generation_task_id = 890
generation_task_id LIKE 890-%
```

如果只命中一条精确任务，返回单个任务对象；如果命中 `890-1`、`890-2` 这类子任务，返回分页列表结构。

返回：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "生成任务ID",
    "source_type": "analysis_script",
    "analysis_task_id": "批量分析任务task_id",
    "analysis_video_item_id": 123,
    "selected_script": {},
    "input_prompt": null,
    "generated_prompt": "最终提交给 Seedance 的 prompt",
    "prompt_status": "success",
    "media_items": [],
    "generation_language": "英语（美式）",
    "model_name": "doubao-seedance-2-0-fast-260128",
    "model_task_id": "模型返回task_id",
    "result_video_url": "https://example.com/result.mp4",
    "result_video_urls": [
      "https://example.com/result.mp4"
    ],
    "duration": 10,
    "ratio": "9:16",
    "resolution": null,
    "generate_audio": null,
    "watermark": null,
    "seed": null,
    "extra_parameters": {},
    "generation_status": "success",
    "error": {
      "stage": null,
      "message": ""
    },
    "created_at": "2026-05-10 12:00:00",
    "updated_at": "2026-05-10 12:03:00",
    "completed_at": "2026-05-10 12:03:00"
  }
}
```

失败任务同样 `code = 0`，业务失败信息看 `data.generation_status` 和 `data.error`。

批量任务返回示例：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "890",
    "page": 1,
    "page_size": 20,
    "total": 2,
    "items": [
      {
        "generation_task_id": "890-1",
        "prompt_status": "success",
        "generation_status": "polling"
      },
      {
        "generation_task_id": "890-2",
        "prompt_status": "success",
        "generation_status": "success",
        "result_video_url": "https://example.com/result.mp4"
      }
    ]
  }
}
```

### 3.2 查询列表

不传 `generation_task_id` 时返回分页列表。

```json
{
  "page": 1,
  "page_size": 20,
  "source_type": "analysis_script",
  "generation_status": "success"
}
```

返回：

```json
{
  "code": 0,
  "data": {
    "page": 1,
    "page_size": 20,
    "total": 1,
    "items": [
      {
        "generation_task_id": "生成任务ID",
        "source_type": "analysis_script",
        "prompt_status": "success",
        "generation_language": "英语（美式）",
        "result_video_url": "https://example.com/result.mp4",
        "result_video_urls": [
          "https://example.com/result.mp4"
        ],
        "duration": 10,
        "ratio": "9:16",
        "generation_status": "success",
        "error": {
          "stage": null,
          "message": ""
        }
      }
    ]
  }
}
```

## 4. 积分接口

### 4.1 查询当前账号剩余积分

```http
POST /api/credits/balance
```

请求 body 可以为空：

```json
{}
```

返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "user_unique_id": "当前用户unique_id",
    "balance_points": 5000,
    "total_granted_points": 5000,
    "total_used_points": 0,
    "total_refunded_points": 0,
    "points_per_second": 100,
    "video_generation_price_examples": [
      {
        "duration": 5,
        "points": 500
      },
      {
        "duration": 10,
        "points": 1000
      },
      {
        "duration": 15,
        "points": 1500
      }
    ]
  }
}
```

### 4.2 admin 手动调整用户积分

```http
POST /api/credits/adjust
```

只有登录账号名为 `admin` 的账号可以调用。

请求：

```json
{
  "target_user_unique_id": "目标用户unique_id",
  "change_points": 5000,
  "reason": "人工充值测试"
}
```

说明：

- `change_points > 0` 表示增加积分。
- `change_points < 0` 表示扣减积分。
- 扣减时余额不足会失败。

返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "user_unique_id": "目标用户unique_id",
    "balance_points": 5000,
    "change_points": 5000
  }
}
```

### 4.3 查询积分流水

```http
POST /api/credits/transactions
```

普通账号只能查看自己的流水。`admin` 可以通过 `target_user_unique_id` 查看指定用户流水。

请求：

```json
{
  "target_user_unique_id": "目标用户unique_id",
  "biz_type": "video_generation",
  "page": 1,
  "page_size": 20
}
```

`biz_type` 可选：

```text
manual_adjust
video_generation
video_generation_refund
```

返回：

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
        "transaction_id": "流水ID",
        "user_unique_id": "用户unique_id",
        "biz_type": "video_generation",
        "biz_id": "生成任务ID",
        "change_points": -1000,
        "balance_after": 4000,
        "reason": "视频生成扣费",
        "operator_user_unique_id": null,
        "operator_username": null,
        "extra": {
          "duration": 10,
          "points_per_second": 100
        },
        "created_at": "2026-05-10 12:00:00"
      }
    ]
  }
}
```

## 5. 查询账号视频生成 token 用量

```http
POST /api/video-generation/token-usage
```

用于查询当前登录账号的视频生成 token 消耗。默认返回累计汇总和分页明细。

请求：

```json
{
  "page": 1,
  "page_size": 20,
  "generation_task_id": "生成任务ID",
  "start_date": "2026-05-01 00:00:00",
  "end_date": "2026-05-31 23:59:59"
}
```

筛选字段都可选。不传 `generation_task_id` 时查询当前账号全部视频生成任务的 token 用量。

如果传 `generation_task_id = "890"`，会同时统计 `890` 和 `890-*` 的 token 用量。

返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "summary": {
      "total_records": 12,
      "completion_tokens": 1089000,
      "total_tokens": 1089000
    },
    "page": 1,
    "page_size": 20,
    "total": 12,
    "items": [
      {
        "generation_task_id": "生成任务ID",
        "model_name": "doubao-seedance-2-0-fast-260128",
        "completion_tokens": 108900,
        "total_tokens": 108900,
        "usage": {
          "completion_tokens": 108900,
          "total_tokens": 108900
        },
        "created_at": "2026-05-10 12:03:00",
        "updated_at": "2026-05-10 12:03:00"
      }
    ]
  }
}
```

## 6. 通过 add_task 创建脚本生成视频任务

```http
POST /add_task
```

这个入口用于走通用任务系统创建“脚本生成视频”任务。前端需要把视频生成参数放进 `task_params`，并且 `task_params` 是 JSON 字符串。

固定字段要求：

| 字段 | 值 |
| --- | --- |
| `templates` | `脚本生成视频` |
| `task_type` | `视频生成` |
| `yl_task_type` | `视频生成` |
| `material_type` | `视频` |
| `execution_status` | `待处理` |

### 6.1 单条脚本生成视频任务

`task_params.prompt` 可选。如果传入，表示已经是最终视频生成 prompt，会直接提交视频生成；不传则由后端异步生成 prompt。

请求：

```json
{
  "data": [
    {
      "templates": "脚本生成视频",
      "task_type": "视频生成",
      "yl_task_type": "视频生成",
      "material_type": "视频",
      "execution_status": "待处理",
      "task_params": "{\"source_type\":\"analysis_script\",\"analysis_task_id\":\"888\",\"model_name\":\"WhaleSpirit1.0\",\"publish_region\":\"美国\",\"material_tag\":\"成品视频\",\"prompt\":\"这里传实时生成接口返回的 generated_prompt；不传则由后端异步生成\",\"selected_script\":{\"label\":\"推荐脚本\",\"hook_text\":\"开场钩子文案\",\"analysis_report\":{\"video_meta\":{\"video_title\":\"脚本标题\",\"platform\":\"短视频平台\",\"positioning\":\"账号定位\",\"content_type\":\"内容类型\",\"goal\":\"视频目标\",\"套路\":\"脚本套路\",\"audience\":\"目标受众\"},\"winning_factors\":[{\"title\":\"爆款原因\",\"description\":\"原因说明\"}],\"storyboard\":[{\"seq\":1,\"timestamps\":\"00:00:00-00:00:09\",\"script_text\":\"核心表达\",\"visual_description\":\"画面描述\"}]}} ,\"media_items\":[{\"type\":\"image\",\"url\":\"https://example.com/product.png\",\"role\":\"reference_image\"}],\"ratio\":\"9:16\",\"generate_audio\":true}",
      "all_number": 1,
      "final_number": 0,
      "failed_number": 0,
      "link_record": ""
    }
  ]
}
```

### 6.2 同一脚本批量生成多条视频

`task_params` 中也可以传 `generation_items`，适合一个脚本对应多组产品图。顶层字段作为公共参数，每个 item 可覆盖自己的 `media_items`、`publish_region`、`ratio`、`generate_audio`、`extra_parameters`、`material_tag` 等。

每个 `generation_items[]` 也可以单独传 `prompt`，规则和创建任务接口一致。

请求：

```json
{
  "data": [
    {
      "templates": "脚本生成视频",
      "task_type": "视频生成",
      "yl_task_type": "视频生成",
      "material_type": "视频",
      "execution_status": "待处理",
      "task_params": "{\"source_type\":\"analysis_script\",\"analysis_task_id\":\"888\",\"model_name\":\"WhaleSpirit1.0\",\"publish_region\":\"美国\",\"selected_script\":{\"label\":\"推荐脚本\",\"hook_text\":\"开场钩子文案\",\"analysis_report\":{\"video_meta\":{\"video_title\":\"脚本标题\",\"platform\":\"短视频平台\",\"positioning\":\"账号定位\",\"content_type\":\"内容类型\",\"goal\":\"视频目标\",\"套路\":\"脚本套路\",\"audience\":\"目标受众\"},\"winning_factors\":[{\"title\":\"爆款原因\",\"description\":\"原因说明\"}],\"storyboard\":[{\"seq\":1,\"timestamps\":\"00:00:00-00:00:09\",\"script_text\":\"核心表达\",\"visual_description\":\"画面描述\"}]}},\"generation_items\":[{\"prompt\":\"产品 A 对应的 generated_prompt\",\"material_tag\":\"成品视频A\",\"media_items\":[{\"type\":\"image\",\"url\":\"https://example.com/product-a.png\",\"role\":\"reference_image\"}],\"publish_region\":\"美国\",\"ratio\":\"9:16\",\"generate_audio\":true,\"extra_parameters\":{\"video_name\":\"成品视频A\"}},{\"prompt\":\"产品 B 对应的 generated_prompt\",\"material_tag\":\"成品视频B\",\"media_items\":[{\"type\":\"image\",\"url\":\"https://example.com/product-b.png\",\"role\":\"reference_image\"}],\"publish_region\":\"日本\",\"ratio\":\"9:16\",\"generate_audio\":true,\"extra_parameters\":{\"video_name\":\"成品视频B\"}}]}",
      "all_number": 2,
      "final_number": 0,
      "failed_number": 0,
      "link_record": ""
    }
  ]
}
```

返回：

```json
{
  "code": 0,
  "msg": "success"
}
```

注意：

- `task_params` 必须是合法 JSON 字符串，不是对象。
- `material_tag` 非空时，生成成功后可用于素材归类。
- 批量任务建议 `all_number` 填 `generation_items.length`。
- 同样会按 `duration * 100` 扣积分；积分不足时任务会失败。
- 任务进度仍通过 `POST /api/video-generation/tasks/detail` 查询。

## 7. 取消任务

```http
POST /api/video-generation/tasks/{generation_task_id}/cancel
```

请求 body 可以为空：

```json
{}
```

返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "refunded_points": 1000,
    "balance_points": 5000
  }
}
```

以下状态不可取消：

```text
success
failed
canceled
```

## 请求字段说明

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source_type` | string | 创建任务必填 | `custom` 或 `analysis_script` |
| `prompt` | string | `custom` 必填 | 自定义视频生成 prompt |
| `analysis_task_id` | string | `analysis_script` 至少传一个来源字段 | 批量分析任务 ID |
| `analysis_video_item_id` | number | `analysis_script` 至少传一个来源字段 | 分析视频 ID |
| `selected_script` | object | `analysis_script` 必填 | 选中的推荐脚本对象 |
| `media_items` | object[] | `analysis_script` 必填图片；`custom` 可选 | 媒体输入数组 |
| `generation_items` | object[] | 否 | 批量创建任务时使用，每项可覆盖顶层公共字段 |
| `model_name` | string | 否 | `WhaleSpirit1.0` 或 `WhaleSpirit2.0`，默认 `WhaleSpirit1.0` |
| `duration` | number | 否 | 视频时长。会按 5/10/15 秒分档 |
| `ratio` | string | 否 | 视频比例，默认 `16:9` |
| `resolution` | string | 否 | 分辨率 |
| `generate_audio` | boolean | 否 | 是否生成音频 |
| `watermark` | boolean | 否 | 是否加水印 |
| `seed` | number | 否 | 随机种子 |
| `publish_region` | string | 否 | 发布地区，用于映射生成语言 |
| `extra_parameters` | object | 否 | 扩展参数 |

## media_items 说明

```json
[
  {
    "type": "image",
    "url": "https://example.com/product-main.png"
  },
  {
    "type": "image",
    "url": "https://example.com/first.png",
    "role": "first_frame"
  },
  {
    "type": "image",
    "url": "https://example.com/last.png",
    "role": "last_frame"
  },
  {
    "type": "video",
    "url": "https://example.com/reference.mp4"
  },
  {
    "type": "audio",
    "url": "https://example.com/music.mp3"
  }
]
```

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `type` | string | 图片可省略 | `image`、`video`、`audio`，不传默认 `image` |
| `url` | string | 是 | 媒体 URL |
| `role` | string | 图片可选 | 图片角色，仅图片支持 |

图片 `role` 支持：

```text
first_frame
last_frame
reference_image
```

`analysis_script` 当前只支持图片；`custom` 支持图片、视频、音频，也支持不传 `media_items` 的纯文生视频。

## selected_script 最小结构

前端至少保留这些字段：

```text
label
hook_text
analysis_report.video_meta
analysis_report.winning_factors
analysis_report.storyboard
```

`storyboard[].timestamps` 可用于自动推断视频时长。不传 `duration` 时，后端会取最大结束时间；提取不到时默认 10 秒。
