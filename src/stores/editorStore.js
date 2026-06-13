import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useBaseEffectsDatasStore } from '@/stores/base_effects_datas';
import axios from 'axios'; // 添加这一行导入axios

export const useEditorStore = defineStore('editor', () => {
    // 获取基础特效数据
    const baseEffectsStore = useBaseEffectsDatasStore();
    // 预览视频的URL
    const previewVideo = ref(null);

    // 当前激活的标签页
    const activeTab = ref('video');

    // 媒体数据
    const mediaItems = ref([
        // { name: '风景视频011231231231231231231312',  category: 'video', amount: 200 },
        // { name: '城市夜景', category: 'video', amount: 300 },
        // { name: '人物照片', category: 'image', amount: 400 },
        // { name: '自然风光', category: 'image', amount: 500 },
        // { name: '背景音乐', category: 'audio', amount: 600 },
        // { name: '环境音效', category: 'audio', amount: 700 },
    ]);


    // 特效数据 - 从基础数据中获取
    const transitions = ref([])
    const effects = ref([]);
    // 初始化特效数据
    const initEffects = () => {
        const hotEffects = baseEffectsStore.face_effects['人物特效']['热门'];
        effects.value = hotEffects.map(effect => ({
            name: effect.name,
            image: effect.preview_url,
            category: 'all-hot',
            effect_id: effect.effect_id
        }));
    };
    // 调用初始化方法
    initEffects();
    // 转场数据


    // 文案数据
    const textItems = ref([
        { name: '旅行文案1', image: 'https://lf5-hl-hw-effectcdn-tos.byteeffecttos.com/obj/ies.fe.effect/98e66612176042e8e3da2a052e2ba212', content: '踏遍山河，仍觉人间值得', category: 'my-text' },
        { name: '旅行文案2', image: 'https://lf5-hl-hw-effectcdn-tos.byteeffecttos.com/obj/ies.fe.effect/98e66612176042e8e3da2a052e2ba212', content: '世界那么大，我想去看看', category: 'my-text' },
    ]);

    // 分类数据
    const effectsCategories = ref([
        {
            name: '人物特效',
            id: 'hot',
            children: [
                { name: '热门', id: 'all-hot' },
            ]
        }
    ]);



    // 添加获取视频组数据的方法
    const fetchMediaGroups = async (materialType) => {
        try {
            const instance = axios; // 假设您已经导入了axios
            const response = await instance.post('http://wsai.yaboyu.com:7140/get_material_tag', {
                "material_type": materialType,
                "need_count": "true"
            }, {
                headers: getHeader()
            });

            // 处理响应数据
            const tagData = response.data.amount.map(item => {
                return { value: item.tag, count: item.count };
            });

            console.log('获取到的标签数据:', tagData);
            return tagData;
        } catch (error) {
            console.log("获取视频组数据错误:", error);
            return [];
        }
    };

    // 获取请求头的辅助函数
    const getHeader = () => {
        return {
            'Accept-Language': 'zh-CN,zh;q=0.9',
            'Content-Type': 'application/json',
            'accept': 'application/json',
            // 'accept-token': localStorage.getItem("token"),
            'accept-token': localStorage.getItem("token")
        };
    };

    // 添加刷新媒体组的方法
    const refreshMediaGroup = async (materialType) => {
        try {
            // 获取新的媒体组数据
            const newData = await fetchMediaGroups(materialType);

            // 更新对应类型的媒体数据
            const updatedData = newData.map(item => ({
                name: item.value,
                category: materialType === '视频' ? 'video' :
                    materialType === '图片' ? 'image' :
                        materialType === '音频' ? 'audio' : 'text',
                amount: item.count
            }));

            // 更新 store 中的数据
            mediaItems.value = [...mediaItems.value.filter(item =>
                item.category !== updatedData[0]?.category
            ), ...updatedData];

            return true;
        } catch (error) {
            console.error('刷新媒体组失败:', error);
            throw error;
        }
    };


    // 初始化媒体数据
    const initMediaItems = async () => {
        try {
            // 获取视频组数据
            const videoData = await fetchMediaGroups('视频');
            // 获取图片组数据
            const imageData = await fetchMediaGroups('图片');
            // 获取音频组数据
            const audioData = await fetchMediaGroups('音频');

            // 获取文案组数据
            const textData = await fetchMediaGroups('文案');

            // 转换数据格式并合并到 mediaItems
            const formattedData = [
                ...videoData.map(item => ({
                    name: item.value,
                    category: 'video',
                    amount: item.count
                })),
                ...imageData.map(item => ({
                    name: item.value,
                    category: 'image',
                    amount: item.count
                })),
                ...audioData.map(item => ({
                    name: item.value,
                    category: 'audio',
                    amount: item.count
                })),
                ...textData.map(item => ({
                    name: item.value,
                    category: 'text',
                    amount: item.count
                }))
            ];

            // 更新媒体数据
            mediaItems.value = formattedData;
            console.log('媒体数据初始化完成:', mediaItems.value);
        } catch (error) {
            console.error('初始化媒体数据失败:', error);
            // 设置默认数据，以防请求失败
            mediaItems.value = [
                { name: '风景视频', category: 'video', amount: 200 },
                { name: '城市夜景', category: 'video', amount: 300 },
                { name: '人物照片', category: 'image', amount: 400 },
                { name: '自然风光', category: 'image', amount: 500 },
                { name: '背景音乐', category: 'audio', amount: 600 },
                { name: '环境音效', category: 'audio', amount: 700 },
            ];
        }
    };
    initMediaItems();

    // 滤镜数据 - 从基础数据中获取
    const filters = ref([]);
    // 初始化滤镜数据
    const initFilters = () => {
        console.log(baseEffectsStore.filters)
        const portraitFilters = baseEffectsStore.filters['人像'];
        filters.value = portraitFilters.map(filter => ({
            name: filter.name,
            image: filter.preview_url,
            category: '人像',
            effect_id: filter.effect_id
        }));
    };

    // 调用初始化方法
    initFilters();

    const filtersCategories = ref([
        {
            name: '人像',
            id: '人像',
            children: baseEffectsStore.filters['人像'].map(filter => ({
                name: filter.name,
                id: filter.effect_id
            }))
        }
    ]);

    const transitionsCategories = ref([
        {
            name: '运镜',
            id: 'camera-movement',
            children: [
                { name: '推近 II', id: '26135688' },
                { name: '横移模糊', id: '36950128' },
                { name: '回忆拉屏 II', id: '31456359' },
                { name: '扭曲弹动', id: '79044291' },
                { name: '推远 II', id: '59043083' },
                { name: '空间旋转 II', id: '4360464' },
                { name: '向下拖拽', id: '9382531' },
                { name: '模糊放大', id: '29614872' }
            ]
        },
        {
            name: '叠化',
            id: 'dissolve',
            children: [
                { name: '水墨', id: '2912466' },
                { name: '渐变擦除', id: '1017911' },
                { name: '波光粼粼', id: '59511491' },
                { name: '闪黑 II', id: '20257185' }
            ]
        },
        {
            name: '模糊',
            id: 'blur',
            children: [
                { name: '方形模糊 II', id: '72501238' },
                { name: '爱心模糊', id: '12851969' },
                { name: '发光变焦', id: '79046595' }
            ]
        },
        {
            name: '幻灯片',
            id: 'slide',
            children: [
                { name: '立方旋转', id: '78218811' },
                { name: '前后对比', id: '10139297' },
                { name: '斜线翻页', id: '47905855' }
            ]
        },
        {
            name: '自然',
            id: 'nature',
            children: [
                { name: '水滴溶解', id: '77055389' },
                { name: '雪雾', id: '32838061' }
            ]
        },
        {
            name: '最新',
            id: 'newest',
            children: [
                { name: '快涂擦除', id: '97482742' },
                { name: '滚动立方', id: '105115378' },
                { name: '往上翻页', id: '102053853' },
                { name: '边框切换', id: '89307364' },
                { name: '笔迹涂抹', id: '89895305' }
            ]
        },
        {
            name: '热门',
            id: 'hot',
            children: [
                { name: '左移弹动', id: '34525642' }
            ]
        },
        {
            name: '分割',
            id: 'split',
            children: [
                { name: '三屏滑入', id: '34443818' },
                { name: '中心切开', id: '97482739' },
                { name: '雨刷转场', id: '96240497' },
                { name: '三屏闪切', id: '17242682' }
            ]
        },
        {
            name: '扭曲',
            id: 'distortion',
            children: [
                { name: '大波浪', id: '86769062' },
                { name: '水滴 III', id: '46608908' },
                { name: '迷幻波纹', id: '93683056' }
            ]
        },
        {
            name: '故障',
            id: 'glitch',
            children: [
                { name: '闪屏故障', id: '52211013' },
                { name: '漫画撕纸', id: '87580719' },
                { name: '信号故障 II', id: '49094731' },
                { name: '赛博马赛克', id: '97482741' },
                { name: '色散闪烁 II', id: '23586159' }
            ]
        },
        {
            name: '拍摄',
            id: 'shooting',
            children: [
                { name: '放大镜', id: '35244988' },
                { name: '后台切换', id: '38530921' },
                { name: '胶卷滑动', id: '90546382' }
            ]
        },
        {
            name: '光效',
            id: 'light',
            children: [
                { name: '流光', id: '36847370' },
                { name: '电流', id: '78884363' },
                { name: '星光', id: '7339355' }
            ]
        }
    ]);

    // 全局叠加轨道相关
    const overlayTracks = ref([]);

    // 将单个背景音乐改为音频轨道数组
    const audioTracks = ref([]);
    // 保留原来的 backgroundMusic 用于兼容
    const backgroundMusic = ref(null);

    // 选中的视频片段
    const selectedClips = ref([]);

    // 底部容器高度比例
    const bottomContainerHeightPercent = ref(55);
    // 片段之间的转场效果
    const clipTransitions = ref({});
    // 方法
    const generatePreview = () => {
        // 模拟异步生成过程
        setTimeout(() => {
            // 设置预览视频URL
            previewVideo.value = 'https://www.w3schools.com/html/mov_bbb.mp4';
        }, 500);
    };

    // 获取两个片段之间的转场效果
    const getTransitionBetweenClips = (beforeIndex, afterIndex) => {
        const key = `${beforeIndex}-${afterIndex}`;
        return clipTransitions.value[key] || null;
    };


    // 添加清除转场的方法
    const clearTransitionsForClip = (index) => {
        // 创建一个新的转场对象
        const newTransitions = {};

        // 遍历当前所有转场
        Object.keys(clipTransitions.value).forEach(key => {
            // 解析转场键中的索引
            const [beforeIdx, afterIdx] = key.split('-').map(Number);

            // 如果转场与被删除的片段无关，则保留
            if (beforeIdx !== index && afterIdx !== index) {
                // 调整索引值
                let newKey = key;
                if (beforeIdx > index) {
                    newKey = `${beforeIdx - 1}-${afterIdx}`;
                }
                if (afterIdx > index) {
                    newKey = `${beforeIdx}-${afterIdx - 1}`;
                }
                if (beforeIdx > index && afterIdx > index) {
                    newKey = `${beforeIdx - 1}-${afterIdx - 1}`;
                }

                // 保存到新对象中
                newTransitions[newKey] = clipTransitions.value[key];
            }
        });

        // 更新转场对象
        clipTransitions.value = newTransitions;
    };

    const handleSelectItem = (data) => {
        console.log('选择项目:', data);
        // 根据不同类型处理选择逻辑
    };

    // 在 handleAddItem 方法中添加处理转场的逻辑
    const handleAddTransitionItem = ({ item, target, clipIndexes, position }) => {
        if (target === 'main-track') {
            // 现有的添加到主轨道逻辑
            // ...
        } else if (target === 'overlay-track') {
            // 现有的添加到叠加轨道逻辑
            // ...
        } else if (target === 'transition') {
            // 处理添加转场
            console.log(`添加转场 ${item.name} 到片段 ${clipIndexes[0]} 和 ${clipIndexes[1]} 之间`);

            // 如果有效的片段索引
            if (clipIndexes[0] >= 0 && clipIndexes[1] < selectedClips.value.length) {
                // 创建转场键
                const transitionKey = `${clipIndexes[0]}-${clipIndexes[1]}`;

                // 存储转场信息
                clipTransitions.value[transitionKey] = {
                    name: item.name,
                    type: item.category,
                    image: item.image,
                    position: position, // 存储位置信息
                    effect_id: item.effect_id || item.id // 保存
                };

                // 可以在这里添加其他逻辑，例如更新预览等
            }
        }
    };

    const selectClip = (index) => {
        // 将所有轨道的所有片段设为非激活
        selectedClips.value.forEach(clip => clip.active = false);
        overlayTracks.value.forEach(track => {
            if (track.clip) track.clip.active = false;
        });

        // 设置当前选中的片段为激活状态
        selectedClips.value[index].active = true;
    };

    const selectOverlayClip = (trackIndex) => {
        // 将所有轨道的所有片段设为非激活
        selectedClips.value.forEach(clip => clip.active = false);
        overlayTracks.value.forEach(track => {
            if (track.clip) track.clip.active = false;
        });

        // 设置当前选中的片段为激活状态
        if (overlayTracks.value[trackIndex].clip) {
            overlayTracks.value[trackIndex].clip.active = true;
        }
    };


    const handleAddItem = (data) => {
        // 创建新的片段对象
        const newClip = {
            id: Date.now(), // 使用时间戳作为唯一ID
            name: data.item.name,
            thumbnail: data.item.image,
            active: false,
            type: data.item.category === 'image' ? '图片' :
                data.item.category === 'text' ? '文案' :
                    data.target === 'filter-track' ? '滤镜' : '视频'
        };

        // 根据目标轨道添加片段
        if (data.target === 'main-track') {
            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });
            // 添加到主轨道并设置为激活
            newClip.active = true;
            selectedClips.value.push(newClip);
        } else if (data.target === 'overlay-track') {
            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });

            // 创建新的全局叠加轨道并添加片段
            newClip.active = true;
            overlayTracks.value.unshift({
                mediaType: data.mediaType,
                id: Date.now(),
                clip: newClip
            });
        } else if (data.target === 'effect-track') {
            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });
            // 创建新的特效轨道并添加片段
            newClip.active = true;
            overlayTracks.value.unshift({
                id: data.item.effect_id,
                type: 'effect', // 标记为特效轨道
                clip: newClip
            });
        } else if (data.target === 'filter-track') {
            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });

            // 创建新的滤镜轨道并添加片段
            newClip.active = true;
            overlayTracks.value.unshift({
                id: data.item.effect_id,
                type: 'filter', // 标记为滤镜轨道
                clip: newClip
            });
        } else if (data.target === 'audio-track') {
            // 添加到音频轨道
            const newAudio = {
                id: Date.now(),
                name: data.item.name,
                thumbnail: data.item.image,
                active: false,
                url: data.item.url || data.item.preview_url || '',
                volume: 1,
                type: 'audio'
            };

            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });
            audioTracks.value.forEach(audio => audio.active = false);

            // 添加到音频轨道并设置为激活
            newAudio.active = true;
            audioTracks.value.push(newAudio);

            // 兼容旧版本，同时更新 backgroundMusic
            backgroundMusic.value = newAudio;
        } else if (data.target === 'text-track') {
            // 将所有轨道的所有片段设为非激活
            selectedClips.value.forEach(clip => clip.active = false);
            overlayTracks.value.forEach(track => {
                if (track.clip) track.clip.active = false;
            });

            // 创建新的文案轨道并添加片段
            newClip.active = true;
            // 添加文案内容
            if (data.item.content) {
                newClip.content = data.item.content;
            }

            overlayTracks.value.unshift({
                id: Date.now(),
                type: 'text', // 标记为文案轨道
                clip: newClip
            });
        }
    };

    // 添加选择音频轨道的方法
    const selectAudioTrack = (index) => {
        // 将所有轨道的所有片段设为非激活
        selectedClips.value.forEach(clip => clip.active = false);
        overlayTracks.value.forEach(track => {
            if (track.clip) track.clip.active = false;
        });
        audioTracks.value.forEach(audio => audio.active = false);

        // 设置当前选中的音频为激活状态
        if (audioTracks.value[index]) {
            audioTracks.value[index].active = true;
        }
    };

    // 添加删除音频轨道的方法
    const removeAudioTrack = (index) => {
        if (index >= 0 && index < audioTracks.value.length) {
            audioTracks.value.splice(index, 1);

            // 如果删除后还有音频，则将第一个设为 backgroundMusic
            if (audioTracks.value.length > 0) {
                backgroundMusic.value = audioTracks.value[0];
            } else {
                backgroundMusic.value = null;
            }
        }
    };


    let editor_loading_state = ref(false)
    let send_msg_state = ref("")
    let send_loading_state = ref(false)

    const send_task = async (templates, projectData, out_label, mode) => {
        // 验证参数
        // 1. 是否为空
        editor_loading_state.value = true
        // 封装数据
        const now = new Date();
        let task = {
            "templates": templates,
            "out_label": out_label,
            "execution_status": "待处理",
            "task_params": projectData,
            // "user_unique": localStorage.getItem('username'),
            "task_type": mode,
            "yl_task_type": "剪辑",
            "task_create_time": `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
        }
        
        task.task_params = JSON.stringify(task.task_params)

        const instance = axios.create({
            timeout: 5000, // 请求超时时间设置为1秒
        });

        await instance.post('http://wsai.yaboyu.com:7140/add_task', {
            data: [task]
        }, {
            headers: {
                'Accept-Language': 'zh-CN,zh;q=0.9',
                'Content-Type': 'application/json',
                'accept': 'application/json',
                'accept-token': localStorage.getItem("token"),
            }
        })
            .then(response => {
                // 处理响应数据
                send_loading_state.value = true
                send_msg_state.value = "多功能任务发送成功"
                editor_loading_state.value = false
            })
            .catch(error => {
                // 处理错误
                editor_loading_state.value = false
                send_loading_state.value = true
                send_msg_state.value = "多功能任务发送失败"
                console.log("错误", error)
            });

    }

    // 获取音乐数据的方法
    const fetchMusicData = async (source) => {
        
    };

    return {
        // 状态
        previewVideo,
        activeTab,
        mediaItems,
        effects,
        transitions,
        filters,
        textItems,
        effectsCategories,
        transitionsCategories,
        filtersCategories,
        overlayTracks,
        selectedClips,
        bottomContainerHeightPercent,
        clipTransitions, // 导出clipTransitions状态
        backgroundMusic,
        send_loading_state,
        editor_loading_state,
        send_msg_state,
        audioTracks,

        // 方法
        generatePreview,
        selectClip,
        selectOverlayClip,
        handleSelectItem,
        handleAddItem,
        handleAddTransitionItem,
        getTransitionBetweenClips, // 导出getTransitionBetweenClips方法
        fetchMediaGroups, // 添加新方法
        getHeader, // 添加辅助方法
        clearTransitionsForClip,
        send_task,
        selectAudioTrack, // 导出选择音频轨道方法
        removeAudioTrack, // 导出删除音频轨道方法
        refreshMediaGroup,

    };
});