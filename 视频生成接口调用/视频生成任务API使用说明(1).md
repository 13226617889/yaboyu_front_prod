# 视频生成任务 API 使用说明

本文档说明视频生成任务相关接口的调用方式。接口代码位于 `app/main.py` 和 `app/dependencies.py`，后台处理逻辑位于 `handler/`。

## 通用说明

所有接口都需要携带登录 token：

```http
accept-token: <你的token>
Content-Type: application/json
```

接口统一返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {}
}
```

`code = 0` 表示成功，`code = 1` 表示失败，失败原因通常在 `msg` 中。

创建任务只负责写入数据库。真正生成视频由后台服务 `handler/handler.py` 轮询处理，所以创建成功后需要调用查询接口查看进度。

数据库字段已统一为 `media_items_json`。如果是新库，直接执行 `sql/create_video_generation_tasks.sql`；如果已经执行过旧版建表脚本，请执行 `sql/alter_video_generation_media_items.sql` 增加新字段。

如果只需要补充素材库标签字段，可以执行：

```sql
ALTER TABLE video_generation_tasks
  ADD COLUMN material_tag VARCHAR(255) DEFAULT NULL COMMENT '生成视频回传素材库标签'
  AFTER media_items_json;
```

如果之前已经加过 `source_material_task_id`，当前逻辑已经不再使用该字段，可按需清理：

```sql
ALTER TABLE video_generation_tasks
  DROP INDEX idx_source_material_task,
  DROP COLUMN source_material_task_id;
```

## 任务类型

当前支持两种任务类型，通过 `source_type` 区分：

| source_type | 含义 | 是否需要先生成视频 prompt |
| --- | --- | --- |
| `analysis_script` | 使用分析后生成的新视频脚本生成视频 | 需要 |
| `custom` | 用户自定义 prompt 生成视频，支持纯文生视频，也支持带图片/视频/音频 | 不需要 |

## 状态说明

### prompt_status

| 状态 | 含义 |
| --- | --- |
| `pending` | 等待生成 Seedance 视频 prompt |
| `processing` | 正在生成 Seedance 视频 prompt |
| `success` | Seedance 视频 prompt 已生成 |
| `failed` | prompt 生成失败 |
| `skipped` | 不需要生成 prompt，通常用于 `custom` |

### generation_status

| 状态 | 含义 |
| --- | --- |
| `pending` | 等待提交 Seedance |
| `submitting` | 正在提交 Seedance |
| `submitted` | 已提交，等待轮询 |
| `polling` | 正在轮询 Seedance 结果 |
| `success` | 视频生成成功 |
| `failed` | 视频生成失败 |
| `canceled` | 已取消 |

当前状态流：

```text
custom:
prompt_status = skipped
generation_status = pending -> submitting -> polling -> success/failed

analysis_script:
prompt_status = pending -> processing -> success/failed
generation_status = pending -> submitting -> polling -> success/failed
```

## 1. 创建视频生成任务

```http
POST /api/video-generation/tasks
```

### 1.1 自定义纯文生视频

Seedance 支持纯文生视频，因此 `custom` 模式可以只传 `prompt`。

请求：

```json
{
  "source_type": "custom",
  "prompt": "生成一个 9:16 的产品展示短视频，镜头从产品正面缓慢推进，画面高级干净，突出金属质感和细节",
  "duration": 5,
  "ratio": "9:16"
}
```

成功返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generation_task_id": "生成任务ID",
    "source_type": "custom",
    "prompt_status": "skipped",
    "generation_status": "pending"
  }
}
```

### 1.2 自定义 prompt + 图片生成视频

请求：

```json
{
  "source_type": "custom",
  "prompt": "参考图片中的产品，生成一个高级感产品展示视频。镜头先展示整体，再切到细节特写，最后回到完整产品。",
  "media_items": [
    {
      "type": "image",
      "url": "https://example.com/product.png"
    }
  ],
  "duration": 5,
  "ratio": "9:16"
}
```

图片不传 `role` 时，后台会默认补成 `reference_image`。

### 1.3 自定义 prompt + 视频/音频生成视频

请求：

```json
{
  "source_type": "custom",
  "prompt": "参考输入视频的节奏和运动方式，生成一个新的产品展示短片",
  "media_items": [
    {
      "type": "video",
      "url": "https://example.com/reference.mp4"
    },
    {
      "type": "audio",
      "url": "https://example.com/music.mp3"
    }
  ],
  "duration": 5,
  "ratio": "9:16"
}
```

### 1.4 使用分析脚本生成视频

`analysis_script` 模式用于“使用分析后生成的新视频脚本生成视频”。当前该模式要求传图片作为参考图，并且必须传入选中的 `selected_script`。

`duration` 可以不传。不传时后台会从 `selected_script.analysis_report.storyboard[].timestamps` 中提取最大结束时间作为生成视频时长；如果提取不到，默认使用 10 秒。

提取或传入的时长会统一做分档处理：

```text
duration <= 5  -> 5
5 < duration <= 10 -> 10
duration > 10 -> 15
```

例如最后一个分镜是 `00:00:06-00:00:09`，先提取出 9 秒，再按规则写入 `duration = 10`。

前端传入 `selected_script` 时只需要保留以下核心字段：

```text
label
hook_text
analysis_report.video_meta
analysis_report.winning_factors
analysis_report.storyboard
```

不要只传 `hook_text` 或单条分镜。完整的 `analysis_report` 核心结构能让后台生成 prompt 时同时参考脚本标签、钩子、爆款原因、视频定位和完整分镜结构。

请求：

```json
{
  "source_type": "analysis_script",
  "analysis_task_id": "批量分析任务task_id",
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

成功返回：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "generation_task_id": "生成任务ID",
    "source_type": "analysis_script",
    "prompt_status": "pending",
    "generation_status": "pending"
  }
}
```

后台会先根据 `selected_script`、分析上下文和图片内容生成 Seedance 视频 prompt，然后再提交视频生成任务。

## 创建接口字段说明

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source_type` | string | 是 | `custom` 或 `analysis_script` |
| `prompt` | string | custom 必填 | 自定义生成视频时使用。`analysis_script` 可不传 |
| `analysis_task_id` | string | analysis_script 至少传一个来源字段 | 来源批量分析任务 ID |
| `analysis_video_item_id` | number | analysis_script 至少传一个来源字段 | 来源分析视频 ID |
| `selected_script` | object | analysis_script 必填 | 选中的推荐脚本精简对象，会存入 `selected_script_json`。只需传 `label`、`hook_text`、`analysis_report.video_meta`、`analysis_report.winning_factors`、`analysis_report.storyboard` |
| `media_items` | object[] | analysis_script 必填图片；custom 可选 | 统一媒体输入数组。支持图片、视频、音频。图片不传 `role` 时默认 `reference_image` |
| `model_name` | string | 否 | 默认 `doubao-seedance-2-0-260128` |
| `duration` | number | 否 | 视频时长。`analysis_script` 不传时从脚本 `storyboard[].timestamps` 提取，提取不到默认 10 秒；`custom` 不传时不主动指定模型时长。传入或提取出的时长会按 5/10/15 秒规则分档 |
| `ratio` | string | 否 | 视频比例，默认 `16:9` |
| `resolution` | string | 否 | 分辨率 |
| `generate_audio` | boolean | 否 | 是否生成音频 |
| `watermark` | boolean | 否 | 是否加水印 |
| `seed` | number | 否 | 随机种子 |
| `extra_parameters` | object | 否 | 透传给模型的扩展参数 |

## media_items 说明

`media_items` 统一记录并驱动模型调用中的媒体输入，不再拆成 `image_urls`、`video_urls`、`audio_urls` 和 `media_config`。

当前支持：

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

字段说明：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `type` | string | 图片可省略 | `image`、`video`、`audio`。不传时按 `image` 处理 |
| `url` | string | 是 | 媒体 URL |
| `role` | string | 图片可选 | 图片角色。不传时默认 `reference_image`。视频和音频不支持 `role` |

支持的图片 role：

```text
first_frame
last_frame
reference_image
```

`analysis_script` 当前只支持图片，所以 `media_items` 中只能出现 `type=image`。`custom` 支持纯文生视频，因此可以不传 `media_items`。

## 2. 查询任务详情或列表

统一使用：

```http
POST /api/video-generation/tasks/detail
```

查单个任务时传 `generation_task_id`：

```json
{
  "generation_task_id": "生成任务ID"
}
```

不传 `generation_task_id` 时返回分页列表：

```json
{
  "page": 1,
  "page_size": 20,
  "source_type": "analysis_script",
  "generation_status": "success"
}
```

列表返回示例：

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
        "material_tag": "成品视频",
        "analysis_task_id": "批量分析任务task_id",
        "analysis_video_item_id": 123,
        "prompt_status": "success",
        "media_items": [],
        "model_task_id": "模型返回task_id",
        "result_video_url": null,
        "result_video_urls": [],
        "duration": 10,
        "ratio": "9:16",
        "generation_status": "polling",
        "error": {
          "stage": null,
          "message": ""
        }
      }
    ]
  }
}
```

单个任务返回示例：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "生成任务ID",
    "source_type": "analysis_script",
    "material_tag": "成品视频",
    "input_prompt": null,
    "generated_prompt": "最终提交给 Seedance 的 prompt",
    "prompt_status": "success",
    "model_task_id": "模型返回task_id",
    "result_video_url": "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/upload_noDel/1723962824510.mp4",
    "result_video_urls": [
      "https://yby-yl.obs.cn-north-9.myhuaweicloud.com/upload_noDel/1723962824510.mp4"
    ],
    "generation_status": "success",
    "error": {
      "stage": null,
      "message": ""
    }
  }
}
```

失败任务也通过 `code = 0` 返回任务状态，失败原因在 `data.error`：

```json
{
  "code": 0,
  "data": {
    "generation_task_id": "生成任务ID",
    "generation_status": "failed",
    "error": {
      "stage": "submit",
      "message": "未配置 MODELVERSE_API_KEY 或 SEEDANCE_API_KEY"
    }
  }
}
```

## 3. 通过 add_task 创建脚本生成视频任务

通用任务入口：

```http
POST /add_task
```

该接口本身不做视频生成业务处理，只负责写入 `yl_material_task`。handler 会读取符合条件的旧任务并同步到 `video_generation_tasks`：

```text
templates = 脚本生成视频
task_type = 视频生成
execution_status = 待处理
```

这类任务同步后：

- `video_generation_tasks.generation_task_id` 等于 `yl_material_task.id`。
- 模型返回的视频 URL 会先下载并上传到 OBS，最终接口返回和旧任务回写的都是 OBS 持久 URL。
- OBS 路径固定为 `upload_noDel/{毫秒时间戳}.mp4`，例如 `https://yby-yl.obs.cn-north-9.myhuaweicloud.com/upload_noDel/1723962824510.mp4`。
- `task_params.material_tag` 非空且不是空字符串时，生成成功后会写入 `yl_material_message` 素材库。

请求示例：

```json
{
  "data": [
    {
      "templates": "脚本生成视频",
      "task_type": "视频生成",
      "yl_task_type": "视频生成",
      "material_type": "视频",
      "execution_status": "待处理",
      "task_params": "{\"source_type\":\"analysis_script\",\"analysis_task_id\":\"批量分析任务task_id\",\"analysis_video_item_id\":123,\"material_tag\":\"成品视频\",\"selected_script\":{\"label\":\"推荐脚本\",\"hook_text\":\"开场钩子文案\",\"analysis_report\":{\"video_meta\":{\"video_title\":\"脚本标题\",\"platform\":\"短视频平台\",\"positioning\":\"账号定位\",\"content_type\":\"内容类型\",\"goal\":\"视频目标\",\"套路\":\"脚本套路\",\"audience\":\"目标受众\"},\"winning_factors\":[{\"title\":\"爆款原因\",\"description\":\"原因说明\"}],\"storyboard\":[{\"seq\":1,\"shot_title\":\"产品出现\",\"timestamps\":\"00:00:00-00:00:09\",\"script_text\":\"核心表达\",\"visual_description\":\"画面描述\"}]}} ,\"media_items\":[{\"type\":\"image\",\"url\":\"https://example.com/product.png\"}],\"ratio\":\"9:16\"}",
      "all_number": 1,
      "final_number": 0,
      "failed_number": 0,
      "link_record": ""
    }
  ]
}
```

注意：

- `task_params` 是字符串字段，需要传 JSON 字符串。
- `material_tag` 只在通过 `yl_material_task` 同步脚本生成视频任务时生效；为空或不传时不写入素材库。
- 图片不传 `role` 时，handler 同步时会默认补成 `reference_image`。
- 同步成功后，`yl_material_task.execution_status` 会从 `待处理` 改为 `处理中`。
- 视频生成成功后，旧任务会回写为 `完成`，`link_record` 写入 OBS URL 数组。
- `material_tag` 非空时，素材库 `yl_material_message` 会写入：`filename`、`material_type=视频`、`tag=material_tag`、`url=OBS URL`、`user_unique_id` 等字段。
- 视频生成失败后，旧任务会回写为 `失败`，`link_record` 写入失败原因。

## 4. 取消任务

```http
POST /api/video-generation/tasks/{generation_task_id}/cancel
```

请求 body 可以为空：

```json
{}
```

成功返回：

```json
{
  "code": 0,
  "msg": "success"
}
```

以下状态不可取消：

```text
success
failed
canceled
```
