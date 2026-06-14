import { createTag } from './tagRegistry.js'

const frequencyDetector = {
  name: 'frequency',
  label: '发送频率检测',
  description: '通过消息发送频率和时间间隔分析亲密程度',

  detect(conversation) {
    const messages = conversation.messages
    if (messages.length < 3) {
      return { score: 0, tags: [] }
    }

    let score = 0
    const tagCounts = { freq: 0, quick: 0, latenight: 0, morning: 0 }

    const totalDays = Math.max(1, (conversation.endTime - conversation.startTime) / 86400000)
    const msgPerDay = messages.length / totalDays
    const freqCount = Math.round(msgPerDay * 10) / 10

    if (msgPerDay >= 10) score += 30
    else if (msgPerDay >= 5) score += 20
    else if (msgPerDay >= 2) score += 10
    else if (msgPerDay >= 1) score += 5

    if (msgPerDay >= 5) tagCounts.freq = freqCount

    let quickReplies = 0
    let lateNightMsgs = 0
    let morningMsgs = 0
    const dailyPeakDays = new Set()

    for (let i = 1; i < messages.length; i++) {
      const diff = messages[i].date - messages[i - 1].date
      if (diff < 300000) quickReplies++

      const hour = new Date(messages[i].date).getHours()
      if (hour >= 22 || hour < 2) lateNightMsgs++
      if (hour >= 6 && hour < 9) morningMsgs++

      const day = new Date(messages[i].date).toDateString()
      dailyPeakDays.add(day)
    }

    if (quickReplies > messages.length * 0.3) score += 15
    if (lateNightMsgs > 5) score += 10
    if (morningMsgs > 3) score += 8

    const activeDays = dailyPeakDays.size
    if (activeDays >= 7) score += 15
    else if (activeDays >= 3) score += 8

    if (quickReplies > 5) tagCounts.quick = quickReplies
    if (lateNightMsgs > 3) tagCounts.latenight = lateNightMsgs
    if (morningMsgs > 2) tagCounts.morning = morningMsgs

    const tags = Object.entries(tagCounts)
      .filter(([, count]) => count > 0)
      .map(([tagType, count]) => {
        const tag = createTag(tagType, count)
        if (tagType === 'freq') {
          tag.text = `高频互动 ×${count}/天`
        } else if (tagType === 'quick') {
          tag.text = `秒回 ×${count}次`
        } else if (tagType === 'latenight') {
          tag.text = `深夜聊天 ×${count}次`
        } else if (tagType === 'morning') {
          tag.text = `早安问候 ×${count}次`
        }
        return tag
      })

    return { score, tags }
  }
}

export default frequencyDetector
