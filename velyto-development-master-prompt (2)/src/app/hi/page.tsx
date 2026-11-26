import Link from "next/link";
import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto — मुफ़्त ब्राउज़र टूल्स",
  description: "इमेज, PDF, कैलकुलेटर और स्टडी के लिए मुफ़्त टूल्स। कोई अकाउंट नहीं, फ़ाइलें आपके डिवाइस पर ही रहती हैं।",
  path: "/hi/",
});

export default function Hindi() {
  return (
    <div lang="hi">
      <Prose title="Velyto — मुफ़्त टूल्स" intro="आपके ब्राउज़र में चलने वाले रोज़मर्रा के टूल्स।">
        <p>Velyto पर इमेज छोटी करना, PDF जोड़ना, एग्ज़ाम फ़ोटो का साइज़ बदलना, इनवॉइस बनाना और बहुत कुछ मुफ़्त है। कोई साइन-अप नहीं और कोई विज्ञापन नहीं।</p>
        <p>आपकी फ़ाइलें किसी सर्वर पर अपलोड नहीं होतीं। सारा काम आपके ब्राउज़र में होता है।</p>
        <h2>शुरू करें</h2>
        <ul>
          <li><Link href="/tools/exam-photo-resizer/">Exam Photo Resizer</Link></li>
          <li><Link href="/tools/image-compressor/">Image Compressor</Link></li>
          <li><Link href="/tools/image-to-pdf/">Image to PDF</Link></li>
          <li><Link href="/tools/merge-pdf/">Merge PDF</Link></li>
          <li><Link href="/tools/gst-calculator/">GST Calculator</Link></li>
        </ul>
        <h2>ध्यान दें</h2>
        <p>हिंदी संस्करण अभी एक पायलट है। अभी सिर्फ़ यही पेज हिंदी में है; टूल्स के पेज अंग्रेज़ी में हैं।</p>
      </Prose>
    </div>
  );
}
