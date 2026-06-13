import {createRouter, createWebHistory } from 'vue-router'
import LocationUpdate from '@/pages/cloudCover/collection/LocationUpload.vue'

import PlatformCollection from '@/pages/cloudCover/collection/platform_collection.vue'
import PlatformNormal from '@/pages/cloudCover/collection/platform_normal.vue'

import TaskSub from '@/pages/cloudCover/task/TaskSub.vue'
import TaskEditing from '@/pages/cloudCover/task/TaskEditing.vue'
import TaskCollection from '@/pages/cloudCover/task/TaskCollection.vue'
import TaskDisassemble from '@/pages/cloudCover/task/TaskDisassemble.vue'
import TaskAnalysis from '@/pages/cloudCover/task/TaskAnalysis.vue'
import TaskAIVideo from '@/pages/cloudCover/task/TaskAIVideo.vue'
import TaskAIBatchVideo from '@/pages/cloudCover/task/TaskAIBatchVideo.vue'
import MedioSub from '@/pages/cloudCover/collection/MedioSub.vue'
import SubText from '@/pages/cloudCover/collection/SubText.vue'
import OnlineMusic from '@/pages/cloudCover/collection/OnlineMusic.vue'
import MaterialManage from '@/pages/cloudCover/manage/MaterialManage.vue'
import Multifunctional from '@/pages/cloudCover/editing/Multifunctional.vue'
import Templates from '@/pages/cloudCover/editing/Templates.vue'
import TemplatesPulice from '@/pages/cloudCover/editing/TemplatesPulice.vue'
import TemplatesPrivate from '@/pages/cloudCover/editing/TemplatesPrivate.vue'
import Disassemble from '@/pages/cloudCover/analysis/Disassemble.vue'
import AnalysisReport from '@/pages/cloudCover/analysis/AnalysisReport.vue'
import ScriptDetail from '@/pages/cloudCover/analysis/ScriptDetail.vue'
import VideoGeneration from '@/pages/cloudCover/analysis/VideoGeneration.vue'
import BatchVideoGeneration from '@/pages/cloudCover/analysis/BatchVideoGeneration.vue'
import Login from '@/pages/Login.vue'

import YlHome from '@/pages/YlHome.vue'
import MedioEditor from '@/views/MedioEditor.vue'

import AICreativeTool from '@/components/AICreativeTool.vue'
// 移除非云量模块相关视图
const router = createRouter({
    history: createWebHistory(),
    routes: [
		{
			path: "/login",
			component: Login
		},
		{
			path:"/cloudCover",
			component: YlHome,
			children: [
				{
				    path:"",
				    redirect: "/cloudCover/videoGeneration"
				},
				{
				    path:"locationUpdate",
				    component: LocationUpdate,
					children: [  
					      {  
					        path: 'medio',  
					        component: MedioSub  
					      },  
					      {  
					        path: 'text',  
					        component: SubText  
					      }  
					    ]
				},
				{
				    path:"platformCollection",
				    component: PlatformCollection,
					children: [  
					      {  
					        path: 'normal',  
					        component: PlatformNormal  
					      }
					    ]
				},
				{
				    path:"onlineMusic",
				    component: OnlineMusic,
				},
				{
				    path:"materialManage",
				    component: MaterialManage
				},
				{
				    path:"templates",
				    component: Templates,
					children: [
					      {  
					        path: 'templatesPublic',  
					        component: TemplatesPulice  
					      },
						  {
						    path: 'templatePrivate',  
						    component: TemplatesPrivate  
						  },
					    ]
				},
				{
				    path:"analysis_disassemble",
				    component: Disassemble,
				},
				{
				    path:"analysisReport",
				    component: AnalysisReport
				},
				{
				    path:"scriptDetail",
				    component: ScriptDetail
				},
				{
				    path:"videoGeneration",
				    component: VideoGeneration
				},
				{
				    path:"batchVideoGeneration",
				    component: BatchVideoGeneration
				},
				{
				    path:"multifunctional",
				    component: Multifunctional
				},
				{
					path:"aiCreativeTool",
				    component: AICreativeTool
				},
				{ 
				    path:"taskManage",
				    component: TaskSub,
					children: [  
					      {  
					        path: 'showEditing',  
					        component: TaskEditing  
					      },
						  {
						    path: 'showCollection',  
						    component: TaskCollection  
						  },
						  {
							  path: 'showDisassemble',
							  component: TaskDisassemble  
						  },
						  {
							  path: 'showAnalysis',
							  component: TaskAnalysis
						  },
						  {
							  path: 'showAIVideo',
							  component: TaskAIVideo
						  },
						  {
							  path: 'showAIBatchVideo',
							  component: TaskAIBatchVideo
						  }
					    ] 
				}
			] 
		},
        {
            path: '/editor',
            component: MedioEditor
        },
        {
            path:"/",
            redirect: (to) => ({ path: "/cloudCover/videoGeneration", query: to.query, hash: to.hash })
        },
        
    ]
})

router.beforeEach((to, from, next) => {
	const hasToken = Boolean(localStorage.getItem('token'))
	if (to.path !== '/login' && !hasToken) {
		next({
			path: '/login',
			query: { redirect: to.fullPath }
		})
		return
	}
	if (to.path === '/login' && hasToken) {
		next('/cloudCover/videoGeneration')
		return
	}
	next()
})

export default router