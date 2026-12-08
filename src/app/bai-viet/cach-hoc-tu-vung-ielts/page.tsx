import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLE_H2, ARTICLE_LINK, ArticleFigure, ArticlePage } from '@/components/blog/ArticlePage';
import { ARTICLE_APP_URL, getArticle } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';

const article = getArticle('cach-hoc-tu-vung-ielts');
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

const PLAN: [string, string, string][] = [
  ['1', 'Giáo dục, công việc', '5 từ mới + ôn từ đến hạn + viết 1 câu'],
  ['2', 'Môi trường, năng lượng', '5–8 từ mới + ôn + viết 1 câu'],
  ['3', 'Công nghệ, sức khỏe', '5–8 từ mới + ôn + viết 2 câu'],
  ['4', 'Thành phố, giao thông', '8–10 từ mới + ôn + viết một đoạn ngắn'],
];

export default function IeltsVocabularyArticle() {
  return (
    <ArticlePage article={article}>
      <p>
        Nhiều người bắt đầu học IELTS bằng cách tải một file &ldquo;3000 từ vựng band 8&rdquo; rồi học từ trên xuống.
        Hai tuần sau, file vẫn còn hơn 2.900 từ, còn những từ đã học thì quên gần hết. Vấn đề không nằm ở số từ, mà ở
        cách chọn từ và cách ôn.
      </p>
      <p className="mt-3">Bài này dành cho người mới: chưa thi lần nào, hoặc đang ở khoảng band 4.0–5.5.</p>

      <h2 className={ARTICLE_H2}>1. Bắt đầu từ chủ đề hay gặp, không phải từ khó</h2>
      <p>
        Đề IELTS Writing và Speaking xoay quanh một số chủ đề quen thuộc:{' '}
        <strong>giáo dục, môi trường, công nghệ, sức khỏe, thành phố, công việc</strong>. Với người mới, những từ
        thường gặp trong các chủ đề này có ích hơn nhiều so với từ hiếm:
      </p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          Giáo dục: <em>education, student, knowledge, skill</em>
        </li>
        <li>
          Môi trường: <em>environment, pollution, energy, protect</em>
        </li>
        <li>
          Thành phố: <em>population, traffic, public transport</em>
        </li>
      </ul>
      <p className="mt-3">
        Bạn dùng đúng <em>pollution</em> trong bài viết thì có lợi hơn dùng sai một từ hiếm như{' '}
        <em>contamination</em>.
      </p>

      <h2 className={ARTICLE_H2}>2. Học theo cụm, không học từ đơn</h2>
      <p>
        Người chấm IELTS để ý bạn <strong>dùng từ có tự nhiên không</strong>, không chỉ là bạn biết từ khó hay
        không. Vì vậy, mỗi từ nên học kèm cụm từ hay đi kèm (collocation):
      </p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <em>pollution</em> → <strong>cause pollution</strong>, <strong>air pollution</strong>
        </li>
        <li>
          <em>transport</em> → <strong>public transport</strong>
        </li>
        <li>
          <em>environment</em> → <strong>protect the environment</strong>
        </li>
      </ul>
      <p className="mt-3">
        Học <em>pollution</em> đơn lẻ, bạn biết nghĩa. Học <em>cause pollution</em>, bạn viết được câu.
      </p>

      <h2 className={ARTICLE_H2}>3. Một thẻ từ vựng tốt gồm 5 phần</h2>
      <ArticleFigure
        src={`${ASSETS}/the-tu-vung-ielts.svg`}
        alt="Một thẻ từ vựng IELTS: từ pollution, phiên âm, từ loại, nghĩa tiếng Anh đơn giản, cụm từ cause pollution và air pollution, câu ví dụ theo chủ đề"
        width={720}
        height={470}
      />
      <ol className="list-decimal pl-6 space-y-1">
        <li>
          <strong>Từ</strong>
        </li>
        <li>
          <strong>Phiên âm và từ loại</strong>: để đọc đúng và đặt đúng chỗ trong câu.
        </li>
        <li>
          <strong>Nghĩa bằng tiếng Anh đơn giản</strong>: quen dần với cách giải thích trong từ điển Anh–Anh. Nếu cần
          thì ghi thêm nghĩa tiếng Việt ngắn.
        </li>
        <li>
          <strong>Cụm từ hay đi kèm</strong>
        </li>
        <li>
          <strong>Câu ví dụ theo chủ đề IELTS</strong>: tốt nhất là câu bạn có thể dùng lại khi viết hoặc nói.
        </li>
      </ol>

      <h2 className={ARTICLE_H2}>4. Ôn đúng lúc sắp quên</h2>
      <p>
        Học xong mà không ôn thì vài ngày sau sẽ quên gần hết. Ôn mỗi ngày tất cả các từ thì quá tốn thời gian. Cách
        làm ở giữa là{' '}
        <Link href="/bai-viet/lap-lai-ngat-quang-la-gi" className={ARTICLE_LINK}>
          lặp lại ngắt quãng
        </Link>
        : ôn một từ vào ngày hôm sau, rồi vài ngày sau, rồi vài tuần sau. Mỗi lần ôn cách xa hơn lần trước.
      </p>
      <p className="mt-3">
        Mỗi lần ôn, nhìn từ và <strong>tự nhớ cụm từ và câu ví dụ trước</strong>, rồi mới xem đáp án.
      </p>

      <h2 className={ARTICLE_H2}>5. Dùng từ ngay trong câu của bạn</h2>
      <p>
        Sau mỗi buổi học, chọn 2–3 từ và viết một câu thật về bản thân, như thể đang trả lời Speaking Part 1:
      </p>
      <blockquote className="my-3 border-l-4 border-blue-600/40 pl-4 italic">
        My city has a lot of traffic, so I usually take public transport.
      </blockquote>
      <p>Câu do bạn tự viết sẽ nhớ lâu hơn câu chép từ sách, và sẽ có sẵn khi vào phòng thi.</p>

      <h2 className={ARTICLE_H2}>Lịch 4 tuần đầu cho người mới</h2>
      <div className="overflow-x-auto">
        <table className="my-4 w-full text-sm">
          <thead>
            <tr className="text-left text-slate-900">
              <th className="py-1.5 pr-4">Tuần</th>
              <th className="py-1.5 pr-4">Chủ đề</th>
              <th className="py-1.5">Mỗi ngày</th>
            </tr>
          </thead>
          <tbody>
            {PLAN.map(([week, topic, daily]) => (
              <tr key={week} className="border-t border-slate-200 align-top">
                <td className="py-1.5 pr-4">{week}</td>
                <td className="py-1.5 pr-4">{topic}</td>
                <td className="py-1.5">{daily}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Sau 4 tuần bạn có khoảng 150–200 từ, và quan trọng hơn là đã có thói quen ôn mỗi ngày. Nếu thấy phần ôn chiếm
        hơn 20 phút mỗi ngày thì nên giảm số từ mới.
      </p>

      <h2 className={ARTICLE_H2}>Làm bằng app</h2>
      <p>
        <a href={ARTICLE_APP_URL} className={ARTICLE_LINK}>
          Memoraise
        </a>{' '}
        làm sẵn phần lớn việc trên. Khi đăng ký, bạn chọn mục tiêu <strong>IELTS</strong> và trình độ, app gợi ý 10
        từ mỗi lần từ danh sách soạn sẵn cho IELTS, mỗi từ có phiên âm, nghĩa tiếng Anh đơn giản và câu ví dụ theo chủ
        đề như <em>pollution</em> ở trên. Bạn giữ những từ muốn học, app tự xếp lịch ôn và nhắc khi đến hạn. Gặp từ
        hay khi làm đề, bạn gõ vào là app tra phiên âm và ví dụ.
      </p>
      <ArticleFigure
        src={`${ASSETS}/goi-y-tu-ielts.webp`}
        alt="Màn hình Chọn từ mới của Memoraise gợi ý từ IELTS như benefit, impact, trend, proportion, resource, policy, mỗi từ có từ loại và nghĩa tiếng Anh"
        width={560}
        height={785}
      />

      <h2 className={ARTICLE_H2}>Câu hỏi thường gặp</h2>
      <h3 className="font-semibold text-slate-900 mt-4">Người mới học IELTS cần bao nhiêu từ vựng?</h3>
      <p>
        Không có con số chính thức. Với người mới, vài trăm từ theo các chủ đề hay gặp, dùng được trong câu, có ích hơn
        vài nghìn từ chỉ biết nghĩa.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Nên học từ vựng IELTS theo chủ đề hay theo danh sách?</h3>
      <p>
        Theo chủ đề. Học các từ cùng chủ đề cùng lúc giúp bạn nhớ chúng trong một bối cảnh, và dùng được ngay khi gặp đề
        về chủ đề đó.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Có nên học từ đồng nghĩa để &ldquo;ăn điểm&rdquo; không?</h3>
      <p>
        Chỉ khi bạn chắc cách dùng. Dùng sai một từ &ldquo;xịn&rdquo; bị trừ điểm nhiều hơn là dùng đúng một từ đơn
        giản.
      </p>
    </ArticlePage>
  );
}
