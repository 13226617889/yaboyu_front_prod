<template>
	<el-main>
		<div class="containt" v-loading="is_gb_show_loading">
			<!-- <input type="file" ref="i_file" id="i_input" @click="clickFile"/> -->
			<!-- 数据展示页面 -->
			<div class="content_header">
				<div>
					<div class="show_data" style="flex:1">
						<div>看板信息:</div>
						<p>
							<span>已标记: {{computedIsbjNumber}} </span>
							<span>已加载: {{framsList.length}}</span>
							<span>已发送: 0</span>
							<br />
							<span>待加载: {{computedPaddingNumber}} </span>
						</p>
					</div>
					<el-button type="success" class="generateBtn" @click="clickFile">加载<br>素材</el-button>
				</div>
			</div>
			
			<div class="g_tools">
				<el-button type="warning">全部导出</el-button>
			</div>
			
			<div class="content">
				<el-scrollbar style="height: 76vh;" v-if="framsList.length != 0">
					<div :class="{ bd: vp.import_list.length != 0, 'item-list':true }" v-for="(vp, index) in framsList"
						style="position: relative;">
						<el-popconfirm title="确认删除么?" @confirm="analysisDisassembleStore.delLoadingMaterial(index)"
							hide-after="0">
							<template #reference>
								<el-icon class="delete_icon" color="#ff4949">
									<CircleCloseFilled />
								</el-icon>
							</template>
						</el-popconfirm>

						<p><span>{{vp.id}}-</span>视频名称:{{vp.name}}【{{vp.state}}】</p>
						<div class="import_content">
							<p style="margin-bottom: 0px;">已选中导出</p>
							<el-scrollbar height="70px">
								<el-tag v-for="tag,index in vp.import_list" :key="tag.select_indexs"
									v-if="vp.import_list.length" closable type="success"
									@close="analysisDisassembleStore.delImportItem(vp.frams, index)"
									@click="analysisDisassembleStore.showImportClick(vp, tag)">
									{{tag.tag}}({{ tag.start_time }}{{tag.end_time}}),总时长:{{tag.end_time-tag.start_time}}
								</el-tag>
								<el-empty class="tag_empth" description="没选中标识" v-else />
							</el-scrollbar>
						</div>
						<div class="image_content" style="display: flex;">
							<el-scrollbar>
								<div class="scrollbar-flex-content">
									<div class="image_item" v-for="frams in vp.frams">
										<img :src="frams.url" :class="{ image_active: frams.is_select }"
											@click="analysisDisassembleStore.changeSelectState(frams, vp.frams, vp)"
											@contextmenu.prevent="analysisDisassembleStore.RightClickImage(vp)"
											:alt="frams.currentTime" :title="frams.currentTime" />
										<div class="div" style="text-align: center;font-size:8px">
											{{frams.currentTime}}
										</div>
									</div>
								</div>
							</el-scrollbar>
						</div>
						<div class="tools">
							<div class="left_info">
								选中总秒数: {{vp.currentAllSeconds}}
							</div>
							<div class="right">
								<el-button type="success" @click="analysisDisassembleStore.send_task(vp, index)" style="width: 200px;height:38px;">导出</el-button>
							</div>
						</div>
					</div>
				</el-scrollbar>
				<el-empty class="tag_empth" style="height: 76vh;" description="还没加载数据" v-else />
			</div>
		</div>
		<!-- 设置标识对话框 -->
		<el-dialog v-model="dialogTagVisible" title="Tips" width="500" draggable @close="clearCurrentVp">
			<el-autocomplete v-model="dialogTag" :fetch-suggestions="querySearch" clearable
				@keyup.enter="analysisDisassembleStore.importSelectData" class="inline-input w-50"
				placeholder="请输入标识..." style="width:100%" />
			<template #footer>
				<div class="dialog-footer">
					<el-button @click="dialogTagVisible = false">取消</el-button>
					<el-button type="primary" @click="analysisDisassembleStore.importSelectData">
						确认
					</el-button>
				</div>
			</template>
		</el-dialog>
	</el-main>
</template>

<script setup lang="ts">
	import { ref, onMounted , computed } from 'vue'
	import { useAnalysisDisassembleStore } from '@/store/cloudCover/analysis_disassemble'
	import { storeToRefs } from 'pinia'
	import { CircleCloseFilled } from '@element-plus/icons-vue'
	import { ElMessage } from 'element-plus'
	
	const analysisDisassembleStore = useAnalysisDisassembleStore()
	const { framsList, dialogTag, dialogTagVisible, tag_tip, is_gb_show_loading, paddingLoadingDatas } = storeToRefs(analysisDisassembleStore)
	/*
	*/

	onMounted(() => {
		analysisDisassembleStore.getAllTag()
		analysisDisassembleStore.clearPaddingLoadingData()
	})

	const computedPaddingNumber = computed(() => {
		let count = 0
		paddingLoadingDatas.value.forEach(element => {
		  if (!element.is_loading) {
			  count += 1
		  }
		});
		return count;
	});
	
	// 计算已经标记的量
	const computedIsbjNumber = computed(() => {
		let count = 0
		framsList.value.forEach(element => {
		  count += element.import_list.length
		});
		return count;
	});
	

	const getRandomFloat = function (min : any, max : any) {
		const randomFloat = parseFloat((Math.random() * (max - min) + min).toFixed(1));
		return randomFloat;
	}

	const clickFile = async function () {
		if (computedPaddingNumber.value <= 0) {
			return ElMessage({
				message: '没有可以加载的素材了',
				type: 'warning',
				duration: 2000
			})
		}
		for (var i = 0; i < paddingLoadingDatas.value.length; i++) {
			let c_item = paddingLoadingDatas.value[i]
			if (c_item.is_loading) {
				continue
			}
			c_item.is_loading = true
			fetch(c_item.cloud_address)
				.then(async response => {
					// Check if the response is successful
					if (!response.ok) {
						throw new Error('Network response was not ok');
					}
					// Assuming the response is a Blob, you can create a URL for the blob and set it as the src of a video element
					let t_obj = {
						id: c_item.id,
						name: c_item.filename,
						frams: [],
						state: "加载中",
						import_list: [],
						currentAllSeconds: 0,
						url:c_item.cloud_address
					}
					framsList.value.push(t_obj)
					t_obj = framsList.value[framsList.value.length - 1]
					let blob = await response.blob()
					return {
						blob: blob,
						t_obj: t_obj
					};
				})
				.then(async blob => {
					console.log("请求完成")
					const file = new File([blob.blob], 'filename.mp4', { type: 'video/mp4' });
					let current_fps = 0
					let current_frams_obj = blob.t_obj
					for (var i = 0; i < 99999; i++) {
						const frame = await captureFrame(file, current_fps)
						frame.currentTime = current_fps
						// createPreview(frame)
						current_frams_obj.frams.push(frame)
						if (current_fps > frame.duration) {
							console.log(frame)
							break
						}
						current_fps += getRandomFloat(0.4, 0.6)
						current_fps = parseFloat(current_fps.toFixed(2))
					}
					current_frams_obj.state = "完成"
					console.log(framsList)
				})
				.catch(error => {
					console.error('There was a problem with the fetch operation:', error);
				});
			break
		}
	}

	// 让video定格
	const captureFrame = function (vdoFile : any, time = 0) {
		return new Promise(resolve => {
			const vdo = document.createElement('video');
			vdo.currentTime = time;
			vdo.autoplay = true;
			vdo.muted = true;
			// 画
			vdo.oncanplay = async () => {
				const frame = await drawVideo(vdo)
				resolve(frame)
			}
			vdo.src = URL.createObjectURL(vdoFile);
		})
	}

	// 创建预览的图片
	const createPreview = function (frame) {
		const img = document.createElement("img");
		img.src = frame.url;
		let currentTime = frame.currentTime > frame.duration ? frame.duration : frame.currentTime
		img.setAttribute('data-current-time', currentTime + "");
	}

	// 将video画到canvas
	const drawVideo = function (vdo : any) {
		return new Promise(resolve => {
			const cvs = document.createElement("canvas")
			const ctx = cvs.getContext("2d");
			cvs.width = vdo.videoWidth;
			cvs.height = vdo.videoHeight;
			ctx.drawImage(vdo, 0, 0, cvs.width, cvs.height)
			// 由于是异步的
			cvs.toBlob(blob => {
				resolve({
					blob,
					url: URL.createObjectURL(blob),
					duration: vdo.duration,
					is_select: false
				})
			})
		})
	}

	const querySearch = (queryString : string, cb : any) => {
		const results = queryString
			? tag_tip.value.filter(createFilter(queryString))
			: tag_tip.value
		cb(results)
	}

	const createFilter = (queryString : string) => {
		return (tag_tip : any) => {
			return (
				tag_tip.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
			)
		}
	}
</script>

<style scoped>
	.containt {
		margin: 14px;
	}

	.content_header {
		/* display: flex; */
		height: 140px;
		justify-content: center;
	}
	.g_tools {
		margin-top: -20px;
		margin-bottom: 6px;
	}

	.content_header>div {
		display: flex;
	}

	.generateBtn {
		height: 100%;
		font-size: 36px;
		padding-left: 20px;
		padding-right: 20px;
		padding: 16px;
	}

	.show_data {
		height: 100%;
		font-size: 20px;
		color: white;
		background-color: #000;
		border-radius: 4px;
		margin-right: 16px;
		padding: 16px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: center;
		box-shadow: 0px 0px 10px white;
		box-sizing: border-box;
	}

	.show_data p {
		margin-top: 0px;
		margin-bottom: 0px;
	}
	.show_data p span {
		padding: 0 4px;
	}
	img,
	video,
	canvas {
		height: 180px;
		max-height: 180px;
		display: block;
		object-fit: cover;

		cursor: pointer;
	}

	.item-list {
		background-color: #f4f7f0;
		padding: 10px;
		border-radius: 4px;
		margin-bottom: 8px;
	}

	.image_active {
		box-sizing: border-box;
		border: 2px solid red;
	}

	.scrollbar-flex-content {
		display: flex;
		padding: 20px 0;
	}

	.scrollbar-demo-item {
		flex-shrink: 0;
		display: flex;
	}

	.el-tag {
		margin: 4px;
	}

	.import_content {
		background-color: #f0fffc;
		border-radius: 4px;
		padding: 10px 4px;
	}

	.import_content p {
		margin-top: 0px;
	}

	.item-list .tools {
		display: flex;
		justify-content: space-between;
	}

	.bd {
		border: 3px solid #ed9696;
		box-shadow: 0 0 10px greenyellow;
	}

	.delete_icon {
		cursor: pointer;
		position: absolute;
		right: 9px;
		top: 4px;
		font-size: 2rem;
	}
	
	:deep() .el-loading-mask {
		background-color: rgba(27, 27, 28, 0.6);
	}
</style>