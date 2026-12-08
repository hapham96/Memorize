import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLE_H2, ARTICLE_LINK, ArticleFigure, ArticlePage } from '@/components/blog/ArticlePage';
import { ARTICLE_APP_URL, getArticle } from '@/lib/articles';
import { pageMetadata } from '@/lib/page-metadata';

const article = getArticle('lap-lai-ngat-quang-la-gi');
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

/** Memoraise's real schedule for a meaning answered "Nhớ rõ" every time (see the backend's `src/srs/sm2.ts`). */
const SCHEDULE: [string, string][] = [
  ['Lần 1', 'ngay khi thêm từ'],
  ['Lần 2', '10 phút'],
  ['Lần 3', '1 ngày'],
  ['Lần 4', '6 ngày'],
  ['Lần 5', '16 ngày'],
  ['Lần 6', '45 ngày'],
  ['Lần 7', '131 ngày'],
];

export default function SpacedRepetitionArticle() {
  return (
    <ArticlePage article={article}>
      <p>
        Bạn học 20 từ mới tối nay, sáng mai nhớ được bao nhiêu? Tuần sau còn bao nhiêu? Với phần lớn người học, câu
        trả lời là &ldquo;gần như không còn gì&rdquo;. Lý do không phải trí nhớ kém, mà là ôn sai thời điểm.{' '}
        <strong>Lặp lại ngắt quãng</strong> (tiếng Anh: <em>spaced repetition</em>) là cách sắp lịch ôn để mỗi lần
        ôn rơi đúng vào lúc bạn sắp quên.
      </p>

      <h2 className={ARTICLE_H2}>Lặp lại ngắt quãng là gì?</h2>
      <p>
        Lặp lại ngắt quãng là phương pháp ôn một thông tin nhiều lần,{' '}
        <strong>khoảng cách giữa các lần ôn tăng dần</strong>: hôm nay, ngày mai, vài ngày sau, vài tuần sau, vài
        tháng sau. Mỗi lần bạn nhớ được, lần ôn kế tiếp lùi xa hơn. Mỗi lần bạn quên, từ đó quay lại ôn sớm.
      </p>
      <p className="mt-3">
        So với học dồn (đọc đi đọc lại 50 lần trong một buổi), cách này tốn ít lần ôn hơn mà nhớ lâu hơn, vì:
      </p>
      <ul className="list-disc pl-6 mt-2 space-y-1">
        <li>
          <strong>Quên một chút rồi nhớ lại</strong> khiến trí nhớ bền hơn là đọc lại khi còn nhớ rõ.
        </li>
        <li>
          <strong>Từ dễ không chiếm thời gian</strong>: từ bạn đã thuộc được đẩy ra xa, thời gian dành cho từ khó.
        </li>
      </ul>
      <p className="mt-3">
        Ý tưởng này bắt nguồn từ thí nghiệm của nhà tâm lý học Hermann Ebbinghaus cuối thế kỷ 19 về{' '}
        <strong>đường cong quên lãng</strong>: sau khi học, ta quên rất nhanh trong vài ngày đầu, và mỗi lần ôn lại
        thì tốc độ quên chậm đi.
      </p>
      <ArticleFigure
        src={`${ASSETS}/duong-cong-quen.svg`}
        alt="Đường cong quên: không ôn thì sau khoảng một tuần gần như quên hết; ôn vào ngày 1, 7 và 23 thì mỗi lần quên chậm hơn"
        width={720}
        height={420}
        caption="Hình minh họa, không phải số liệu đo."
      />

      <h2 className={ARTICLE_H2}>Lịch ôn trông như thế nào?</h2>
      <p>
        Mỗi app dùng một công thức khác nhau. Dưới đây là lịch thật của Memoraise (thuật toán SM-2), cho một từ mà
        lần nào bạn cũng bấm <strong>&ldquo;Nhớ rõ&rdquo;</strong>:
      </p>
      <table className="my-4 w-full max-w-sm text-sm">
        <thead>
          <tr className="text-left text-slate-900">
            <th className="py-1.5 pr-4">Lần ôn</th>
            <th className="py-1.5">Cách lần trước</th>
          </tr>
        </thead>
        <tbody>
          {SCHEDULE.map(([n, gap]) => (
            <tr key={n} className="border-t border-slate-200">
              <td className="py-1.5 pr-4">{n}</td>
              <td className="py-1.5">{gap}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Tức là chỉ khoảng <strong>7 lần ôn trong 7 tháng</strong> cho một từ bạn nhớ tốt. Nếu bạn bấm{' '}
        <strong>&ldquo;Hơi nhớ&rdquo;</strong>, khoảng cách giãn chậm hơn. Nếu bấm{' '}
        <strong>&ldquo;Quên&rdquo;</strong>, từ quay lại ôn sau 1 phút và đi lại từ đầu.
      </p>
      <ArticleFigure
        src={`${ASSETS}/flashcard-dap-an.webp`}
        alt="Thẻ flashcard trong Memoraise đã lật: nghĩa, câu ví dụ và ba nút Quên, Hơi nhớ, Nhớ rõ"
        width={1020}
        height={840}
      />
      <p>
        Con số cụ thể không quan trọng bằng nguyên tắc: <strong>ôn khi sắp quên, không ôn khi còn nhớ rõ.</strong>
      </p>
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
        <figcaption className="text-xs text-slate-500 mt-2">Video 36 giây: Memoraise xếp lịch ôn thế nào.</figcaption>
      </figure>

      <h2 className={ARTICLE_H2}>Cách dùng lặp lại ngắt quãng để học từ vựng tiếng Anh</h2>
      <ol className="list-decimal pl-6 space-y-2">
        <li>
          <strong>Mỗi lần thêm ít từ.</strong> 5–10 từ mới mỗi ngày là đủ. Số từ cần ôn mỗi ngày sẽ tăng dần theo số
          từ bạn đã thêm, thêm quá nhiều một lúc sẽ khiến vài tuần sau bị ngợp.
        </li>
        <li>
          <strong>Ôn mỗi ngày, kể cả chỉ 5 phút.</strong> Bỏ một ngày thì từ đến hạn hôm đó dồn sang hôm sau. Bỏ một
          tuần thì quay lại sẽ thấy cả trăm từ.
        </li>
        <li>
          <strong>Tự hỏi trước, xem đáp án sau.</strong> Nhìn từ, cố nhớ nghĩa trong đầu, rồi mới lật thẻ. Bước
          &ldquo;cố nhớ&rdquo; mới là bước giúp nhớ lâu, đọc lướt đáp án thì không.
        </li>
        <li>
          <strong>Chấm điểm thật lòng.</strong> Nếu phải đoán thì bấm &ldquo;Hơi nhớ&rdquo; hoặc &ldquo;Quên&rdquo;.
          Tự chấm &ldquo;Nhớ rõ&rdquo; cho từ chưa chắc thì từ đó bị đẩy đi xa và bạn quên mất.
        </li>
        <li>
          <strong>Học từ trong câu.</strong> Mỗi từ nên có một câu ví dụ. Nhớ cả câu giúp bạn biết dùng từ, không chỉ
          biết nghĩa.
        </li>
      </ol>

      <h2 className={ARTICLE_H2}>Làm bằng tay hay dùng app?</h2>
      <p>
        Bạn có thể tự làm bằng sổ hoặc hộp thẻ giấy (phương pháp hộp Leitner): thẻ nhớ được thì chuyển sang ngăn ôn
        thưa hơn, thẻ quên thì về ngăn đầu. Cách này ổn khi có vài chục từ. Khi có vài trăm từ, việc nhớ thẻ nào đến
        hạn hôm nào trở nên khó, và đó là lúc app hữu ích: app tự tính ngày ôn cho từng từ và nhắc bạn khi có từ đến
        hạn.
      </p>
      <p className="mt-3">
        <a href={ARTICLE_APP_URL} className={ARTICLE_LINK}>
          Memoraise
        </a>{' '}
        là app miễn phí làm việc này cho từ vựng tiếng Anh: bạn thêm từ (gõ tay hoặc nhập từ file Excel), app xếp
        lịch ôn theo lặp lại ngắt quãng và gửi nhắc nhở khi đến hạn.
      </p>
      <p className="mt-3">
        Nhóm Memoraise cũng tự học bằng app. Một tài khoản trong nhóm, dùng từ 25/8/2026, đến ngày 8/12/2026 có{' '}
        <strong>379 từ</strong>, đã ôn <strong>1.543 lần</strong>, trong đó <strong>183 nghĩa</strong> đã qua giai
        đoạn học đầu và chuyển sang ôn theo ngày. Chuỗi học liên tục dài nhất là 9 ngày, và đó cũng là bài học của
        chính chúng tôi: đều đặn khó hơn bắt đầu.
      </p>
      <ArticleFigure
        src={`${ASSETS}/thong-ke.webp`}
        alt="Trang thống kê của tài khoản: 379 từ, độ chính xác 80%, 1.543 lượt ôn, kỷ lục chuỗi 9 ngày"
        width={683}
        height={559}
      />

      <h2 className={ARTICLE_H2}>Câu hỏi thường gặp</h2>
      <h3 className="font-semibold text-slate-900 mt-4">Lặp lại ngắt quãng khác gì học thuộc lòng?</h3>
      <p>
        Học thuộc lòng là lặp lại nhiều lần trong một lúc. Lặp lại ngắt quãng chia số lần đó ra nhiều ngày, mỗi lần
        cách xa hơn. Tổng số lần ôn ít hơn mà nhớ lâu hơn.
      </p>
      <h3 className="font-semibold text-slate-900 mt-4">Mỗi ngày nên ôn bao lâu?</h3>
      <p>Với 5–10 từ mới mỗi ngày, phần ôn thường chỉ mất 10–15 phút. Đều đặn quan trọng hơn thời lượng.</p>
      <h3 className="font-semibold text-slate-900 mt-4">Có cần ôn lại từ đã thuộc không?</h3>
      <p>
        Có, nhưng rất thưa. Từ đã thuộc chỉ quay lại sau vài tháng để chắc là bạn vẫn còn nhớ. Xem thêm{' '}
        <Link href="/gioi-thieu" className={ARTICLE_LINK}>
          Memoraise giúp bạn nhớ từ thế nào
        </Link>
        .
      </p>
    </ArticlePage>
  );
}
