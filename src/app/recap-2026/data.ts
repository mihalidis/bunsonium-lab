// Every number on the recap page lives here. Snapshot taken on 16 December 2026.

/** A softened PICO-8 palette, keyed by the single letters the sprites are drawn with. */
export const PALETTE: Record<string, string> = {
  k: '#1b1a36', n: '#2b2a5a', u: '#7a3d7a', g: '#4c8a6c',
  b: '#a65c40', d: '#4d4870', l: '#cfcbe6', w: '#fff1e8',
  r: '#f0607c', o: '#ffb05c', y: '#ffd866', m: '#7ed99a',
  s: '#7fbcff', a: '#a092c8', p: '#ff9ec2', e: '#ffd9bd',
  /* Extra shades for the title-screen sprites. */
  j: '#52295a', t: '#2a2438', c: '#f6c1cf',
}

/* ── Sprites: one string per row, one letter per pixel, '.' is empty ── */

export const HERO = [
  '....bbbbbb....', '...bbbbbbbb...', '..bbbbbbbbbb..', '..bbbbeeeebb..', '..bbeeeeeebb..',
  '..bbekeekebb..', '..bbeeeeeebb..', '..bbbeppebbb..', '..bbb.ee.bbb..', '..bjuuwwuujb..',
  '..bjuuwwuujb..', '..bjuuwwuujb..', '...juuwwuuj...', '...euuuuuue...', '....ssssss....',
  '....ssssss....', '....ss..ss....', '....ss..ss....', '....ss..ss....', '...kkk..kkk...',
]

/** Side view, facing right. 't' tyre, 'l' rim and engine, 'w' exhaust. */
export const MOTO = [
  '................kkk...........', '..................dd..........', '...................ldyy.......',
  '...........rrrrrr...lyy.......', '....kkkkkkkrppprrrr.l.........', '..rrkkkkkkkrrrrrrrr..l........',
  '.rrrrrrrr.ddddddddd..lrrrrrr..', '.r.........lllllll....l.......', '...ttttt...ldldldl....ltttt...',
  '..ttttttt..lllllll...ttltttt..', '.tttlllttt.ldldldl..tttlllttt.', '.ttlldlltt..ddddd...ttlldlltt.',
  '.ttldddltt..ddddd...ttldddltt.', '.ttlwwwwwwwwwwww....ttlldlltt.', '.tttlllttt..........tttlllttt.',
  '..ttttttt............ttttttt..', '...ttttt..............ttttt...',
]

/** The hero riding MOTO; the bike sits seven rows down. */
export const RIDER = [
  '.........bbbbb................', '........bbbbbb................', '........bbbeke................',
  '......bbbbbeee................', '....bbbbbb.ee.................', '.....bbbb.uuuu................',
  '..........uuuuuu..............', '..........uuu.uuekk...........', '.........juuu.....dd..........',
  '.........juuu......ldyy.......', '.........juuurrrr...lyy.......', '....kkkkkksssssrrrr.l.........',
  '..rrkkkkkkkrrsssrrr..l........', '.rrrrrrrr.ddddssddd..lrrrrrr..', '.r.........lllssll....l.......',
  '...ttttt...ldlkkkl....ltttt...', '..ttttttt..lllllll...ttltttt..', '.tttlllttt.ldldldl..tttlllttt.',
  '.ttlldlltt..ddddd...ttlldlltt.', '.ttldddltt..ddddd...ttldddltt.', '.ttlwwwwwwwwwwww....ttlldlltt.',
  '.tttlllttt..........tttlllttt.', '..ttttttt............ttttttt..', '...ttttt..............ttttt...',
]

export const CLOUD = [
  '....cccc........', '..cccccccc.ccc..', '.cccccccccccccc.', 'cccccccccccccccc',
]

export const PAL = [
  '...oooo...', '..oooooo..', '.oooooooo.', '.ookookoo.', '.oooooooo.',
  '.oooeeooo.', '..oooooo..', '.o.oooo.o.', '.o.o..o.o.', '..........',
]

export const BOSS = [
  '...r......r.....', '..rr......rr....', '..rrrrrrrrrr....', '.rrrrrrrrrrrr...',
  '.rrwkrrrrwkrr...', '.rrkkrrrrkkrr...', '.rrrrrrrrrrrr...', '.rrwrwrwrwrrr...',
  '.rrrrrrrrrrrr...', '..rrrrrrrrrr....', '..rr.rr.rr.rr...', '.rr..rr.rr..rr..',
  '................', '................',
]

/** 's' pixels take the item's own colour. */
export const SWORD = ['....w', '...ws', '..ws.', '.ys..', 'oy...']
export const ORB = ['.lll.', 'lsssl', 'lsssl', 'lsssl', '.lll.']

/* ── Level 1: commits per day, 1 January onwards ── */

export const DAILY_COMMITS = [0,0,0,0,2,1,2,7,1,0,0,3,4,2,2,4,0,0,3,4,4,6,2,0,0,0,2,2,2,0,0,0,0,2,0,3,0,0,0,1,6,1,1,1,0,0,4,3,2,5,0,0,0,4,6,3,1,2,0,0,3,3,4,3,2,0,0,0,4,1,0,4,0,0,2,5,5,2,7,0,1,6,3,3,9,3,0,0,3,6,2,1,3,2,1,5,5,4,3,4,0,1,6,4,2,5,5,0,0,6,12,7,0,0,0,0,0,4,6,9,1,0,0,10,5,3,3,7,0,0,2,2,2,8,8,0,0,3,0,20,7,2,0,0,0,0,0,0,0,0,0,8,5,4,3,5,0,0,0,0,1,0,0,0,0,6,4,5,6,3,0,0,6,3,3,2,5,0,0,8,8,6,5,7,0,0,3,6,4,5,2,0,0,4,17,0,4,11,0,0,3,8,6,3,5,0,0,3,5,11,13,13,0,0,4,3,4,2,12,3,0,0,0,0,0,0,0,0,9,19,25,23,8,0,6,11,7,30,30,35,14,0,14,12,14,12,25,0,0,11,12,18,5,6,0,0,8,11,18,12,5,0,0,11,12,13,8,1,0,0,2,10,10,9,4,1,0,10,12,4,25,27,0,0,25,13,15,10,5,0,0,17,1,7,8,0,0,0,0,2,3,0,0,0,0,9,5,9,6,11,0,0,3,11,6,8,4,0,0,5,6,2,8,10,0,0,8,6,9,3,4,0,0,8,11,18,9,5,0,0,5,9,7,9,8,0,0,2,12,7]

/** The busiest day; the chart and the boss fight both scale to it. */
export const PEAK_DAY = 35

/* ── Level 2: commits per month ── */

export const MONTHS: [label: string, commits: number][] = [
  ['OCA', 53], ['ŞUB', 45], ['MAR', 79], ['NİS', 97], ['MAY', 83], ['HAZ', 85],
  ['TEM', 144], ['AĞU', 259], ['EYL', 236], ['EKİ', 198], ['KAS', 141], ['ARA', 102],
]

/* ── Level 4: commits per hour of day, 00 to 23 ── */

export const HOURLY_COMMITS = [21,3,4,1,0,2,1,4,27,83,89,119,127,137,175,160,166,154,104,37,25,20,33,30]
export const PEAK_HOUR = 14

/* ── Level 5: files changed per language, commits per type ── */

export const WEAPONS: [name: string, files: number, color: string][] = [
  ['Vue', 2815, '#7ed99a'], ['TSX', 2079, '#7fbcff'], ['TS', 1409, '#7fbcff'],
  ['JS', 823, '#ffd866'], ['CSS/SCSS', 820, '#ff9ec2'], ['PHP', 514, '#a092c8'],
  ['Twig', 246, '#a65c40'],
]

export const POTIONS: [type: string, commits: number, color: string][] = [
  ['feat', 553, '#7ed99a'], ['fix', 333, '#f0607c'], ['chore', 59, '#cfcbe6'],
  ['refactor', 32, '#7fbcff'], ['docs', 14, '#ffd866'], ['perf', 13, '#ffb05c'],
]

/* ── Level 6: Jira issues closed per month ── */

export const JIRA_CLOSED = [5, 17, 12, 12, 12, 14, 19, 4, 4, 11, 10, 19]

/* ── Bonus level: pull requests opened per month ── */

export const PULL_REQUESTS = [31, 35, 29, 39, 19, 19, 26, 6, 1, 2, 2, 0]

/* ── Level 7: commits per repository ── */

export const GUILDS: [repo: string, commits: number, color: string][] = [
  ['Kommunity', 423, '#ffb05c'], ['Karaca Web', 375, '#f0607c'],
  ['E-commerce', 276, '#7fbcff'], ['Karaca UI', 187, '#ff9ec2'],
  ['Organizer', 74, '#7ed99a'], ['Mailfellow', 71, '#ffd866'],
]

export const SIDE_QUESTS: [repo: string, commits: number][] = [
  ['Deckforge', 24], ['DynamiQR', 19], ['Bunsonium Lab', 18], ['UYAP PTT', 15],
  ['InventQRy', 13], ['Pixeltape', 7], ['GhostyRaffle', 6], ['Mailfellow Web', 5],
  ['Piksel Pak', 4], ['Figma Teması', 2], ['Landing', 2], ['Happy Little Ipsum', 1],
]

/* ── Level 8: commits made with Claude, per month ── */

export const CLAUDE_COMMITS = [0, 0, 0, 0, 2, 0, 11, 115, 222, 151, 81, 61]

/**
 * January to July, estimated: those months were worked on another computer, so
 * its Claude logs are not available. Deliberately generous: about 80% of each
 * month's commit count, above the 67% share recorded from August to December
 * (630 of 936 commits). The chart shows these in place of the first seven recorded values.
 */
export const CLAUDE_ESTIMATED = [42, 36, 63, 78, 66, 68, 115]

/* ── Level 9: the last 30 days of Claude Code logs ── */

export const TOOLS: [name: string, calls: number][] = [
  ['Bash', 8631], ['Read', 1231], ['Edit', 956], ['Figma MCP', 359], ['Write', 293], ['ToolSearch', 119],
]

export const MODELS: [name: string, percent: number, color: string][] = [
  ['Opus 5.5', 87.6, '#ff9ec2'], ['Fable 5.1', 7.5, '#7fbcff'], ['Fable 5.2', 4.9, '#7ed99a'],
]

/* ── Level 10: character sheet ── */

export const ATTRIBUTES: [name: string, score: number, color: string, label: string][] = [
  ['STR', 88, '#f0607c', '1.522'], ['INT', 84, '#7fbcff', '%67'], ['DEX', 70, '#7ed99a', '333'],
  ['WIS', 75, '#ffd866', '139'], ['CHA', 60, '#ff9ec2', '19'],
]
