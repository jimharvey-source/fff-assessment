// =====================================================================
// lib/reading-notes.mjs  ·  fff
// The words that turn each habit's reading lines into a small gift: what
// the book gives you, and why each article is worth ten minutes. Keyed by
// subscale name (lib/items.json). The article titles, links and the
// "Also read" reasons stay in the advice bank; this file adds the rest.
// Each "why" is drawn from the article itself (checked 6 December 2026).
// =====================================================================

export const BOOK = {
  'Builds empathy for the audience': 'Chapter Two. Workbook Tool 1, Audience Analysis, gives you the questions to answer about the room before you prepare a word.',
  'Understands themselves as a speaker': 'Chapter Four, Section Two. Workbook Tool 11, The Feedback Request, shows you how to ask for feedback you can act on.',
  'Understands their subject': 'Chapter Two. Workbook Tool 12, The Knowledge Ladder, helps you pitch what you know at the level this audience needs.',
  'Defines the presentation objective': 'Chapter Three, including "Find your one sentence". Workbook Tool 2, Statement of Intent, helps you write what the audience should know, understand and do.',
  'Identifies the key points': 'Chapter Three. Workbook Tools 3 and 6, The Central Argument and the Clutter Audit, help you decide what stays and what goes.',
  'Organises content into a clear structure': 'Chapter Three, including "Signpost the route". Workbook Tools 4 and 8, The Three-Act Storyboard and Prologue and Epilogue, give you the shape to build on.',
  'Tests and refines the draft': 'Chapter Three. Workbook Tool 14, Test the Draft, shows you how to try your story on real listeners and change it. Workbook Tool 5, The Soundbite, helps you catch the words people use when they play it back.',
  'Creates effective support materials': 'Chapter Four, Section One. Workbook Tool 7, Visual Aid Review, helps you check that every slide earns its place.',
  'Uses interesting and powerful language': 'Chapter Four, Section One. Workbook Tool 5, The Soundbite, helps you find the line people will repeat.',
  'Engages the audience actively': 'Chapter Four, Section One. Workbook Tool 15, Questions by Design, helps you plan where the audience takes part. Workbook Tool 4, The Three-Act Storyboard, helps you shape a story that carries your point.',
  'Handles questions effectively': 'Chapter Five, Section Two: The Questions. Workbook Tool 13, The Question Planner, prepares you for the questions you expect and the one you dread.',
  'Rehearses to build confidence and fluency': 'Chapter Five, Section One, and "Plan the short version" in Chapter Three. Workbook Tools 8 and 9 help you rehearse the opening and close and fit your time slot.',
  'Uses voice with skill': 'Chapter Four, Section Two. Workbook Tool 16, The Energy Dial, helps you set your voice for the room and the moment.',
  'Uses body language with purpose': 'Chapter Four, Section Two. Workbook Tool 16, The Energy Dial, helps you match your movement and presence to the room and the moment.',
  'Manages psychological and emotional state': 'Chapter Four, Section Two. Workbook Tool 17, Get Over Yourself, helps you turn your attention from yourself to the audience.',
};

// The "Read online" article for each habit: who wrote it and why read it.
export const ONLINE = {
  'Builds empathy for the audience': { author: 'Jim Harvey', why: 'Why the status you give an audience decides how they hear you: start kind and gracious, and never talk down or up.' },
  'Understands themselves as a speaker': { author: 'Jim Harvey', why: 'Treat self-doubt as a signal to prepare properly, then put your attention on the audience instead of yourself.' },
  'Understands their subject': { author: 'Jim Harvey', why: 'How to move between the big idea and the concrete step, so people see the vision and know how to act on it.' },
  'Defines the presentation objective': { author: 'Jim Harvey', why: 'Write your point in one sentence before you build a slide, and lead with why it matters to the audience.' },
  'Identifies the key points': { author: 'Jim Harvey', why: 'Swap abstract language for examples, stories and metaphors your audience can picture and remember.' },
  'Organises content into a clear structure': { author: 'John Zimmer', why: 'Signpost the route early so the audience knows where you are going, then come back to your opening at the end.' },
  'Tests and refines the draft': { author: 'Jim Harvey', why: 'Ten last checks before the day, including finishing early to leave room for questions.' },
  'Creates effective support materials': { author: 'Jim Harvey', why: 'Six kinds of slide that earn their place, each carrying one idea that supports what you say.' },
  'Uses interesting and powerful language': { author: 'Jim Harvey and John Zimmer', why: 'A recorded masterclass on the rhetorical devices that make words memorable.' },
  'Engages the audience actively': { author: 'Jim Harvey', why: 'Give even a short story three acts, and end by showing why it matters to this audience.' },
  'Handles questions effectively': { author: 'Jim Harvey', why: 'Rehearse short, medium and long answers out loud, so they come naturally on the day.' },
  'Rehearses to build confidence and fluency': { author: 'John Zimmer', why: 'Get the thinking right on paper before you touch the slides: the audience, the objective and one key message.' },
  'Uses voice with skill': { author: 'Jim Harvey', why: 'Ten practical tips, including rehearsing in the room where you will speak, or one like it.' },
  'Uses body language with purpose': { author: 'Jim Harvey', why: 'Ten ways to keep your delivery fresh, including the one most presenters need: stop reading your slides.' },
  'Manages psychological and emotional state': { author: 'Jim Harvey', why: 'When you feel self-conscious, turn your attention to the audience and engage with them directly.' },
};
