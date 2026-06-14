const TAG_DEFINITIONS = {
  miss:       { label: '思念',   category: 'love',    cssClass: 'tag-miss',    patterns: [/想你|想念|好想你|miss you/i] },
  night:      { label: '晚安',   category: 'love',    cssClass: 'tag-night',   patterns: [/晚安|好梦|good night/i] },
  sorry:      { label: '道歉',   category: 'love',    cssClass: 'tag-sorry',   patterns: [/对不起|抱歉|sorry/i] },
  love:       { label: '爱意',   category: 'love',    cssClass: 'tag-love',    patterns: [/我爱你|love you|喜欢你|爱你/i] },
  affection:  { label: '亲密',   category: 'love',    cssClass: 'tag-love',    patterns: [/抱抱|亲亲|么么哒|mua/i] },
  dear:       { label: '亲昵',   category: 'love',    cssClass: 'tag-love',    patterns: [/亲爱的|宝贝|宝宝/i] },
  care:       { label: '关心',   category: 'love',    cssClass: 'tag-love',    patterns: [/心疼|担心|挂念/i] },

  freq:       { label: '高频互动', category: 'freq',  cssClass: 'tag-freq',    patterns: [] },
  quick:      { label: '秒回',     category: 'freq',  cssClass: 'tag-freq',    patterns: [] },
  latenight:  { label: '深夜聊天', category: 'freq',  cssClass: 'tag-freq',    patterns: [] },
  morning:    { label: '早安问候', category: 'freq',  cssClass: 'tag-freq',    patterns: [] },
  interact:   { label: '双向奔赴', category: 'love',  cssClass: 'tag-love',    patterns: [] },

  quarrel_sulk:    { label: '赌气',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/哼|讨厌|不理你|绝交|分手|再也不/] },
  quarrel_blame:   { label: '指责',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/你能不能|你总是|你怎么|凭什么/] },
  quarrel_cold:    { label: '冷淡',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/随便你|无所谓|关你屁事|不关你事/] },
  quarrel_tease:   { label: '嗔怪',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/笨蛋|蠢|傻|笨/] },
  quarrel_admit:   { label: '认错',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/我错了|对不起|我错了还不行/] },
  quarrel_soothe:  { label: '哄人',   category: 'quarrel', cssClass: 'tag-quarrel', patterns: [/原谅|别生气|消消气/] },
  quarrel_swing:   { label: '情绪波动', category: 'quarrel', cssClass: 'tag-quarrel', patterns: [] },
  quarrel_lovers:  { label: '欢喜冤家', category: 'quarrel', cssClass: 'tag-quarrel', patterns: [] },

  cute_stack:     { label: '叠字撒娇', category: 'cute',  cssClass: 'tag-cute', patterns: [/嘤嘤嘤|呜呜呜|哇哇哇|啊啊啊/] },
  cute_tone:      { label: '语气词',   category: 'cute',  cssClass: 'tag-cute', patterns: [/嘛|啦|呢|哟|好不好嘛/] },
  cute_emoji:     { label: '撒娇表情', category: 'cute',  cssClass: 'tag-cute', patterns: [/🥺|😢|😭|😘|😚|😗|😙|🥰|😍/] },
  cute_self:      { label: '自称卖萌', category: 'cute',  cssClass: 'tag-cute', patterns: [/人家|伦家|宝宝|宝贝/] },
  cute_willful:   { label: '小任性',   category: 'cute',  cssClass: 'tag-cute', patterns: [/不要嘛|不嘛|就要|就要嘛/] },
  cute_comfort:   { label: '求安慰',   category: 'cute',  cssClass: 'tag-cute', patterns: [/抱抱|亲亲|举高高|摸摸头/] },
  cute_pleading:  { label: '软磨硬泡', category: 'cute',  cssClass: 'tag-cute', patterns: [/错了嘛|原谅我嘛|好不好/] },
  cute_addict:    { label: '撒娇狂魔', category: 'cute',  cssClass: 'tag-cute', patterns: [] },
}

const DISPLAY_MODES = [
  { value: 'all',     label: '全部' },
  { value: 'love',    label: '💖 情书模式' },
  { value: 'quarrel', label: '🔥 争吵模式' },
  { value: 'cute',    label: '🥺 撒娇模式' },
]

function getTagDef(type) {
  return TAG_DEFINITIONS[type] || { label: type, category: 'other', cssClass: 'tag' }
}

function getTagCssClass(type) {
  return getTagDef(type).cssClass
}

function getTagLabel(type) {
  return getTagDef(type).label
}

function getTagCategory(type) {
  return getTagDef(type).category
}

function createTag(type, count) {
  const def = getTagDef(type)
  const text = count && count > 1 ? `${def.label} ×${count}` : def.label
  return { type, text, count: count || 0, category: def.category }
}

function matchMessageHighlights(msgBody) {
  const highlights = []
  if (!msgBody) return highlights
  for (const [type, def] of Object.entries(TAG_DEFINITIONS)) {
    if (def.patterns && def.patterns.length > 0) {
      for (const pattern of def.patterns) {
        if (pattern.test(msgBody)) {
          highlights.push({ type, text: def.label })
          break
        }
      }
    }
  }
  return highlights
}

function tagsHaveCategory(tags, category) {
  return tags.some(tag => {
    const tagType = typeof tag === 'string' ? resolveTagTypeFromString(tag) : tag.type
    return getTagCategory(tagType) === category
  })
}

function resolveTagTypeFromString(tagStr) {
  const label = tagStr.split('×')[0].trim()
  for (const [type, def] of Object.entries(TAG_DEFINITIONS)) {
    if (def.label === label) return type
  }
  return null
}

function getDisplayModes() {
  return [...DISPLAY_MODES]
}

function registerTag(type, definition) {
  if (!TAG_DEFINITIONS[type]) {
    TAG_DEFINITIONS[type] = {
      label: definition.label || type,
      category: definition.category || 'other',
      cssClass: definition.cssClass || 'tag',
      patterns: definition.patterns || []
    }
    return true
  }
  return false
}

function registerDisplayMode(mode) {
  if (!DISPLAY_MODES.find(m => m.value === mode.value)) {
    DISPLAY_MODES.push(mode)
    return true
  }
  return false
}

export {
  TAG_DEFINITIONS,
  DISPLAY_MODES,
  getTagDef,
  getTagCssClass,
  getTagLabel,
  getTagCategory,
  createTag,
  matchMessageHighlights,
  tagsHaveCategory,
  resolveTagTypeFromString,
  getDisplayModes,
  registerTag,
  registerDisplayMode,
}
