import core from './coreLessons.json'
import { NEW1 } from './newLessons1.js'
import { NEW2 } from './newLessons2.js'
import { NEW3 } from './newLessons3.js'
import { NEW4 } from './newLessons4.js'

const coreTracks = {
  d1: ['linux', 'rhel'], d2: ['linux', 'rhel'], d3: ['rhel'], d4: ['rhel'],
  d5: ['security', 'rhel'], d6: ['rhel', 'security'], d7: ['rhel', 'security'],
  d8: ['rhel'], d9: ['security'], d10: ['security'], d11: ['security', 'rhel'],
}
const coreSorted = core.map((l) => ({ ...l, vtracks: coreTracks[l.id] || ['rhel'] }))

export const LESSONS = [...coreSorted, ...NEW1, ...NEW2, ...NEW3, ...NEW4]
export const TRACK_ORDER = [
  'Linux and RHEL core', 'Security and hack response', 'IBM Cloud VPC',
  'Nginx, SSL and DNS', 'Docker and applications', 'DevOps toolchain', 'Java and Spring', 'Incident and interview',
]
export const lessonById = (id) => LESSONS.find((l) => l.id === id)
export const lessonForDay = (day) => LESSONS.find((l) => (l.days || []).includes(day))
