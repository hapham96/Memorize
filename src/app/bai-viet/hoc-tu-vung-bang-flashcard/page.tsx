import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLE_H2, ARTICLE_LINK, ArticleFigure, ArticlePage } from '@/components/blog/ArticlePage';
import { ARTICLE_APP_URL, getArticle } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';

const article = getArticle('hoc-tu-vung-bang-flashcard');
const ASSETS = `/blog/${article.slug}`;

const base = pageMetadata(`/bai-viet/${article.slug}`, article.title, article.description);
export const metadata: Metadata = {
  ...base,
  openGraph: {
    ...base.openGraph,
    type: 'article',
    publishedTime: article.published,
    modifiedTime: article.modified,
  },
};

const COMPARE: [string, string, string][] = [
  ['Tự nhớ ra trước khi xem đáp án', 'Có, nếu bạn nhớ rồi mới lật', 'Chỉ khi gấp sách lại rồi tự viết'],
  ['Ôn đúng lúc sắp quên', 'Dễ, nhất là với app', 'Khó, phải tự nhớ ngày ôn'],
  ['Luyện chính tả', 'Ít, trừ khi gõ lại từ', 'Tốt'],
  ['Mỗi lần ôn mất bao lâu', 'Vài giây một từ', 'Lâu hơn nhiều'],
  ['Mang theo', 'Trên điện thoại', 'Cần vở và bút'],
];

export default function FlashcardArticle() {
  return (
    <ArticlePage article={article}>
      <p>
        Câu trả lời ngắn:{' '}
        <strong>có, nếu bạn dùng flashcard để tự kiểm tra, chứ không phải để đọc lại.</strong> Điều làm bạn nhớ không
        phải là tấm thẻ hay cuốn vở, mà là lúc bạn cố nhớ ra một từ trước khi nhìn đáp án.
      </p>
      <p className="mt-3">
        Chép từ vựng cũng vậy: chép nhìn từ sách sang vở thì ít tác dụng, nhưng gấp sách lại rồi tự viết ra thì lại là
        một cách tự kiểm tra rất tốt.
      </p>

      <h2 className={ARTICLE_H2}>1. Vì sao tự kiểm tra nhớ lâu hơn đọc lại</h2>
      <p>Năm 2006, hai nhà tâm lý học Roediger và Karpicke cho sinh viên học một bài đọc theo hai cách:</p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <strong>Nhóm 1</strong> đọc bài 4 lần.
        </li>
        <li>
          <strong>Nhóm 2</strong> đọc 1 lần, rồi 3 lần gấp sách lại tự viết ra những gì còn nhớ.
        </li>
      </ul>
      <p className="mt-3">
        Kiểm tra ngay 5 phút sau, nhóm đọc 4 lần nhớ nhiều hơn một chút (81% so với 75%), và họ cũng tự tin hơn. Nhưng{' '}
        <strong>một tuần sau thì ngược lại: nhóm đọc 4 lần chỉ còn 40%, nhóm tự kiểm tra còn 61%.</strong>
      </p>
      <ArticleFigure
        src={`${ASSETS}/doc-lai-va-tu-kiem-tra.svg`}
        alt="Biểu đồ: sau 5 phút, nhóm đọc 4 lần nhớ 81%, nhóm tự kiểm tra nhớ 75%; sau 1 tuần, nhóm đọc 4 lần còn 40%, nhóm tự kiểm tra còn 61%"
        width={720}
        height={430}
      />
      <p>
        Đọc lại khiến bài nhìn quen mắt, nên ta tưởng mình đã thuộc. Còn cố nhớ ra thì khó hơn, và chính cái khó đó
        giúp nhớ lâu.
      </p>
      <p className="mt-3">
        Thí nghiệm này dùng bài đọc, không phải từ vựng tiếng Anh. Nhưng ý chính dùng được cho việc học từ:{' '}
        <strong>muốn nhớ lâu thì phải tự hỏi mình, không chỉ nhìn lại.</strong>
      </p>
      <p className="mt-3 text-sm text-slate-500">
        Nguồn: Roediger, H. L. &amp; Karpicke, J. D. (2006),{' '}
        <a href="https://pubmed.ncbi.nlm.nih.gov/16507066/" className={ARTICLE_LINK} rel="noopener">
          <em>Test-Enhanced Learning</em>
        </a>
        , Psychological Science 17(3), 249–255.
      </p>

      <h2 className={ARTICLE_H2}>2. So sánh flashcard và chép từ vựng</h2>
      <div className="overflow-x-auto">
        <table className="my-4 w-full text-sm">
          <thead>
            <tr className="text-left text-slate-900">
              <th className="py-1.5 pr-4"></th>
              <th className="py-1.5 pr-4">Flashcard</th>
              <th className="py-1.5">Chép từ vựng</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([what, card, copy]) => (
              <tr key={what} className="border-t border-slate-200 align-top">
                <td className="py-1.5 pr-4 font-medium text-slate-900">{what}</td>
                <td className="py-1.5 pr-4">{card}</td>
                <td className="py-1.5">{copy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Không có cách nào thắng tuyệt đối. Flashcard nhanh và dễ ôn đều. Viết tay chậm hơn nhưng giúp nhớ cách viết.
      </p>

      <h2 className={ARTICLE_H2}>3. Dùng flashcard sao cho đúng</h2>
      <ol className="list-decimal pl-6 space-y-1">
        <li>
          <strong>Nhìn mặt trước, tự nói ra nghĩa (hoặc từ) trước khi lật.</strong> Lật ngay để đọc thì chỉ là đọc lại.
        </li>
        <li>
          <strong>Chấm điểm thật lòng.</strong> Nếu phải đoán, coi như chưa nhớ. Thẻ đó cần gặp lại sớm hơn.
        </li>
        <li>
          <strong>Mỗi thẻ có câu ví dụ</strong>, đừng chỉ có từ và nghĩa. Câu ví dụ cho bạn biết từ dùng thế nào.
        </li>
        <li>
          <strong>Ôn theo lịch giãn dần</strong>, không ôn hết cả bộ mỗi ngày. Đó là cách{' '}
          <Link href="/bai-viet/lap-lai-ngat-quang-la-gi" className={ARTICLE_LINK}>
            lặp lại ngắt quãng
          </Link>
          .
        </li>
        <li>
          <strong>Đừng thêm quá nhiều thẻ mới một lúc.</strong> Mỗi thẻ mới sẽ thành việc ôn của những ngày sau, xem bài{' '}
          <Link href="/bai-viet/moi-ngay-hoc-bao-nhieu-tu-vung" className={ARTICLE_LINK}>
            mỗi ngày nên học bao nhiêu từ
          </Link>
          .
        </li>
      </ol>

      <h2 className={ARTICLE_H2}>4. Nếu bạn thích chép từ vựng</h2>
      <p>Không cần bỏ vở. Chỉ cần đổi cách chép:</p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <strong>Đừng chép nhìn.</strong> Đọc từ, gấp sách lại, rồi viết từ và một câu ví dụ từ trí nhớ. Viết xong mới
          mở ra so.
        </li>
        <li>
          <strong>Chép những từ hay sai chính tả</strong>, không cần chép mọi từ.
        </li>
        <li>
          <strong>Tự viết câu của bạn</strong> thay vì chép câu trong sách. Ví dụ với <em>deadline</em>:{' '}
          <em>I have a deadline on Friday.</em>
        </li>
      </ul>
      <p className="mt-3">
        Như vậy cuốn vở cũng thành một bộ flashcard: bạn vẫn tự kiểm tra, chỉ là bằng bút.
      </p>

      <h2 className={ARTICLE_H2}>Làm bằng app</h2>
      <p>
        <a href={ARTICLE_APP_URL} className={ARTICLE_LINK}>
          Memoraise
        </a>{' '}
        là flashcard có lịch ôn sẵn. Mỗi ngày app đưa ra những từ đến hạn, bạn nhìn từ, tự nhớ nghĩa rồi lật thẻ và
        chấm <strong>Quên</strong>, <strong>Hơi nhớ</strong> hoặc <strong>Nhớ rõ</strong>. App dựa vào đó để xếp lần
        ôn tiếp theo. Nếu muốn luyện cả chính tả như khi chép vở, phần luyện tập có chế độ{' '}
        <strong>gõ lại từ khi nhìn nghĩa</strong>.
      </p>
      <ArticleFigure
        src="/blog/lap-lai-ngat-quang-la-gi/flashcard-dap-an.webp"
        alt="Thẻ flashcard trong Memoraise đã lật: nghĩa, câu ví dụ và ba nút Quên, Hơi nhớ, Nhớ rõ"
        width={1020}
        height={840}
      />

      <h2 className={ARTICLE_H2}>Câu hỏi thường gặp</h2>
      <h3 className="font-semibold text-slate-900 mt-4">Học từ vựng bằng flashcard giấy hay app tốt hơn?</h3>
      <p>
        Cả hai đều dùng được nếu bạn tự nhớ trước khi lật. App tiện hơn ở chỗ tự nhớ lịch ôn giúp bạn. Thẻ giấy thì bạn
        phải tự chia thẻ thành chồng &ldquo;cần ôn sớm&rdquo; và &ldquo;ôn sau&rdquo;.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Mặt trước flashcard nên ghi tiếng Anh hay tiếng Việt?</h3>
      <p>
        Bắt đầu với tiếng Anh ở mặt trước để học nhận ra từ. Khi đã quen, thử chiều ngược lại (nhìn nghĩa, nhớ ra từ),
        vì chiều này giống lúc bạn cần nói hoặc viết.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Chép từ vựng nhiều lần có nhớ lâu không?</h3>
      <p>
        Chép nhìn nhiều lần chủ yếu giúp nhớ cách viết, ít giúp nhớ nghĩa. Muốn nhớ lâu, hãy chép từ trí nhớ và cách vài
        ngày lại chép lại một lần.
      </p>
    </ArticlePage>
  );
}
