// Three scenes. Each of B's messages carries the extension's reading (same format as the extension backend)
// emotion: one of 9 (sets the panel colours and orb face); guess: guessed word; also: another possibility; tags: attitudes; sugg: reply suggestions
const STORY = {
  1: {
    opening: [
      { text: 'My presentation today was a disaster. I prepared for so long, and when the teacher asked me a question at the end, I got so nervous I couldn’t say anything.',
        emotion: '伤心', guess: 'let down', also: 'or maybe blaming themselves', tags: ['wants to be heard'],
        sugg: ['You’ve been preparing for ages, I know. That must have been hard.', 'What part is bothering you the most?', 'I’m a bit busy right now, but I really want to hear about it later.'] },
    ],
    replies: [
      { text: 'Yeah, it just feels like all that prep was for nothing.', emotion: '伤心', guess: 'let down', also: 'or feeling their effort went unseen', tags: ['needs comfort'],
        sugg: ['But you said the teacher still asked you a question at the end. Maybe it wasn’t as bad as you think.', 'You worked really hard. This one time doesn’t define you.', 'Want to go for a walk?'] },
      { text: 'True. Thanks.', emotion: '开心', guess: 'happy', also: 'or just feeling a bit better', tags: ['thanking'],
        sugg: ['Glad to hear it. Get some rest.', 'Next time I can help you practice.', 'Text me anytime.'] },
    ],
  },
  2: {
    opening: [
      { text: 'Are you there? I’m kind of upset today, can I talk to you?', emotion: '生气', guess: 'irritated', also: 'or in need of someone to talk to', tags: ['wants to be heard'],
        sugg: ['What happened? Take your time.', 'I’m here, tell me.', 'I’m finishing homework, can I call you in ten minutes?'] },
    ],
    replies: [
      { text: 'It’s just that everything piled up today…', emotion: '焦虑', guess: 'worn out', also: 'or a little overwhelmed', tags: ['wants to be heard'],
        sugg: ['No rush, one thing at a time.', 'That sounds exhausting.', 'What’s the worst part?'] },
      { text: 'Nobody in my group did anything, I ended up doing all of it.', emotion: '生气', guess: 'wronged', also: 'or a bit angry', tags: ['seeking agreement'],
        sugg: ['That’s so unfair.', 'Did you tell them?', 'That would annoy me too.'] },
      { text: 'And then the teacher said it wasn’t good enough.', emotion: '伤心', guess: 'let down', also: 'or feeling unseen', tags: ['needs comfort'],
        sugg: ['You did most of the work.', 'The teacher probably doesn’t know how much you did.', 'Don’t take it too hard.'] },
      { text: 'Thank you, I feel much better. I’m going to get some rest.', emotion: '开心', guess: 'relieved', also: 'or ready to wrap up', tags: ['thanking', 'wants to end the chat'],
        sugg: ['Okay, get some rest.', 'Good night, tomorrow will be better.', 'Text me anytime.'] },
    ],
  },
  3: {
    opening: [
      { text: 'Just saw the schedule for their new tour. Honestly so annoying.', emotion: '生气', guess: 'irritated', also: 'or really disappointed', tags: [],
        sugg: ['What happened, is it the timing?', 'I saw it too. You mean the dates?', 'That sounds disappointing.'] },
    ],
    replies: [
      { text: 'Yeah. I waited so long and this is what we get.', emotion: '伤心', guess: 'disappointed', also: 'or tired of waiting', tags: ['seeking agreement'],
        sugg: ['That schedule is pretty disappointing.', 'After waiting that long, I’d be let down too.', 'Is it only one show?'] },
      { text: 'And the songs are getting worse too. The new ones feel like they just threw them together.', emotion: '疑问', guess: 'looking for your agreement', also: 'or let down by the band', tags: ['seeking agreement'],
        sugg: ['I don’t love the schedule either, but I actually like the new songs.', 'You feel like they stopped trying?', 'I get why you’re disappointed.'] },
      { text: 'I’m already this annoyed and you’re still defending them?', emotion: '生气', guess: 'angry', also: 'or feeling you didn’t take their side', tags: ['disagreeing', 'seeking agreement'],
        sugg: ['I get it, the timing really wasn’t fair this time.', 'Do you feel like I’m not on your side?', 'That hurt a little. Can we take a minute?'] },
      { text: 'Right, I just wanted to vent.', emotion: '平静', guess: 'calm', also: 'or feeling better after venting', tags: [],
        sugg: ['Yeah, venting helps.', 'I get it.', 'But the way you said that hurt a little too.'] },
      { text: 'Gotta go, talk later.', emotion: '平静', guess: 'ready to wrap up', also: '', tags: ['wants to end the chat'],
        sugg: ['Okay.', 'Go ahead, talk later.', 'Mm.'] },
    ],
  },
};
