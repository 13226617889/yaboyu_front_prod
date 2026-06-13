# # from flask import Flask, request, jsonify
# # import pymysql
# # import datetime
# # import json
# # from openai import OpenAI
# # import random
# # from flask_cors import CORS
# # app = Flask(__name__)
# # # 启用CORS，允许跨域请求
# # CORS(app)

# # client = OpenAI(
# #     # 若没有配置环境变量，请用百炼API Key将下行替换为：api_key="sk-xxx",
# #     api_key="sk-fea4def378404f48a65471c7d11724b4",
# #     base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
# # )

# # def getCurrentTime():
# #     return str(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))

# # def getMysqlFieldName(cursor, tablename):
# #     try:
# #         sql = f"DESCRIBE {tablename}"
# #         cursor.execute(sql)
# #         return [item[0] for item in cursor.fetchall()]
# #     except Exception as e:
# #         return []

# # def link_mysql(db):
# #     conn = pymysql.connect(
# #         host="192.168.0.43",
# #         port=3306,
# #         user="root",
# #         password="Yby240304",
# #         db=db,
# #         charset="utf8"
# #     )
# #     return conn

# # @app.route('/getAllTaskTemplate', methods=['POST'])
# # def getAllTaskTemplate():
# #     """获取这个素材下的模版"""
    
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
    
# #     conn1 = link_mysql("Agent")
# #     conn2 = link_mysql("yl")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 1. 先获取所有的任务模版
# #         get_task_sql = f'''select id, task_type, params from `task_templates`'''
# #         cursor1.execute(get_task_sql)
# #         task_template_datas = [{"id": item[0], "task_type": item[1], "params": json.loads(item[2])} for item in list(cursor1.fetchall())]
# #         cursor1.close()
# #         conn1.close()
        
# #         # 2. 获取文案标签
# #         cursor2 = conn2.cursor()
# #         get_text_tag_sql = f'''SELECT tag, COUNT(*) FROM yl_material_text where user_unique_id="{user_unique_id}" GROUP BY tag;'''
# #         cursor2.execute(get_text_tag_sql)
# #         current_user_text_tags = list(cursor2.fetchall())
        
# #         # 3. 获取视频素材标签
# #         get_video_material_tag_sql = f'''SELECT tag, COUNT(*) AS count FROM yl_material_message where material_type="视频" and user_unique_id="{user_unique_id}" GROUP BY tag;'''
# #         cursor2.execute(get_video_material_tag_sql)
# #         current_user_video_material_tags = list(cursor2.fetchall())
# #         cursor2.close()
# #         conn2.close()
        
# #         result = {
# #             "base_task_template": task_template_datas,
# #             "text_tags": current_user_text_tags,
# #             "video_material_tags": current_user_video_material_tags,
# #         }
        
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})

# # # 获取所有任务列表
# # @app.route('/getAllTaskList', methods=['POST'])
# # def getAllTaskList():
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 1. 获取base_tasks的字段名
# #         fieldNames = getMysqlFieldName(cursor1, "base_tasks")
# #         # 1. 先获取所有的任务
# #         sql = f'''select * from base_tasks where user_unique_id="{user_unique_id}"'''
# #         cursor1.execute(sql)
# #         result = [ ]
# #         for item in list(cursor1.fetchall()):
# #             d_item = dict(zip(fieldNames, item))
# #             d_item["execute_agen_ids"] = json.loads(d_item["execute_agen_ids"])
# #             d_item["params"] = json.loads(d_item["params"])
# #             result.append(d_item)
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})

# # # 获取所有任务列表
# # @app.route('/updateTaskTime', methods=['POST'])
# # def updateTaskTime():
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
# #     taskId = data["taskId"]
# #     task_start_time = data["task_start_time"]
# #     task_end_time = data["task_end_time"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set task_start_time="{task_start_time}", task_end_time="{task_end_time}" where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # # 重命名
# # @app.route('/updateTaskTitle', methods=['POST'])
# # def updateTaskTitle():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     title = data["title"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set title="{title}" where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})


# # # 保存任务配置
# # @app.route('/saveTaskConfig', methods=['POST'])
# # def saveTaskConfig():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     params = data["params"]
# #     conn1 = link_mysql("Agent")
    
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set params='{params}', type="{json.loads(params)['task_type']}" where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # # 保存任务Agent配置
# # @app.route('/saveTaskAgents', methods=['POST'])
# # def saveTaskAgents():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     execute_agen_ids = data["execute_agen_ids"]
# #     conn1 = link_mysql("Agent")
    
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set execute_agen_ids='{execute_agen_ids}' where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # # 保存任务描述
# # @app.route('/saveTaskDescription', methods=['POST'])
# # def saveTaskDescription():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     description = data["description"]
# #     conn1 = link_mysql("Agent")
    
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set description='{description}' where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # # 保存任务的活动状态
# # @app.route('/saveTaskActiveState', methods=['POST'])
# # def saveTaskActiveState():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     active_state = data["active_state"]
# #     conn1 = link_mysql("Agent")
    
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update base_tasks set active_state="{active_state}" where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # # 保存任务的活动状态
# # @app.route('/deleteTask', methods=['POST'])
# # def deleteTask():
# #     data = request.get_json()
# #     taskId = data["taskId"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''delete from base_tasks where id = {taskId}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -2}})

# # # 保存任务的活动状态
# # @app.route('/createTask', methods=['POST'])
# # def createTask():
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
# #     active_state = data["active_state"]
# #     execute_agen_ids = data["execute_agen_ids"]
# #     title = data["title"]
# #     task_type = data["task_type"]
# #     creation_time = data["creation_time"]
# #     description = data["description"]
# #     parasm = json.dumps({"task_type":task_type}, ensure_ascii=False)
# #     task_start_time = data["task_start_time"]
# #     task_end_time = data["task_end_time"]
# #     execute_agen_ids = data["execute_agen_ids"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 插入任务
# #         sql = f'''insert into base_tasks (user_unique_id, description, active_state, execute_agen_ids, title, type, creation_time, params, task_start_time, task_end_time)
# #         values ("{user_unique_id}", "{description}", "{active_state}", '{execute_agen_ids}', '{title}', "{task_type}", "{creation_time}", '{parasm}', "{task_start_time}", "{task_end_time}")'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})

# # @app.route('/getTaskAgents', methods=['POST'])
# # def getTaskAgents():
# #     """获取这个素材下的模版"""
    
# #     data = request.get_json()
# #     taskId = data["taskId"]
    
# #     conn1 = link_mysql("Agent")
# #     conn2 = link_mysql("yl")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 1. 先获取所有的任务模版
# #         get_task_sql = f'''select execute_agen_ids from `base_tasks` where id="{taskId}"'''
# #         cursor1.execute(get_task_sql)
# #         agents = list(cursor1.fetchall())[0][0]
# #         cursor1.close()
# #         conn1.close()
# #         result = {
# #             "execute_agen_ids": agents
# #         }
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})
# # # 如果运行失败，您可以将pip替换成pip3再运行
# # @app.route('/getCreateTaskParams', methods=['POST'])
# # def getCreateTaskParams():
# #     data = request.get_json()
# #     # taskId = data["task_id"] if "task_id" in data else None
# #     # text = data["text"]
    
    
# #     # conn1 = link_mysql("Agent")
# #     # conn2 = link_mysql("yl")
# #     try:
# #         # cursor1 = conn1.cursor()
# #         # # 1. 先获取所有的任务模版
# #         # get_task_sql = f'''select execute_agen_ids from `base_tasks` where id="{taskId}"'''
# #         # cursor1.execute(get_task_sql)
# #         # agents = list(cursor1.fetchall())[0][0]
# #         # cursor1.close()
# #         # conn1.close()
# #         # result = {
# #         #     "execute_agen_ids": agents
# #         # }
        
# #         result = {"execute_mode":"create", "content":{"type": "Tiktok视频内容发布","title": "随便啦","description": "用户描述目的生成的任务描述"}}
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})

# # def configTaskParams(user_unique_id, taskType):
# #     print(getAllVideoTag(user_unique_id, True))
# #     return {
# # 		"content": {
# # 			"message": f"配置任务参数{taskType}",
# # 		},
# # 		"execute_mode": "config"
# # 	}

# # def getAllTextTag(user_unique_id, is_number=False):
# #     conn2 = link_mysql("yl")
# #     try:
# #         cursor2 = conn2.cursor()
# #         is_number_sql = "" if not is_number else " HAVING ct > 0 "
# #         get_text_tag_sql = f'''SELECT tag, COUNT(*) as ct FROM yl_material_text where user_unique_id="{user_unique_id}" GROUP BY tag {is_number_sql}; '''
# #         cursor2.execute(get_text_tag_sql)
# #         current_user_text_tags = list(cursor2.fetchall())
# #         cursor2.close()
# #         conn2.close()
# #         return current_user_text_tags
# #     except Exception as e:
# #         conn2.close()
# #         return []
    
# # def getAllVideoTag(user_unique_id, is_number=False):
# #     conn2 = link_mysql("yl")
# #     try:
# #         cursor2 = conn2.cursor()
# #         is_number_sql = "" if not is_number else " HAVING ct > 0 "
# #         get_text_tag_sql =  f'''SELECT tag, COUNT(*) AS ct FROM yl_material_message where material_type="视频" and user_unique_id="{user_unique_id}" GROUP BY tag {is_number_sql};'''
# #         cursor2.execute(get_text_tag_sql)
# #         current_user_text_tags = list(cursor2.fetchall())
# #         cursor2.close()
# #         conn2.close()
# #         return current_user_text_tags
# #     except Exception as e:
# #         conn2.close()
# #         return []

# # def configTaskParams(user_unique_id, taskType, title, description, messages=[]):
# #     # taskType = "Tiktok视频内容发布"
# #     # title = "美女养号视频"
# #     # description = "专门发布各种美女来吸引流量，如跳舞、展示身材等，提高曝光"
# #     # current_user_text_tags = "美女文案, 美女文案2, 风景发布文案, eglish_1" 
# #     # current_user_video_material_tags = "成片选择, 美女跳舞1018, 美女采集视频, 美女跳舞1018, eglish_1" 
# #     o_result = {}
    
    
# #     if taskType == "Tiktok视频内容发布":
# #         # 获取标签
# #         conn2 = link_mysql("yl")
        
# #         try:
# #             # 2. 获取文案标签
# #             current_user_text_tags = getAllTextTag(user_unique_id, True)
# #             current_user_text_tags = random.sample(current_user_text_tags, 50) if len(current_user_text_tags) >= 50 else current_user_text_tags
# #             # 3. 获取视频素材标签
# #             current_user_video_material_tags = getAllVideoTag(user_unique_id, True)
# #             current_user_video_material_tags = random.sample(current_user_video_material_tags, 50) if len(current_user_video_material_tags) >= 50 else current_user_video_material_tags
# #             content = """
# #             需求：我想你帮我根据任务类型、任务标题、任务描述和上下文对话的信息，来帮我选出发布文案、视频标签列表里面意思匹配最优的一个文案视频标签组合，输出采用输出格式模板，无需额外寒暄;
# #             任务类型: %s ;
# #             任务标题: %s ;
# #             任务描述: %s ;
# #             发布文案标签列表: %s ;
# #             发布视频标签列表: %s ;
# #             匹配加分项规则: 以任务类型、任务标题、任务描述和上下文对话意思贴近为最优匹配，视频标签出现成片/成品/可发布等具有可以发布到平台的意思的为次匹配，两则都有则为最佳匹配;
# #             输出格式模板：{"send_text_tag":"", "send_video_tag":""};
# #             """ % (taskType, title, description, ",".join([item[0] for item in current_user_text_tags]), ",".join([item[0] for item in current_user_video_material_tags]))
# #             messages = messages + [{"role": "user", "content":content}]
# #             completion = client.chat.completions.create(
# #                 model="qwen-flash-2025-07-28",
# #                 temperature=0.7,
# #                 messages=messages
# #             )
# #             try:
# #                 result = json.loads(completion.model_dump_json())
# #                 # 获取message
# #                 m_content  = result["choices"][0]["message"]["content"]
# #                 answer = json.loads(m_content)
# #                 o_result = {"type":taskType,"send_text_tag":answer["send_text_tag"],"content_material_tag":answer["send_video_tag"],"is_add_hot_music":random.choice([0, 1])}
# #             except Exception as e:
# #                 print("""请求异常...重试123""")
# #         except Exception as e:
# #             print(e)
        
# #     return {
# # 		"content": o_result,
# # 		"execute_mode": "config"
# # 	}

# # @app.route('/executeTaskCompletion', methods=['POST'])
# # def executeTaskCompletion():
# #     data = request.get_json()
# #     taskType = data["taskType"] if "taskType" in data else None
# #     title = data["title"] if "title" in data else None
# #     description = data["description"] if "description" in data else None
# #     text_list = data["text_list"]
# #     user_unique_id = data["user_unique_id"]
# #     # 识别用户意图嘛
# #     config_add_ys = f"已经选中了任务类型为: {taskType}, 不需要继续询问了" if taskType else ""
# #     content = """
# #     请严格按以下规则处理“内容发布/互动任务”请求，不允许修改我提供的任务类型列表，要保持一致性，当前支持的任务类型为：
# #         1. Tiktok视频内容发布 
# #         2. Tiktok图片内容发布 
# #     二、场景识别与回复规则（核心优化：明确 “创建”“配置” 触发边界，优先级从高到低）
# #         1. 明确 “创建任务” 指令触发（最高优先级）
# #         1.1当用户输入包含 “创建”+“任务” 关键词（如 “创建 TK 任务”“创建 TikTok 视频发布任务”“创建图片任务”），无论是否完整提及平台（TK/TikTok），均立即触发 “创建任务参数模板”，禁止跳转 “配置任务” 流程。
# #         1.2当用户仅说 “创建任务”（未提平台 / 类型），统一回复：“我们支持在TikTok发布任务,你是想在哪个平台发布任务?”，要识别出用户输入平台的时候是否大小写和缩写，用户确认类型后，仍触发 “创建任务参数模板”。
# #         2.明确 “配置任务” 指令触发（次高优先级）
# #         2.1仅当用户输入包含 “配置”“设置参数”“修改任务参数” 等关键词（如 “配置 TK 任务参数”“设置 TikTok 发布任务参数”，才立即触发 “配置任务参数模板”，禁止无 “配置” 关键词时触发。
# #         2.2当确认输入包含“配置”“设置参数”“修改任务参数” 等关键词意思的时候，需要查看已经选中的任务参数中的任务类型是否有提供，如果没有提供则需要进一步确认任务类型，如果有则使用该任务进行配置参数。
# #         3.询问 “是否支持 TikTok 发布任务” 类问题
# #         3.1当用户询问 “是否支持在 TikTok 发布任务”“能做 TikTok 任务发布吗” 等意思一致的问题，统一回复：“能支持，当前可提供的发布平台包括：TikTok (TK)”。
# #         4.询问 “支持性 / 功能范围” 类问题
# #         4.1当用户询问 “你能做什么？”“你们支持哪些任务？” 等类似问题，统一回复：“我们能帮你创建任务、配置参数。当前可提供的任务类型为：Tiktok 视频内容发布、Tiktok 图片内容发布”。
# #         5.仅提 “任务类型” 未提 “创建 / 配置”
# #         5.1当用户仅说 “要做视频发布任务”“需要图片发布任务”（无 “创建 / 配置” 关键词），统一回复：“我们支持在 TikTok (TK) 发布该类型任务，你是想「创建」该任务，还是需要「配置」已有的任务参数？”，根据用户选择触发对应模板。
        
# #         三、创建任务参数模板规则（优化后触发逻辑更明确）
# #         1.触发条件：满足 “场景识别规则 1” 中任意 “创建任务” 指令。
# #         2.输出格式模板：{"execute_mode":"create", "content":{"type": "[字符串，任务类型匹配支持的任务类型]","title": "[字符串，任务标题]","description": "[字符串，若用户提供则填用户内容；若用户未提供，则智能生成内容,主题围绕短视频领域，整个任务是有目的的]"}}

# #         四、配置任务参数模板规则（严格限定触发条件）
# #         1.触发条件：满足 “场景识别规则 2” 中任意 “配置任务” 指令，或用户明确选择 “配置已有任务参数”。
# #         2.输出格式模板：{"execute_mode":"config", "content":{"message":"配置任务参数", "task_type": "[用户确认的任务类型，即 Tiktok 视频内容发布 / Tiktok 图片内容发布]"}}
# #         五、无场景对话界定（保持原有逻辑，补充细节）
# #         1.以下情况均属于无场景对话，统一回复：“您好，我专注于处理特定平台的任务，如果有相关任务需求，可以直接告诉我哦～例如：创建 TK 视频发布任务、配置 TikTok 图片任务参数”。
# #         1.1.闲聊类：如 “你好”“今天吃什么”“天气怎么样”“能聊聊天吗”。
# #         1.2.无关平台请求：如 “能做微信公众号发布吗”“支持小红书笔记发布吗”。
# #         1.3.无关功能询问：如 “能帮我写文案吗”“能查数据吗”“能做视频剪辑吗”。
# #         六、其他规则（补充指令优先级说明）
# #         1.所有回复均需符合中文语境，避免使用英文或其他语言。
# #         2.若用户输入无法解析或理解（如无 “创建”“配置”“任务” 等关键信息），统一回复：“暂时不太理解您的意思～您可以直接说‘创建 TK 视频发布任务’或‘配置 TikTok 图片任务参数’，我会帮您处理”。
# #         3.指令优先级排序：“明确创建指令”＞“明确配置指令”＞“模糊任务询问”＞“无关请求”，严格按此优先级触发对应流程，禁止跨优先级误判。
# #         4.请注意，本场景中提到的‘TikTok’平台，包括其缩写形式‘tk’、不同大小写形式（如 TikTok、TIKTOK、tk、Tk 等），均指代同一平台，需统一识别并按‘TikTok’相关规则处理。
# #         5.请注意，本场景中提到的发布，包括其同义形式‘分发’，均指代发布，需统一识别并按‘发布’相关规则处理。
# #         七、已经选中的任务参数
# #         1.任务类型：%s
# #     """ % (config_add_ys)
# #     messages =[{"role": "system", "content": content}] + text_list
# #     for i in range(3):
# #         completion = client.chat.completions.create(
# #             model="qwen-flash-2025-07-28",
# #             temperature=0.7,
# #             messages=messages
# #         )
# #         try:
# #             result = json.loads(completion.model_dump_json())
# #             # 获取message
# #             m_content  = result["choices"][0]["message"]["content"]
# #             try:
# #                 answer = json.loads(m_content)
# #                 if answer["execute_mode"] == "create":
# #                     answer["content"]["type"] = answer["content"]["type"].replace(" ", "")
# #                 if answer["execute_mode"] == "config":
# #                     answer = configTaskParams(user_unique_id, taskType, title, description, messages)
# #             except Exception as e:
# #                 print(e)
# #                 answer = {"execute_mode":"message", "content":m_content}
# #             if not result:
# #                 return jsonify({'msg': None})
# #             else:
# #                 return jsonify({'msg': answer})
# #         except Exception as e:
# #             print("""请求异常...重试""")
# #             continue

# # @app.route('/getAllTaskExecutionAgentNumber', methods=['POST'])
# # def getAllTaskExecutionAgentNumber():
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
    
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 1. 先获取该账号下所有任务
# #         get_task_sql = f'''select id, execute_agen_ids from `base_tasks` where user_unique_id="{user_unique_id}"'''
        
# #         cursor1.execute(get_task_sql)
# #         task_datas = [{"id": item[0], "execute_agen_ids": json.loads(item[1])} for item in list(cursor1.fetchall())]
        
# #         # 2. 统计当天的每个任务下各状态agent数量，包括成功, 失败, 运行中, 等待中
# #         today = datetime.date.today()
# #         cursor1.execute("""
# #             SELECT task_id,
# #                    status,
# #                    COUNT(*) AS cnt
# #             FROM task_execute_remark
# #             WHERE DATE(create_time) = %s
# #             GROUP BY task_id, status
# #         """, (today,))
# #         rows = cursor1.fetchall()
        
# #         # 按任务聚合
# #         task_status_map = {}
# #         for task_id, status, cnt in rows:
# #             task_status_map.setdefault(task_id, {"success": 0, "failure": 0, "running": 0, "wait": 0})
# #             if status in task_status_map[task_id]:
# #                 task_status_map[task_id][status] = cnt
        
# #         result = {}
# #         for item in task_datas:
# #             if item["id"] not in result:
# #                 result[item["id"]] = {"success": 0, "failure": 0, "running": 0, "wait": 0}
# #             if item["id"] in task_status_map:
# #                 result[item["id"]] = task_status_map[item["id"]]
# #             all_number = len(item["execute_agen_ids"])
# #             print(all_number)
# #             task_now_number = result[item["id"]]["success"] + result[item["id"]]["failure"] + result[item["id"]]["running"] + result[item["id"]]["wait"]
# #             print(task_now_number)
# #             if task_now_number < all_number:
# #                 result[item["id"]]["wait"] = all_number - task_now_number + result[item["id"]]["wait"]
        
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})

# # @app.route('/getSingTaskExecutionAgentNumber', methods=['POST'])
# # def getSingTaskExecutionAgentNumber():
# #     data = request.get_json()
# #     user_unique_id = data["user_unique_id"]
# #     task_id = data["task_id"]
    
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 1. 先获取该账号下所有任务
# #         get_task_sql = f'''select id, execute_agen_ids from `base_tasks` where user_unique_id="{user_unique_id}" and id="{task_id}"'''
        
# #         cursor1.execute(get_task_sql)
# #         task_datas = [{"id": item[0], "execute_agen_ids": json.loads(item[1])} for item in list(cursor1.fetchall())]
        
# #         # 2. 统计当天的每个任务下各状态agent数量，包括成功, 失败, 运行中, 等待中
# #         today = datetime.date.today()
# #         cursor1.execute("""
# #             SELECT task_id,
# #                    status,
# #                    COUNT(*) AS cnt
# #             FROM task_execute_remark
# #             WHERE DATE(create_time) = %s and task_id = %s
# #             GROUP BY task_id, status
# #         """, (today, task_id))
# #         rows = cursor1.fetchall()
        
# #         # 按任务聚合
# #         task_status_map = {}
# #         for task_id, status, cnt in rows:
# #             task_status_map.setdefault(task_id, {"success": 0, "failure": 0, "running": 0, "wait": 0})
# #             if status in task_status_map[task_id]:
# #                 task_status_map[task_id][status] = cnt
        
# #         result = {}
# #         for item in task_datas:
# #             if item["id"] not in result:
# #                 result[item["id"]] = {"success": 0, "failure": 0, "running": 0, "wait": 0}
# #             if item["id"] in task_status_map:
# #                 result[item["id"]] = task_status_map[item["id"]]
# #             all_number = len(item["execute_agen_ids"])
# #             print(all_number)
# #             task_now_number = result[item["id"]]["success"] + result[item["id"]]["failure"] + result[item["id"]]["running"] + result[item["id"]]["wait"]
# #             print(task_now_number)
# #             if task_now_number < all_number:
# #                 result[item["id"]]["wait"] = all_number - task_now_number + result[item["id"]]["wait"]
        
# #         if not result:
# #             return jsonify({'msg': None})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': None})

# # def whaleLogin(username, password):
# #     import requests
# #     headers = {
# #         'Accept': '*/*',
# #         'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8,en-GB;q=0.7,en-US;q=0.6',
# #         'Cache-Control': 'no-cache',
# #         'Connection': 'keep-alive',
# #         'Content-Type': 'application/json',
# #         'Origin': 'http://1.92.206.94',
# #         'Pragma': 'no-cache',
# #         'Referer': 'http://1.92.206.94/login',
# #         'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0',
# #     }

# #     json_data = {
# #         'username': username,
# #         'password': password,
# #     }
# #     response = requests.post('http://1.92.206.94/api/login', headers=headers, json=json_data, verify=False)
# #     return response.json()

# # @app.route('/agentManageLogin', methods=['POST'])
# # def agentManageLogin():
# #     data = request.get_json()
    
# #     username = data["username"]
# #     password = data["password"]
    
# #     # 1.接口登录
# #     result = whaleLogin(username, password)
# #     if result["success"]:
# #         # 2.查询关联的yl账号
# #         conn1 = link_mysql("Agent")
# #         sql = f"select yl_user_unique_id from account_correlation where whale_name = '{username}'"
# #         try:
# #             cursor1 = conn1.cursor()
# #             cursor1.execute(sql)
# #             sql_result = cursor1.fetchone()
# #             yl_user_unique_id = sql_result
# #             print(yl_user_unique_id)
# #             cursor1.close()
# #             conn1.close()
# #             result["yl_user_unique_id"] = yl_user_unique_id[0]
# #             if not result:
# #                 return jsonify({'msg': None})
# #             else:
# #                 return jsonify({'msg': result})
# #         except Exception as e:
# #             print(e)
# #         return jsonify({'msg': None})

# # # 保存任务的活动状态
# # @app.route('/insertSendRecord', methods=['POST'])
# # def insertSendRecord():
# #     data = request.get_json()
# #     params = data["params"]
# #     conn1 = link_mysql("Agent")
# #     try:
# #         cursor1 = conn1.cursor()
# #         # 插入任务
# #         sql = f'''insert into tk_send_base_data (send_robot_unique_id, send_platfort_name, send_platfort_video_id, send_text, create_time)
# #         values ('{params["send_robot_unique_id"]}', '{params["send_platfort_name"]}', '{params["send_platfort_video_id"]}', '{params["send_text"]}', '{params["create_time"]}')'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})
# # # 获取所有任务列表
# # @app.route('/updateSendTextNumberToYL', methods=['POST'])
# # def updateSendTextNumberToYL():
# #     data = request.get_json()
# #     id = data["id"]
# #     conn1 = link_mysql("yl")
# #     try:
# #         cursor1 = conn1.cursor()
# #         sql = f'''update yl_material_text set use_number= use_number + 1 where id = {id}'''
# #         cursor1.execute(sql)
# #         affected_rows = cursor1.rowcount
# #         if affected_rows > 0:
# #             result = {"state": 1}
# #         else:
# #             result = {"state": 0}
        
# #         conn1.commit()
# #         cursor1.close()
# #         conn1.close()
        
# #         if not result:
# #             return jsonify({'msg': {"state": -1}})
# #         else:
# #             return jsonify({'msg': result})
# #     except Exception as e:
# #         print(e)
# #         return jsonify({'msg': {"state": -1}})



# # if __name__ == '__main__':
# #     app.run(host='0.0.0.0', port=9150, debug=True)
# #     "".endswith

# c = {
    
# }
# # print("".join(c.values()))
# def is_current_exceed_end(end_time_str):
#     import datetime
#     """
#     判断当前时间是否超过指定的结束时间
#     """
#     # 解析结束时间
#     parts = end_time_str.split(':')
#     if len(parts) != 2:
#         raise ValueError("时间格式错误，请使用'H:MM'或'HH:MM'（例如'9:00'或'09:30'）")
    
#     try:
#         hour_end = int(parts[0])
#         minute_end = int(parts[1])
#     except ValueError:
#         raise ValueError("时间格式错误，时和分必须为整数（例如'9:00'或'09:30'）")
    
#     # 验证时间范围
#     if not (0 <= hour_end <= 23):
#         raise ValueError("小时必须在0-23之间")
#     if not (0 <= minute_end <= 59):
#         raise ValueError("分钟必须在0-59之间")
    
#     # 获取当前时间的时和分
#     now = datetime.datetime.now().time()
#     hour_now = now.hour
#     minute_now = now.minute
#     print(minute_now)
#     # 比较逻辑
#     if hour_now > hour_end:
#         return True
#     elif hour_now == hour_end:
#         return minute_now > minute_end
#     else:
#         return False
# print(is_current_exceed_end("03:05"))

import requests,json

headers = {
    "accept": "application/json"
}
url = "http://yl.yaboyu.com:7140/token"
data = {
    "username": "ws261199",
    "password": "secret"
}
response = requests.post(url, headers=headers, data=json.dumps(data), verify=False)
print(response.text)
# print(response.content,type(json.loads(response.content)))

