/**
 * Form 组件「实现原理」页展示的关键代码片段。
 * 与 src/components/form/{form.tsx,form-item.tsx,utils.ts} 保持一致。
 */

/** ① 收集字段：provide / inject + 注册表 */
export const codeRegistry = `/* Form 提供上下文，FormItem 注入后把自己「登记」进去 */
provide(formContextKey, {
  model: props.model,
  rules: props.rules,
  labelWidth: props.labelWidth,
  disabled: props.disabled,
  registerField: (field) => fields.push(field),
  unregisterField: (field) => {
    const i = fields.indexOf(field)
    if (i > -1) fields.splice(i, 1)     // 卸载时必须摘掉，否则会校验已销毁的字段
  },
  emitValidate: (prop, isValid, message) => emit('validate', prop, isValid, message),
})

/* FormItem 侧 */
onMounted(() => {
  initialValue.value = getPropValue(form.model, props.prop)   // 记下初始值
  form.registerField({ prop: props.prop, validate, clearValidate, resetField })
})
onBeforeUnmount(() => form?.unregisterField({ ... }))

/**
 * 为什么用「注册表」而不是 Form 遍历子组件？
 * 1. FormItem 可能被 Grid / Collapse / Drawer 隔开，拿不到直接子节点；
 * 2. 校验顺序与渲染顺序解耦，可以按 prop 精确校验；
 * 3. 卸载即注销，避免对已销毁字段做校验。
 */`

/** ② 点路径：支持 profile.age 这种嵌套字段 */
export const codePath = `/** 按点路径取值 */
export function getPropValue(model, prop) {
  return prop.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), model)
}

/** 按点路径写值：中间节点不存在时自动创建对象 */
export function setPropValue(model, prop, value) {
  const keys = prop.split('.')
  const last = keys.pop()
  let acc = model
  for (const key of keys) {
    if (acc[key] == null || typeof acc[key] !== 'object') acc[key] = {}
    acc = acc[key]
  }
  acc[last] = value
}

/* 这样 resetFields() 才能把 profile.age 还原，
   而不是把整个 profile 对象替换掉 */`

/** ③ 规则合并 + async-validator 单字段校验 */
export const codeRules = `const mergedRules = computed(() => {
  if (!form || !props.prop) return []
  const own = normalizeRules(props.rules)              // items 上写的
  const fromForm = normalizeRules(form.rules[props.prop]) // Form 统一配置的
  /* item 级在前：配合 firstFields，错误提示优先用更具体的那条 */
  return [...own, ...fromForm]
})

export function runRules(field, rules, value) {
  // 只为「当前字段」建 schema，而不是整表
  const schema = new Schema({ [field]: rules })
  return schema
    .validate({ [field]: value }, { firstFields: true })  // 只取第一条错误
    .catch((e) => { throw e })
}`

/** ④ 值变化即校验：但要跳过「初始赋值」和「reset」 */
export const codeWatch = `watch(
  () => getPropValue(form.model, props.prop),
  (val, oldVal) => {
    /* 两个跳过条件缺一不可：
     *  val === initialValue  → resetFields 写回初始值时不校验（否则 reset 完一片红）
     *  oldVal === undefined  → 首次赋值（回填数据）时不校验
     */
    if (val === initialValue.value || oldVal === undefined) return
    validate().catch(() => {})
  }
)`

/** ⑤ 校验结果落地：message 为空才算通过 */
export const codeValidate = `const validate = async () => {
  if (!form || !props.prop || !mergedRules.value.length) return true
  const value = getPropValue(form.model, props.prop)
  validating.value = true
  try {
    await runRules(props.prop, mergedRules.value, value)
    validateMessage.value = ''
    form.emitValidate(props.prop, true, '')
    return true
  } catch (e) {
    /* async-validator 抛的是 { errors: [...], fields: {...} } 结构 */
    const message = e?.errors?.[0]?.message ?? '校验未通过'
    validateMessage.value = message
    form.emitValidate(props.prop, false, message)
    throw e
  } finally {
    validating.value = false
  }
}

/* Form.validate() 的 Promise / callback 双风格：
   逐个 await 每个字段，收集失败项，全部通过才 resolve */`

/** ⑥ 必填星号与错误展示的优先级 */
export const codeLabel = `const isRequired = computed(
  () => props.required || mergedRules.value.some((r) => !!r.required)
)

/* 星号位置跟着 labelPosition 走：right 布局放文字后面，其它布局放前面 */
{isRequired.value && position !== 'right' && <span class="asterisk--before">*</span>}
{slots.label?.() ?? props.label}
{isRequired.value && position === 'right' && <span class="asterisk--after">*</span>}

/* 错误信息优先级：手动 error > 自动校验结果；showMessage 可整体关掉 */
const showError =
  (props.showMessage && form?.showMessage !== false && validateMessage.value) || props.error`
