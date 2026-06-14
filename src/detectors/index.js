import keywordDetector from './keywordDetector.js'
import frequencyDetector from './frequencyDetector.js'
import loveLetterDetector from './loveLetterDetector.js'
import quarrelDetector from './quarrelDetector.js'
import cuteDetector from './cuteDetector.js'
import {
  matchMessageHighlights,
  resolveTagTypeFromString,
  getTagDef,
} from './tagRegistry.js'

const detectors = [
  keywordDetector,
  frequencyDetector,
  loveLetterDetector,
  quarrelDetector,
  cuteDetector
]

function normalizeTag(tag) {
  if (typeof tag === 'string') {
    const type = resolveTagTypeFromString(tag)
    if (type) {
      const def = getTagDef(type)
      return { type, text: tag, count: 0, category: def.category }
    }
    return { type: 'unknown', text: tag, count: 0, category: 'other' }
  }
  if (tag && typeof tag === 'object' && tag.type && tag.text) {
    if (!tag.category) {
      tag.category = getTagDef(tag.type).category
    }
    return tag
  }
  return { type: 'unknown', text: String(tag), count: 0, category: 'other' }
}

export function registerDetector(detector) {
  if (detector && typeof detector.name && typeof detector.detect === 'function') {
    detectors.push(detector)
    return true
  }
  return false
}

export function unregisterDetector(detectorName) {
  const idx = detectors.findIndex(d => d.name === detectorName)
  if (idx !== -1) {
    detectors.splice(idx, 1)
    return true
  }
  return false
}

export function getDetectors() {
  return [...detectors]
}

export function runAllDetectors(conversations) {
  const results = []

  for (const conv of conversations) {
    const convResult = {
      conversation: conv,
      scores: {},
      tags: [],
      totalScore: 0
    }

    for (const detector of detectors) {
      try {
        const result = detector.detect(conv)
        if (result) {
          convResult.scores[detector.name] = result.score || 0
          if (result.tags && result.tags.length > 0) {
            convResult.tags.push(...result.tags.map(normalizeTag))
          }
        }
      } catch (e) {
        console.error(`Detector ${detector.name} error:`, e)
      }
    }

    convResult.totalScore = Object.values(convResult.scores).reduce((a, b) => a + b, 0)
    convResult.tags = convResult.tags.flat()

    if (convResult.tags.length > 0 || convResult.totalScore > 0) {
      results.push(convResult)
    }
  }

  results.sort((a, b) => b.totalScore - a.totalScore)

  return results
}

export function analyzeMessageRelationships(conversation) {
  const messages = conversation.messages
  const relationships = []

  for (let i = 1; i < messages.length; i++) {
    const current = messages[i]
    const prev = messages[i - 1]

    const timeDiff = current.date - prev.date
    const isReply = timeDiff < 3600000

    relationships.push({
      from: prev.id,
      to: current.id,
      fromIndex: i - 1,
      toIndex: i,
      timeDiff,
      isReply,
      direction: current.isSent !== prev.isSent ? 'alternate' : 'same',
      type: isReply ? 'reply' : (timeDiff < 86400000 ? 'thread' : 'distant')
    })
  }

  return relationships
}

export function findLoveLetters(conversations) {
  const results = runAllDetectors(conversations)

  return results
    .filter(r => r.totalScore > 0)
    .map(r => {
      const highlightedMessages = highlightMessages(r.conversation, r.scores)
      return {
        ...r,
        highlightedMessages,
        loveScore: r.scores.loveLetter || 0,
        relationships: analyzeMessageRelationships(r.conversation)
      }
    })
    .sort((a, b) => b.loveScore - a.loveScore)
}

function highlightMessages(conversation, scores) {
  return conversation.messages.map(msg => {
    msg.highlights = matchMessageHighlights(msg.body)
    return msg
  })
}

export default detectors

export {
  keywordDetector,
  frequencyDetector,
  loveLetterDetector,
  quarrelDetector,
  cuteDetector
}
