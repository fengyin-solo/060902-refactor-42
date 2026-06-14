import { createTag } from './tagRegistry.js'

const loveLetterDetector = {
  name: 'loveLetter',
  label: '情书指数',
  description: '综合评估对话的情书程度',

  detect(conversation) {
    const messages = conversation.messages
    if (messages.length < 2) {
      return { score: 0, tags: [] }
    }

    let score = 0
    const tagCounts = { miss: 0, night: 0, sorry: 0, love: 0 }

    let backAndForth = 0
    for (let i = 1; i < messages.length; i++) {
      if (messages[i].isSent !== messages[i - 1].isSent) {
        backAndForth++
      }
    }

    const interactionRate = backAndForth / messages.length
    if (interactionRate >= 0.7) score += 25
    else if (interactionRate >= 0.5) score += 15
    else if (interactionRate >= 0.3) score += 5

    for (const msg of messages) {
      if (msg.body) {
        if (/想你|想念|好想你/.test(msg.body)) tagCounts.miss++
        if (/晚安/.test(msg.body)) tagCounts.night++
        if (/对不起|抱歉/.test(msg.body)) tagCounts.sorry++
        if (/我爱你|喜欢你|爱你/.test(msg.body)) tagCounts.love++
      }
    }

    if (tagCounts.miss >= 3) score += 20
    else if (tagCounts.miss >= 1) score += 10

    if (tagCounts.night >= 5) score += 15
    else if (tagCounts.night >= 2) score += 8

    if (tagCounts.sorry >= 2) score += 10
    else if (tagCounts.sorry >= 1) score += 5

    if (tagCounts.love >= 2) score += 30
    else if (tagCounts.love >= 1) score += 15

    const tags = Object.entries(tagCounts)
      .filter(([, count]) => count > 0)
      .map(([tagType, count]) => createTag(tagType, count))

    if (interactionRate >= 0.5) {
      tags.unshift(createTag('interact', 0))
    }

    return { score, tags }
  }
}

export default loveLetterDetector
