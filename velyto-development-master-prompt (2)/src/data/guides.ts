export type Section = {
  h: string;
  p?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
  after?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  tools: string[];
  sections: Section[];
};

export const GUIDES: Guide[] = [
  {
    slug: "compress-images-without-losing-quality",
    title: "How to compress an image without visible quality loss",
    description: "Pick the right format and quality so files get smaller and still look good.",
    tools: ["image-compressor", "image-converter", "image-cropper"],
    sections: [
      {
        h: "Why image size matters",
        p: [
          "Large images slow down web pages, fail upload limits on forms and fill email attachments. A phone photo is often 3 to 8 MB. Most websites and forms only need a fraction of that.",
          "Compression removes detail your eye is unlikely to notice. The aim is the smallest file that still looks right on the screen where it will be used.",
        ],
      },
      {
        h: "Choose the right format",
        table: {
          head: ["Format", "Best for", "Transparency", "Typical result"],
          rows: [
            ["JPEG", "Photos", "No", "Small files, slight blur at low quality"],
            ["PNG", "Logos, screenshots, text", "Yes", "Sharp but large for photos"],
            ["WebP", "Web photos and graphics", "Yes", "Usually smaller than JPEG at the same look"],
          ],
        },
        p: ["If you convert a PNG with a transparent background to JPEG, the transparent area becomes white because JPEG has no transparency."],
      },
      {
        h: "Steps that work",
        list: [
          "Resize first. A photo that will be shown 800 px wide does not need 4000 px. Set a maximum width in the Image Compressor.",
          "Start at 70% quality. For most photos this is hard to tell from the original.",
          "Check the result at full size. Look at faces, text and edges. If you see blocky patches, raise quality by 10%.",
          "Crop away parts you do not need with the Image Cropper. Fewer pixels means a smaller file.",
        ],
      },
      {
        h: "Quality guide",
        table: {
          head: ["Quality setting", "What to expect"],
          rows: [
            ["90–100%", "Almost no change. Files stay large."],
            ["70–85%", "Good balance for most photos."],
            ["40–60%", "Clearly smaller. Soft detail, fine for thumbnails."],
            ["Below 40%", "Visible blocks. Avoid for anything important."],
          ],
        },
      },
      {
        h: "Things to avoid",
        list: [
          "Compressing the same file again and again. Each save at lower quality adds loss. Keep your original and compress from it.",
          "Using PNG for photos. It keeps every pixel exact, so the file is large.",
          "Judging only by file size. Always look at the result.",
        ],
      },
    ],
  },
  {
    slug: "resize-photo-and-signature-for-exam-forms",
    title: "How to resize a photo and signature for exam forms",
    description: "Meet the pixel size and KB limit on online application forms.",
    tools: ["exam-photo-resizer", "image-compressor", "image-cropper"],
    sections: [
      {
        h: "What forms usually ask for",
        p: [
          "Online application forms set three limits: the pixel size, the file type (almost always JPG) and a maximum file size in KB. If any one is wrong, the upload is rejected.",
          "The values below are common examples. They change between years, so always read the current notification of your exam before uploading.",
        ],
        table: {
          head: ["Item", "Example size", "Example limit"],
          rows: [
            ["SSC photo", "100 × 120 px", "Up to 50 KB"],
            ["Banking photo", "200 × 230 px", "Up to 50 KB"],
            ["Banking signature", "140 × 60 px", "Up to 20 KB"],
            ["Passport-style photo", "413 × 531 px", "Up to 200 KB"],
          ],
        },
      },
      {
        h: "Steps",
        list: [
          "Open the Exam Photo Resizer and choose the closest preset, or pick Custom and type the exact numbers from your notification.",
          "Choose your photo. The tool scales it to fill the box and crops the overflow from the centre.",
          "Read the message under the tool. It shows the final size in px and KB.",
          "Download the JPG and open it once to check that the face or signature is fully visible.",
        ],
      },
      {
        h: "Tips for a photo that gets accepted",
        list: [
          "Start with a clear, well-lit photo with a plain background. Heavy compression cannot fix a dark photo.",
          "Keep your face in the centre. The resizer crops from the centre, so a face near the edge may be cut.",
          "For signatures, sign in black or blue ink on white paper and take the photo in daylight. Crop tight around the signature first with the Image Cropper.",
          "If the tool says it could not reach the KB limit, crop away empty background and try again.",
        ],
      },
    ],
  },
  {
    slug: "merge-split-and-create-pdfs",
    title: "How to merge, split and create PDFs in your browser",
    description: "Combine files, pull out pages and turn images into a PDF without installing anything.",
    tools: ["merge-pdf", "split-pdf", "image-to-pdf"],
    sections: [
      {
        h: "When you need each tool",
        table: {
          head: ["Task", "Tool", "Example"],
          rows: [
            ["Join several PDFs into one", "Merge PDF", "Certificates + ID proof in one file"],
            ["Keep only some pages", "Split PDF", "Pages 1–3 and 7 of a long document"],
            ["Turn photos or scans into a PDF", "Image to PDF", "Photographed documents"],
          ],
        },
      },
      {
        h: "Merge PDFs",
        list: [
          "Add the files. Use the arrow buttons to set the order. The first file becomes the first pages.",
          "Press Merge. A new file called merged.pdf downloads.",
          "Open it and scroll through once to check the order.",
        ],
        after: ["Password-protected files cannot be merged. Remove the password in the app that created it first."],
      },
      {
        h: "Split a PDF",
        p: ["Type the pages you want to keep. Use commas for single pages and a dash for ranges."],
        table: {
          head: ["You type", "You get"],
          rows: [
            ["1-3", "Pages 1, 2 and 3"],
            ["1, 4, 6", "Pages 1, 4 and 6"],
            ["2-4, 9", "Pages 2, 3, 4 and 9"],
          ],
        },
      },
      {
        h: "Create a PDF from images",
        list: [
          "Take photos in good light with the page filling the frame.",
          "Add them in reading order. Choose A4 for printing or Same size to keep each image as is.",
          "Large photos make large PDFs. Run photos through the Image Compressor first if the PDF must be under a size limit.",
        ],
      },
    ],
  },
  {
    slug: "how-gst-is-calculated",
    title: "How GST is calculated, with examples",
    description: "Add GST to a price, remove it from a price and understand CGST and SGST.",
    tools: ["gst-calculator", "percentage-calculator"],
    sections: [
      {
        h: "The two formulas",
        p: ["There are two common questions: what is the price after adding GST, and what was the price before GST was included."],
        table: {
          head: ["Question", "Formula"],
          rows: [
            ["Add GST", "Total = Price + (Price × Rate ÷ 100)"],
            ["Remove GST", "Price before GST = Total ÷ (1 + Rate ÷ 100)"],
          ],
        },
      },
      {
        h: "Worked example",
        p: ["An item costs ₹1,000 before tax and the GST rate is 18%."],
        table: {
          head: ["Line", "Amount"],
          rows: [
            ["Price before GST", "₹1,000.00"],
            ["GST at 18%", "₹180.00"],
            ["CGST 9%", "₹90.00"],
            ["SGST 9%", "₹90.00"],
            ["Total", "₹1,180.00"],
          ],
        },
        after: ["To go backwards, divide ₹1,180 by 1.18. You get ₹1,000."],
      },
      {
        h: "CGST, SGST and IGST",
        list: [
          "Sale within one state: GST is split equally into CGST (central) and SGST (state).",
          "Sale between two states: the whole amount is charged as IGST.",
          "The total tax is the same in both cases. Only the split differs.",
        ],
      },
      {
        h: "Common mistakes",
        list: [
          "Taking 18% of the GST-inclusive price. That gives the wrong tax. Use the Remove GST mode instead.",
          "Using a rate from memory. Rates depend on the item, so check the official rate for your product or service.",
        ],
        after: ["The calculator is a quick check, not tax advice. For filing, follow the rules and advice of your accountant."],
      },
    ],
  },
  {
    slug: "how-emi-works",
    title: "How loan EMI works, with a worked example",
    description: "Understand principal, interest and tenure, and see how EMI is calculated.",
    tools: ["emi-calculator", "percentage-calculator"],
    sections: [
      {
        h: "What an EMI is",
        p: [
          "EMI stands for equated monthly instalment. It is a fixed amount you pay every month. Each payment has two parts: interest on what you still owe, and a part that reduces the loan itself (principal).",
        ],
      },
      {
        h: "The formula",
        p: ["EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)"],
        table: {
          head: ["Symbol", "Meaning"],
          rows: [
            ["P", "Loan amount"],
            ["r", "Monthly interest rate = yearly rate ÷ 12 ÷ 100"],
            ["n", "Number of months"],
          ],
        },
      },
      {
        h: "Worked example",
        p: ["Loan ₹5,00,000 at 9% a year for 5 years (60 months)."],
        table: {
          head: ["Item", "Amount"],
          rows: [
            ["Monthly EMI", "about ₹10,379"],
            ["Total paid (60 × EMI)", "about ₹6,22,750"],
            ["Total interest", "about ₹1,22,750"],
          ],
        },
        after: ["In the first month, interest is ₹5,00,000 × 0.75% = ₹3,750. The rest of the EMI, about ₹6,629, reduces the principal."],
      },
      {
        h: "How tenure changes the cost",
        p: ["A longer tenure lowers the EMI but raises total interest. Try the same loan in the calculator with different years to compare."],
        list: [
          "Shorter tenure: higher EMI, less interest overall.",
          "Longer tenure: lower EMI, more interest overall.",
          "A lump-sum part payment early in the loan saves the most interest.",
        ],
      },
      {
        h: "What the calculator does not include",
        list: [
          "Processing fees, insurance and other charges added by the lender.",
          "Floating-rate changes during the loan.",
        ],
        after: ["Your bank's schedule is the final word. Use this as an estimate."],
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
