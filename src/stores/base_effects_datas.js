import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useBaseEffectsDatasStore = defineStore('baseEffectsDatas', () => {
    // 预览视频的URL
    const transitions = {
        "运镜": [
            {
                "effect_id": "26135688",
                "name": "推近 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/26135688_推近 II.gif"
            },
            {
                "effect_id": "36950128",
                "name": "横移模糊",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/36950128_横移模糊.gif"
            },
            {
                "effect_id": "31456359",
                "name": "回忆拉屏 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/31456359_回忆拉屏 II.gif"
            },
            {
                "effect_id": "79044291",
                "name": "扭曲弹动",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/79044291_扭曲弹动.gif"
            },
            {
                "effect_id": "59043083",
                "name": "推远 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/59043083_推远 II.gif"
            },
            {
                "effect_id": "4360464",
                "name": "空间旋转 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/4360464_空间旋转 II.gif"
            },
            {
                "effect_id": "9382531",
                "name": "向下拖拽",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/9382531_向下拖拽.gif"
            },
            {
                "effect_id": "29614872",
                "name": "模糊放大",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/29614872_模糊放大.gif"
            }
        ],
        "叠化": [
            {
                "effect_id": "2912466",
                "name": "水墨",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/2912466_水墨.gif"
            },
            {
                "effect_id": "1017911",
                "name": "渐变擦除",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/1017911_渐变擦除.gif"
            },
            {
                "effect_id": "59511491",
                "name": "波光粼粼",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/59511491_波光粼粼.gif"
            },
            {
                "effect_id": "20257185",
                "name": "闪黑 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/20257185_闪黑 II.gif"
            }
        ],
        "模糊": [
            {
                "effect_id": "72501238",
                "name": "方形模糊 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/72501238_方形模糊 II.gif"
            },
            {
                "effect_id": "12851969",
                "name": "爱心模糊",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/12851969_爱心模糊.gif"
            },
            {
                "effect_id": "79046595",
                "name": "发光变焦",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/79046595_发光变焦.gif"
            }
        ],
        "幻灯片": [
            {
                "effect_id": "78218811",
                "name": "立方旋转",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/78218811_立方旋转.gif"
            },
            {
                "effect_id": "10139297",
                "name": "前后对比",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/10139297_前后对比.gif"
            },
            {
                "effect_id": "47905855",
                "name": "斜线翻页",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/47905855_斜线翻页.gif"
            }
        ],
        "自然": [
            {
                "effect_id": "77055389",
                "name": "水滴溶解",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/77055389_水滴溶解.gif"
            },
            {
                "effect_id": "32838061",
                "name": "雪雾",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/32838061_雪雾.gif"
            }
        ],
        "最新": [
            {
                "effect_id": "97482742",
                "name": "快涂擦除",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/97482742_快涂擦除.gif"
            },
            {
                "effect_id": "105115378",
                "name": "滚动立方",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/105115378_滚动立方.gif"
            },
            {
                "effect_id": "102053853",
                "name": "往上翻页",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/102053853_往上翻页.gif"
            },
            {
                "effect_id": "89307364",
                "name": "边框切换",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/89307364_边框切换.gif"
            },
            {
                "effect_id": "89895305",
                "name": "笔迹涂抹",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/89895305_笔迹涂抹.gif"
            }
        ],
        "热门": [
            {
                "effect_id": "34525642",
                "name": "左移弹动",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/34525642_左移弹动.gif"
            }
        ],
        "分割": [
            {
                "effect_id": "34443818",
                "name": "三屏滑入",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/34443818_三屏滑入.gif"
            },
            {
                "effect_id": "97482739",
                "name": "中心切开",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/97482739_中心切开.gif"
            },
            {
                "effect_id": "96240497",
                "name": "雨刷转场",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/96240497_雨刷转场.gif"
            },
            {
                "effect_id": "17242682",
                "name": "三屏闪切",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/17242682_三屏闪切.gif"
            }
        ],
        "扭曲": [
            {
                "effect_id": "86769062",
                "name": "大波浪",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/86769062_大波浪.gif"
            },
            {
                "effect_id": "46608908",
                "name": "水滴 III",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/46608908_水滴 III.gif"
            },
            {
                "effect_id": "93683056",
                "name": "迷幻波纹",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/93683056_迷幻波纹.gif"
            }
        ],
        "故障": [
            {
                "effect_id": "52211013",
                "name": "闪屏故障",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/52211013_闪屏故障.gif"
            },
            {
                "effect_id": "87580719",
                "name": "漫画撕纸",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/87580719_漫画撕纸.gif"
            },
            {
                "effect_id": "49094731",
                "name": "信号故障 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/49094731_信号故障 II.gif"
            },
            {
                "effect_id": "97482741",
                "name": "赛博马赛克",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/97482741_赛博马赛克.gif"
            },
            {
                "effect_id": "23586159",
                "name": "色散闪烁 II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/23586159_色散闪烁 II.gif"
            }
        ],
        "拍摄": [
            {
                "effect_id": "35244988",
                "name": "放大镜",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/35244988_放大镜.gif"
            },
            {
                "effect_id": "38530921",
                "name": "后台切换",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/38530921_后台切换.gif"
            },
            {
                "effect_id": "90546382",
                "name": "胶卷滑动",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/90546382_胶卷滑动.gif"
            }
        ],
        "光效": [
            {
                "effect_id": "36847370",
                "name": "流光",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/36847370_流光.gif"
            },
            {
                "effect_id": "78884363",
                "name": "电流",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/78884363_电流.gif"
            },
            {
                "effect_id": "7339355",
                "name": "星光",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/转场/7339355_星光.gif"
            }
        ]
    }

    const face_effects = {
        "人物特效": {
            "热门": [
                {
                    "effect_id": "2724384",
                    "name": "电光眼",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/2724384_电光眼.gif"
                },
                {
                    "effect_id": "20444547",
                    "name": "电光描边 II",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/20444547_电光描边 II.gif"
                },
                {
                    "effect_id": "31771661",
                    "name": "彩虹边缘",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/31771661_彩虹边缘.gif"
                },
                {
                    "effect_id": "1204190",
                    "name": "心动",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1204190_心动.gif"
                },
                {
                    "effect_id": "10092161",
                    "name": "卡通脸",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/10092161_卡通脸.gif"
                },
                {
                    "effect_id": "1924176",
                    "name": "3D兔兔",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1924176_3D兔兔.gif"
                },
                {
                    "effect_id": "1587990",
                    "name": "爱心",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1587990_爱心.gif"
                },
                {
                    "effect_id": "1426832",
                    "name": "气炸了",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1426832_气炸了.gif"
                },
                {
                    "effect_id": "7600931",
                    "name": "真的会谢",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/7600931_真的会谢.gif"
                },
                {
                    "effect_id": "12825757",
                    "name": "变老-美颜",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/12825757_变老-美颜.gif"
                },
                {
                    "effect_id": "31771693",
                    "name": "碎闪边缘",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/31771693_碎闪边缘.gif"
                },
                {
                    "effect_id": "2722184",
                    "name": "闪电眼",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/2722184_闪电眼.gif"
                },
                {
                    "effect_id": "1201644",
                    "name": "大头",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1201644_大头.gif"
                },
                {
                    "effect_id": "1404736",
                    "name": "火焰图腾",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1404736_火焰图腾.gif"
                },
                {
                    "effect_id": "19106834",
                    "name": "电光灼烧",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/19106834_电光灼烧.gif"
                },
                {
                    "effect_id": "1471454",
                    "name": "捕梦",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1471454_捕梦.gif"
                },
                {
                    "effect_id": "32668223",
                    "name": "日系大头贴",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/32668223_日系大头贴.gif"
                },
                {
                    "effect_id": "4104909",
                    "name": "我太可爱了",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/4104909_我太可爱了.gif"
                },
                {
                    "effect_id": "39451195",
                    "name": "有事吗？",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/39451195_有事吗？.gif"
                },
                {
                    "effect_id": "10339835",
                    "name": "碎片分身",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/10339835_碎片分身.gif"
                },
                {
                    "effect_id": "1551930",
                    "name": "爱心泡泡",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1551930_爱心泡泡.gif"
                },
                {
                    "effect_id": "8981839",
                    "name": "霓虹爱心",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/8981839_霓虹爱心.gif"
                },
                {
                    "effect_id": "24123133",
                    "name": "空气流体",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/24123133_空气流体.gif"
                },
                {
                    "effect_id": "23497249",
                    "name": "分身 III",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/23497249_分身 III.gif"
                },
                {
                    "effect_id": "13661053",
                    "name": "发光分身",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/13661053_发光分身.gif"
                },
                {
                    "effect_id": "30319544",
                    "name": "幻彩流光",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/30319544_幻彩流光.gif"
                },
                {
                    "effect_id": "39618119",
                    "name": "瞬移",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/39618119_瞬移.gif"
                },
                {
                    "effect_id": "1238186",
                    "name": "闪电环绕",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1238186_闪电环绕.gif"
                },
                {
                    "effect_id": "5374123",
                    "name": "天使",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/5374123_天使.gif"
                },
                {
                    "effect_id": "1187975",
                    "name": "难过",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1187975_难过.gif"
                },
                {
                    "effect_id": "1551894",
                    "name": "Love u",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1551894_Love u.gif"
                },
                {
                    "effect_id": "24949284",
                    "name": "流体故障",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/24949284_流体故障.gif"
                },
                {
                    "effect_id": "1451182",
                    "name": "热力光谱 I",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1451182_热力光谱 I.gif"
                },
                {
                    "effect_id": "1238117",
                    "name": "科技氛围 II",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1238117_科技氛围 II.gif"
                },
                {
                    "effect_id": "2724386",
                    "name": "镭射眼 I",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/2724386_镭射眼 I.gif"
                },
                {
                    "effect_id": "1238127",
                    "name": "电光耳机",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1238127_电光耳机.gif"
                },
                {
                    "effect_id": "1238185",
                    "name": "机械环绕 II",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1238185_机械环绕 II.gif"
                },
                {
                    "effect_id": "1378607",
                    "name": "蝴蝶翅膀",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1378607_蝴蝶翅膀.gif"
                },
                {
                    "effect_id": "9010351",
                    "name": "分身",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/9010351_分身.gif"
                },
                {
                    "effect_id": "1454112",
                    "name": "局部马赛克",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1454112_局部马赛克.gif"
                },
                {
                    "effect_id": "21811668",
                    "name": "移形回位",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/21811668_移形回位.gif"
                },
                {
                    "effect_id": "2491250",
                    "name": "爱心眼",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/2491250_爱心眼.gif"
                },
                {
                    "effect_id": "1238102",
                    "name": "天使",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/1238102_天使.gif"
                },
                {
                    "effect_id": "6432361",
                    "name": "奇行种",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/6432361_奇行种.gif"
                },
                {
                    "effect_id": "21883974",
                    "name": "彩虹流体",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/21883974_彩虹流体.gif"
                },
                {
                    "effect_id": "23303207",
                    "name": "迷幻分身",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/23303207_迷幻分身.gif"
                },
                {
                    "effect_id": "9583557",
                    "name": "漩涡溶解",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/9583557_漩涡溶解.gif"
                },
                {
                    "effect_id": "9583559",
                    "name": "移形幻影 I",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/9583559_移形幻影 I.gif"
                },
                {
                    "effect_id": "20387617",
                    "name": "X瞬移",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/20387617_X瞬移.gif"
                },
                {
                    "effect_id": "2869818",
                    "name": "手写描边",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/2869818_手写描边.gif"
                },
                {
                    "effect_id": "19351962",
                    "name": "轮廓扫描",
                    "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/人物特效/19351962_轮廓扫描.gif"
                }
            ]
        }
    }

    const filters = {
        "人像": [
            {
                "effect_id": "7465342226118266162",
                "name": "高清画质",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7465342226118266162_高清画质.gif"
            },
            {
                "effect_id": "7441986385784982793",
                "name": "高清画质",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7441986385784982793_高清画质.gif"
            },
            {
                "effect_id": "7460107425375472935",
                "name": "超清画质",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7460107425375472935_超清画质.gif"
            },
            {
                "effect_id": "7199093300526173501",
                "name": "润光",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7199093300526173501_润光.gif"
            },
            {
                "effect_id": "7426668776491453707",
                "name": "高清增强",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7426668776491453707_高清增强.gif"
            },
            {
                "effect_id": "7472986633399225635",
                "name": "清透II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7472986633399225635_清透II.gif"
            },
            {
                "effect_id": "7477922252470652198",
                "name": "春日序",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7477922252470652198_春日序.gif"
            },
            {
                "effect_id": "7473805985388317978",
                "name": "清晰自然",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7473805985388317978_清晰自然.gif"
            },
            {
                "effect_id": "7447126702137904420",
                "name": "电影柔光",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7447126702137904420_电影柔光.gif"
            },
            {
                "effect_id": "7473805992308837659",
                "name": "日系春和",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7473805992308837659_日系春和.gif"
            },
            {
                "effect_id": "7320436048134147340",
                "name": "高清",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7320436048134147340_高清.gif"
            },
            {
                "effect_id": "7127666004477414687",
                "name": "净透",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7127666004477414687_净透.gif"
            },
            {
                "effect_id": "7199095242476293435",
                "name": "晶透",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7199095242476293435_晶透.gif"
            },
            {
                "effect_id": "7470614335644077375",
                "name": "古早像素",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7470614335644077375_古早像素.gif"
            },
            {
                "effect_id": "7398191077364124955",
                "name": "清冷暗黑",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7398191077364124955_清冷暗黑.gif"
            },
            {
                "effect_id": "7477942092459773193",
                "name": "春日温柔",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7477942092459773193_春日温柔.gif"
            },
            {
                "effect_id": "7469688503262039334",
                "name": "高清自然",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7469688503262039334_高清自然.gif"
            },
            {
                "effect_id": "7398190560701386022",
                "name": "情绪暗调",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7398190560701386022_情绪暗调.gif"
            },
            {
                "effect_id": "7449284818082319667",
                "name": "冬日电影",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7449284818082319667_冬日电影.gif"
            },
            {
                "effect_id": "7451237895668583730",
                "name": "高清修正",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7451237895668583730_高清修正.gif"
            },
            {
                "effect_id": "7302338306849656127",
                "name": "去黄",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7302338306849656127_去黄.gif"
            },
            {
                "effect_id": "7451897248885099795",
                "name": "智能光线",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7451897248885099795_智能光线.gif"
            },
            {
                "effect_id": "7447157317457513743",
                "name": "富士NN",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7447157317457513743_富士NN.gif"
            },
            {
                "effect_id": "7234795543178775868",
                "name": "阳光肤",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7234795543178775868_阳光肤.gif"
            },
            {
                "effect_id": "7470868914487053606",
                "name": "白纱",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7470868914487053606_白纱.gif"
            },
            {
                "effect_id": "7446685304737582390",
                "name": "背景虚化",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7446685304737582390_背景虚化.gif"
            },
            {
                "effect_id": "7473369111490317595",
                "name": "牛奶肌",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7473369111490317595_牛奶肌.gif"
            },
            {
                "effect_id": "7393338906369903910",
                "name": "亚裔II",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7393338906369903910_亚裔II.gif"
            },
            {
                "effect_id": "7434467628422270220",
                "name": "冷调CCD",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7434467628422270220_冷调CCD.gif"
            },
            {
                "effect_id": "7300523145818148096",
                "name": "嫩肤",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7300523145818148096_嫩肤.gif"
            },
            {
                "effect_id": "7127824802819116302",
                "name": "冷透",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/滤镜/7127824802819116302_冷透.gif"
            }
        ]
    }

    const timbre_video = {
        "熊二":"https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%86%8A%E4%BA%8C.wav",
        "紫薇": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%B4%AB%E8%96%87.wav",
    }

    const tts_voices = {
        "磁性男声": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%A3%81%E6%80%A7%E7%94%B7%E5%A3%B0.wav",
        "东北老铁": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E4%B8%9C%E5%8C%97%E8%80%81%E9%93%81.wav",
        "猴哥": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%8C%B4%E5%93%A5.wav",
        "解说小帅": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E8%A7%A3%E8%AF%B4%E5%B0%8F%E5%B8%85.wav",
        "朗诵男声": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E6%9C%97%E8%AF%B5%E7%94%B7%E5%A3%B0.wav",
        "赛事解说": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E8%B5%9B%E4%BA%8B%E8%A7%A3%E8%AF%B4.wav",
        "沉稳解说": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E6%B2%89%E7%A8%B3%E8%A7%A3%E8%AF%B4.wav",
        "甜美女声": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%94%9C%E7%BE%8E%E5%A5%B3%E5%A3%B0.wav",
        "甄嬛传(皇上)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%94%84%E5%AC%9B%E4%BC%A0%28%E7%9A%87%E4%B8%8A%29.wav",
        "熊二": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%86%8A%E4%BA%8C.wav",
        "亲切女声": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E4%BA%B2%E5%88%87%E5%A5%B3%E5%A3%B0.wav",
        "清亮男声": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E6%B8%85%E4%BA%AE%E7%94%B7%E5%A3%B0.wav",
        "紫薇": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E7%B4%AB%E8%96%87.wav",
        "温柔姐姐": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E6%B8%A9%E6%9F%94%E5%A7%90%E5%A7%90.wav",
        "译制片男": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E8%AF%91%E5%88%B6%E7%89%87%E7%94%B7.wav",
        "古风男主": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E5%8F%A4%E9%A3%8E%E7%94%B7%E4%B8%BB.wav",
        "Angle(英语)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/Angle%28%E8%8B%B1%E8%AF%AD%29.wav",
        "Male(英语)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/Male%28%E8%8B%B1%E8%AF%AD%29.wav",
        "小智(西班牙语)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E5%B0%8F%E6%99%BA%28%E8%A5%BF%E7%8F%AD%E7%89%99%E8%AF%AD%29.wav",
        "小灵(西班牙语)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E5%B0%8F%E7%81%B5%28%E8%A5%BF%E7%8F%AD%E7%89%99%E8%AF%AD%29.wav",
        "小尼(印尼语)": "https://deshi--material1.obs.cn-north-9.myhuaweicloud.com/testzb6/%E9%A2%84%E8%A7%88%E9%9F%B3%E9%A2%91/%E5%B0%8F%E5%B0%BC%28%E5%8D%B0%E5%B0%BC%E8%AF%AD%29.wav"
    }


    const material_animations = {
        "in": [
            {
                "effect_id": "26091602",
                "name": "老电视",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/动画/26091602_老电视.gif"
            },
            {
                "effect_id": "12088589",
                "name": "展开",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/动画/12088589_展开.gif"
            },
            {
                "effect_id": "431658",
                "name": "动感缩小",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/动画/431658_动感缩小.gif"
            }
        ],
        "out": [
            {
                "effect_id": "97255862",
                "name": "报纸拼贴",
                "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/动画/97255862_报纸拼贴.gif"
            }
        ]
    }

    const fonts = {
        "MyFont凌渡哥哥简": {
            "name": "MyFont凌渡哥哥简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/MyFont凌渡哥哥简.png"
        },
        "Amigate": {
            "name": "Amigate",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Amigate.png"
        },
        "Anson": {
            "name": "Anson",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Anson.png"
        },
        "Climate": {
            "name": "Climate",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Climate.png"
        },
        "Exo": {
            "name": "Exo",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Exo.png"
        },
        "Gallery": {
            "name": "Gallery",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Gallery.png"
        },
        "Giveny": {
            "name": "Giveny",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Giveny.png"
        },
        "Gratefulness": {
            "name": "Gratefulness",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Gratefulness.png"
        },
        "HarmonyOS_Sans_SC_Bold": {
            "name": "HarmonyOS_Sans_SC_Bold",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_SC_Bold.png"
        },
        "HarmonyOS_Sans_SC_Medium": {
            "name": "HarmonyOS_Sans_SC_Medium",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_SC_Medium.png"
        },
        "HarmonyOS_Sans_SC_Regular": {
            "name": "HarmonyOS_Sans_SC_Regular",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_SC_Regular.png"
        },
        "HarmonyOS_Sans_TC_Bold": {
            "name": "HarmonyOS_Sans_TC_Bold",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_TC_Bold.png"
        },
        "HarmonyOS_Sans_TC_Light": {
            "name": "HarmonyOS_Sans_TC_Light",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_TC_Light.png"
        },
        "HarmonyOS_Sans_TC_Medium": {
            "name": "HarmonyOS_Sans_TC_Medium",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_TC_Medium.png"
        },
        "HarmonyOS_Sans_TC_Regular": {
            "name": "HarmonyOS_Sans_TC_Regular",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/HarmonyOS_Sans_TC_Regular.png"
        },
        "Huben": {
            "name": "Huben",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Huben.png"
        },
        "Ingram": {
            "name": "Ingram",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Ingram.png"
        },
        "Integrity": {
            "name": "Integrity",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Integrity.png"
        },
        "Love": {
            "name": "Love",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Love.png"
        },
        "Luxury": {
            "name": "Luxury",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Luxury.png"
        },
        "Modern": {
            "name": "Modern",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Modern.png"
        },
        "Nunito": {
            "name": "Nunito",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Nunito.png"
        },
        "Plunct": {
            "name": "Plunct",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Plunct.png"
        },
        "Polly": {
            "name": "Polly",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Polly.png"
        },
        "Signature": {
            "name": "Signature",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Signature.png"
        },
        "Soap": {
            "name": "Soap",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Soap.png"
        },
        "Sunset": {
            "name": "Sunset",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Sunset.png"
        },
        "Thrive": {
            "name": "Thrive",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Thrive.png"
        },
        "Thunder": {
            "name": "Thunder",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Thunder.png"
        },
        "Tronica": {
            "name": "Tronica",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Tronica.png"
        },
        "Vintage": {
            "name": "Vintage",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Vintage.png"
        },
        "ZYLantastic": {
            "name": "ZYLantastic",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/ZYLantastic.png"
        },
        "ZYLullaby": {
            "name": "ZYLullaby",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/ZYLullaby.png"
        },
        "ZYSilhouette": {
            "name": "ZYSilhouette",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/ZYSilhouette.png"
        },
        "ZYWitty": {
            "name": "ZYWitty",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/ZYWitty.png"
        },
        "Zapfino": {
            "name": "Zapfino",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/Zapfino.png"
        },
        "中秀体": {
            "name": "中秀体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/中秀体.png"
        },
        "今宋体": {
            "name": "今宋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/今宋体.png"
        },
        "仓耳周珂正大榜书": {
            "name": "仓耳周珂正大榜书",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/仓耳周珂正大榜书.png"
        },
        "优设标题黑": {
            "name": "优设标题黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/优设标题黑.png"
        },
        "俊雅体": {
            "name": "俊雅体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/俊雅体.png"
        },
        "元气泡泡体": {
            "name": "元气泡泡体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/元气泡泡体.png"
        },
        "元瑶体": {
            "name": "元瑶体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/元瑶体.png"
        },
        "先锋体": {
            "name": "先锋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/先锋体.png"
        },
        "兰亭圆": {
            "name": "兰亭圆",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/兰亭圆.png"
        },
        "匹喏曹": {
            "name": "匹喏曹",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/匹喏曹.png"
        },
        "半梦体": {
            "name": "半梦体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/半梦体.png"
        },
        "卡酷体": {
            "name": "卡酷体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/卡酷体.png"
        },
        "古典体": {
            "name": "古典体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/古典体.png"
        },
        "古印宋简": {
            "name": "古印宋简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/古印宋简.png"
        },
        "古雅体": {
            "name": "古雅体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/古雅体.png"
        },
        "古风小楷": {
            "name": "古风小楷",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/古风小楷.png"
        },
        "后现代体": {
            "name": "后现代体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/后现代体.png"
        },
        "喜悦体": {
            "name": "喜悦体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/喜悦体.png"
        },
        "嘉木体": {
            "name": "嘉木体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/嘉木体.png"
        },
        "圆体": {
            "name": "圆体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/圆体.png"
        },
        "基础像素": {
            "name": "基础像素",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/基础像素.png"
        },
        "墩墩体": {
            "name": "墩墩体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/墩墩体.png"
        },
        "大字报": {
            "name": "大字报",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/大字报.png"
        },
        "大梁体": {
            "name": "大梁体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/大梁体.png"
        },
        "妙黑体": {
            "name": "妙黑体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/妙黑体.png"
        },
        "字制区喜脉体": {
            "name": "字制区喜脉体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字制区喜脉体.png"
        },
        "孤月体": {
            "name": "孤月体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/孤月体.png"
        },
        "宋体": {
            "name": "宋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/宋体.png"
        },
        "小薇体": {
            "name": "小薇体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/小薇体.png"
        },
        "尔雅新大黑": {
            "name": "尔雅新大黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/尔雅新大黑.png"
        },
        "峰骨体": {
            "name": "峰骨体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/峰骨体.png"
        },
        "幼萱体": {
            "name": "幼萱体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/幼萱体.png"
        },
        "得意黑": {
            "name": "得意黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/得意黑.png"
        },
        "快乐体": {
            "name": "快乐体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/快乐体.png"
        },
        "快速体": {
            "name": "快速体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/快速体.png"
        },
        "思源中宋": {
            "name": "思源中宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/思源中宋.png"
        },
        "思源粗宋": {
            "name": "思源粗宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/思源粗宋.png"
        },
        "悠悠然": {
            "name": "悠悠然",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/悠悠然.png"
        },
        "悦妍体": {
            "name": "悦妍体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/悦妍体.png"
        },
        "惊鸿体": {
            "name": "惊鸿体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/惊鸿体.png"
        },
        "抖音美好体": {
            "name": "抖音美好体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/抖音美好体.png"
        },
        "招牌体": {
            "name": "招牌体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/招牌体.png"
        },
        "挥墨体": {
            "name": "挥墨体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/挥墨体.png"
        },
        "文研体": {
            "name": "文研体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/文研体.png"
        },
        "文艺繁体": {
            "name": "文艺繁体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/文艺繁体.png"
        },
        "文轩体": {
            "name": "文轩体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/文轩体.png"
        },
        "文雅体": {
            "name": "文雅体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/文雅体.png"
        },
        "新青年体": {
            "name": "新青年体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/新青年体.png"
        },
        "方糖体": {
            "name": "方糖体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/方糖体.png"
        },
        "无界黑": {
            "name": "无界黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/无界黑.png"
        },
        "日式标题": {
            "name": "日式标题",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/日式标题.png"
        },
        "星光体": {
            "name": "星光体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/星光体.png"
        },
        "有猫在": {
            "name": "有猫在",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/有猫在.png"
        },
        "李李体": {
            "name": "李李体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/李李体.png"
        },
        "极简拼音": {
            "name": "极简拼音",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/极简拼音.png"
        },
        "梅雨煎茶": {
            "name": "梅雨煎茶",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/梅雨煎茶.png"
        },
        "梦桃体": {
            "name": "梦桃体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/梦桃体.png"
        },
        "楚辰体": {
            "name": "楚辰体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/楚辰体.png"
        },
        "欣然体": {
            "name": "欣然体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/欣然体.png"
        },
        "毡笔体": {
            "name": "毡笔体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/毡笔体.png"
        },
        "汇文明朝体": {
            "name": "汇文明朝体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/汇文明朝体.png"
        },
        "汉仪英雄体": {
            "name": "汉仪英雄体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/汉仪英雄体.png"
        },
        "江户招牌": {
            "name": "江户招牌",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/江户招牌.png"
        },
        "江湖体": {
            "name": "江湖体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/江湖体.png"
        },
        "油漆体": {
            "name": "油漆体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/油漆体.png"
        },
        "清刻本悦": {
            "name": "清刻本悦",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/清刻本悦.png"
        },
        "温柔体": {
            "name": "温柔体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/温柔体.png"
        },
        "港风繁体": {
            "name": "港风繁体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/港风繁体.png"
        },
        "游园体": {
            "name": "游园体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/游园体.png"
        },
        "漫语体": {
            "name": "漫语体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/漫语体.png"
        },
        "点宋体": {
            "name": "点宋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点宋体.png"
        },
        "烈金体": {
            "name": "烈金体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/烈金体.png"
        },
        "烟波宋": {
            "name": "烟波宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/烟波宋.png"
        },
        "特黑体": {
            "name": "特黑体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/特黑体.png"
        },
        "琉璃宋": {
            "name": "琉璃宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/琉璃宋.png"
        },
        "瑞意宋": {
            "name": "瑞意宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/瑞意宋.png"
        },
        "瑶蝶体": {
            "name": "瑶蝶体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/瑶蝶体.png"
        },
        "甜甜圈": {
            "name": "甜甜圈",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/甜甜圈.png"
        },
        "目光体": {
            "name": "目光体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/目光体.png"
        },
        "真言体": {
            "name": "真言体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/真言体.png"
        },
        "研宋体": {
            "name": "研宋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/研宋体.png"
        },
        "禅影体": {
            "name": "禅影体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/禅影体.png"
        },
        "童趣体": {
            "name": "童趣体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/童趣体.png"
        },
        "简中圆": {
            "name": "简中圆",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/简中圆.png"
        },
        "糯米团": {
            "name": "糯米团",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/糯米团.png"
        },
        "纯真体": {
            "name": "纯真体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/纯真体.png"
        },
        "细体": {
            "name": "细体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/细体.png"
        },
        "综艺字": {
            "name": "综艺字",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/综艺字.png"
        },
        "美佳体": {
            "name": "美佳体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/美佳体.png"
        },
        "聚珍体": {
            "name": "聚珍体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/聚珍体.png"
        },
        "芋圆体": {
            "name": "芋圆体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/芋圆体.png"
        },
        "若烟体": {
            "name": "若烟体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/若烟体.png"
        },
        "荔枝体": {
            "name": "荔枝体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/荔枝体.png"
        },
        "萌趣体": {
            "name": "萌趣体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/萌趣体.png"
        },
        "蒹葭体": {
            "name": "蒹葭体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/蒹葭体.png"
        },
        "薯条少年": {
            "name": "薯条少年",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/薯条少年.png"
        },
        "蝉影隶书": {
            "name": "蝉影隶书",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/蝉影隶书.png"
        },
        "装甲明朝": {
            "name": "装甲明朝",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/装甲明朝.png"
        },
        "谷秋体": {
            "name": "谷秋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/谷秋体.png"
        },
        "超重要体": {
            "name": "超重要体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/超重要体.png"
        },
        "轻吟体": {
            "name": "轻吟体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/轻吟体.png"
        },
        "追光体": {
            "name": "追光体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/追光体.png"
        },
        "逸致拼音": {
            "name": "逸致拼音",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/逸致拼音.png"
        },
        "金陵体": {
            "name": "金陵体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/金陵体.png"
        },
        "锦瑟体": {
            "name": "锦瑟体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/锦瑟体.png"
        },
        "雁兰体": {
            "name": "雁兰体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/雁兰体.png"
        },
        "雅酷黑简": {
            "name": "雅酷黑简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/雅酷黑简.png"
        },
        "霸燃手书": {
            "name": "霸燃手书",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/霸燃手书.png"
        },
        "青松体": {
            "name": "青松体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/青松体.png"
        },
        "风雅宋": {
            "name": "风雅宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/风雅宋.png"
        },
        "飒爽手写": {
            "name": "飒爽手写",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/飒爽手写.png"
        },
        "飞扬行书": {
            "name": "飞扬行书",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/飞扬行书.png"
        },
        "飞驰体": {
            "name": "飞驰体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/飞驰体.png"
        },
        "高字标志黑": {
            "name": "高字标志黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/高字标志黑.png"
        },
        "高字湘黑体": {
            "name": "高字湘黑体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/高字湘黑体.png"
        },
        "黄令东齐伋复刻体": {
            "name": "黄令东齐伋复刻体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/黄令东齐伋复刻体.png"
        },
        "黄金时代": {
            "name": "黄金时代",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/黄金时代.png"
        },
        "黑糖体": {
            "name": "黑糖体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/黑糖体.png"
        },
        "默陌手写": {
            "name": "默陌手写",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/默陌手写.png"
        },
        "아기": {
            "name": "아기",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/아기.png"
        },
        "一笔壹画加油体": {
            "name": "一笔壹画加油体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/一笔壹画加油体.png"
        },
        "一笔壹画潮黑体": {
            "name": "一笔壹画潮黑体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/一笔壹画潮黑体.png"
        },
        "三极妙漫体": {
            "name": "三极妙漫体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极妙漫体.png"
        },
        "三极宋黑体超粗": {
            "name": "三极宋黑体超粗",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极宋黑体超粗.png"
        },
        "三极拙墨体": {
            "name": "三极拙墨体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极拙墨体.png"
        },
        "三极极宋超粗": {
            "name": "三极极宋超粗",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极极宋超粗.png"
        },
        "三极榜楷简体": {
            "name": "三极榜楷简体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极榜楷简体.png"
        },
        "三极欢乐体": {
            "name": "三极欢乐体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极欢乐体.png"
        },
        "三极正雅黑粗": {
            "name": "三极正雅黑粗",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极正雅黑粗.png"
        },
        "三极气泡体": {
            "name": "三极气泡体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极气泡体.png"
        },
        "三极泼墨体": {
            "name": "三极泼墨体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极泼墨体.png"
        },
        "三极浓密仙粗": {
            "name": "三极浓密仙粗",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极浓密仙粗.png"
        },
        "三极萌喵简体": {
            "name": "三极萌喵简体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极萌喵简体.png"
        },
        "三极黑宋体中粗": {
            "name": "三极黑宋体中粗",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/三极黑宋体中粗.png"
        },
        "云书法三行魏碑体": {
            "name": "云书法三行魏碑体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/云书法三行魏碑体.png"
        },
        "云书法手书建刚静心楷简": {
            "name": "云书法手书建刚静心楷简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/云书法手书建刚静心楷简.png"
        },
        "云书法生如夏花简": {
            "name": "云书法生如夏花简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/云书法生如夏花简.png"
        },
        "云书法罗西硬笔楷书体": {
            "name": "云书法罗西硬笔楷书体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/云书法罗西硬笔楷书体.png"
        },
        "亦然体": {
            "name": "亦然体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/亦然体.png"
        },
        "仓耳丝柔体": {
            "name": "仓耳丝柔体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/仓耳丝柔体.png"
        },
        "仓耳体": {
            "name": "仓耳体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/仓耳体.png"
        },
        "仓耳力士": {
            "name": "仓耳力士",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/仓耳力士.png"
        },
        "利飞体": {
            "name": "利飞体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/利飞体.png"
        },
        "励字大黑简繁": {
            "name": "励字大黑简繁",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字大黑简繁.png"
        },
        "励字姚体简繁": {
            "name": "励字姚体简繁",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字姚体简繁.png"
        },
        "励字憨憨简": {
            "name": "励字憨憨简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字憨憨简.png"
        },
        "励字行楷简繁": {
            "name": "励字行楷简繁",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字行楷简繁.png"
        },
        "励字趣石简": {
            "name": "励字趣石简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字趣石简.png"
        },
        "励字隶书简繁": {
            "name": "励字隶书简繁",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/励字隶书简繁.png"
        },
        "华书体": {
            "name": "华书体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/华书体.png"
        },
        "听露体": {
            "name": "听露体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/听露体.png"
        },
        "字由爱驾公路体": {
            "name": "字由爱驾公路体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字由爱驾公路体.png"
        },
        "字语古兰体": {
            "name": "字语古兰体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语古兰体.png"
        },
        "字语咏宋体": {
            "name": "字语咏宋体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语咏宋体.png"
        },
        "字语咏楷体": {
            "name": "字语咏楷体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语咏楷体.png"
        },
        "字语嘟嘟体": {
            "name": "字语嘟嘟体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语嘟嘟体.png"
        },
        "字语文韵体": {
            "name": "字语文韵体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语文韵体.png"
        },
        "字语软糖体": {
            "name": "字语软糖体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/字语软糖体.png"
        },
        "宜宋": {
            "name": "宜宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/宜宋.png"
        },
        "小可爱体": {
            "name": "小可爱体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/小可爱体.png"
        },
        "少年南波万": {
            "name": "少年南波万",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/少年南波万.png"
        },
        "山雁体": {
            "name": "山雁体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/山雁体.png"
        },
        "幽梦体": {
            "name": "幽梦体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/幽梦体.png"
        },
        "归雁体": {
            "name": "归雁体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/归雁体.png"
        },
        "景曜体": {
            "name": "景曜体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/景曜体.png"
        },
        "月亮供电不足": {
            "name": "月亮供电不足",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/月亮供电不足.png"
        },
        "未光体": {
            "name": "未光体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/未光体.png"
        },
        "毛体行楷": {
            "name": "毛体行楷",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/毛体行楷.png"
        },
        "汉字之美棒棒糖粗简": {
            "name": "汉字之美棒棒糖粗简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/汉字之美棒棒糖粗简.png"
        },
        "汉字之美郝刚牡丹体简": {
            "name": "汉字之美郝刚牡丹体简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/汉字之美郝刚牡丹体简.png"
        },
        "点字佳楷": {
            "name": "点字佳楷",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字佳楷.png"
        },
        "点字奇巧": {
            "name": "点字奇巧",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字奇巧.png"
        },
        "点字小隶书": {
            "name": "点字小隶书",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字小隶书.png"
        },
        "点字玄真宋": {
            "name": "点字玄真宋",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字玄真宋.png"
        },
        "点字艺圆": {
            "name": "点字艺圆",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字艺圆.png"
        },
        "点字青花楷": {
            "name": "点字青花楷",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字青花楷.png"
        },
        "点字青花隶": {
            "name": "点字青花隶",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/点字青花隶.png"
        },
        "烟客体": {
            "name": "烟客体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/烟客体.png"
        },
        "爱你是无解命题": {
            "name": "爱你是无解命题",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/爱你是无解命题.png"
        },
        "爱民小楷": {
            "name": "爱民小楷",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/爱民小楷.png"
        },
        "玄鸟体": {
            "name": "玄鸟体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/玄鸟体.png"
        },
        "知新体": {
            "name": "知新体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/知新体.png"
        },
        "竹言体": {
            "name": "竹言体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/竹言体.png"
        },
        "花锦体": {
            "name": "花锦体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/花锦体.png"
        },
        "莫雪体": {
            "name": "莫雪体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/莫雪体.png"
        },
        "造字侠今朝醉简": {
            "name": "造字侠今朝醉简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/造字侠今朝醉简.png"
        },
        "造字侠寻味江湖简": {
            "name": "造字侠寻味江湖简",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/造字侠寻味江湖简.png"
        },
        "造字侠陈坤风行简繁": {
            "name": "造字侠陈坤风行简繁",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/造字侠陈坤风行简繁.png"
        },
        "阳华体": {
            "name": "阳华体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/阳华体.png"
        },
        "阳煦体": {
            "name": "阳煦体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/阳煦体.png"
        },
        "雅月体": {
            "name": "雅月体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/雅月体.png"
        },
        "青鸟华光书宋2": {
            "name": "青鸟华光书宋2",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/青鸟华光书宋2.png"
        },
        "青鸟华光仿宋2": {
            "name": "青鸟华光仿宋2",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/青鸟华光仿宋2.png"
        },
        "青鸟华光细黑": {
            "name": "青鸟华光细黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/青鸟华光细黑.png"
        },
        "青鸟华光美黑": {
            "name": "青鸟华光美黑",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/青鸟华光美黑.png"
        },
        "高字标志圆": {
            "name": "高字标志圆",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/高字标志圆.png"
        },
        "鱼太闲躺平体": {
            "name": "鱼太闲躺平体",
            "preview_url": "https://deshi--material1.obs.myhuaweicloud.com/testzb6/预览图/字体/鱼太闲躺平体.png"
        }
    }
    return {
        // 状态
        transitions,
        face_effects,
        filters,
        material_animations,
        fonts,
        tts_voices,
        timbre_video
    };
});