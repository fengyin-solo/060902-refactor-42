import { createTag } from './tagRegistry.js'

const LOVE_KEYWORDS = [
  { pattern: /想你|想念|好想你|miss you/gi, score: 15, tagType: 'miss' },
  { pattern: /晚安|好梦|good night/gi, score: 10, tagType: 'night' },
  { pattern: /对不起|抱歉|sorry/gi, score: 12, tagType: 'sorry' },
  { pattern: /我爱你|love you|喜欢你|爱你/gi, score: 20, tagType: 'love' },
  { pattern: /抱抱|亲亲|么么哒|mua/gi, score: 10, tagType: 'affection' },
  { pattern: /亲爱的|宝贝|宝宝|亲爱的/gi, score: 8, tagType: 'dear' },
  { pattern: /心疼|担心|挂念/gi, score: 8, tagType: 'care' },
]

const keywordDetector = {
  name: 'keyword',
  label: '关键词检测',
  description: '通过关键词检测情感倾向',

  detect(conversation) {
    let totalScore = 0
    const keywordHits = {}

    for (const msg of conversation.messages) {
      if (!msg.body) continue

      for (const kw of LOVE_KEYWORDS) {
        const matches = msg.body.match(kw.pattern)
        if (matches) {
          const count = matches.length
          totalScore += kw.score * count
          if (!keywordHits[kw.tagType]) {
            keywordHits[kw.tagType] = 0
          }
          keywordHits[kw.tagType] += count
        }
      }
    }

    const tags = Object.entries(keywordHits)
      .filter(([, count]) => count > 0)
      .map(([tagType, count]) => createTag(tagType, count))

    return {
      score: totalScore,
      tags
    }
  }
}

export default keywordDetector
export { LOVE_KEYWORDS }
