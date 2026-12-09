import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLE_H2, ARTICLE_LINK, ArticleFigure, ArticlePage } from '@/components/blog/ArticlePage';
import { ARTICLE_APP_URL, getArticle } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';

const article = getArticle('duong-cong-quen-lang-ebbinghaus');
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

const SAVINGS: [string, string][] = [
  ['20 phút', '58%'],
  ['1 giờ', '44%'],
  ['9 giờ', '36%'],
  ['1 ngày', '34%'],
  ['2 ngày', '28%'],
  ['6 ngày', '25%'],
  ['31 ngày', '21%'],
];

export default function ForgettingCurveArticle() {
  return (
    <ArticlePage article={article}>
      <p>
        Đường cong quên lãng (forgetting curve) là hình mô tả{' '}
        <strong>ta quên nhanh thế nào sau khi học một thứ gì đó</strong>: quên nhanh nhất trong vài giờ đầu, sau đó
        chậm dần. Nó là lý do bạn học 20 từ tối nay, sáng mai đã không nhớ được một nửa.
      </p>

      <h2 className={ARTICLE_H2}>1. Ebbinghaus đã làm gì</h2>
      <p>
        Năm 1885, nhà tâm lý học người Đức Hermann Ebbinghaus tự làm thí nghiệm trên chính mình. Ông học thuộc các danh
        sách <strong>âm tiết vô nghĩa</strong> như <em>DAX</em>, <em>BOK</em>, <em>ZUP</em>, để chắc rằng không có gì
        quen từ trước giúp ông nhớ. Sau một khoảng thời gian, ông học lại danh sách đó và đo{' '}
        <strong>mình tiết kiệm được bao nhiêu công sức</strong> so với lần đầu.
      </p>
      <p className="mt-3">Kết quả:</p>
      <div className="overflow-x-auto">
        <table className="my-4 w-full text-sm">
          <thead>
            <tr className="text-left text-slate-900">
              <th className="py-1.5 pr-4">Học lại sau</th>
              <th className="py-1.5">Công sức tiết kiệm được</th>
            </tr>
          </thead>
          <tbody>
            {SAVINGS.map(([after, saved]) => (
              <tr key={after} className="border-t border-slate-200 align-top">
                <td className="py-1.5 pr-4">{after}</td>
                <td className="py-1.5">{saved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ArticleFigure
        src={`${ASSETS}/duong-cong-ebbinghaus.svg`}
        alt="Đường cong quên lãng theo số liệu của Ebbinghaus: 58% sau 20 phút, 44% sau 1 giờ, 34% sau 1 ngày, 21% sau 31 ngày"
        width={720}
        height={440}
      />
      <p>Hai điều đáng chú ý:</p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <strong>Phần lớn việc quên xảy ra rất sớm</strong>, trong giờ đầu tiên.
        </li>
        <li>
          <strong>Sau đó đường cong gần như nằm ngang.</strong> Sau một tháng vẫn còn lại một phần, và lần học lại nhanh
          hơn lần đầu.
        </li>
      </ul>
      <p className="mt-3">
        Năm 2015, hai nhà nghiên cứu Murre và Dros ở Đại học Amsterdam làm lại thí nghiệm này và có đường cong rất giống
        của Ebbinghaus.
      </p>
      <p className="mt-3 text-sm text-slate-500">
        Nguồn: Ebbinghaus, H. (1885),{' '}
        <a href="https://psychclassics.yorku.ca/Ebbinghaus/memory7.htm" className={ARTICLE_LINK} rel="noopener">
          <em>Über das Gedächtnis</em>
        </a>
        . Murre, J. M. J. &amp; Dros, J. (2015),{' '}
        <a
          href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0120644"
          className={ARTICLE_LINK}
          rel="noopener"
        >
          <em>Replication and Analysis of Ebbinghaus&rsquo; Forgetting Curve</em>
        </a>
        , PLOS ONE 10(7).
      </p>

      <h2 className={ARTICLE_H2}>2. Ba hiểu lầm hay gặp</h2>
      <p>
        <strong>&ldquo;Sau một ngày ta quên 70% những gì đã học.&rdquo;</strong> Con số này hay được trích, nhưng
        Ebbinghaus không đo phần trăm nhớ được. Ông đo công sức tiết kiệm khi học lại. Còn lại 34% công sức tiết kiệm
        không có nghĩa là chỉ nhớ được 34% số từ.
      </p>
      <p className="mt-3">
        <strong>&ldquo;Ai cũng quên với tốc độ như vậy.&rdquo;</strong> Ebbinghaus học âm tiết vô nghĩa. Từ vựng có
        nghĩa, có câu ví dụ, gắn với thứ bạn đã biết sẽ quên chậm hơn. Đường cong cho thấy <strong>hình dạng</strong>{' '}
        của việc quên, không phải con số chính xác cho mọi người.
      </p>
      <p className="mt-3">
        <strong>&ldquo;Quên là học thất bại.&rdquo;</strong> Ngược lại: nhớ lại một từ lúc đã hơi quên làm trí nhớ bền
        hơn. Đây là ý chính của{' '}
        <Link href="/bai-viet/lap-lai-ngat-quang-la-gi" className={ARTICLE_LINK}>
          lặp lại ngắt quãng
        </Link>
        .
      </p>

      <h2 className={ARTICLE_H2}>3. Năm cách học từ vựng nhớ lâu</h2>
      <ol className="list-decimal pl-6 space-y-1">
        <li>
          <strong>Ôn lần đầu thật sớm.</strong> Vì quên nhanh nhất trong giờ đầu, hãy ôn lại từ mới ngay trong buổi
          học, rồi ngày hôm sau.
        </li>
        <li>
          <strong>Giãn dần khoảng cách giữa các lần ôn.</strong> Mỗi lần nhớ lại được, đường cong quên phẳng hơn, nên
          lần ôn sau có thể cách xa hơn: 1 ngày, vài ngày, vài tuần.
        </li>
        <li>
          <strong>Tự nhớ ra thay vì đọc lại.</strong> Che nghĩa, tự nói ra rồi mới xem. Cách này nhớ lâu hơn đọc lại
          nhiều lần, xem bài{' '}
          <Link href="/bai-viet/hoc-tu-vung-bang-flashcard" className={ARTICLE_LINK}>
            flashcard hay chép từ vựng
          </Link>
          .
        </li>
        <li>
          <strong>Cho từ một ý nghĩa.</strong> Học kèm câu ví dụ, cụm từ, hoặc một câu về chính bạn. Ebbinghaus phải
          dùng âm tiết vô nghĩa để thí nghiệm khó nhất có thể; bạn thì không cần làm vậy.
        </li>
        <li>
          <strong>Học ít từ mới, ôn đều mỗi ngày.</strong> Mười phút mỗi ngày tốt hơn hai tiếng một lần mỗi tuần, xem
          bài{' '}
          <Link href="/bai-viet/moi-ngay-hoc-bao-nhieu-tu-vung" className={ARTICLE_LINK}>
            mỗi ngày nên học bao nhiêu từ
          </Link>
          .
        </li>
      </ol>

      <h2 className={ARTICLE_H2}>Làm bằng app</h2>
      <p>
        Khó nhất là biết từ nào sắp rơi xuống đường cong để ôn đúng lúc.{' '}
        <a href={ARTICLE_APP_URL} className={ARTICLE_LINK}>
          Memoraise
        </a>{' '}
        tính việc đó cho từng từ: từ mới được ôn lại sau 10 phút ngay trong buổi học, sau đó là 1 ngày, 6 ngày, 16
        ngày, rồi xa dần nếu bạn vẫn nhớ. Từ nào bạn bấm <strong>Quên</strong> sẽ quay lại sau 1 phút và học lại từ
        đầu. App nhắc bạn khi có từ đến hạn, nên bạn không cần tự nhớ lịch.
      </p>

      <h2 className={ARTICLE_H2}>Câu hỏi thường gặp</h2>
      <h3 className="font-semibold text-slate-900 mt-4">Đường cong quên lãng có đúng với mọi người không?</h3>
      <p>
        Hình dạng thì giống nhau: quên nhanh lúc đầu rồi chậm dần. Tốc độ quên thì khác nhau tùy người, tùy thứ bạn học
        và bạn hiểu nó đến đâu.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Sau bao lâu thì nên ôn lại từ mới?</h3>
      <p>
        Lần đầu nên ôn ngay trong buổi học và ngày hôm sau. Sau đó giãn dần: khoảng một tuần, rồi vài tuần. App lặp lại
        ngắt quãng sẽ tính lịch này cho từng từ.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Có cách nào không quên chút nào không?</h3>
      <p>
        Không. Nhưng mỗi lần ôn đúng lúc, bạn quên chậm hơn lần trước, nên sau vài lần ôn một từ có thể nhớ hàng tháng
        hoặc hàng năm.
      </p>
    </ArticlePage>
  );
}
