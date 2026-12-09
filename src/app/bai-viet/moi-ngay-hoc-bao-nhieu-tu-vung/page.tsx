import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLE_H2, ARTICLE_LINK, ArticleFigure, ArticlePage } from '@/components/blog/ArticlePage';
import { ARTICLE_APP_URL, getArticle } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';

const article = getArticle('moi-ngay-hoc-bao-nhieu-tu-vung');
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

const BY_TIME: [string, string][] = [
  ['10 phút (giờ nghỉ trưa, lúc đi xe buýt)', '5 từ'],
  ['15–20 phút', '8–10 từ'],
  ['30 phút trở lên', '15 từ'],
];

export default function WordsPerDayArticle() {
  return (
    <ArticlePage article={article}>
      <p>
        Câu trả lời ngắn:{' '}
        <strong>với đa số người đi làm hoặc đi học, 5–10 từ mới mỗi ngày là đủ</strong>, miễn là ngày nào cũng ôn. Học
        50 từ một ngày nghe thì nhanh, nhưng chỉ sau một tuần bạn sẽ thấy phần ôn chiếm hết thời gian và bỏ cuộc.
      </p>
      <p className="mt-3">Bài này giúp bạn tự tính con số hợp với mình.</p>

      <h2 className={ARTICLE_H2}>1. Đừng tính số từ mới, hãy tính tổng thời gian mỗi ngày</h2>
      <p>
        Mỗi từ mới hôm nay sẽ quay lại cần ôn vào ngày mai, tuần sau, vài tuần sau. Nếu bạn ôn theo kiểu{' '}
        <Link href="/bai-viet/lap-lai-ngat-quang-la-gi" className={ARTICLE_LINK}>
          lặp lại ngắt quãng
        </Link>
        , một từ nhớ tốt sẽ được ôn lại sau khoảng 1 ngày, 6 ngày, rồi 16 ngày. Từ nào quên thì phải học lại từ đầu.
      </p>
      <p className="mt-3">
        Nghĩa là: <strong>từ mới hôm nay là việc ôn của những ngày sau.</strong> Học càng nhiều từ mới, phần ôn càng
        dày.
      </p>
      <p className="mt-3">
        Một cách ước tính dễ nhớ: sau khoảng một tháng, mỗi từ mới bạn thêm mỗi ngày tốn chừng{' '}
        <strong>1–2 phút mỗi ngày</strong>, tính cả lúc học lần đầu và các lần ôn sau đó.
      </p>
      <ArticleFigure
        src={`${ASSETS}/tu-moi-va-thoi-gian-on.svg`}
        alt="Biểu đồ ước tính: 5 từ mới mỗi ngày mất 5–10 phút, 10 từ mất 10–20 phút, 20 từ mất 20–40 phút mỗi ngày sau khoảng một tháng"
        width={720}
        height={400}
      />

      <h2 className={ARTICLE_H2}>2. Tính ngược từ thời gian bạn có</h2>
      <div className="overflow-x-auto">
        <table className="my-4 w-full text-sm">
          <thead>
            <tr className="text-left text-slate-900">
              <th className="py-1.5 pr-4">Thời gian mỗi ngày</th>
              <th className="py-1.5">Số từ mới nên học</th>
            </tr>
          </thead>
          <tbody>
            {BY_TIME.map(([time, words]) => (
              <tr key={time} className="border-t border-slate-200 align-top">
                <td className="py-1.5 pr-4">{time}</td>
                <td className="py-1.5">{words}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Chọn con số nhỏ hơn bạn nghĩ. Bạn luôn có thể tăng sau, còn bỏ dở vì quá tải thì khó quay lại.
      </p>
      <p className="mt-3">
        5 từ mỗi ngày nghe ít, nhưng một tháng là <strong>150 từ</strong>, ba tháng là khoảng{' '}
        <strong>450 từ</strong> đã ôn nhiều lần, không phải 450 từ chỉ lướt qua một lần.
      </p>

      <h2 className={ARTICLE_H2}>3. Ví dụ: ôn TOEIC trong 3 tháng</h2>
      <p>Giả sử bạn đi làm, mỗi tối có khoảng 15 phút và muốn ôn từ vựng trước kỳ thi TOEIC.</p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <strong>Chọn 8 từ mới mỗi ngày.</strong> Ba tháng là khoảng 700 từ.
        </li>
        <li>
          <strong>Học theo nhóm chủ đề hay gặp trong đề:</strong> văn phòng (<em>meeting, report, deadline</em>), mua
          bán (<em>order, receipt, discount</em>), đi lại (<em>flight, reservation, passenger</em>).
        </li>
        <li>
          <strong>Học kèm câu ví dụ</strong>, vì TOEIC hỏi từ trong ngữ cảnh: <em>Please fill in this form.</em> dễ
          nhớ hơn <em>form = mẫu đơn</em>.
        </li>
        <li>
          <strong>Ôn trước, học từ mới sau.</strong> Mỗi tối làm hết phần từ đến hạn rồi mới thêm từ mới.
        </li>
      </ul>

      <h2 className={ARTICLE_H2}>4. Dấu hiệu bạn đang học quá nhiều</h2>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>Phần ôn mỗi ngày đã quá thời gian bạn định dành.</li>
        <li>Bạn thường bỏ qua phần ôn để học từ mới.</li>
        <li>Khi ôn, bạn quên quá nửa số từ.</li>
      </ul>
      <p className="mt-3">
        Gặp một trong ba dấu hiệu trên, hãy <strong>dừng thêm từ mới vài ngày</strong>, chỉ ôn cho đến khi phần ôn về
        lại mức thoải mái. Không mất gì cả: những từ đã học vẫn còn đó, chỉ là bạn cho chúng thời gian để nhớ chắc.
      </p>

      <h2 className={ARTICLE_H2}>5. Đều đặn quan trọng hơn số lượng</h2>
      <p>
        Học 5 từ mỗi ngày trong 30 ngày tốt hơn học 50 từ trong 3 ngày rồi nghỉ. Một tài khoản trong nhóm Memoraise,
        dùng từ 25/8/2026, đến 8/12/2026 có <strong>379 từ</strong> và <strong>1.543 lần ôn</strong>, trung bình chưa
        tới 4 từ mới mỗi ngày. Ít, nhưng từ nào cũng được ôn lại nhiều lần.
      </p>

      <h2 className={ARTICLE_H2}>Làm bằng app</h2>
      <figure className="my-6 flex flex-col items-center">
        <video
          src={`${ASSETS}/video.mp4`}
          poster={`${ASSETS}/video-poster.webp`}
          controls
          playsInline
          preload="none"
          width={360}
          height={640}
          className="rounded-2xl w-full max-w-[360px] h-auto"
        />
        <figcaption className="text-xs text-slate-500 mt-2">Video 31 giây: 10 phút mỗi ngày với Memoraise.</figcaption>
      </figure>
      <p>
        Phần khó nhất ở trên là nhớ hôm nay phải ôn từ nào.{' '}
        <a href={ARTICLE_APP_URL} className={ARTICLE_LINK}>
          Memoraise
        </a>{' '}
        làm việc đó thay bạn: mỗi lần app gợi ý 10 từ, bạn chỉ giữ số từ muốn học hôm nay. App tự xếp lịch ôn, trang
        chủ cho biết hôm nay có bao nhiêu từ đến hạn, và nhắc bạn khi đến giờ ôn. Khi đăng ký, chọn mục tiêu{' '}
        <strong>TOEIC</strong>, app sẽ gợi ý từ trong danh sách soạn sẵn cho TOEIC, mỗi từ có phiên âm, nghĩa tiếng
        Anh đơn giản và câu ví dụ.
      </p>

      <h2 className={ARTICLE_H2}>Câu hỏi thường gặp</h2>
      <h3 className="font-semibold text-slate-900 mt-4">Mỗi ngày học 20 từ vựng có được không?</h3>
      <p>
        Được, nếu bạn có khoảng 30–40 phút mỗi ngày và giữ được như vậy lâu dài. Nếu không chắc, bắt đầu với 5–10 từ
        rồi tăng dần.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Cuối tuần có cần học không?</h3>
      <p>Nên ôn, dù không thêm từ mới. Bỏ hai ngày ôn thì đầu tuần sau phần ôn sẽ dồn lại.</p>
      <h3 className="font-semibold text-slate-900 mt-4">Học từ vựng TOEIC bao lâu thì thấy kết quả?</h3>
      <p>
        Không có con số chung. Học đều 8 từ mỗi ngày, sau một tháng bạn có khoảng 240 từ đã ôn nhiều lần, đủ để nhận
        ra nhiều từ quen hơn khi làm đề.
      </p>
    </ArticlePage>
  );
}
