<template>
	<el-main class="distribute" v-loading="is_gb_show_loading">
		<div class="distribute_header">
			<el-input v-model="config_name" style="width: 240px" placeholder="请输入配置名称" />
			<el-select v-model="platform" placeholder="DY" class="distribute_type">
				<el-option v-for="item in platform_types" :key="item.value" :label="item.label"
					:value="item.value"></el-option>
			</el-select>
			<!-- 打开一个弹窗 -->
			<el-button type="info" class="distribute_select_ep_user" @click="distributeSotre.clearEmpowers">清空授权</el-button>
			<el-button class="distribute_select_ep_user" @click="distribute_dialog = true">选择授权用户</el-button>
		</div>
		<div class="distribute_show_empower">
			<el-tag v-for="empower in select_empowers[platform]" :key="empower.nick_name" closable type="success"
				@close="distributeSotre.delEelTag(empower)" v-if="select_empowers[platform].length">
				{{ empower.nick_name }}
			</el-tag>
			<el-empty class="tag_empth" description="没选中授权用户" v-else />
		</div>
		<!-- 参数区域 -->
		<div class="distribute_value_dy" v-if="platform == 'DY'">
			<h1 style="color: white;">
				参数
				
				<el-select v-model="send_mode" placeholder="视频" class="distribute_type"
					@change="handlerChangeMaterialType">
					<el-option v-for="item in material_types" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
			</h1>
			<el-scrollbar>
				<div class="select_material_tag">
					<div class="distribute_value_item_title">素材标签: </div>
					<el-select v-loading="material_tag_show_loading" v-model="material_tag" placeholder="素材标识"
						class="material_tag_select">
						<el-option v-for="item in material_tag_list" :key="item" :label="item"
							:value="item"></el-option>
					</el-select>
				</div>
				<div class="select_text_tag">
					<div class="distribute_value_item_title">文案标签: </div>
					<el-select v-loading="text_tag_show_loading" v-model="text_tag" placeholder="文案标识"
						class="material_tag_select">
						<el-option v-for="item in text_tag_list" :key="item" :label="item" :value="item"></el-option>
					</el-select>
				</div>
				<div class="select_text_tag" v-if="send_mode == '图片'">
					<div class="distribute_value_item_title">DY热门音乐: </div>
					<div class="distribute_select_music">
						<div class="distribute_music_info">
							<span
								v-if="select_music">{{select_music.title}}:{{formatTime(select_music.duration)}}</span>
							<span v-else>点击添加合适作品音乐</span>
						</div>
						<div class="distribute_music_edit" style="display: flex;justify-content: center;align-items: center;">
							<el-button size="small" @click="select_music_table = true">选择音乐</el-button>
							<el-icon style="font-size: 20px;margin-left: 4px;" @click="distributeSotre.delMusic"><Delete /></el-icon>
						</div>
						
						<el-drawer v-model="select_music_table" title="选择音乐" direction="rtl" size="350px" @close="distributeSotre.select_music_table_close">
							<el-input v-model="search_music_text" @keydown.enter="distributeSotre.musicText" style="width: 100%" size="small"
								placeholder="Please Input" :prefix-icon="Search" />
							<div class="music_tabs" v-loading="music_loading">
								<audio :src="current_music_play_url" autoplay controls :key="current_music_play_url" id="music_audio"></audio>
								<div class="music_tabs_item" @click="distributeSotre.play_music(music)" v-for="music in music_list">
									<div class="music_tabs_item_left">
										<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNiAyOEMyMi42Mjc0IDI4IDI4IDIyLjYyNzQgMjggMTZDMjggOS4zNzI1OCAyMi42Mjc0IDQgMTYgNEM5LjM3MjU4IDQgNCA5LjM3MjU4IDQgMTZDNCAyMi42Mjc0IDkuMzcyNTggMjggMTYgMjhaTTE0LjQyNDQgMTIuMDk0M0MxNC4wMjUxIDExLjgzNzYgMTMuNSAxMi4xMjQzIDEzLjUgMTIuNTk5VjE5LjQwMUMxMy41IDE5Ljg3NTcgMTQuMDI1MSAyMC4xNjI0IDE0LjQyNDQgMTkuOTA1N0wxOS43MTQ5IDE2LjUwNDdDMjAuMDgyMyAxNi4yNjg1IDIwLjA4MjMgMTUuNzMxNSAxOS43MTQ5IDE1LjQ5NTNMMTQuNDI0NCAxMi4wOTQzWiIgZmlsbD0iIzFDMUYyMyIgZmlsbC1vcGFjaXR5PSIwLjgiLz4KPC9zdmc+Cg=="
											alt="" />
										<div class="music_tabs_item_message" :title="music.title">
											<div class="music_tabs_item_message_name" :title="music.title">{{music.title}}</div>
											<div class="music_tabs_item_message_author">{{music.author}}</div>
										</div>
									</div>
									<div class="music_tabs_item_right">
										<span>{{formatTime(music.duration)}}</span>
										<el-button size="small" @click.stop="distributeSotre.useMusic(music)"
											style="color: white;background-color: red;">使用</el-button>
									</div>
								</div>
							</div>
						</el-drawer>
					</div>
				</div>
				
				<div class="select_text_tag"  v-if="send_mode == '图片'">
					<div class="distribute_value_item_title">选择图片个数: </div>
					<el-input-number v-model="img_count" :min="1" :max="10" />
				</div>
				
				<div class="select_text_tag">
					<div class="distribute_value_item_title">发布地区: </div>
					<el-select v-loading="address_tag_show_loading" v-model="address_tag" placeholder="发布地区"
						class="material_tag_select">
						<el-option v-for="item in address_tag_list" :key="item" :label="item" :value="item"></el-option>
					</el-select>
				</div>
				<!-- <div class="select_text_tag">
					<div class="distribute_value_item_title">发送时间: </div>
					<el-time-select v-model="current_send_time" style="width: 240px" start="08:30" step="00:15"
						end="18:30" placeholder="Select time" />
				</div> -->
				<div class="select_text_tag">
					<div class="distribute_value_item_title">是否允许保存: </div>
					<el-switch v-model="save_state" class="ml-2"
						style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949" />
				</div>
				<div class="set_execute_start_time">
					<div class="start_time">
						<div>开始时间:</div>
						<el-time-select
						    v-model="cl_start_time"
						    style="width: 240px"
						    start="00:00"
						    step="00:05"
						    end="23:59"
						    placeholder="Select time"
						  />
					</div>
					<div class="end_time">
						<div>结束时间:</div>
						<el-time-select
						    v-model="cl_end_time"
						    style="width: 240px"
						    start="00:00"
						    step="00:05"
						    end="23:59"
						    placeholder="Select time"
						  />
					</div>
				</div>
			</el-scrollbar>
			
			<el-button type="primary" v-if="!save_id" class="distribute_save_config" @click="distributeSotre.save_config" v-loading="send_loading_state">保存配置</el-button>
			<el-button type="primary" v-else class="distribute_save_config" @click="distributeSotre.save_config(1)" v-loading="send_loading_state">修改配置</el-button>
			<el-popconfirm
			    width="220"
			    confirm-button-text="OK"
			    cancel-button-text="No, Thanks"
			    :icon="InfoFilled"
			    icon-color="#626AEF"
			    title="Are you sure to delete this?"
				@confirm="distributeSotre.reset_init"
			  >
			    <template #reference>
			      <!-- <el-button>Delete</el-button> -->
				  <el-button type="danger" class="distribute_save_config">重置</el-button>
			    </template>
			  </el-popconfirm>
			<!-- {{save_id}} -->
		</div>
		
		<!-- 参数区域 -->
		<div class="distribute_value_dy" v-if="platform == 'TK'">
			<h1 style="color: white;">
				参数
				<el-select v-model="send_mode" placeholder="视频" class="distribute_type"
					@change="handlerChangeMaterialType">
					<el-option v-for="item in tk_material_types" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
			</h1>
			<el-scrollbar>
				<div class="select_material_tag">
					<div class="distribute_value_item_title">素材标识: </div>
					<el-select v-loading="material_tag_show_loading" v-model="material_tag" placeholder="素材标识"
						class="material_tag_select">
						<el-option v-for="item in material_tag_list" :key="item" :label="item"
							:value="item"></el-option>
					</el-select>
				</div>
				<div class="select_text_tag">
					<div class="distribute_value_item_title">文案标识: </div>
					<el-select v-loading="text_tag_show_loading" v-model="text_tag" placeholder="文案标识"
						class="material_tag_select">
						<el-option v-for="item in text_tag_list" :key="item" :label="item" :value="item"></el-option>
					</el-select>
				</div>
				
				<div class="select_text_tag">
					<div class="distribute_value_item_title">发布话题标签: </div>
					<el-input v-model="send_text_tags" style="width:300px" placeholder="例如:#god#handsomebody#hot" />
				</div>
				<!-- <div class="select_text_tag">
					<div class="distribute_value_item_title">发送时间: </div>
					<el-time-select v-model="current_send_time" style="width: 240px" start="08:30" step="00:15"
						end="18:30" placeholder="Select time" />
				</div> -->
				<div class="set_execute_start_time">
					<div class="start_time">
						<div>开始时间:</div>
						<el-time-select
						    v-model="cl_start_time"
						    style="width: 240px"
						    start="00:00"
						    step="00:05"
						    end="23:59"
						    placeholder="Select time"
						  />
					</div>
					<div class="end_time">
						<div>结束时间:</div>
						<el-time-select
						    v-model="cl_end_time"
						    style="width: 240px"
						    start="00:00"
						    step="00:05"
						    end="23:59"
						    placeholder="Select time"
						  />
					</div>
				</div>
			</el-scrollbar>
			
			<el-button type="primary" v-if="!save_id" class="distribute_save_config" @click="distributeSotre.save_config" v-loading="send_loading_state">保存配置</el-button>
			<el-button type="primary" v-else class="distribute_save_config" @click="distributeSotre.save_config(1)" v-loading="send_loading_state">修改配置</el-button>
			<el-popconfirm
			    width="220"
			    confirm-button-text="OK"
			    cancel-button-text="No, Thanks"
			    :icon="InfoFilled"
			    icon-color="#626AEF"
			    title="Are you sure to delete this?"
				@confirm="distributeSotre.reset_init"
			  >
			    <template #reference>
			      <!-- <el-button>Delete</el-button> -->
				  <el-button type="danger" class="distribute_save_config">重置</el-button>
			    </template>
			  </el-popconfirm>
			<!-- {{save_id}} -->
		</div>
		
		<!-- 授权弹窗 -->
		<el-dialog v-model="distribute_dialog" title="授权弹窗" width="680" draggable @open="distributeSotre.loadingUserInfos">
		    <div class="distribute_dialog_content">
				<div class="distribute_code">
					<el-table v-loading="userInfosLodingState" @selection-change="distributeSotre.changeSelectEmpower" v-if="userInfos[platform].length" :data="userInfos[platform]" stripe highlight-current-row style="width: 100%" max-height="500px" class="location-update-list-table">
						<el-table-column type="selection" :selectable="selectable" width="55" />
						<el-table-column label="头像" width="100">
							<template #default="scope">
								<img :src="scope.row.avatar_url" style="width: 55px;border-radius: 50%;margin-top:10px;"/>
							</template>
						</el-table-column>
						<el-table-column prop="nick_name" label="别名" width="180" />
						<el-table-column prop="social_media_account_short_id" label="平台ID" width="180" />
						<el-table-column label="授权状态" width="80">
							<template #default="scope">
								<span v-if="scope.row.state == 0" class="empower_state_style"
									style="background-color: rgb(124, 126, 128);color:black;">异常</span>
								<span v-else-if="scope.row.state == 1" class="empower_state_style"
									style="background-color: rgb(63, 215, 141);">正常</span>
							</template>
							</el-table-column>
					</el-table>
					<el-empty v-loading="userInfosLodingState" description="暂无数据" v-else />
				</div>
			</div>
			<template #footer>
			  <div class="dialog-footer">
			    <el-button type="primary" @click="distributeSotre.distribute_add_user_data">
			      Confirm
			    </el-button>
			  </div>
			</template>
		  </el-dialog>
	</el-main>
</template>

<script lang="ts" setup>
	import { ref, reactive, computed, nextTick, onMounted } from 'vue'
	import { useDistributeStore } from '@/store/behavior/distribute'
	import { storeToRefs } from 'pinia'
	import { ArrowDown, ArrowUp, CloseBold, Delete, Promotion, VideoPlay, Plus, Search } from '@element-plus/icons-vue'

	// const platform_types = [{ value: 'DY', label: 'DY' }, { value: 'TK', label: 'TK' }]
	const platform_types = [{ value: 'DY', label: 'DY' }, { value: 'TK', label: 'TK' }]
	const material_types = [{ value: '视频', label: '视频' }, { value: '图片', label: '图片' }]
	const tk_material_types = [{ value: '视频', label: '视频' }]
	const distributeSotre = useDistributeStore()
	const { is_gb_show_loading, userInfosLodingState, send_text_tags, cl_start_time, save_id, cl_end_time, loadingUserInfos, send_loading_state, img_count, distribute_dialog, userInfos, music_loading, platform, send_mode, current_music_play_url, save_state, search_music_text, music_list, select_music_table, current_send_time, select_music, config_name, address_tag, address_tag_list, address_tag_show_loading, text_tag, text_tag_list, select_empowers, text_tag_show_loading, material_tag_show_loading, material_tag, material_tag_list } = storeToRefs(distributeSotre)
	console.log(save_id.value)
	const handlerChangeMaterialType = () => {
		material_tag.value = ""
		distributeSotre.getAllMaterial_tag(send_mode.value)
	}
	
	const formatTime = (seconds:any) => {
	  const minutes = Math.floor(seconds / 60);
	  const remainingSeconds = seconds % 60;
	  const formattedMinutes = String(minutes).padStart(2, '0');
	  const formattedSeconds = String(remainingSeconds).padStart(2, '0');
	  return `${formattedMinutes}:${formattedSeconds}`;
	}
	const selectable = (row, index) => {
		return row.state;
	}
	
	onMounted(() => {
		distributeSotre.getAllMaterial_tag(send_mode.value)
		distributeSotre.getAllMaterial_tag("文案")
	})
</script>

<style scoped>
	.distribute {
		margin: 8px 16px;
		position: relative;
	}

	.distribute_header {
		display: flex;
		align-items: center;
		/* justify-content: space-between; */
		width: 100%;
		height: 32px;
		margin: 6px 0;
		margin-bottom: 16px;
	}

	.distribute_type {
		width: 100px;
		margin-left: 5px;
	}

	.distribute_select_ep_user {
		margin-left: 6px;
	}

	.distribute_show_empower .el-empty {
		padding: 32px !important;
	}

	.distribute_show_empower {
		margin-bottom: 8px;
	}

	.distribute_show_empower {
		/* background-color: rgba(red, green, blue, alpha); */
		background-color: rgba(255, 255, 255, 0.1);
		padding: 10px;
		padding-bottom: 14px;
	}

	.el-tag {
		margin: 4px;
	}

	.tag_empth {
		height: 20px;
		padding: 20px;
		display: flex;
		flex-direction: row;
	}

	.tag_empth :deep() .el-empty__image {
		width: 40px !important;
		margin-right: 6px;
	}

	.material_tag_select {
		width: 300px;
	}

	.distribute_value_dy {
		color: white;
	}

	.distribute_value_item_title {
		margin-right: 10px;
		margin-bottom: 6px;
		font-size: 14px;
	}

	.distribute_value_dy div[class^="select"] {
		margin-bottom: 18px;
	}

	.distribute_save_config {
		margin-top: 10px;
	}

	:deep() .el-scrollbar__view {
		background-color: rgba(255, 255, 255, 0.1);
		padding: 10px;
		padding-bottom: 14px;
	}

	.select_material_tag {
		margin-bottom: 40px;
	}

	.distribute_select_music {
		display: flex;
		background-color: rgba(255, 255, 255, 0.1);
		padding: 10px;
		width: 300px;
		font-size: 14px;
		justify-content: space-between;
	}

	.distribute_select_music .el-button {
		background-color: rgba(236, 245, 255, 0.1);
		color: white;
	}

	:deep() .el-drawer__header {
		margin-bottom: 2px !important;
	}

	.music_tabs {
		margin-top: 10px;
	}

	.music_tabs_item {
		padding: 8px 12px;
		border-radius: 10px;
	}

	.music_tabs_item:hover {
		background-color: rgba(236, 236, 236, 0.8);
		cursor: pointer;
	}

	.music_tabs_item {
		color: black;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.music_tabs_item_right span {
		color: gray;
		font-size: 12px;
		margin-right: 10px;
	}

	.music_tabs_item_left {
		display: flex;
	}

	.music_tabs_item img {
		width: 30px;
	}

	.music_tabs_item_message {
		font-size: 11px;
		color: gray;
		margin-left: 9px;
	}

	.music_tabs_item_message_name {
		color: black;
	}
	
	.music_tabs_item_left {
	  width: 168px; /* Set the desired width of the div */
	  white-space: nowrap;
	  overflow: hidden;
	  text-overflow: ellipsis;
	  margin-right: 10px;
	}
	
	.set_execute_start_time {
		display: flex;
		flex-direction: row;
	}
	.set_execute_start_time div {
		margin-right: 6px;
	}
	
	.empower_state_style {
		display: inline-block;
		padding: 2px 10px;
		border-radius: 20%;
	}
</style>