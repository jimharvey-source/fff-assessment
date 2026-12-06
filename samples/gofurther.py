import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

PG = 'Presentation Guru'
MOS = 'Manner of Speaking'
JZ = 'John Zimmer'
JH = 'Jim Harvey'

def reading(items):
    return '\n'.join(f'- [{t}]({u}). {a}, {site}. {why}' for t, u, a, site, why in items)

G = {}

G['Fit 1'] = dict(
story="Harry, an American marketing executive, opened a talk to 150 people from central and eastern Europe with his company's aim: its white goods in every kitchen in the region. A Polish woman put her hand up. She lived with her husband and her parents in a two-bedroom flat in Warsaw. There was no room in her kitchen for anything but a table. The hall applauded her, and Harry never won them back. Xavi, an IT manager, did the opposite. Before he asked his engineers to accept a disruptive change, he worked out what they loved: writing code and building new things. His case was simple. Do this, and you will get to do more of the work you came here for. Harry assumed. Xavi asked.",
tool="From Workbook Tool 1: Audience Analysis.",
steps=["Who exactly is in the room? Names, roles and how each one relates to your subject.",
       "What do they believe about this subject today?",
       "What do you want them to believe when you have finished?",
       "What is the gap between those two positions? That gap is your brief.",
       "What do they want to hear, and what do they need to hear? Are those the same?",
       "Who can you speak to before you prepare? One call or one email will do."],
reading=[("Sawubona: \"see\" your audience", "https://www.presentation-guru.com/sawubona-see-your-audience/", JZ, PG, "Approach every talk by asking how you can help the people in front of you."),
         ("Empathy for your audience", "https://mannerofspeaking.org/2022/02/21/empathy-for-your-audience/", JZ, MOS, "Why a test audience shows you what your slides assume they already know."),
         ("Presenting to angry and difficult audiences? Try subtlety", "https://www.presentation-guru.com/presenting-to-angry-and-difficult-audiences-try-subtlety/", JH, PG, "Research the room first, then move people who are set against you.")])

G['Fit 2'] = dict(
story="Two people sell the Big Issue on the same street. The first stares, leans in and mutters, \"Big Issue, mate?\" You cross the road. The second catches your eye, smiles and says, \"Morning. Like to buy a Big Issue?\" You hand over the price of a coffee and feel good for the rest of the morning. Same product, same price, a different result. An audience makes the same judgement about you in the first minute, before it has weighed a word of your argument. Knowing how you come across is what lets you choose how you come across.",
tool="From Workbook Tool 11: The Feedback Request.",
steps=["After your next important presentation, ask three people for feedback: a colleague, someone from the audience, and someone who has never seen you present.",
       "Send them three questions in advance. In one sentence, what was my main point? What is my greatest strength as a speaker? What one thing could I do differently next time?",
       "If you hear only praise, ask what one thing they would love to see you do more of.",
       "Before you prepare, ask yourself how this audience will see you, from your role, your background or your reputation.",
       "Look for what more than one person said. Choose one change and try it."],
reading=[("12 tips for receiving feedback", "https://mannerofspeaking.org/2014/04/20/12-tips-for-receiving-feedback/", JZ, MOS, "How to ask people to watch for something specific, and how to filter what you hear."),
         ("Speech evaluations", "https://mannerofspeaking.org/2009/05/29/speech-evaluations/", JZ, MOS, "Ten lessons from the Toastmasters evaluation contest: a model for the feedback you ask others to give.")])

G['Fit 3'] = dict(
story="At university I got a C for an essay. The note in the margin said: \"You have given me two thousand words of facts and five hundred words of opinions. It should have been the other way around.\" I have thought about that note in almost every presentation since. Knowing a subject well tempts you to show all of it. Facts feel safe. Conclusions feel exposed, because a judgement can be wrong. The audience remembers conclusions. Give them enough evidence to trust you, then tell them what it means.",
tool="From Workbook Tool 12: The Knowledge Ladder.",
steps=["Place yourself on the ladder for this subject: subject matter expert, practitioner, informed guide, or one step ahead of the audience.",
       "Place the audience on the same ladder, and look at the gap between you.",
       "If the gap is wide, lead with what it means for them. Keep how it works for questions.",
       "If the gap is narrow, prepare for the hard questions and name your sources.",
       "Write down the three things you are least sure of. Check each one, and note the source and its date."],
reading=[("The best way to explain complex concepts, Part 1", "https://www.presentation-guru.com/the-best-way-to-explain-complex-concepts-part-1/", JH, PG, "Eight ways to explain a hard idea: define your terms, break it into chunks, compare it with the familiar."),
         ("Making data meaningful", "https://mannerofspeaking.org/2010/11/12/making-data-meaningful/", JZ, MOS, "How one project turned neutral data into a call to action.")])

G['Fit 4'] = dict(
story="A senior manager at a London insurer needed a million pounds for software that spots fraudulent claims. The trial showed it would save three million pounds a year for three years. He started at the beginning: how the software worked, where it was trialled, why it mattered. Five minutes in, Steve, the most senior person in the room, stopped him. \"What are you asking for?\" A million pounds. \"What do I get back?\" Nine million over three years. \"When were you going to tell me that?\" The answer was slide thirty-six. Steve approved it in the room, four minutes after the right question. Decide what you want from the audience, and say it first.",
tool="From Workbook Tool 2: Statement of Intent.",
steps=["Write one or two sentences that begin: \"After this presentation, the audience will...\"",
       "Test it. Could someone else read it and know whether you succeeded? If not, rewrite it until they could.",
       "Then write your message in one sentence: what you want the audience to believe when you finish.",
       "A topic name does not count. If you cannot write the sentence, you are not ready to build the presentation."],
reading=[("What is your sentence?", "https://mannerofspeaking.org/2010/08/14/whats-your-sentence/", JZ, MOS, "Distil every presentation into one sentence, two at most, and say why the audience should care."),
         ("How to write a speech outline", "https://mannerofspeaking.org/2020/06/12/how-to-write-a-speech-outline/", JZ, MOS, "The objective and the one-sentence message come before the main points: the plan before the build.")])

G['Focus 1'] = dict(
story="Think of viewing a house. The price is right, the street is quiet and there are roses round the door. Five minutes inside, you have a headache. The house is fine. You simply cannot see it: carpets, rugs, chandeliers, 146 pictures and several cats hide the walls, the floor and the shape of the rooms. A presentation works the same way. An audience can arrive willing to listen and leave with almost nothing, because the three points that mattered were buried under everything else you know. My father put the cure in five words: let the dog see the bone.",
tool="From Workbook Tool 3: The Central Argument, and Tool 6: Clutter Audit.",
steps=["Write your central argument in one sentence that someone could disagree with.",
       "Read the opposite of what you have written. If the opposite is absurd, you have written a truism. Rewrite it.",
       "Go through every section and every slide with one question: does this serve the central argument?",
       "If the honest answer is no, remove it. Save it somewhere else if you cannot let it go. It almost never comes back."],
reading=[("The life-changing magic of tidying up your presentations", "https://mannerofspeaking.org/2017/07/18/the-life-changing-magic-of-tidying-up-your-presentations/", JZ, MOS, "Keep only what earns its place for this audience."),
         ("Lessons in simplicity from Apple's former ad agency creative director", "https://mannerofspeaking.org/2017/02/02/lessons-in-simplicity-from-apples-former-ad-agency-creative-director/", JZ, MOS, "Fewer messages, fewer choices and less on each slide."),
         ("The TED secret to great public speaking", "https://mannerofspeaking.org/2016/05/24/the-ted-secret-to-great-public-speaking/", JZ, MOS, "One major idea per talk, with everything linked to it.")])

G['Focus 2'] = dict(
story="Romeo and Juliet opens with fourteen lines from the Chorus that tell the audience the whole story, the ending included. Shakespeare's audiences were restless and noisy, so he gave them the shape first and let them stay to see how it happened. He closes the play the same way, with the Prince returning to the story he promised. Steve Jobs did the same in January 2007. Before he showed anyone the iPhone, he told the room what kind of day it was: \"Every once in a while, a revolutionary product comes along that changes everything.\" Tell them where you are going, take them there, and tell them where they have arrived.",
tool="From Workbook Tool 4: The Three-Act Storyboard.",
steps=["Act One: what is the audience's world today, and why does this matter to them now?",
       "Act Two: two or three points, each with its evidence and its example.",
       "Act Three: the conclusion restated clearly, and the specific action you are asking for.",
       "Short version: which sections go if your time is halved? Mark them now."],
reading=[("Signpost your presentation", "https://mannerofspeaking.org/2025/04/16/signpost-your-presentation/", JZ, MOS, "Tell the audience where you are taking them, in one or two sentences, before the detail starts."),
         ("Transitions in a speech or presentation", "https://mannerofspeaking.org/2019/05/12/transitions-in-a-speech-or-presentation/", JZ, MOS, "Words for moving on, comparing, emphasising and concluding."),
         ("10 tips for starting brilliantly", "https://www.presentation-guru.com/10-tips-for-starting-brilliantly/", JH, PG, "Ten ways to use the first two minutes, when attention is at its highest.")])

G['Focus 3'] = dict(
story="A senior manager at a law firm had to lift a team of fifty after months of hard work and little progress. Her draft was careful, thorough and accurate, and it was going to move nobody. We talked it through, and in conversation she said: \"It is like one of those Roman slave ships, except there are twenty slave masters banging different drums, and we are all rowing in different directions.\" We both laughed. That line became her opening, followed by: \"We are not slaves, and today I am going to show you how we turn this ship around.\" Her best line was never in the draft. It came out when she said the story out loud.",
tool="From Workbook Tool 5: The Soundbite.",
steps=["Tell the story out loud to someone who will be in the room, or someone like them.",
       "Ask them to play it back to you. Write down the words they use.",
       "Choose the one line you want them to repeat to a colleague who was not there. Short, specific and slightly unexpected.",
       "Change the draft wherever they looked lost, then test it again."],
reading=[("12 tips for receiving feedback", "https://mannerofspeaking.org/2014/04/20/12-tips-for-receiving-feedback/", JZ, MOS, "How to take feedback on a draft: ask for something specific, then filter what you hear."),
         ("The short version", "https://mannerofspeaking.org/2018/05/07/the-short-version/", JZ, MOS, "Cut your talk to half its length, and you find out what really matters.")])

G['Focus 4'] = dict(
story="At the iPhone launch, Steve Jobs showed the yearly sales of PCs, iPods and mobile phones, one category per click. Then he took away every category except mobile phones. Then he asked a question. Then, with one more click, he gave the answer: one per cent of the market would be ten million phones. Nobody in the room had to read a table. They were led to the number one step at a time, and so it landed. Reveal data in the order that makes your argument, and let the audience see one thing at a time.",
tool="From Workbook Tool 7: Visual Aid Review.",
steps=["Three-second rule: can the audience understand what this slide shows within three seconds? If not, simplify it or remove it.",
       "One-idea rule: does this slide carry more than one idea? If so, split it.",
       "Job test: does this slide illustrate, emphasise or simplify? If it does none of those things, it should not be there."],
reading=[("What are the simple rules that help us design better visual aids?", "https://www.presentation-guru.com/what-are-the-simple-rules-that-help-us-design-better-visual-aids/", JH, PG, "Research-based rules anyone can apply: one idea per slide and fewer objects on screen."),
         ("How to \"prop up\" your next presentation", "https://www.presentation-guru.com/how-to-prop-up-your-next-presentation/", JZ, PG, "A physical object can make a point concrete and memorable."),
         ("Rethinking title slides", "https://www.presentation-guru.com/rethinking-title-slides/", JZ, PG, "Use the first slide to say what the talk is about and why it matters.")])

G['Flair: Message 1'] = dict(
story="Read these two sentences. \"We have optimised our logistics to enable seamless integration across platforms.\" \"Your parcel will arrive tomorrow.\" The second sticks, because it puts the listener at the centre of the sentence. When Steve Jobs launched the iPod, he did not say \"a portable MP3 player with 5GB of storage\". He said: \"1,000 songs in your pocket.\" The storage was the same. The picture in the listener's head was completely different. Find the words that show the audience what your point means in their own life.",
tool="From Chapter Four, Section One: Making the message stick.",
steps=["Rewrite your key message from the outside in, with the audience at the centre of the sentence.",
       "Find one striking fact and compare it with something the audience already knows.",
       "Find the picture that shows what your point means in their life, the way \"1,000 songs in your pocket\" did.",
       "Test your soundbite out loud. When you say it, the room should go quiet."],
reading=[("11 lessons from Terry Szuplat, speechwriter for Barack Obama", "https://mannerofspeaking.org/2026/07/23/11-lessons-from-terry-szuplat-speechwriter-for-barack-obama/", JZ, MOS, "Give the audience one thing to remember, and make the speech personal."),
         ("Sound advice from George Orwell", "https://mannerofspeaking.org/2011/06/28/sound-advice-from-george-orwell/", JZ, MOS, "Orwell's rules for clear writing, applied to speaking."),
         ("Lose the jargon", "https://mannerofspeaking.org/2015/11/02/lose-the-jargon/", JZ, MOS, "Say it in words the audience already uses.")])

G['Flair: Message 2'] = dict(
story="Here is a business story in sixty words. \"A client came to us with a pricing problem. They had cut their rates three times in two years trying to hold market share. Each cut cost them margin. None of them held the share. We helped them stop cutting and start differentiating. Twelve months later their margin was back and their retention was higher than before the first cut.\" A situation, a problem, an action and a result. It does more work than any chart on pricing strategy, in a fraction of the space. Every presentation you give has a story like this somewhere in it. Find it, and tell it.",
tool="From Chapter Four, Section One: The story that makes the point stick.",
steps=["Choose one real example that makes your central argument concrete.",
       "Write it as a situation, a problem, an action and a result.",
       "Keep it under two minutes out loud, or about sixty words on paper.",
       "Say in one sentence which point it proves. If you cannot, choose another story."],
reading=[("How short can a story be? Ernest Hemingway's special gift", "https://www.presentation-guru.com/ernest-hemingway-how-short-can-a-story-be/", JH, PG, "How little a story needs to move people."),
         ("What Kurt Vonnegut can teach us about business stories", "https://mannerofspeaking.org/2016/03/27/what-kurt-vonnegut-can-teach-us-about-business-stories/", JZ, MOS, "Story shapes, and why a turning point holds attention."),
         ("Humour in a speech: 5 reasons you need it; 10 tips for using it", "https://mannerofspeaking.org/2020/08/03/humour/", JZ, MOS, "Humour builds a bond with the audience and helps the point stick.")])

G['Flair: Message 3'] = dict(
story="Driving home one evening, I heard a radio interview with the marketing director of a New Zealand honey producer. At the end the presenter gave him a gift: tell our listeners what makes it so special. Silence. Then: what does it taste like? More silence, then one word. \"Medicinal.\" Compare Tony Benn, the former Cabinet minister, who told me how he prepared for a television panel. Hours before, he wrote on index cards every subject the audience might raise, the likely questions under each, what his opponents would say, and his own answer with a fact to back it up. He was seldom lost for words. That was no accident.",
tool="From Workbook Tool 13: The Question Planner.",
steps=["Subjects: what could this audience raise?",
       "Questions: under each subject, the three you would least like to hear.",
       "Answers: a fifteen-second version and a two-minute version, each with one fact or example.",
       "The question in your pocket: one you can ask yourself if the room is slow to start.",
       "Timing: when will you take questions, and how will you close them before your final words?"],
reading=[("Presentations: when to take questions", "https://mannerofspeaking.org/2012/07/25/presentations-when-to-take-questions/", JZ, MOS, "Take questions before your conclusion, and keep the last word."),
         ("What questions do you have for me?", "https://mannerofspeaking.org/2019/12/29/what-questions-do-you-have-for-me/", JZ, MOS, "A better invitation than \"Any questions?\", and a question to keep in your pocket.")])

G['Flair: Delivery 1'] = dict(
story="Before he became a speaker coach, my co-author John Zimmer argued cases in the Canadian courts. Judges did not wait politely for his best point. They told him to skip arguments, took them in a different order, or asked about the one issue he thought least important. He coped because every argument was built in sections he could drop, move or take first, and because he had rehearsed each one on its own. The same will happen to you: the meeting before overruns, and your forty minutes become twenty as you walk in. Rehearse the short version as well as the full one, and the cut costs you nothing.",
tool="From Chapter Three and Workbook Tool 8: Prologue and Epilogue.",
steps=["Mark which sections carry the argument and which could go.",
       "Write a short version, no more than half the length of the full one, and rehearse it out loud.",
       "Write your prologue and epilogue: the big idea at the start, and the return to it at the end with what to do next.",
       "Learn those two until they are certain. Speak the rest from short notes.",
       "Rehearse the full version six times, standing up, with a timer."],
reading=[("Speakers: it is about time, and how to manage it", "https://mannerofspeaking.org/2012/01/22/speakers-its-about-time-and-how-to-manage-it/", JZ, MOS, "Practise with a timer, know what to cut, and finish on time."),
         ("The short version", "https://mannerofspeaking.org/2018/05/07/the-short-version/", JZ, MOS, "Prepare a version half the length of the full one. It protects you when your time is cut."),
         ("Reading a speech", "https://mannerofspeaking.org/2012/02/13/reading-a-speech/", JZ, MOS, "Know the material well enough to talk to the audience and leave the page behind.")])

G['Flair: Delivery 2'] = dict(
story="A colleague, Sarah, asked me to hear her read Shakespeare's Sonnet 116 before her best friend's wedding. She read it the way she imagined an actor would: careful stresses, shaped phrases, every word performed. It left me cold. I asked her to stop thinking about Shakespeare and think about three things: her friend, the occasion and love. Then say what she felt, using the words on the page. By the second line she was in tears. Another colleague walked in and said it was the first time Shakespeare had ever made sense to him. She changed nothing in the words. Her voice changed because she meant them.",
tool="From Chapter Four, Section Two: The voice.",
steps=["After the most important sentence in your next presentation, say nothing for three full seconds.",
       "Mark the places to slow down: your soundbite, your call to action, and the moment you name the problem the audience is living with.",
       "Recall how you explain something to a friend across the table. Bring that voice into the room, with the volume turned up.",
       "Record one rehearsal and listen only to your voice. Mark one place where it goes flat, and rehearse that passage again."],
reading=[("The power of the pause", "https://www.presentation-guru.com/the-power-of-the-pause/", JZ, PG, "How one fast speaker learned to stop, and what the audience gained."),
         ("\"So\" what?", "https://mannerofspeaking.org/2014/05/09/so-what/", JZ, MOS, "Filler words quietly undermine you. Notice them, then replace them with a pause."),
         ("6 tips for speaking English to non-native speakers", "https://mannerofspeaking.org/2020/01/08/6-tips-for-speaking-english-to-non-native-speakers/", JZ, MOS, "Slow down, avoid idioms and keep slides light on words.")])

G['Flair: Delivery 3'] = dict(
story="Professor John Antonakis at the University of Lausanne asked MBA students to give short talks, and had audiences rate how charismatic they were. He then taught them a handful of specific tactics, among them deliberate gesture, a face that matched the words, and a varied voice, and asked them to present again. The trained group scored much higher. Their audiences also rated them as more competent and more influential. Nothing about their personalities changed. A few habits did, and anyone can learn them. Your body is part of your message, and you can train it like the rest.",
tool="From Chapter Four, Section Two: The eyes.",
steps=["Choose one person, complete a full thought with them, then move to someone else. Hold each look for a sentence, sometimes two.",
       "Stand still for the line that matters most.",
       "Watch a recording of yourself with the sound off. Write down what your body says, and whether it matches your words.",
       "Fix the one habit that distracts most, and leave the rest for now."],
reading=[("Ten tips on using body language when delivering a speech", "https://mannerofspeaking.org/2012/06/18/ten-tips-on-using-body-language-when-delivering-a-speech/", JZ, MOS, "Move with purpose: towards the audience to raise the energy, still for authority."),
         ("Eye contact", "https://mannerofspeaking.org/2009/09/04/eye-contact/", JZ, MOS, "The most important non-verbal signal you have. Look at people, not at slides or notes."),
         ("A good tip, hands down", "https://mannerofspeaking.org/2009/05/30/a-good-tip-hands-down/", JZ, MOS, "What to do with your hands, and when to let them rest.")])

G['Flair: Delivery 4'] = dict(
story="I was speaking to three hundred people at a Spanish bank's London office, and it was going well. To show my cultural sensitivity, I translated the key word of a Welsh proverb about chasing two rabbits: \"Rabbit in Spanish is conejo.\" The front row dissolved into giggles, and the laughter rolled through the room. I had no idea why. So I laughed with them, asked what I had said, was promised an explanation later, and carried on. In the break I learned that conejo is slang for a part of the anatomy you do not mention in a business presentation. Watching the room, and staying with it when it surprises you, kept that talk alive.",
tool="From Chapter Four, Section Two: Presence is attention.",
steps=["Before you start, swap one question for another. Stop asking \"How am I doing?\" and ask \"Are they following?\"",
       "Prepare deeply enough that your attention is free for the audience.",
       "Find a physical stillness before your first line: feet planted, hands at rest, one slow breath.",
       "After the presentation, write down one thing you noticed about the audience. It trains your attention outwards."],
reading=[("Fear and nerves are normal: here is how to deal with them", "https://www.presentation-guru.com/fear-and-nerves-are-normal-but-heres-how-to-deal-with-them/", JZ, PG, "Practical ways to turn nervous energy into useful energy."),
         ("The public speaking fear grid", "https://mannerofspeaking.org/2017/11/05/the-public-speaking-fear-grid/", JZ, MOS, "Map your nerves by audience size and familiarity, then practise where you are least comfortable."),
         ("Where is your focus when you speak in public?", "https://mannerofspeaking.org/2021/02/08/focus/", JZ, MOS, "Put your attention on the audience. Check the room and the microphone beforehand, then forget them.")])

import re
count = 0
for key, g in G.items():
    head = f'### {key}. '
    i = s.find(head)
    assert i >= 0, key
    # end of this subscale: next ### or ##
    m = re.search(r'\n#{2,3} ', s[i + 4:])
    end = i + 4 + m.start() if m else len(s)
    block = s[i:end]
    assert '**A story from the book.**' not in block, key
    j = block.find('**Read online.**')
    assert j >= 0, key
    jend = block.find('\n', j)
    if jend < 0: jend = len(block)
    add = ('\n\n**A story from the book.** ' + g['story'] +
           '\n\n**Try this now.** ' + g['tool'] + '\n\n' +
           '\n'.join(f'{n}. {t}' for n, t in enumerate(g['steps'], 1)) +
           '\n\n**Further reading.**\n\n' + reading(g['reading']))
    block = block[:jend] + add + block[jend:]
    s = s[:i] + block + s[end:]
    count += 1

# 90-day plan
old1 = "&#91;What to practise next, from the Priority 1 page, in the reader's band.\\]\n\nUse it in at least two real presentations this month. After each one, ask: what difference did the change make to me, and my audience? Write the answer down in one line."
new1 = "&#91;Steps 1 to 3 from the Priority 1 page, in the reader's band.\\]\n\nUse them in at least two real presentations this month. Each Friday, write one line: what did I try this week, and what difference did it make to me and my audience?"
old2 = "&#91;What to practise next, from the Priority 2 page, in the reader's band.\\]\n\nKeep the first habit going. Add the second one to at least two more presentations. Ask a colleague to watch one of them and tell you what they noticed."
new2 = "&#91;Steps 1 to 3 from the Priority 2 page, in the reader's band.\\]\n\nKeep the first habit going. Add these steps to at least two more presentations. Ask a colleague to watch one of them and tell you what they noticed. Keep writing your Friday line."
old3 = "Choose one presentation that matters, the kind you would normally worry about. Prepare it with both habits from the start. Rehearse it out loud. After it, read your two one-line notes from the first two months and compare."
new3 = "Choose one presentation that matters, the kind you would normally worry about. Prepare it with both habits from the start, and add the last two steps from each priority page:\n\n&#91;Steps 4 and 5 from both priority pages, in the reader's band.\\]\n\nRehearse it out loud. After it, read your Friday lines from the first two months and compare."
for o, n in [(old1, new1), (old2, new2), (old3, new3)]:
    assert s.count(o) == 1, o[:50]
    s = s.replace(o, n)

open(p, 'w', encoding='utf-8').write(s)
print('added', count)
