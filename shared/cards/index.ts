import type { Card } from '../types'
import { deepTalk } from './deepTalk'
import { mindReader } from './mindReader'
import { perspective } from './perspective'
import { emotionalCheck } from './emotionalCheck'
import { loveChallenge } from './loveChallenge'
import { wildCard } from './wildCard'
import { EXTRA } from './extra'
import { EXTRA2 } from './extra2'

export const CATALOG: Card[] = [...deepTalk, ...mindReader, ...perspective, ...emotionalCheck, ...loveChallenge, ...wildCard, ...EXTRA, ...EXTRA2]
