/** UI copy for the "wallet" namespace. `en` must carry every key `vi` has. */
const vi = {
  balance: (n: number) => `${n} xu`,
  close: 'Đóng',
  howToEarn:
    'Học là có xu: cứ 2 lượt ôn đúng được 1 xu (tối đa 5 xu mỗi ngày), mỗi 7 ngày chuỗi thưởng thêm 10 xu.',
  prices: {
    example: 'AI viết câu ví dụ',
    wordEntry: 'AI tạo nghĩa cho từ mới',
    chain: 'Tạo chuỗi nhớ',
    chainWords: 'Gợi ý từ cho chuỗi nhớ',
    story: 'Viết truyện chêm',
  },
  price: (n: number) => `${n} xu`,
  buy: 'Mua thêm xu',
  notForSale: 'Hiện chưa bán xu.',
  mailPrefix: 'Gửi mail tới',
  mailSuffix: 'để được thêm xu.',
};

const en: typeof vi = {
  balance: (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`,
  close: 'Close',
  howToEarn:
    'Studying earns coins: 1 coin for every 2 correct reviews (up to 5 a day), plus 10 bonus coins for every 7-day streak.',
  prices: {
    example: 'AI writes an example sentence',
    wordEntry: 'AI writes a meaning for a new word',
    chain: 'Create a memory chain',
    chainWords: 'Word suggestions for a memory chain',
    story: 'Write a Diglot Weave story',
  },
  price: (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`,
  buy: 'Buy more coins',
  notForSale: 'Coins are not on sale yet.',
  mailPrefix: 'Email',
  mailSuffix: 'to get more coins.',
};

const messages = { vi, en };
export default messages;
