export interface LetterConfig {
  recipientName: string;
  senderName: string;
  websiteTitle: string;
  welcome: {
    headline: string;
    subheadline: string;
    envelopeLabel: string;
    tapInstruction: string;
  };
  letter: {
    dateLabel: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
    typewriterSpeedMs: number;
  };
  finale: {
    heading: string;
    quote: string;
    buttonText: string;
    revealedMessage: string;
  };
}

/**
 * Edit this single configuration file to customize every word of your letter,
 * recipient name, signature, and typing speed.
 */
export const letterConfig: LetterConfig = {
  recipientName: 'Bubu',
  senderName: 'Rohit',
  websiteTitle: 'A Letter Written With All My Heart',

  welcome: {
    headline: 'For someone who makes my world beautiful...',
    subheadline: 'I have something special for you.',
    envelopeLabel: 'For my Bubu',
    tapInstruction: 'Tap the envelope to open your surprise ❤️',
  },

  letter: {
    dateLabel: 'Written from the heart',
    salutation: 'My Dearest Bubu,',
    paragraphs: [
      "Sometimes I wonder how one person can become such an important part of another person's world.",
      'And then I think about you.',
      'You are not just someone I talk to every day. You are the person behind my random smiles, my silly thoughts, and so many beautiful moments.',
      "I know we don't always have perfect days. Sometimes we argue, sometimes we misunderstand each other, and sometimes distance makes everything difficult.",
      'But even through all of that, I still choose you.',
      'I want to create countless memories with you, laugh over the smallest things, travel together, annoy you endlessly, and grow together.',
      "I don't promise that every day will be perfect. But I promise that my feelings are genuine, and you will always have a special place in my heart.",
      'Thank you for being my Bubu.',
      'I love you, more than these words could ever explain.',
    ],
    closing: 'Forever yours,',
    signature: 'Your Rohit ❤️',
    typewriterSpeedMs: 32,
  },

  finale: {
    heading: 'One last thing, Bubu...',
    quote:
      'If I could choose one person to write a thousand letters to, I would still choose you.',
    buttonText: 'Send a little love ❤️',
    revealedMessage: 'You are my favourite person. Always.',
  },
};
