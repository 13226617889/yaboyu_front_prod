<template>
    <el-dialog :title="title" v-model="dialogVisible" :width="width" :before-close="handleClose"
        :close-on-click-modal="false" @open="openLoadingInitData(title)">
        <div class="template-dialog-content">
            <!-- 左侧模板视频区域 -->
            <div class="template-video-container" v-if="templateVideoUrl"
                :class="{ 'vertical-video': isVerticalVideo }">
                <video ref="videoRef" class="template-video" :src="templateVideoUrl" :key="templateVideoUrl" controls autoplay loop muted
                    @loadedmetadata="handleVideoLoaded"></video>
            </div>
            <!-- 右侧参数配置区域 -->
            <div class="template-config-container" :class="{ 'full-width': !templateVideoUrl }">
                <div v-loading="loadingShow">
                    <el-steps :active="activeStep" finish-status="success" simple style="margin-bottom: 20px">
                        <el-step v-for="(step, index) in steps" :key="index" :title="step.title" />
                    </el-steps>

                    <el-form :model="formData" :rules="currentStepRules" ref="formRef" label-width="140px"
                        style="padding-right:40px">
                        <el-form-item v-for="(item, index) in currentStepConfig" :key="index" :label="item.label"
                            :prop="item.prop">
                            <!-- 输入框 -->
                            <el-input v-if="item.type === 'input'" v-model="formData[item.prop]"
                                :placeholder="item.placeholder || '请输入' + item.label" :disabled="item.disabled"
                                :clearable="item.clearable !== false"></el-input>

                            <!-- 数字输入框 -->
                            <el-input-number v-else-if="item.type === 'number'" v-model="formData[item.prop]"
                                :min="item.min" :max="item.max" :step="item.step || 1" :disabled="item.disabled"
                                :controls="item.controls !== false"></el-input-number>

                            <!-- 多选背景颜色下拉框 -->
                            <div v-else-if="item.type === 'colorSelect'" class="color-select-container">
                                <el-select v-model="formData[item.prop]" multiple collapse-tags collapse-tags-tooltip
                                    :placeholder="item.placeholder || '请选择颜色'" :disabled="item.disabled"
                                    style="width: 100%">
                                    <el-option v-for="option in item.options" :key="option.value" :label="option.label"
                                        :value="option.value" :disabled="option.disabled">
                                        <div style="display: flex; align-items: center;">
                                            <div :style="{
        backgroundColor: option.color,
        width: '20px',
        height: '20px',
        marginRight: '8px',
        borderRadius: '4px',
        border: '1px solid #dcdfe6'
    }"></div>
                                            <span>{{ option.label }}</span>
                                        </div>
                                    </el-option>
                                </el-select>
                            </div>

                            <!-- 下拉选择框 -->
                            <el-select v-else-if="item.type === 'select'" v-model="formData[item.prop]"
                                :placeholder="item.placeholder || '请选择' + item.label" :disabled="item.disabled"
                                :clearable="item.clearable !== false" :multiple="item.multiple" style="width: 100%">
                                <el-option v-for="option in item.options" :key="option.value" :label="option.label"
                                    :value="option.value" :disabled="option.disabled"></el-option>
                            </el-select>

                            <!-- 多选下拉框 -->
                            <el-select v-else-if="item.type === 'multiSelect'" v-model="formData[item.prop]"
                                :placeholder="item.placeholder || '请选择' + item.label" :disabled="item.disabled" multiple
                                collapse-tags collapse-tags-tooltip style="width: 100%">
                                <el-option v-for="option in item.options" :key="option.value" :label="option.label"
                                    :value="option.value" :disabled="option.disabled"></el-option>
                            </el-select>

                            <!-- 日期选择器 -->
                            <el-date-picker v-else-if="item.type === 'date'" v-model="formData[item.prop]"
                                :type="item.dateType || 'date'" :placeholder="item.placeholder || '请选择' + item.label"
                                :disabled="item.disabled" :clearable="item.clearable !== false"
                                style="width: 100%"></el-date-picker>

                            <!-- 时间选择器 -->
                            <el-time-picker v-else-if="item.type === 'time'" v-model="formData[item.prop]"
                                :placeholder="item.placeholder || '请选择' + item.label" :disabled="item.disabled"
                                :clearable="item.clearable !== false" style="width: 100%"></el-time-picker>

                            <!-- 单选框组 -->
                            <el-radio-group v-else-if="item.type === 'radio'" v-model="formData[item.prop]"
                                :disabled="item.disabled">
                                <el-radio v-for="option in item.options" :key="option.value" :label="option.value"
                                    :disabled="option.disabled">{{ option.label }}</el-radio>
                            </el-radio-group>

                            <!-- 复选框组 -->
                            <el-checkbox-group v-else-if="item.type === 'checkbox'" v-model="formData[item.prop]"
                                :disabled="item.disabled">
                                <el-checkbox v-for="option in item.options" :key="option.value" :label="option.value"
                                    :disabled="option.disabled">{{ option.label }}</el-checkbox>
                            </el-checkbox-group>

                            <!-- 开关 -->
                            <el-switch v-else-if="item.type === 'switch'" v-model="formData[item.prop]"
                                :disabled="item.disabled"></el-switch>

                            <!-- 互斥开关 -->
                            <div v-else-if="item.type === 'exclusiveSwitch'" class="exclusive-switch-container">
                                <el-switch v-model="formData[item.prop].enabled" :active-text="item.activeText || '启用'"
                                    :inactive-text="item.inactiveText || '禁用'" :disabled="item.disabled">
                                </el-switch>

                                <!-- 当开关打开时显示的输入项 -->
                                <div v-if="formData[item.prop].enabled" class="exclusive-switch-content"
                                    style="margin-top: 15px;">
                                    <template v-for="(field, fieldIndex) in item.fields" :key="fieldIndex">
                                        <!-- 输入框 -->
                                        <div v-if="field.type === 'input'" class="exclusive-field-item">
                                            <div class="exclusive-field-label">{{ field.label }}:</div>
                                            <el-input v-model="formData[item.prop].values[field.prop]"
                                                :placeholder="field.placeholder || '请输入' + field.label"
                                                :disabled="field.disabled" :clearable="field.clearable !== false"
                                                style="width: 100%;">
                                            </el-input>
                                        </div>

                                        <!-- 数字输入框 -->
                                        <div v-else-if="field.type === 'number'" class="exclusive-field-item">
                                            <div class="exclusive-field-label">{{ field.label }}:</div>
                                            <el-input-number v-model="formData[item.prop].values[field.prop]"
                                                :min="field.min" :max="field.max" :step="field.step || 1"
                                                :disabled="field.disabled" style="width: 100%;">
                                            </el-input-number>
                                        </div>

                                        <!-- 下拉选择框 -->
                                        <div v-else-if="field.type === 'select'" class="exclusive-field-item">
                                            <div class="exclusive-field-label">{{ field.label }}:</div>
                                            <el-select v-model="formData[item.prop].values[field.prop]"
                                                :placeholder="field.placeholder || '请选择' + field.label"
                                                :disabled="field.disabled" :clearable="field.clearable !== false"
                                                :multiple="field.multiple" style="width: 100%;">
                                                <el-option v-for="option in field.options" :key="option.value"
                                                    :label="option.label" :value="option.value"
                                                    :disabled="option.disabled">
                                                </el-option>
                                            </el-select>
                                        </div>
                                        <!-- 多选下拉框 -->
                                        <div v-else-if="field.type === 'multiSelect'" class="exclusive-field-item">
                                            <div class="exclusive-field-label">{{ field.label }}:</div>
                                            <el-select v-model="formData[item.prop].values[field.prop]"
                                                :placeholder="field.placeholder || '请选择' + field.label"
                                                :disabled="field.disabled" multiple collapse-tags collapse-tags-tooltip
                                                style="width: 100%;">
                                                <el-option v-for="option in field.options" :key="option.value"
                                                    :label="option.label" :value="option.value"
                                                    :disabled="option.disabled">
                                                </el-option>
                                            </el-select>
                                        </div>

                                        <!-- 多选背景颜色下拉框 -->
                                        <div v-else-if="field.type === 'colorSelect'" class="exclusive-field-item">
                                            <div class="exclusive-field-label">{{ field.label }}:</div>
                                            <el-select v-model="formData[item.prop].values[field.prop]" multiple
                                                collapse-tags collapse-tags-tooltip
                                                :placeholder="field.placeholder || '请选择颜色'" :disabled="field.disabled"
                                                style="width: 100%;">
                                                <el-option v-for="option in field.options" :key="option.value"
                                                    :label="option.label" :value="option.value"
                                                    :disabled="option.disabled">
                                                    <div style="display: flex; align-items: center;">
                                                        <div :style="{
        backgroundColor: option.color,
        width: '20px',
        height: '20px',
        marginRight: '8px',
        borderRadius: '4px',
        border: '1px solid #dcdfe6'
    }"></div>
                                                        <span>{{ option.label }}</span>
                                                    </div>
                                                </el-option>
                                            </el-select>
                                        </div>
                                    </template>
                                </div>
                            </div>

                            <!-- 滑块 -->
                            <el-slider v-else-if="item.type === 'slider'" v-model="formData[item.prop]" :min="item.min"
                                :max="item.max" :step="item.step || 1" :disabled="item.disabled"></el-slider>

                            <!-- 文本域 -->
                            <el-input v-else-if="item.type === 'textarea'" v-model="formData[item.prop]" type="textarea"
                                :rows="item.rows || 3" :placeholder="item.placeholder || '请输入' + item.label"
                                :disabled="item.disabled" :clearable="item.clearable !== false"></el-input>

                            <!-- 选择文案按钮 -->
                            <div v-else-if="item.type === 'textSelector'" class="text-selector-container">
                                <el-input v-model="formData[item.prop]" type="textarea" :rows="item.rows || 3"
                                    :placeholder="item.placeholder || '请输入' + item.label" :disabled="item.disabled"
                                    :clearable="item.clearable !== false"></el-input>
                                <el-button type="primary" @click="openTextSelectorDialog(item.prop)"
                                    style="margin-top: 10px">
                                    选择预设文案
                                </el-button>
                            </div>

                            <!-- 自定义输入下拉菜单 -->
                            <div v-else-if="item.type === 'inputSelect'" style="display: flex;">
                                <el-input v-model="formData[item.prop].input"
                                    :placeholder="item.inputPlaceholder || '请输入'" :disabled="item.disabled"
                                    :clearable="item.clearable !== false"
                                    style="flex: 1; margin-right: 10px;"></el-input>
                                <el-select v-model="formData[item.prop].select"
                                    :placeholder="item.selectPlaceholder || '请选择'" :disabled="item.disabled"
                                    :clearable="item.clearable !== false">
                                    <el-option v-for="option in item.options" :key="option.value" :label="option.label"
                                        :value="option.value" :disabled="option.disabled"></el-option>
                                </el-select>
                            </div>

                            <!-- 自定义组件 -->
                            <component v-else-if="item.type === 'custom'" :is="item.component"
                                v-model="formData[item.prop]" v-bind="item.props || {}"></component>

                            <!-- 音频组选择 -->
                            <div v-else-if="item.type === 'audioGroup'" class="audio-group-container">
                                <div class="paragraph-item">
                                    <div class="paragraph-header">
                                        <h4>{{ item.groupTitle || '音频素材组' }}</h4>
                                    </div>

                                    <!-- 音频素材显示 -->
                                    <div v-if="formData[item.prop] && formData[item.prop].materials && formData[item.prop].materials.length > 0"
                                        class="paragraph-materials">
                                        <el-scrollbar height="150px">
                                            <div v-for="(material, mIndex) in formData[item.prop].materials"
                                                :key="mIndex" class="material-item">
                                                <div class="material-info-simple">
                                                    <span class="material-name">{{ material.filename }}</span>
                                                    <span v-if="material.material_time" class="material-time">{{
        material.material_time }}</span>
                                                </div>
                                                <el-button type="danger" size="small" circle
                                                    @click="removeAudioGroupMaterial(item.prop, mIndex)">
                                                    <el-icon>
                                                        <Delete />
                                                    </el-icon>
                                                </el-button>
                                            </div>
                                        </el-scrollbar>

                                        <div class="material-actions">
                                            <el-button type="primary" size="small"
                                                @click="openSelectAudioGroupMaterialDialog(item.prop)">重新选择</el-button>
                                            <el-button type="success" size="small"
                                                @click="openAddMoreAudioGroupMaterialDialog(item.prop)">添加123更多</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearAudioGroupMaterials(item.prop)">移除全部</el-button>
                                        </div>
                                    </div>
                                    <!-- 未选择素材时显示选择按钮 -->
                                    <div v-else class="select_sing_material_empty"
                                        @click="openSelectAudioGroupMaterialDialog(item.prop)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>点击我选择音频素材
                                    </div>
                                </div>
                            </div>

                            <!-- 单图片素材选择 -->
                            <div v-else-if="item.type === 'signlocalImageMaterial'" class="single-paragraph-container">
                                <div class="paragraph-item">
                                    <div class="paragraph-header">
                                        <h4>{{ item.paragraphTitle || item.label || '选择单张产品图片素材' }}</h4>
                                    </div>

                                    <!-- 段落内素材显示：仅一张图片 -->
                                    <div v-if="formData[item.prop] && formData[item.prop].materials && formData[item.prop].materials.length > 0"
                                        class="paragraph-materials">
                                        <el-scrollbar height="150px">
                                            <div v-for="(material, mIndex) in formData[item.prop].materials"
                                                :key="mIndex" class="material-item">
                                                <div class="material-info-simple">
                                                    <span class="material-name">{{ material.filename }}</span>
                                                    <span v-if="material.material_time" class="material-time">{{
                                                        material.material_time }}</span>
                                                </div>
                                                <el-button type="danger" size="small" circle
                                                    @click="removeSingleParagraphMaterial(item.prop, mIndex)">
                                                    <el-icon>
                                                        <Delete />
                                                    </el-icon>
                                                </el-button>
                                            </div>
                                        </el-scrollbar>

                                        <div class="material-actions">
                                            <el-button type="primary" size="small"
                                                @click="openSelectSingleParagraphMaterialDialog(item.prop, item.material_type)">重新选择</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearSingleParagraphMaterials(item.prop)">移除全部</el-button>
                                        </div>
                                    </div>
                                    <!-- 未选择素材时显示选择按钮 -->
                                    <div v-else class="select_sing_material_empty"
                                        @click="openSelectSingleParagraphMaterialDialog(item.prop, item.material_type)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>点击我选择单张图片素材
                                    </div>
                                </div>
                            </div>

                            <!-- 单段落素材选择 -->
                            <div v-else-if="item.type === 'singleParagraph'" class="single-paragraph-container">
                                <div class="paragraph-item">
                                    <div class="paragraph-header">
                                        <h4>{{ item.paragraphTitle || '素材段落' }}</h4>
                                    </div>

                                    <!-- 段落内素材显示 -->
                                    <div v-if="formData[item.prop] && formData[item.prop].materials && formData[item.prop].materials.length > 0"
                                        class="paragraph-materials">
                                        <el-scrollbar height="150px">
                                            <div v-for="(material, mIndex) in formData[item.prop].materials"
                                                :key="mIndex" class="material-item">
                                                <div class="material-info-simple">
                                                    <span class="material-name">{{ material.filename }}</span>
                                                    <span v-if="material.material_time" class="material-time">{{
        material.material_time }}</span>
                                                </div>
                                                <el-button type="danger" size="small" circle
                                                    @click="removeSingleParagraphMaterial(item.prop, mIndex)">
                                                    <el-icon>
                                                        <Delete />
                                                    </el-icon>
                                                </el-button>
                                            </div>
                                        </el-scrollbar>

                                        <div class="material-actions">
                                            <el-button type="primary" size="small"
                                                @click="openSelectSingleParagraphMaterialDialog(item.prop, item.material_type)">重新选择</el-button>
                                            <el-button type="success" size="small"
                                                @click="openAddMoreSingleParagraphMaterialDialog(item.prop, item.material_type)">添加456更多</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearSingleParagraphMaterials(item.prop)">移除全部</el-button>
                                        </div>
                                    </div>
                                    <!-- 未选择素材时显示选择按钮 -->
                                    <div v-else class="select_sing_material_empty"
                                        @click="openSelectSingleParagraphMaterialDialog(item.prop, item.material_type)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>点击我选择素材
                                    </div>
                                </div>
                            </div>

                            <!-- 互斥选择 -->
                            <div v-else-if="item.type === 'mutuallyExclusive'" class="mutually-exclusive-container">
                                <el-radio-group v-model="formData[item.prop].type"
                                    @change="(val) => handleMutuallyExclusiveChange(item.prop, val)">
                                    <el-radio v-for="option in item.options" :key="option.value"
                                        :label="option.value">{{
        option.label }}</el-radio>
                                </el-radio-group>
                                <div v-if="formData[item.prop].type === 'material'" class="material-container">
                                    <!-- 已选择素材显示 -->
                                    <div v-if="formData[item.prop].materials && formData[item.prop].materials.length > 0"
                                        class="selected-materials">
                                        <h4>选中的素材列表 ({{ formData[item.prop].materials.length }}个)</h4>
                                        <el-scrollbar height="200px">
                                            <div v-for="(material, index) in formData[item.prop].materials" :key="index"
                                                class="material-item">
                                                <div class="material-info-simple">
                                                    <span class="material-name">{{ material.filename }}</span>
                                                    <span v-if="material.material_time" class="material-time">{{
        material.material_time }}</span>
                                                </div>
                                                <el-button type="danger" size="small" circle
                                                    @click="removeMaterial(item.prop, index)">
                                                    <el-icon>
                                                        <Delete />
                                                    </el-icon>
                                                </el-button>
                                            </div>
                                        </el-scrollbar>

                                        <div class="material-actions">
                                            <el-button type="primary" size="small"
                                                @click="openSelectSingMaterialDialog(item.prop)">重新选择</el-button>
                                            <el-button type="success" size="small"
                                                @click="openAddMoreMaterialDialog(item.prop)">添加123更多</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearAllMaterials(item.prop)">移除全部</el-button>
                                        </div>
                                    </div>
                                    <!-- 未选择素材时显示选择按钮 -->
                                    <div v-else class="select_sing_material_empty"
                                        @click="openSelectSingMaterialDialog(item.prop)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>点击我选择素材
                                    </div>
                                </div>
                                <div v-if="formData[item.prop].type === 'tag'" class="tag-container">
                                    <!-- 标签选择内容 -->
                                    <el-select v-model="formData[item.prop].value" multiple filterable allow-create
                                        default-first-option placeholder="请输入标签" style="width: 100%">
                                        <el-option v-for="tag in tagOptions[currentMaterialType] || []" :key="tag.value"
                                            :label="tag.value" :value="tag.value"></el-option>
                                    </el-select>
                                </div>
                            </div>

                            <!-- 多段落素材选择 -->
                            <div v-else-if="item.type === 'paragraphs'" class="paragraphs-container">
                                <div v-for="(paragraph, pIndex) in formData[item.prop] || []" :key="pIndex"
                                    class="paragraph-item">
                                    <div class="paragraph-header">
                                        <h4>段落 {{ pIndex + 1 }}</h4>
                                        <el-button v-if="formData[item.prop].length > 1" type="danger" size="small"
                                            circle @click="removeParagraph(item.prop, pIndex)">
                                            <el-icon>
                                                <Delete />
                                            </el-icon>
                                        </el-button>
                                    </div>

                                    <!-- 段落内素材显示 -->
                                    <div v-if="paragraph.materials && paragraph.materials.length > 0"
                                        class="paragraph-materials">
                                        <el-scrollbar height="150px">
                                            <div v-for="(material, mIndex) in paragraph.materials" :key="mIndex"
                                                class="material-item">
                                                <div class="material-info-simple">
                                                    <span class="material-name">{{ material.filename }}</span>
                                                    <span v-if="material.material_time" class="material-time">{{
        material.material_time }}</span>
                                                </div>
                                                <el-button type="danger" size="small" circle
                                                    @click="removeParagraphMaterial(item.prop, pIndex, mIndex)">
                                                    <el-icon>
                                                        <Delete />
                                                    </el-icon>
                                                </el-button>
                                            </div>
                                        </el-scrollbar>

                                        <div class="material-actions">
                                            <el-button type="primary" size="small"
                                                @click="openSelectParagraphMaterialDialog(item.prop, pIndex)">重新选择</el-button>
                                            <el-button type="success" size="small"
                                                @click="openAddMoreParagraphMaterialDialog(item.prop, pIndex)">添加789更多</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearParagraphMaterials(item.prop, pIndex)">移除全部</el-button>
                                        </div>
                                    </div>
                                    <!-- 未选择素材时显示选择按钮 -->
                                    <div v-else class="select_sing_material_empty"
                                        @click="openSelectParagraphMaterialDialog(item.prop, pIndex)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>点击我选择段落素材
                                    </div>
                                </div>

                                <!-- 添加新段落按钮 -->
                                <div class="add-paragraph-btn">
                                    <el-button type="primary" @click="addNewParagraph(item.prop)">
                                        <el-icon>
                                            <CirclePlusFilled />
                                        </el-icon>添加新段落
                                    </el-button>
                                </div>
                            </div>

                            <!-- 文案选择组件 -->
                            <div v-else-if="item.type === 'textContent'" class="text-content-container">
                                <div class="text-content-header">
                                    <el-radio-group v-model="formData[item.prop].type"
                                        @change="handleTextContentTypeChange(item.prop)">
                                        <el-radio label="preset">使用预设文案组(可多选)</el-radio>
                                        <el-radio label="custom">自定义文案</el-radio>
                                    </el-radio-group>
                                </div>

                                <!-- 预设文案选择 -->
                                <div v-if="formData[item.prop].type === 'preset'" class="preset-text-container">
                                    <div v-if="formData[item.prop].preset" class="selected-preset">
                                        <div class="preset-info">
                                            <h4>{{ formData[item.prop].preset.title }}</h4>
                                            <p>{{ formData[item.prop].preset.content }}</p>
                                        </div>
                                        <div class="preset-actions">
                                            <el-button type="primary" size="small"
                                                @click="openTextPresetSelector(item.prop)">重新选择</el-button>
                                            <el-button type="danger" size="small"
                                                @click="clearTextPreset(item.prop)">清除</el-button>
                                        </div>
                                    </div>
                                    <!-- 原来的点击选择区域 -->
                                    <div v-else class="preset-select-container">
                                        <el-select v-model="formData[item.prop].presetIds" multiple collapse-tags
                                            collapse-tags-tooltip placeholder="请选择预设文案组" style="width: 100%">
                                            <el-option v-for="(preset, index) in textTemplates" :key="index"
                                                :label="preset.title" :value="preset.title">
                                                <div class="preset-option-content">
                                                    <div class="preset-option-title">{{ preset.title }}</div>
                                                </div>
                                            </el-option>
                                        </el-select>
                                    </div>
                                </div>

                                <!-- 自定义文案输入 -->
                                <div v-else-if="formData[item.prop].type === 'custom'" class="custom-text-container">
                                    <el-input v-model="formData[item.prop].custom" type="textarea" :rows="4"
                                        :placeholder="item.placeholder || '请输入自定义文案，多条文案请用换行分隔'"
                                        :maxlength="item.maxlength" show-word-limit></el-input>
                                    <div class="custom-text-tools"
                                        style="margin-top: 10px; display: flex; justify-content: space-between;">
                                        <div class="text-count" v-if="formData[item.prop].custom">
                                            <span>已输入 {{ formData[item.prop].custom.split('\n').filter(line =>
        line.trim()).length
                                                }} 条文案</span>
                                        </div>
                                        <div class="text-actions">
                                            <el-button size="small" @click="clearCustomText(item.prop)">清空</el-button>
                                            <el-button size="small" type="primary"
                                                @click="formatCustomText(item.prop)">格式化</el-button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 单条描述输入 -->
                            <div v-else-if="item.type === 'textSignInput'" class="text-content-container" style="width:600px">
                                <el-input v-model="formData[item.prop]" type="textarea" :rows="4"
                                    :placeholder="item.placeholder || '请输入产品描述'"
                                    :maxlength="item.maxlength" show-word-limit></el-input>
                            </div>

                            <!-- 默认输入框 -->
                            <el-input v-else v-model="formData[item.prop]"
                                :placeholder="item.placeholder || '请输入' + item.label" :disabled="item.disabled"
                                :clearable="item.clearable !== false"></el-input>
                        </el-form-item>
                    </el-form>
                </div>
            </div>

        </div>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleCancel">取 消</el-button>
                <el-button v-if="activeStep > 0" @click="prevStep">上一步</el-button>
                <el-button v-if="activeStep < steps.length - 1" type="primary" @click="nextStep">下一步</el-button>
                <el-button v-else type="primary" @click="handleConfirm(title, modeType)">开始 剪辑</el-button>
            </span>
        </template>
    </el-dialog>

    <!-- 添加MaterialSelector组件 -->
    <MaterialSelector v-model:visible="materialSelectorVisible" :materialType="currentMaterialType"
        :excludeIds="excludeMaterialIds" :selectedMaterials="selectedMaterials" @select="handleMaterialSelected"
        @cancel="handleMaterialCancel" />

    <!-- 文案选择器对话框 -->
    <el-dialog v-model="textSelectorVisible" title="选择预设文案" width="600px">
        <div class="text-templates">
            <div v-for="(template, index) in textTemplates" :key="index" class="text-template-item"
                @click="selectTextTemplate(template)">
                <h4>{{ template.title }}</h4>
                <p>{{ template.content }}</p>
            </div>
        </div>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="textSelectorVisible = false">取消</el-button>
                <el-button type="primary" @click="confirmTextSelection">确认</el-button>
            </span>
        </template>
    </el-dialog>
    <el-dialog v-model="send_loading_state" title="状态" width="300">
      <div class="dialog_conten">
        <el-icon>
          <SuccessFilled v-if="send_msg_state != '多功能任务发送失败'" style="color: rgba(0, 255, 0, 0.8);" />
          <CircleCloseFilled v-else style="color: rgba(188, 0, 0, 0.8);" />
        </el-icon>
        <span>{{ send_msg_state }}</span>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="send_loading_state = false">Cancel</el-button>
          <el-button type="primary" @click="goToTask" v-if="send_msg_state != '多功能任务发送失败'">
            前往任务中心
          </el-button>
        </div>
      </template>
    </el-dialog>
</template>

<script setup>
import { ref, watch, nextTick, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Menu as IconMenu, CirclePlusFilled, Delete, SuccessFilled, CircleCloseFilled } from '@element-plus/icons-vue'
import MaterialSelector from '@/components/MaterialSelector.vue'
import { useEditingTemplatesStore } from '@/store/cloudCover/editing_templates'
import { useEditorStore } from "@/stores/editorStore"; // 导入store
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios' // 添加 axios 导入
import { storeToRefs } from "pinia"; // 导入storeToRefs

// 引入 store
const editingTemplatesStore = useEditingTemplatesStore()
const router = useRouter()

// 定义组件名称
const name = 'SimplifyParameterConfigurationStepper'

// 标签选项
const tagOptions = computed(() => {
    return editingTemplatesStore.tag_tip
})

// 定义props
const props = defineProps({
    // 弹窗标题
    title: {
        type: String,
        default: '参数配置'
    },
    modeType: {
        type: String,
        default: '剪辑'
    },
    // 弹窗宽度
    width: {
        type: String,
        default: '70%'
    },
    // 是否显示弹窗
    visible: {
        type: Boolean,
        default: false
    },
    // 表单配置项
    config: {
        type: [Array, Object],
        required: true
    },
    // 表单初始数据
    initialData: {
        type: Object,
        default: () => ({})
    },
    // 模板视频URL
    templateVideoUrl: {
        type: String,
        default: ''
    }
})

// 视频相关状态
const videoRef = ref(null)
const isVerticalVideo = ref(false)

// 处理视频加载完成事件，判断视频方向
const handleVideoLoaded = () => {
    if (videoRef.value) {
        const video = videoRef.value;
        // 如果视频宽度小于高度，则认为是竖屏视频
        isVerticalVideo.value = video.videoWidth < video.videoHeight;
    }
}

// 当模板视频地址变更时，强制刷新并重新播放
watch(() => props.templateVideoUrl, async (newUrl) => {
    await nextTick()
    const el = videoRef.value
    if (!el) return
    try {
        // 停止当前播放并强制加载新源
        if (typeof el.pause === 'function') el.pause()
        // 直接设置 src 以确保即时更新
        if (typeof newUrl === 'string' && newUrl) {
            el.setAttribute('src', newUrl)
        } else {
            el.removeAttribute('src')
        }
        if (typeof el.load === 'function') el.load()
        isVerticalVideo.value = false
        // 自动播放（已设置 muted）
        if (typeof el.play === 'function' && newUrl) {
            el.play().catch(() => { /* 忽略自动播放失败 */ })
        }
    } catch (e) {
        // 忽略刷新异常，保持界面可用
        // console.warn('刷新模板视频失败:', e)
    }
})

// 定义emit
const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

// 响应式数据
const dialogVisible = ref(false)
const formData = ref({})
const formConfig = ref([])
const rules = ref({})
const formRef = ref(null)
const editorStore = useEditorStore();
const {
  send_loading_state,
  editor_loading_state,
  send_msg_state
} = storeToRefs(editorStore);
const {
    send_task
} = editorStore;

// 模板信息
const templateInfo = ref(null)

// 步骤相关
const activeStep = ref(0)
const steps = ref([
    { title: '基本信息', config: [] },
    { title: '素材选择', config: [] },
    { title: '输出设置', config: [] }
])

// 当前步骤的配置
const currentStepConfig = computed(() => {
    return steps.value[activeStep.value]?.config || []
})

// 清空自定义文案
const clearCustomText = (prop) => {
    if (formData.value[prop]) {
        formData.value[prop].custom = '';
    }
}

// 格式化自定义文案（去除空行和首尾空格）
const formatCustomText = (prop) => {
    if (formData.value[prop] && formData.value[prop].custom) {
        const lines = formData.value[prop].custom.split('\n');
        const formattedLines = lines
            .map(line => line.trim())
            .filter(line => line.length > 0);
        formData.value[prop].custom = formattedLines.join('\n');
    }
}

// 当前步骤的验证规则
const currentStepRules = computed(() => {
    const rulesObj = {}
    currentStepConfig.value.forEach(item => {
        const merged = []
        if (item.rules && Array.isArray(item.rules)) {
            merged.push(...item.rules)
        }
        const extra = rules.value[item.prop]
        if (extra && Array.isArray(extra)) {
            merged.push(...extra)
        }
        if (merged.length > 0) {
            rulesObj[item.prop] = merged
        }
    })
    return rulesObj
})

// 文案选择器相关
const textSelectorVisible = ref(false)
const currentTextProp = ref('')
const selectedTextTemplate = ref('')
const textTemplates = ref([])
let loadingShow = ref(false)
// 加载文案模板
const loadTextTemplates = async (materialType) => {
    console.log("寄哪里？", materialType)
    loadingShow.value = true
    if (materialType && materialType.includes('文案')) {
        try {
            const response = await axios.post('http://wsai.yaboyu.com:7140/get_material_tag', {
                material_type: '文案'
            }, {
                headers: {
                    'Accept-Language': 'zh-CN,zh;q=0.9',
                    'Content-Type': 'application/json',
                    'accept': 'application/json',
                    'accept-token': localStorage.getItem("token")
                }
            })
            console.log(response.data)
            if (response.data && Array.isArray(response.data.msg)) {
                textTemplates.value = response.data.msg.map(item => ({
                    title: item[0]
                }))
            } else {
                ElMessage.error('获取文案模板失败')
            }
        } catch (error) {
            console.error('获取文案模板失败：', error)
        }
    }
    loadingShow.value = false
}

const openLoadingInitData = async (title) => {
    if (title == "模特商品展示") {
        loadTextTemplates("文案")
    }
}

// 打开文案选择器对话框
const openTextSelectorDialog = (prop) => {
    currentTextProp.value = prop
    selectedTextTemplate.value = formData.value[prop] || ''
    textSelectorVisible.value = true

}

// 选择文案模板
const selectTextTemplate = (content) => {
    selectedTextTemplate.value = content
}

// 确认文案选择
const confirmTextSelection = () => {
    if (currentTextProp.value) {
        formData.value[currentTextProp.value] = selectedTextTemplate.value
    }
    textSelectorVisible.value = false
}

// 监听visible属性变化
watch(() => props.visible, (val) => {
    dialogVisible.value = val
})

// 监听dialogVisible变化
watch(dialogVisible, (val) => {
    emit('update:visible', val)
    if (val) {
        initForm()
        activeStep.value = 0 // 重置步骤
    }
})

// 解析模板配置
const parseTemplateConfig = (config) => {
    // 如果是对象，尝试解析为模板格式
    if (typeof config === 'object' && !Array.isArray(config)) {
        try {
            templateInfo.value = config

            // 尝试解析params字段
            let params = config.params
            if (typeof params === 'string') {
                params = JSON.parse(params)
            }

            // 获取set_value_params作为表单配置
            if (params && params.set_value_params) {
                return params.set_value_params
            }

            return []
        } catch (error) {
            console.error('解析模板配置失败:', error)
            return []
        }
    }

    // 如果是数组，直接返回或解析为步骤格式
    if (Array.isArray(config)) {
        // 检查是否为步骤格式（包含title和fields字段）
        if (config.length > 0 && config[0].title && Array.isArray(config[0].fields)) {
            // 直接使用步骤格式
            steps.value = config.map(step => ({
                title: step.title,
                description: step.description || '',
                config: step.fields
            }))

            // 返回所有字段的合并数组，用于初始化表单
            return config.reduce((allFields, step) => {
                return allFields.concat(step.fields)
            }, [])
        }
    }

    // 如果是普通数组，直接返回
    return config
}
// 初始化表单验证规则
const initRules = () => {
    const rulesObj = {}
    formConfig.value.forEach(item => {
        if (item.rules) {
            rulesObj[item.prop] = item.rules
        }

        // 为number类型添加自定义验证规则
        if (item.type === 'number' && item.validate) {
            // 如果已有规则，则添加到现有规则中，否则创建新规则
            if (!rulesObj[item.prop]) {
                rulesObj[item.prop] = []
            }

            // 添加自定义验证函数，检查数值是否满足最小值要求
            rulesObj[item.prop].push({
                validator: (rule, value, callback) => {
                    if (value === undefined || value === null) {
                        if (item.required) {
                            callback(new Error(item.requiredMessage || '该字段为必填项'))
                        } else {
                            callback() // 非必填且无值，直接通过
                        }
                        return
                    }

                    // 检查最小值
                    if (item.min !== undefined && value < item.min) {
                        callback(new Error(item.minMessage || `数值不能小于 ${item.min}`))
                        return
                    }

                    // 检查最大值
                    if (item.max !== undefined && value > item.max) {
                        callback(new Error(item.maxMessage || `数值不能大于 ${item.max}`))
                        return
                    }

                    callback() // 验证通过
                },
                trigger: item.trigger || 'blur'
            })
        }

        // 为paragraphs类型添加自定义验证规则
        if (item.type === 'paragraphs') {
            // 如果已有规则，则添加到现有规则中，否则创建新规则
            if (!rulesObj[item.prop]) {
                rulesObj[item.prop] = []
            }

            // 添加自定义验证函数，检查每个段落是否有素材
            rulesObj[item.prop].push({
                validator: (rule, value, callback) => {
                    if (!value || !Array.isArray(value)) {
                        callback(new Error('段落数据格式不正确'))
                        return
                    }

                    // 检查是否至少有一个段落
                    if (value.length === 0) {
                        callback(new Error('请至少添加一个段落'))
                        return
                    }

                    // 检查每个段落是否有素材
                    for (let i = 0; i < value.length; i++) {
                        const paragraph = value[i]
                        if (!paragraph.materials || paragraph.materials.length === 0) {
                            callback(new Error(`第${i + 1}个段落没有选择素材`))
                            return
                        }
                    }

                    callback() // 验证通过
                },
                trigger: 'change'
            })
        }

        // 为singleParagraph类型添加自定义验证规则
        if (item.type === 'singleParagraph') {
            // 如果已有规则，则添加到现有规则中，否则创建新规则
            if (!rulesObj[item.prop]) {
                rulesObj[item.prop] = []
            }

            // 添加自定义验证函数，检查单段落是否有素材
            rulesObj[item.prop].push({
                validator: (rule, value, callback) => {
                    if (!value || typeof value !== 'object') {
                        callback(new Error('段落数据格式不正确'))
                        return
                    }

                    // 检查是否有素材
                    if (!value.materials || value.materials.length === 0) {
                        callback(new Error('请选择至少一个素材'))
                        return
                    }

                    callback() // 验证通过
                },
                trigger: 'change'
            })
        }

        // 为signlocalImageMaterial类型添加自定义验证规则（必须选择且仅一张图片）
        if (item.type === 'signlocalImageMaterial') {
            if (!rulesObj[item.prop]) {
                rulesObj[item.prop] = []
            }
            rulesObj[item.prop].push({
                validator: (rule, value, callback) => {
                    if (!value || typeof value !== 'object') {
                        callback(new Error('段落数据格式不正确'))
                        return
                    }
                    const count = (value.materials || []).length
                    if (count === 0) {
                        callback(new Error('请选择一张图片素材'))
                        return
                    }
                    if (count !== 1) {
                        callback(new Error('只能选择一张图片素材'))
                        return
                    }
                    callback()
                },
                trigger: 'change'
            })
        }

        // 为textSignInput类型添加验证规则（非空）
        if (item.type === 'textSignInput') {
            if (!rulesObj[item.prop]) {
                rulesObj[item.prop] = []
            }
            rulesObj[item.prop].push({
                validator: (rule, value, callback) => {
                    if (typeof value !== 'string' || value.trim().length === 0) {
                        callback(new Error('请输入产品描述'))
                        return
                    }
                    callback()
                },
                trigger: 'blur'
            })
        }

        // 文案内容类型的初始化
        if (item.type === 'textContent' && !formData.value[item.prop]) {
            formData.value[item.prop] = {
                type: item.defaultType || 'custom',
                custom: '',
                preset: null,
                presetIds: []
            };
        }
    })
    rules.value = rulesObj
}

// 初始化表单数据和步骤配置
const initForm = () => {
    console.log("props:", props)
    formData.value = JSON.parse(JSON.stringify(props.initialData || {}))

    // 解析配置
    const parsedConfig = parseTemplateConfig(props.config)
    formConfig.value = parsedConfig

    // 初始化验证规则
    initRules()

    // 如果步骤已经在parseTemplateConfig中设置，则不需要再次分配
    if (steps.value.length > 0 && steps.value[0].config && steps.value[0].config.length > 0) {
        // 步骤已经设置，不需要再次分配
    } else {
        // 根据配置项类型将其分配到不同步骤
        const basicInfoConfig = []
        const materialConfig = []
        const outputConfig = []

        formConfig.value.forEach(item => {
            // 基本信息步骤：包含基本输入、选择等
            if (['input', 'select', 'radio', 'checkbox', 'switch', 'slider', 'textarea', 'textSelector', 'multiSelect', 'colorSelect'].includes(item.type)) {
                basicInfoConfig.push(item)
            }
            // 素材选择步骤：包含素材相关的选择
            else if (['mutuallyExclusive', 'singleParagraph', 'paragraphs', 'audioGroup', 'textContent', 'signlocalImageMaterial', 'textSignInput'].includes(item.type)) {
                materialConfig.push(item)
            }
            // 输出设置步骤：包含输出相关的设置
            else if (['number', 'date', 'time', 'inputSelect'].includes(item.type)) {
                outputConfig.push(item)
            }
            // 默认放入基本信息
            else {
                basicInfoConfig.push(item)
            }
        })

        // 更新步骤配置
        steps.value = [
            { title: '基本信息', config: basicInfoConfig },
            { title: '素材选择', config: materialConfig },
            { title: '输出设置', config: outputConfig }
        ]
    }

    // 处理特殊类型的默认值
    formConfig.value.forEach(item => {
        if (!formData.value[item.prop]) {
            if (item.type === 'inputSelect') {
                formData.value[item.prop] = {
                    input: '',
                    select: ''
                }
            } else if (item.type === 'checkbox' || item.type === 'multiSelect' || item.type === 'colorSelect') {
                formData.value[item.prop] = []
            } else if (item.type === 'mutuallyExclusive') {
                // 互斥选择类型的默认值
                formData.value[item.prop] = {
                    type: item.defaultType || (item.options && item.options.length > 0 ? item.options[0].value : ''),
                    value: null,
                    materials: [] // 添加统一的素材数组
                }
            } else if (item.type === 'exclusiveSwitch') {
                // 互斥开关类型的默认值
                formData.value[item.prop] = {
                    enabled: item.defaultEnabled || false,
                    values: {}
                }

                // 初始化子字段的值
                if (item.fields && Array.isArray(item.fields)) {
                    item.fields.forEach(field => {
                        if (field.default !== undefined) {
                            formData.value[item.prop].values[field.prop] = field.default
                        } else if (field.type === 'checkbox' || field.type === 'multiSelect' || field.type === 'colorSelect') {
                            formData.value[item.prop].values[field.prop] = []
                        } else {
                            formData.value[item.prop].values[field.prop] = ''
                        }
                    })
                }
            } else if (item.type === 'textContent') {
                // 文案内容类型的默认值
                formData.value[item.prop] = {
                    type: item.defaultType || 'custom', // 默认使用自定义文案，可选值：'custom'或'preset'
                    custom: item.defaultCustom || '', // 默认自定义文案内容
                    preset: item.defaultPreset || null // 默认预设文案对象
                }
            } else if (item.type === 'paragraphs') {
                // 段落类型默认添加一个空段落
                formData.value[item.prop] = [{ materials: [] }]
            } else if (item.type === 'singleParagraph') {
                // 单段落类型默认添加一个空对象
                formData.value[item.prop] = { materials: [] }
            } else if (item.type === 'signlocalImageMaterial') {
                // 单图片素材类型默认添加一个空对象
                formData.value[item.prop] = { materials: [] }
            } else if (item.type === 'audioGroup') {
                // 音频组类型默认添加一个空对象
                formData.value[item.prop] = { materials: [] }
            } else if (item.type === 'textSignInput') {
                formData.value[item.prop] = ''
            } else if (item.default !== undefined) {
                formData.value[item.prop] = item.default
            }
        }

        // 确保已有的textContent类型有正确的结构
        if (formData.value[item.prop] && item.type === 'textContent') {
            if (!formData.value[item.prop].type) {
                formData.value[item.prop].type = 'custom';
            }
            if (formData.value[item.prop].type === 'custom' && formData.value[item.prop].custom === undefined) {
                formData.value[item.prop].custom = '';
            }
            if (formData.value[item.prop].type === 'preset' && formData.value[item.prop].preset === undefined) {
                formData.value[item.prop].preset = null;
            }
        }


        // 确保已有的互斥选择类型有materials属性
        if (formData.value[item.prop] && item.type === 'mutuallyExclusive' && formData.value[item.prop].type === 'material') {
            if (!formData.value[item.prop].materials) {
                formData.value[item.prop].materials = []

                // 如果有旧的value值，将其转移到materials数组中
                if (formData.value[item.prop].value) {
                    formData.value[item.prop].materials.push(formData.value[item.prop].value)
                }

                // 如果有旧的additionalMaterials，也将其合并到materials数组中
                if (formData.value[item.prop].additionalMaterials && formData.value[item.prop].additionalMaterials.length > 0) {
                    formData.value[item.prop].materials.push(...formData.value[item.prop].additionalMaterials)
                }
            }
        }

        // 确保段落类型有至少一个段落
        if (formData.value[item.prop] && item.type === 'paragraphs') {
            if (!Array.isArray(formData.value[item.prop]) || formData.value[item.prop].length === 0) {
                formData.value[item.prop] = [{ materials: [] }]
            }
        }

        // 确保单段落类型有正确的结构
        if (formData.value[item.prop] && item.type === 'singleParagraph') {
            if (!formData.value[item.prop].materials) {
                formData.value[item.prop].materials = []
            }
        }

        // 确保音频组类型有正确的结构
        if (formData.value[item.prop] && item.type === 'audioGroup') {
            if (!formData.value[item.prop].materials) {
                formData.value[item.prop].materials = []
            }
        }
    })

    // 表单验证重置
    nextTick(() => {
        if (formRef.value) {
            formRef.value.clearValidate()
        }
    })
}

// 素材选择器相关
const materialSelectorVisible = ref(false)
const currentMaterialProp = ref('')
const currentMaterialType = ref('视频')
const excludeMaterialIds = ref([])
const selectedMaterials = ref([])
const isAddingMore = ref(false)
const currentParagraphIndex = ref(0)

// 处理关闭对话框
const handleClose = (done) => {
    ElMessageBox.confirm('确认关闭？未保存的更改将会丢失')
        .then(() => {
            done()
            emit('cancel')
        })
        .catch(() => { })
}

// 处理取消按钮
const handleCancel = () => {
    dialogVisible.value = false
    emit('cancel')
}

// 处理确认按钮
const handleConfirm = (mode, modeType) => {
    formRef.value.validate((valid) => {
        if (valid) {
            const formDataCopy = JSON.parse(JSON.stringify(formData.value))
            console.log('剪辑参数:', formDataCopy) // 将参数打印到控制台
            send_task(mode, formDataCopy, formDataCopy["name"].trim(), modeType)
            emit('confirm', formDataCopy)
            dialogVisible.value = false
        } else {
            ElMessage.error('请完善表单信息')
            return false
        }
    })
}

const goToTask = () => {
    send_loading_state.value = false
    router.push({ path: '/cloudCover/taskManage/showEditing' })
}

// 步骤控制
const nextStep = () => {
    formRef.value.validate((valid) => {
        if (valid) {
            if (activeStep.value < steps.value.length - 1) {
                activeStep.value++
            }
        } else {
            ElMessage.error('请完善当前步骤的表单信息')
        }
    })
}

const prevStep = () => {
    if (activeStep.value > 0) {
        activeStep.value--
    }
}

// 互斥选择处理
const handleMutuallyExclusiveChange = (prop, val) => {
    // 当选择类型改变时，清空相关数据
    if (val === 'material') {
        formData.value[prop].value = null
    } else if (val === 'tag') {
        formData.value[prop].materials = []
    }
}

// 素材选择相关方法
// 打开素材选择对话框（重新选择）
const openSelectSingMaterialDialog = (prop) => {
    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = false
        excludeMaterialIds.value = []
        // 设置已选中的素材列表
        selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
        currentMaterialType.value = '视频' // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 打开添加更多素材对话框
const openAddMoreMaterialDialog = (prop) => {
    console.log("prop:", prop)
    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = true
        // 获取已选素材的ID列表，用于排除已选素材
        const materials = formData.value[currentMaterialProp.value].materials || []
        excludeMaterialIds.value = materials.map(m => m.id)
        // 设置已选中的素材列表
        selectedMaterials.value = [...materials]
        currentMaterialType.value = '视频' // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 清空所有素材
const clearAllMaterials = (prop) => {
    if (formData.value[prop]) {
        formData.value[prop].materials = []
        // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
        selectedMaterials.value = []
    }
}

// 删除单个素材
const removeMaterial = (prop, materialIndex) => {
    if (formData.value[prop].materials) {
        formData.value[prop].materials.splice(materialIndex, 1)
    }
}

// 添加音频组相关方法
// 打开音频组素材选择对话框（重新选择）
const openSelectAudioGroupMaterialDialog = (prop) => {
    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = false
        excludeMaterialIds.value = []
        // 设置已选中的素材列表
        selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
        currentMaterialType.value = '音频' // 设置为音频类型
        materialSelectorVisible.value = true
    }
}

// 打开添加更多音频组素材对话框
const openAddMoreAudioGroupMaterialDialog = (prop) => {
    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = true
        // 获取已选素材的ID列表，用于排除已选素材
        const materials = formData.value[currentMaterialProp.value].materials || []
        excludeMaterialIds.value = materials.map(m => m.id)
        // 设置已选中的素材列表
        selectedMaterials.value = [...materials]
        currentMaterialType.value = '音频' // 设置为音频类型
        materialSelectorVisible.value = true
    }
}

// 清空音频组所有素材
const clearAudioGroupMaterials = (prop) => {
    if (formData.value[prop]) {
        formData.value[prop].materials = []
        // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
        selectedMaterials.value = []
    }
}

// 删除音频组中的单个素材
const removeAudioGroupMaterial = (prop, materialIndex) => {
    if (formData.value[prop].materials) {
        formData.value[prop].materials.splice(materialIndex, 1)
    }
}

// 添加单段落相关方法
// 打开单段落素材选择对话框（重新选择）
const openSelectSingleParagraphMaterialDialog = (prop, MaterialType = "视频") => {
    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = false
        excludeMaterialIds.value = []
        // 设置已选中的素材列表
        selectedMaterials.value = formData.value[currentMaterialProp.value].materials || []
        currentMaterialType.value = MaterialType || '视频' // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 打开添加更多单段落素材对话框
const openAddMoreSingleParagraphMaterialDialog = (prop, material_type) => {

    currentMaterialProp.value = prop

    if (currentMaterialProp.value) {
        isAddingMore.value = true
        // 获取已选素材的ID列表，用于排除已选素材
        const materials = formData.value[currentMaterialProp.value].materials || []
        excludeMaterialIds.value = materials.map(m => m.id)
        // 设置已选中的素材列表
        selectedMaterials.value = [...materials]
        currentMaterialType.value = material_type || "视频" // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 清空单段落所有素材
const clearSingleParagraphMaterials = (prop) => {
    if (formData.value[prop]) {
        formData.value[prop].materials = []
        // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
        selectedMaterials.value = []
    }
}

// 删除单段落中的单个素材
const removeSingleParagraphMaterial = (prop, materialIndex) => {
    if (formData.value[prop].materials) {
        formData.value[prop].materials.splice(materialIndex, 1)
    }
}

// 多段落相关方法
// 添加新段落
const addNewParagraph = (prop) => {
    if (!formData.value[prop]) {
        formData.value[prop] = []
    }
    formData.value[prop].push({ materials: [] })
}

// 删除段落
const removeParagraph = (prop, paragraphIndex) => {
    if (formData.value[prop] && formData.value[prop].length > 1) {
        formData.value[prop].splice(paragraphIndex, 1)
    }
}

// 打开段落素材选择对话框
const openSelectParagraphMaterialDialog = (prop, paragraphIndex) => {
    currentMaterialProp.value = prop
    currentParagraphIndex.value = paragraphIndex

    if (currentMaterialProp.value) {
        isAddingMore.value = false
        excludeMaterialIds.value = []
        // 设置已选中的素材列表
        selectedMaterials.value = formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials || []
        currentMaterialType.value = '视频' // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 打开添加更多段落素材对话框
const openAddMoreParagraphMaterialDialog = (prop, paragraphIndex) => {
    currentMaterialProp.value = prop
    currentParagraphIndex.value = paragraphIndex

    if (currentMaterialProp.value) {
        isAddingMore.value = true
        // 获取已选素材的ID列表，用于排除已选素材
        const materials = formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials || []
        excludeMaterialIds.value = materials.map(m => m.id)
        // 设置已选中的素材列表
        selectedMaterials.value = [...materials]
        currentMaterialType.value = '视频' // 默认选择视频类型
        materialSelectorVisible.value = true
    }
}

// 清空段落所有素材
const clearParagraphMaterials = (prop, paragraphIndex) => {
    if (formData.value[prop] && formData.value[prop][paragraphIndex]) {
        formData.value[prop][paragraphIndex].materials = []
        // 确保清空 selectedMaterials，防止再次打开选择器时显示已选中状态
        selectedMaterials.value = []
    }
}

// 删除段落中的单个素材
const removeParagraphMaterial = (prop, paragraphIndex, materialIndex) => {
    if (formData.value[prop] &&
        formData.value[prop][paragraphIndex] &&
        formData.value[prop][paragraphIndex].materials) {
        formData.value[prop][paragraphIndex].materials.splice(materialIndex, 1)
    }
}

// 处理素材选择结果
const handleMaterialSelected = (materials) => {
    if (!currentMaterialProp.value) return
    const cfgItem = formConfig.value.find(i => i.prop === currentMaterialProp.value)
    if (cfgItem && cfgItem.type === 'signlocalImageMaterial') {
        formData.value[currentMaterialProp.value].materials = materials.slice(0, 1)
        materialSelectorVisible.value = false
        return
    }

    // 根据不同的素材选择类型处理选择结果
    if (formData.value[currentMaterialProp.value] &&
        formData.value[currentMaterialProp.value].type === 'material') {
        // 互斥选择类型的素材选择
        if (isAddingMore.value) {
            // 添加更多素材
            formData.value[currentMaterialProp.value].materials = [
                ...formData.value[currentMaterialProp.value].materials,
                ...materials
            ]
        } else {
            // 重新选择素材
            formData.value[currentMaterialProp.value].materials = materials
        }
    } else if (Array.isArray(formData.value[currentMaterialProp.value])) {
        // 多段落类型的素材选择
        if (isAddingMore.value) {
            // 添加更多素材
            formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials = [
                ...formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials,
                ...materials
            ]
        } else {
            // 重新选择素材
            formData.value[currentMaterialProp.value][currentParagraphIndex.value].materials = materials
        }
    } else {
        // 单段落或音频组类型的素材选择
        if (isAddingMore.value) {
            // 添加更多素材
            formData.value[currentMaterialProp.value].materials = [
                ...formData.value[currentMaterialProp.value].materials,
                ...materials
            ]
        } else {
            // 重新选择素材
            formData.value[currentMaterialProp.value].materials = materials
        }
    }

    // 关闭素材选择器
    materialSelectorVisible.value = false
}

// 处理素材选择取消
const handleMaterialCancel = () => {
    materialSelectorVisible.value = false
}

// 文案预设选择器相关
const textPresetSelectorVisible = ref(false)
const currentTextContentProp = ref('')
const selectedTextPreset = ref(null)


// 打开文案预设选择器对话框
const openTextPresetSelector = (prop) => {
    currentTextContentProp.value = prop
    selectedTextPreset.value = formData.value[prop].preset || null
    textPresetSelectorVisible.value = true
}

// 选择文案预设
const selectTextPreset = (preset) => {
    selectedTextPreset.value = preset
}

// 确认文案预设选择
const confirmTextPresetSelection = () => {
    if (currentTextContentProp.value && selectedTextPreset.value) {
        formData.value[currentTextContentProp.value].preset = selectedTextPreset.value
    }
    textPresetSelectorVisible.value = false
}

// 清除文案预设
const clearTextPreset = (prop) => {
    if (formData.value[prop]) {
        formData.value[prop].preset = null
    }
}

// 处理文案内容类型变更
const handleTextContentTypeChange = (prop) => {
    if (formData.value[prop].type === 'preset') {
        // 切换到预设文案，初始化预设文案相关属性
        if (!formData.value[prop].preset) {
            formData.value[prop].preset = null;
        }
        if (!formData.value[prop].presetIds) {
            formData.value[prop].presetIds = [];
        }
    } else if (formData.value[prop].type === 'custom') {
        // 切换到自定义文案，初始化自定义文案
        if (!formData.value[prop].custom) {
            formData.value[prop].custom = '';
        }
    }
}



</script>

<style scoped>
/* 对话框样式 */
:deep(.el-dialog__header) {
    border-bottom: 1px solid #ebeef5;
    padding-bottom: 15px;
}

:deep(.el-dialog__body) {
    padding-top: 20px;
}

/* 新增的模板对话框布局样式 */
.template-dialog-content {
    display: flex;
    gap: 20px;
    height: 100%;
}

.template-video-container {
    flex: 0 0 45%;
    max-height: 70vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #000;
    border-radius: 4px;
    overflow: hidden;
}

.template-video {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

/* 竖屏视频样式 */
.vertical-video {
    flex: 0 0 30%;
}

.vertical-video .template-video {
    height: 100%;
    width: auto;
}

.template-config-container {
    flex: 1;
    overflow-y: auto;
    max-height: 70vh;
}

.full-width {
    flex: 0 0 100%;
}



/* 步骤条样式 */
:deep(.el-steps) {
    margin-bottom: 25px;
}

:deep(.el-step__title.is-process) {
    color: #409eff;
    font-weight: bold;
}

:deep(.el-step__title.is-success) {
    color: #67c23a;
}

/* 表单项样式 */
.el-form-item {
    margin-bottom: 22px;
}

/* 文案选择器样式 */
.text-selector-container {
    width: 100%;
}

.text-templates {
    max-height: 400px;
    overflow-y: auto;
    padding: 10px;
}

.text-template-item {
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.3s;
}

.text-template-item:hover {
    background-color: #f5f7fa;
    border-color: #c6e2ff;
}

.text-template-item h4 {
    margin: 0 0 8px 0;
    color: #303133;
}

.text-template-item p {
    margin: 0;
    color: #606266;
    font-size: 14px;
    line-height: 1.5;
}

/* 互斥选择样式 */
.mutually-exclusive-container {
    width: 100%;
}

.material-container,
.tag-container {
    margin-top: 15px;
    padding: 15px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
}

.selected-materials {
    margin-top: 10px;
}

.selected-materials h4 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 14px;
}

.material-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 10px;
    border-bottom: 1px solid #ebeef5;
}

.material-item:last-child {
    border-bottom: none;
}

.material-info-simple {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
}

.material-name {
    font-size: 14px;
    color: #303133;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.material-time {
    font-size: 12px;
    color: #909399;
}

.material-actions {
    display: flex;
    justify-content: flex-start;
    gap: 10px;
    margin-top: 15px;
}

/* 段落样式 */
.paragraphs-container,
.single-paragraph-container,
.audio-group-container {
    width: 100%;
}

.paragraph-item {
    margin-bottom: 20px;
    padding: 15px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
}

.paragraph-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.paragraph-header h4 {
    margin: 0;
    color: #303133;
    font-size: 16px;
}

.paragraph-materials {
    margin-top: 10px;
}

.add-paragraph-btn {
    margin-top: 15px;
    text-align: center;
}

/* 素材选择空状态样式 */
.select_sing_material_empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100px;
    background-color: #f5f7fa;
    border: 1px dashed #dcdfe6;
    border-radius: 4px;
    color: #909399;
    cursor: pointer;
    transition: all 0.3s;
}

.select_sing_material_empty:hover {
    color: #409eff;
    border-color: #c6e2ff;
}

.select_sing_material_empty .el-icon {
    margin-right: 8px;
    font-size: 20px;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
    :deep(.el-dialog) {
        width: 95% !important;
        margin: 10px auto !important;
    }

    .el-form-item {
        margin-bottom: 15px;
    }

    :deep(.el-form-item__label) {
        width: 90px !important;
    }

    :deep(.el-form-item__content) {
        margin-left: 90px !important;
    }

    .material-actions {
        flex-wrap: wrap;
    }
}

/* 互斥开关容器样式 */
.exclusive-switch-container {
    width: 100%;
}

.exclusive-switch-content {
    background-color: #f5f7fa;
    border-radius: 4px;
    padding: 15px;
    margin-top: 10px;
}

.exclusive-field-item {
    margin-bottom: 15px;
}

.exclusive-field-item:last-child {
    margin-bottom: 0;
}

.exclusive-field-label {
    font-size: 14px;
    color: #606266;
    margin-bottom: 5px;
}

/* 颜色选择器样式 */
.color-select-container {
    width: 100%;
}

/* 预设文案下拉框样式 */
.preset-select-container {
    width: 100%;
}

.preset-option-content {
    display: flex;
    flex-direction: column;
    padding: 5px 0;
}

.preset-option-title {
    font-weight: bold;
    margin-bottom: 4px;
}

:deep() .el-step.is-simple:not(:last-of-type) .el-step__title {
    max-width: 63%;
}

:deep() .el-form-item__label {
    padding-right: 20px;
}

.preset-option-preview {
    font-size: 12px;
    color: #909399;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 300px;
}
</style>