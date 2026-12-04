/**
 * Topic Sets: small, basic word sets a brand-new account can start studying
 * with one tap, instead of typing its first words in.
 *
 * These are suggestions, not seeded data: nothing here enters an account until
 * the learner picks a topic, and then the words go through `POST /words/bulk`
 * like any import, into a vocabulary set named after the topic. Eight words
 * each, so the first run stays a couple of minutes long.
 *
 * `partOfSpeech` uses the backend's spelling (`noun`, not the app's `n.`).
 */
export interface StarterTopicWord {
  headword: string;
  ipa: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective';
  definition: string;
  example: string;
  cefrLevel: 'A1' | 'A2';
}

export interface StarterTopic {
  id: string;
  /** Also the name of the vocabulary set the words are filed under. */
  label: string;
  emoji: string;
  hint: string;
  words: StarterTopicWord[];
}

export const STARTER_TOPICS: StarterTopic[] = [
  {
    id: 'family',
    label: 'Gia đình',
    emoji: '👨‍👩‍👧',
    hint: 'Người thân quanh bạn',
    words: [
      { headword: 'family', ipa: '/ˈfæməli/', partOfSpeech: 'noun', definition: 'a group of people who are related to each other', example: 'I live with my family.', cefrLevel: 'A1' },
      { headword: 'parent', ipa: '/ˈpeərənt/', partOfSpeech: 'noun', definition: 'a mother or a father', example: 'Both of my parents are teachers.', cefrLevel: 'A1' },
      { headword: 'brother', ipa: '/ˈbrʌðə/', partOfSpeech: 'noun', definition: 'a boy or man who has the same mother and father as you', example: 'My brother is two years older than me.', cefrLevel: 'A1' },
      { headword: 'sister', ipa: '/ˈsɪstə/', partOfSpeech: 'noun', definition: 'a girl or woman who has the same mother and father as you', example: 'My sister likes to read books.', cefrLevel: 'A1' },
      { headword: 'son', ipa: '/sʌn/', partOfSpeech: 'noun', definition: 'a male child of a mother and father', example: 'Their son goes to school by bus.', cefrLevel: 'A1' },
      { headword: 'daughter', ipa: '/ˈdɔːtə/', partOfSpeech: 'noun', definition: 'a female child of a mother and father', example: 'She has a daughter and a son.', cefrLevel: 'A1' },
      { headword: 'husband', ipa: '/ˈhʌzbənd/', partOfSpeech: 'noun', definition: 'the man someone is married to', example: 'Her husband cooks dinner every day.', cefrLevel: 'A1' },
      { headword: 'wife', ipa: '/waɪf/', partOfSpeech: 'noun', definition: 'the woman someone is married to', example: 'He met his wife at university.', cefrLevel: 'A1' },
    ],
  },
  {
    id: 'food',
    label: 'Ăn uống',
    emoji: '🍜',
    hint: 'Bữa ăn, món ăn',
    words: [
      { headword: 'breakfast', ipa: '/ˈbrekfəst/', partOfSpeech: 'noun', definition: 'the first meal of the day', example: 'I have breakfast at seven.', cefrLevel: 'A1' },
      { headword: 'lunch', ipa: '/lʌntʃ/', partOfSpeech: 'noun', definition: 'the meal you eat in the middle of the day', example: 'We eat lunch together at noon.', cefrLevel: 'A1' },
      { headword: 'dinner', ipa: '/ˈdɪnə/', partOfSpeech: 'noun', definition: 'the main meal of the day, often in the evening', example: 'What do you want for dinner?', cefrLevel: 'A1' },
      { headword: 'vegetable', ipa: '/ˈvedʒtəbl/', partOfSpeech: 'noun', definition: 'a plant that you eat, such as a carrot or a cabbage', example: 'Eat more vegetables every day.', cefrLevel: 'A1' },
      { headword: 'fruit', ipa: '/fruːt/', partOfSpeech: 'noun', definition: 'the sweet part of a plant that holds its seeds, such as an apple', example: 'Mango is my favourite fruit.', cefrLevel: 'A1' },
      { headword: 'rice', ipa: '/raɪs/', partOfSpeech: 'noun', definition: 'small white or brown grains that you cook and eat', example: 'We eat rice with fish.', cefrLevel: 'A1' },
      { headword: 'delicious', ipa: '/dɪˈlɪʃəs/', partOfSpeech: 'adjective', definition: 'having a very good taste', example: 'This soup is delicious.', cefrLevel: 'A1' },
      { headword: 'hungry', ipa: '/ˈhʌŋɡri/', partOfSpeech: 'adjective', definition: 'wanting to eat', example: "I'm hungry. Let's eat.", cefrLevel: 'A1' },
    ],
  },
  {
    id: 'travel',
    label: 'Du lịch',
    emoji: '✈️',
    hint: 'Sân bay, khách sạn',
    words: [
      { headword: 'travel', ipa: '/ˈtrævl/', partOfSpeech: 'verb', definition: 'to go from one place to another, often far away', example: 'I want to travel around Vietnam.', cefrLevel: 'A1' },
      { headword: 'ticket', ipa: '/ˈtɪkɪt/', partOfSpeech: 'noun', definition: 'a piece of paper that lets you travel or enter', example: 'I bought a train ticket online.', cefrLevel: 'A1' },
      { headword: 'passport', ipa: '/ˈpɑːspɔːt/', partOfSpeech: 'noun', definition: 'an official document you need to visit other countries', example: "Don't forget your passport.", cefrLevel: 'A2' },
      { headword: 'airport', ipa: '/ˈeəpɔːt/', partOfSpeech: 'noun', definition: 'a place where planes take off and land', example: 'We arrived at the airport early.', cefrLevel: 'A1' },
      { headword: 'hotel', ipa: '/həʊˈtel/', partOfSpeech: 'noun', definition: 'a building where you pay to stay', example: 'Our hotel is near the beach.', cefrLevel: 'A1' },
      { headword: 'luggage', ipa: '/ˈlʌɡɪdʒ/', partOfSpeech: 'noun', definition: 'the bags you take with you on a trip', example: 'My luggage is very heavy.', cefrLevel: 'A2' },
      { headword: 'map', ipa: '/mæp/', partOfSpeech: 'noun', definition: 'a drawing that shows where places and roads are', example: 'Can you show me on the map?', cefrLevel: 'A1' },
      { headword: 'beach', ipa: '/biːtʃ/', partOfSpeech: 'noun', definition: 'an area of sand or stones next to the sea', example: 'We swam at the beach all day.', cefrLevel: 'A1' },
    ],
  },
  {
    id: 'work',
    label: 'Công việc',
    emoji: '💼',
    hint: 'Văn phòng, họp hành',
    words: [
      { headword: 'job', ipa: '/dʒɒb/', partOfSpeech: 'noun', definition: 'the work you are paid to do', example: 'She has a new job in a bank.', cefrLevel: 'A1' },
      { headword: 'office', ipa: '/ˈɒfɪs/', partOfSpeech: 'noun', definition: 'a room or building where people work', example: 'I work in an office downtown.', cefrLevel: 'A1' },
      { headword: 'meeting', ipa: '/ˈmiːtɪŋ/', partOfSpeech: 'noun', definition: 'a time when people come together to talk', example: 'The meeting starts at nine.', cefrLevel: 'A1' },
      { headword: 'colleague', ipa: '/ˈkɒliːɡ/', partOfSpeech: 'noun', definition: 'a person you work with', example: 'My colleagues are very friendly.', cefrLevel: 'A2' },
      { headword: 'manager', ipa: '/ˈmænɪdʒə/', partOfSpeech: 'noun', definition: 'a person who is in charge of work or people', example: 'I sent the report to my manager.', cefrLevel: 'A2' },
      { headword: 'salary', ipa: '/ˈsæləri/', partOfSpeech: 'noun', definition: 'money paid to a worker every month', example: 'He gets his salary every month.', cefrLevel: 'A2' },
      { headword: 'deadline', ipa: '/ˈdedlaɪn/', partOfSpeech: 'noun', definition: 'the latest time to finish something', example: 'The deadline is next Friday.', cefrLevel: 'A2' },
      { headword: 'busy', ipa: '/ˈbɪzi/', partOfSpeech: 'adjective', definition: 'having a lot of things to do', example: "I'm busy this morning.", cefrLevel: 'A1' },
    ],
  },
  {
    id: 'shopping',
    label: 'Mua sắm',
    emoji: '🛍️',
    hint: 'Giá cả, thanh toán',
    words: [
      { headword: 'shop', ipa: '/ʃɒp/', partOfSpeech: 'noun', definition: 'a place where you can buy things', example: 'The shop opens at eight.', cefrLevel: 'A1' },
      { headword: 'price', ipa: '/praɪs/', partOfSpeech: 'noun', definition: 'how much money something costs', example: 'What is the price of this bag?', cefrLevel: 'A1' },
      { headword: 'cheap', ipa: '/tʃiːp/', partOfSpeech: 'adjective', definition: 'costing little money', example: 'These shoes are cheap.', cefrLevel: 'A1' },
      { headword: 'expensive', ipa: '/ɪkˈspensɪv/', partOfSpeech: 'adjective', definition: 'costing a lot of money', example: 'That phone is too expensive.', cefrLevel: 'A1' },
      { headword: 'buy', ipa: '/baɪ/', partOfSpeech: 'verb', definition: 'to get something by paying money', example: 'I need to buy some milk.', cefrLevel: 'A1' },
      { headword: 'pay', ipa: '/peɪ/', partOfSpeech: 'verb', definition: 'to give money for something', example: 'Can I pay by card?', cefrLevel: 'A1' },
      { headword: 'size', ipa: '/saɪz/', partOfSpeech: 'noun', definition: 'how big or small something is', example: 'Do you have this in a bigger size?', cefrLevel: 'A1' },
      { headword: 'discount', ipa: '/ˈdɪskaʊnt/', partOfSpeech: 'noun', definition: 'a reduction in price', example: 'Students get a 10% discount.', cefrLevel: 'A2' },
    ],
  },
  {
    id: 'health',
    label: 'Sức khỏe',
    emoji: '🩺',
    hint: 'Ốm đau, khám bệnh',
    words: [
      { headword: 'health', ipa: '/helθ/', partOfSpeech: 'noun', definition: 'the condition of your body and mind', example: 'Sleep is good for your health.', cefrLevel: 'A1' },
      { headword: 'doctor', ipa: '/ˈdɒktə/', partOfSpeech: 'noun', definition: 'a person whose job is to treat sick people', example: 'You should see a doctor.', cefrLevel: 'A1' },
      { headword: 'medicine', ipa: '/ˈmedsn/', partOfSpeech: 'noun', definition: 'something you take to get better when you are ill', example: 'Take this medicine after meals.', cefrLevel: 'A2' },
      { headword: 'headache', ipa: '/ˈhedeɪk/', partOfSpeech: 'noun', definition: 'a pain in your head', example: 'I have a bad headache today.', cefrLevel: 'A1' },
      { headword: 'fever', ipa: '/ˈfiːvə/', partOfSpeech: 'noun', definition: 'a body temperature that is too high because you are ill', example: 'The child has a high fever.', cefrLevel: 'A2' },
      { headword: 'exercise', ipa: '/ˈeksəsaɪz/', partOfSpeech: 'verb', definition: 'to move your body to stay fit and strong', example: 'I exercise for 30 minutes a day.', cefrLevel: 'A1' },
      { headword: 'sleep', ipa: '/sliːp/', partOfSpeech: 'verb', definition: 'to rest with your eyes closed', example: 'I usually sleep eight hours.', cefrLevel: 'A1' },
      { headword: 'tired', ipa: '/ˈtaɪəd/', partOfSpeech: 'adjective', definition: 'needing rest or sleep', example: 'I feel tired after work.', cefrLevel: 'A1' },
    ],
  },
];
