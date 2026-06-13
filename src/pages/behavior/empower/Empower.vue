<template>
	<el-main class="empower" v-loading="is_gb_show_loading">
		<div class="empower_header">
			<div class="empower_header_left">
				<el-autocomplete v-model="search_user_name" :fetch-suggestions="querySearch" clearable
					@keyup.enter = "empowerSotre.getEmpowerList"
					class="inline-input w-50" placeholder="搜索别名..." />
				<el-select v-model="platform" placeholder="DY" class="empower_type"
					@change="handlerChangeMaterialType">
					<el-option v-for="item in material_types" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
				<!-- <el-button type="primary" @click="empowerSotre.openEmpower" :disabled="platform == ''"
					class="empower_add_user"><el-icon>
						<Plus />
					</el-icon>添加授权</el-button> -->

				<el-popover placement="bottom" title="导入cookies" trigger="click" :width="400">
					<el-input v-model="import_cookie_value" style="width: 100%" :rows="14" type="textarea"
						placeholder="cookies" clearable :resize="false" />
					<el-input v-model="import_other_value" style="width: 100%" :rows="1" type="textarea"
							placeholder="私钥" clearable :resize="false" />
					<a href="https://creator.douyin.com/" class="go_link_a" target="_blank" v-if="platform == 'DY'">前往DY授权</a>
					<a href="https://www.tiktok.com/tiktokstudio/upload" class="go_link_a" target="_blank" v-else-if="platform == 'TK'">前往TK授权(需要国外网络)</a>
					<div style="display: flex;justify-content: right;">
						<!-- <el-button type="primary" @click="empowerSotre.clearCookiesEvent" style="margin-top:10px"><el-icon style="margin-right:3px">
								<Delete />
							</el-icon>授权教学</el-button> -->
						<el-button type="danger" @click="empowerSotre.clearCookiesEvent" style="margin-top:10px"><el-icon style="margin-right:3px">
								<Delete />
							</el-icon>清空内容</el-button>
						<el-button :disabled="sure_empower_btm_loading" type="success" @click="empowerSotre.sureCookiesEvent" style="margin-top:10px"><el-icon style="margin-right:3px">
								<Promotion />
							</el-icon>确认授权</el-button>
					</div>
					
					<template #reference>
						<el-button class="m-2">cookies授权</el-button>
					</template>
				</el-popover>
			</div>
			<div class="empower_header_right">
				<el-button type="primary" @click="empowerSotre.getEmpowerList" class="empower_search"><el-icon
						style="margin-right:3px">
						<Promotion />
					</el-icon>查询</el-button>
			</div>
		</div>
		
		<div class="empower_bar_tools">
			<el-button type="primary" @click="empowerSotre.updateUserInfos" v-if="platform == 'DY'"
				class="empower_bar_tools_update_info"><el-icon>
					<Refresh />
				</el-icon><span>更新当前页用户信息</span></el-button>
		</div>
		
		<div class="empower_content" v-loading="empower_content_loading">
			<el-scrollbar v-if="userInfos.length">
				<el-table :data="userInfos" stripe highlight-current-row style="width: 100%"
					class="location-update-list-table">
					<el-table-column type="index" width="50" />
					<el-table-column label="头像" width="60">
						<template #default="scope">
							<img :src="scope.row.avatar_url" style="width: 30px;border-radius: 50%;margin-top:8px;text-align: center;" />
						</template>
					</el-table-column>
					<el-table-column prop="nick_name" label="别名" width="180" />
					<el-table-column prop="mark" label="备注" width="180" show-overflow-tooltip />
					<el-table-column prop="social_media_account_unique_id" label="平台ID" width="160" />
					<el-table-column prop="social_media_account_short_id" label="抖音ID" width="130" />
					<el-table-column prop="vpn_node" min-width="200%" show-overflow-tooltip label="代理地址" v-if="platform == 'TK'"/>
					<el-table-column prop="signature" min-width="200%" show-overflow-tooltip label="简介" />
					<el-table-column label="授权状态" width="100">
						<template #default="scope">
							<span v-if="scope.row.state == 0" class="empower_state_style"
								style="background-color: rgb(124, 126, 128);color:black;">异常</span>
							<span v-else-if="scope.row.state == 1" class="empower_state_style"
								style="background-color: rgb(63, 215, 141);">正常</span>
						</template>
					</el-table-column>
					<el-table-column prop="create_time" width="180" label="授权时间" />
					<el-table-column label="编辑" width="340">
						<template #default="scope">
							<!-- <el-button size="small" @click="handleEdit(scope.$index, scope.row)">
								授权
							</el-button> -->
							<el-button v-if="platform == 'TK'" size="small" type="info" @click="empowerSotre.openVpn(scope.row)">
								设置代理
							</el-button>
							<el-button size="small" v-if="platform == 'DY'">
								<a :href="'https://www.douyin.com/user/' + scope.row.secret_id" target="_blank" class="gotoHomeCss">前往主页</a>
							</el-button>
							<el-button size="small" type="warning" @click="empowerSotre.openMark(scope.row)">
								备注
							</el-button>
							<el-button size="small" type="primary" @click="empowerSotre.updateSingUserInfo(scope.row.social_media_account_unique_id)" v-if="platform == 'DY'">
								<el-icon>
									<Refresh />
								</el-icon><span>更新信息</span>
							</el-button>
							<el-button size="small" type="danger" @click="empowerSotre.userDelete(scope.$index, scope.row)">
								删除
							</el-button>
						</template>
					</el-table-column>
				</el-table>
			</el-scrollbar>
			<el-empty description="暂无数据" v-else />
		</div>
	</el-main>
	<el-dialog v-model="empower_dialog_dy" width="300" draggable @close="empowerSotre.close_empower_dialog_dy">
		<div class="empower_dialog_content">
			<h1>DY</h1>
			<div class="empower_code">
				<div class="dy_login_code" v-if="dy_login_data">
					<img style="width:250px" :src="'data:image/jpeg;base64,' + dy_login_data.data.qrcode" alt="" />
					<button class="dy_r_loading" v-if="reload_loading" @click="empowerSotre.reload_code"><el-icon>
							<RefreshRight />
						</el-icon></button>
				</div>
				<img src="" v-else />
			</div>
		</div>
		<!-- <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="empower_dialog_dy = false">Cancel</el-button>
	        <el-button type="primary" @click="empowerSotre.dialog_add_data">
	          Confirm
	        </el-button>
	      </div>
	    </template> -->
	</el-dialog>

	<el-dialog v-model="empower_dialog_tk" width="300" draggable>
		<div class="empower_dialog_content">
			<h1>TK</h1>
			<div class="empower_code">
				<img style="width:250px"
					src="data:image/jpeg;base64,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"
					alt="" />
			</div>
		</div>
		<template #footer>
			<div class="dialog-footer">
				<el-button @click="empower_dialog_dy = false">Cancel</el-button>
				<el-button type="primary" @click="empower_dialog_dy = false">
					Confirm
				</el-button>
			</div>
		</template>
	</el-dialog>
	
	<el-dialog v-model="vpn_dialog_tk" width="600" draggable>
		<div class="setVpn_dialog_content">
			<h1>设置代理</h1>
			<div class="setVpn_code">
				<el-input v-model="current_vpn_text" placeholder="请输入代理" />
			</div>
		</div>
		<template #footer>
			<div class="dialog-footer">
				<el-button @click="vpn_dialog_tk = false">Cancel</el-button>
				<el-button type="primary" @click="empowerSotre.setVpn">
					Confirm
				</el-button>
			</div>
		</template>
	</el-dialog>
	
	<el-dialog v-model="dialog_mark_info['mark_dialog_show']" width="600" draggable>
		<div class="setVpn_dialog_content">
			<h1>修改备注</h1>
			<div class="setVpn_code">
				<el-input v-model="dialog_mark_info['current_mark_text']" placeholder="请输入备注" />
			</div>
		</div>
		<template #footer>
			<div class="dialog-footer">
				<el-button @click="dialog_mark_info['mark_dialog_show'] = false">Cancel</el-button>
				<el-button type="primary" @click="empowerSotre.setMark">
					Confirm
				</el-button>
			</div>
		</template>
	</el-dialog>
	

</template>

<script setup lang="ts">
	import { ref, reactive, computed, nextTick, onMounted } from 'vue'
	import { useEmpowerStore } from '@/store/behavior/empower'
	import { storeToRefs } from 'pinia'
	import { ArrowDown, ArrowUp, CloseBold, Delete, Promotion, Plus, RefreshRight, Refresh } from '@element-plus/icons-vue'

	const material_types = [{ value: 'DY', label: 'DY' }, { value: 'TK', label: 'TK' }]
	// const material_types = [{ value: 'DY', label: 'DY' }]
	const empowerSotre = useEmpowerStore()
	const { search_user_name, userInfoSearchList, dialog_mark_info, import_other_value, current_vpn_text, vpn_dialog_tk, sure_empower_btm_loading, import_cookie_value, empower_content_loading, dy_login_data, reload_loading, empower_dialog_dy, empower_dialog_tk, userInfos, is_gb_show_loading, platform } = storeToRefs(empowerSotre)

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? userInfoSearchList.value.filter(createFilter(queryString))
			: userInfoSearchList.value
		cb(results)
	}

	const createFilter = (queryString : string) => {
		return (userInfoSearchList : any) => {
			return (
				userInfoSearchList.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}
	
	const handlerChangeMaterialType = (item) => {
		empowerSotre.getEmpowerList()
		// platform.value = item
	}
	onMounted(() => {
		empowerSotre.getEmpowerList()
		// taskStore.searchBtn(current_sub.value)
	})
</script>

<style scoped>
	.empower {
		margin: 8px 16px;
		position: relative;
	}

	.empower_header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		height: 32px;
		margin: 6px 0;
		margin-bottom: 16px;
	}

	.empower_type {
		width: 100px;
		margin-left: 5px;
		margin-right: 5px;
	}

	.empower_clear_sx {
		background-color: rgba(244, 104, 104, 1);
		margin-left: 6px;
		border: 1px solid rgba(255, 255, 255, 0.4);
		margin-top: 1px;
	}

	.empower_search {
		background-color: rgb(63, 215, 141) !important;
	}

	.empower_add_user {
		/* background-color: rgb(63, 215, 141) !important; */
	}

	.empower_content {
		height: 86vh;
		border: 1px solid rgba(235, 235, 245, 0.6);
		box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.5),
			/* 主阴影 */
			inset 0 0 8px rgba(255, 255, 255, 0.5);
		/* 扩散阴影 */
	}

	.empower_content .el-empty {
		height: 100%;
	}

	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.6);
	}

	:deep() .location-update-list-table {
		/* border: 0.2px solid rgba(255, 255, 255, 0.2); */
	}

	:deep() .location-update-list-table th {
		background-color: rgba(114, 0, 0, 0.8) !important;
		color: rgba(255, 255, 255, 0.8) !important;
	}

	:deep() .location-update-list-table tr td {
		background-color: rgb(37, 37, 40) !important;
		color: rgba(255, 255, 255, 0.8) !important;
		border:1px solid;
		border-color: rgba(255, 255, 255, 0.06);
	}
	/* :nth-child(odd) */
	:deep() .location-update-list-table tr:nth-child(even) td {
		background-color: rgb(13, 13, 13) !important;
	}
	
	:deep() .el-table th {
		border: 1px solid rgba(0, 0, 0, 0.1);
	}

	.empower_state_style {
		display: inline-block;
		padding: 2px 10px;
		border-radius: 20%;
	}

	.empower_dialog_content {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	.dy_login_code {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.dy_r_loading {
		font-size: 48px;
		color: green;
		border: none;
	}

	.empower_dialog_content button {
		background: none;
		cursor: pointer;
		width: 62px;
	}

	.go_link_a {
		text-align: right;
		width: 100%;
		display: block;
		margin-top: 10px;
		font-size: 16px;
	}
	
	.empower_bar_tools_update_info {
		background-color: rgb(59 59 59) !important;
		border-color: rgb(129 129 129) !important;
		margin-bottom: 8px;
	}
	
	.gotoHomeCss {
		text-decoration: none;
		color: inherit;
	}
</style>