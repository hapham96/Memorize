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
      { headword: 'family', ipa: '/ˈfæməli/', partOfSpeech: 'noun', definition: 'gia đình', example: 'I live with my family.', cefrLevel: 'A1' },
      { headword: 'parent', ipa: '/ˈpeərənt/', partOfSpeech: 'noun', definition: 'bố hoặc mẹ', example: 'Both of my parents are teachers.', cefrLevel: 'A1' },
      { headword: 'brother', ipa: '/ˈbrʌðə/', partOfSpeech: 'noun', definition: 'anh trai, em trai', example: 'My brother is two years older than me.', cefrLevel: 'A1' },
      { headword: 'sister', ipa: '/ˈsɪstə/', partOfSpeech: 'noun', definition: 'chị gái, em gái', example: 'My sister likes to read books.', cefrLevel: 'A1' },
      { headword: 'son', ipa: '/sʌn/', partOfSpeech: 'noun', definition: 'con trai', example: 'Their son goes to school by bus.', cefrLevel: 'A1' },
      { headword: 'daughter', ipa: '/ˈdɔːtə/', partOfSpeech: 'noun', definition: 'con gái', example: 'She has a daughter and a son.', cefrLevel: 'A1' },
      { headword: 'husband', ipa: '/ˈhʌzbənd/', partOfSpeech: 'noun', definition: 'chồng', example: 'Her husband cooks dinner every day.', cefrLevel: 'A1' },
      { headword: 'wife', ipa: '/waɪf/', partOfSpeech: 'noun', definition: 'vợ', example: 'He met his wife at university.', cefrLevel: 'A1' },
    ],
  },
  {
    id: 'food',
    label: 'Ăn uống',
    emoji: '🍜',
    hint: 'Bữa ăn, món ăn',
    words: [
      { headword: 'breakfast', ipa: '/ˈbrekfəst/', partOfSpeech: 'noun', definition: 'bữa sáng', example: 'I have breakfast at seven.', cefrLevel: 'A1' },
      { headword: 'lunch', ipa: '/lʌntʃ/', partOfSpeech: 'noun', definition: 'bữa trưa', example: 'We eat lunch together at noon.', cefrLevel: 'A1' },
      { headword: 'dinner', ipa: '/ˈdɪnə/', partOfSpeech: 'noun', definition: 'bữa tối', example: 'What do you want for dinner?', cefrLevel: 'A1' },
      { headword: 'vegetable', ipa: '/ˈvedʒtəbl/', partOfSpeech: 'noun', definition: 'rau, rau củ', example: 'Eat more vegetables every day.', cefrLevel: 'A1' },
      { headword: 'fruit', ipa: '/fruːt/', partOfSpeech: 'noun', definition: 'trái cây', example: 'Mango is my favourite fruit.', cefrLevel: 'A1' },
      { headword: 'rice', ipa: '/raɪs/', partOfSpeech: 'noun', definition: 'cơm, gạo', example: 'We eat rice with fish.', cefrLevel: 'A1' },
      { headword: 'delicious', ipa: '/dɪˈlɪʃəs/', partOfSpeech: 'adjective', definition: 'ngon', example: 'This soup is delicious.', cefrLevel: 'A1' },
      { headword: 'hungry', ipa: '/ˈhʌŋɡri/', partOfSpeech: 'adjective', definition: 'đói', example: "I'm hungry. Let's eat.", cefrLevel: 'A1' },
    ],
  },
  {
    id: 'travel',
    label: 'Du lịch',
    emoji: '✈️',
    hint: 'Sân bay, khách sạn',
    words: [
      { headword: 'travel', ipa: '/ˈtrævl/', partOfSpeech: 'verb', definition: 'đi du lịch, đi lại', example: 'I want to travel around Vietnam.', cefrLevel: 'A1' },
      { headword: 'ticket', ipa: '/ˈtɪkɪt/', partOfSpeech: 'noun', definition: 'vé', example: 'I bought a train ticket online.', cefrLevel: 'A1' },
      { headword: 'passport', ipa: '/ˈpɑːspɔːt/', partOfSpeech: 'noun', definition: 'hộ chiếu', example: "Don't forget your passport.", cefrLevel: 'A2' },
      { headword: 'airport', ipa: '/ˈeəpɔːt/', partOfSpeech: 'noun', definition: 'sân bay', example: 'We arrived at the airport early.', cefrLevel: 'A1' },
      { headword: 'hotel', ipa: '/həʊˈtel/', partOfSpeech: 'noun', definition: 'khách sạn', example: 'Our hotel is near the beach.', cefrLevel: 'A1' },
      { headword: 'luggage', ipa: '/ˈlʌɡɪdʒ/', partOfSpeech: 'noun', definition: 'hành lý', example: 'My luggage is very heavy.', cefrLevel: 'A2' },
      { headword: 'map', ipa: '/mæp/', partOfSpeech: 'noun', definition: 'bản đồ', example: 'Can you show me on the map?', cefrLevel: 'A1' },
      { headword: 'beach', ipa: '/biːtʃ/', partOfSpeech: 'noun', definition: 'bãi biển', example: 'We swam at the beach all day.', cefrLevel: 'A1' },
    ],
  },
  {
    id: 'work',
    label: 'Công việc',
    emoji: '💼',
    hint: 'Văn phòng, họp hành',
    words: [
      { headword: 'job', ipa: '/dʒɒb/', partOfSpeech: 'noun', definition: 'công việc, nghề', example: 'She has a new job in a bank.', cefrLevel: 'A1' },
      { headword: 'office', ipa: '/ˈɒfɪs/', partOfSpeech: 'noun', definition: 'văn phòng', example: 'I work in an office downtown.', cefrLevel: 'A1' },
      { headword: 'meeting', ipa: '/ˈmiːtɪŋ/', partOfSpeech: 'noun', definition: 'cuộc họp', example: 'The meeting starts at nine.', cefrLevel: 'A1' },
      { headword: 'colleague', ipa: '/ˈkɒliːɡ/', partOfSpeech: 'noun', definition: 'đồng nghiệp', example: 'My colleagues are very friendly.', cefrLevel: 'A2' },
      { headword: 'manager', ipa: '/ˈmænɪdʒə/', partOfSpeech: 'noun', definition: 'người quản lý', example: 'I sent the report to my manager.', cefrLevel: 'A2' },
      { headword: 'salary', ipa: '/ˈsæləri/', partOfSpeech: 'noun', definition: 'tiền lương', example: 'He gets his salary every month.', cefrLevel: 'A2' },
      { headword: 'deadline', ipa: '/ˈdedlaɪn/', partOfSpeech: 'noun', definition: 'hạn chót', example: 'The deadline is next Friday.', cefrLevel: 'A2' },
      { headword: 'busy', ipa: '/ˈbɪzi/', partOfSpeech: 'adjective', definition: 'bận rộn', example: "I'm busy this morning.", cefrLevel: 'A1' },
    ],
  },
  {
    id: 'shopping',
    label: 'Mua sắm',
    emoji: '🛍️',
    hint: 'Giá cả, thanh toán',
    words: [
      { headword: 'shop', ipa: '/ʃɒp/', partOfSpeech: 'noun', definition: 'cửa hàng', example: 'The shop opens at eight.', cefrLevel: 'A1' },
      { headword: 'price', ipa: '/praɪs/', partOfSpeech: 'noun', definition: 'giá tiền', example: 'What is the price of this bag?', cefrLevel: 'A1' },
      { headword: 'cheap', ipa: '/tʃiːp/', partOfSpeech: 'adjective', definition: 'rẻ', example: 'These shoes are cheap.', cefrLevel: 'A1' },
      { headword: 'expensive', ipa: '/ɪkˈspensɪv/', partOfSpeech: 'adjective', definition: 'đắt', example: 'That phone is too expensive.', cefrLevel: 'A1' },
      { headword: 'buy', ipa: '/baɪ/', partOfSpeech: 'verb', definition: 'mua', example: 'I need to buy some milk.', cefrLevel: 'A1' },
      { headword: 'pay', ipa: '/peɪ/', partOfSpeech: 'verb', definition: 'trả tiền', example: 'Can I pay by card?', cefrLevel: 'A1' },
      { headword: 'size', ipa: '/saɪz/', partOfSpeech: 'noun', definition: 'kích cỡ', example: 'Do you have this in a bigger size?', cefrLevel: 'A1' },
      { headword: 'discount', ipa: '/ˈdɪskaʊnt/', partOfSpeech: 'noun', definition: 'sự giảm giá', example: 'Students get a 10% discount.', cefrLevel: 'A2' },
    ],
  },
  {
    id: 'health',
    label: 'Sức khỏe',
    emoji: '🩺',
    hint: 'Ốm đau, khám bệnh',
    words: [
      { headword: 'health', ipa: '/helθ/', partOfSpeech: 'noun', definition: 'sức khỏe', example: 'Sleep is good for your health.', cefrLevel: 'A1' },
      { headword: 'doctor', ipa: '/ˈdɒktə/', partOfSpeech: 'noun', definition: 'bác sĩ', example: 'You should see a doctor.', cefrLevel: 'A1' },
      { headword: 'medicine', ipa: '/ˈmedsn/', partOfSpeech: 'noun', definition: 'thuốc', example: 'Take this medicine after meals.', cefrLevel: 'A2' },
      { headword: 'headache', ipa: '/ˈhedeɪk/', partOfSpeech: 'noun', definition: 'đau đầu', example: 'I have a bad headache today.', cefrLevel: 'A1' },
      { headword: 'fever', ipa: '/ˈfiːvə/', partOfSpeech: 'noun', definition: 'cơn sốt', example: 'The child has a high fever.', cefrLevel: 'A2' },
      { headword: 'exercise', ipa: '/ˈeksəsaɪz/', partOfSpeech: 'verb', definition: 'tập thể dục', example: 'I exercise for 30 minutes a day.', cefrLevel: 'A1' },
      { headword: 'sleep', ipa: '/sliːp/', partOfSpeech: 'verb', definition: 'ngủ', example: 'I usually sleep eight hours.', cefrLevel: 'A1' },
      { headword: 'tired', ipa: '/ˈtaɪəd/', partOfSpeech: 'adjective', definition: 'mệt mỏi', example: 'I feel tired after work.', cefrLevel: 'A1' },
    ],
  },
];
