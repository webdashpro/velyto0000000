export type Category =
  | "Image & PDF"
  | "Calculators"
  | "Everyday"
  | "Developer"
  | "Text"
  | "Media";

export type Tool = {
  slug: string;
  name: string;
  category: Category;
  icon: string;
  description: string;
  steps: string[];
  notes: string[];
};

export const CATEGORIES: Category[] = [
  "Image & PDF",
  "Calculators",
  "Everyday",
  "Developer",
  "Text",
  "Media",
];

export const TOOLS: Tool[] = [
  {
    slug: "image-compressor",
    name: "Image Compressor",
    category: "Image & PDF",
    icon: "🗜️",
    description: "Reduce JPG, PNG or WebP file size and set a quality level you choose.",
    steps: [
      "Choose one or more images.",
      "Move the quality slider and, if needed, set a maximum width.",
      "Download each compressed file.",
    ],
    notes: [
      "Output is JPEG or WebP. PNG transparency becomes white in JPEG output.",
      "Lower quality means a smaller file but visible blur. Check the preview size shown for each file.",
    ],
  },
  {
    slug: "exam-photo-resizer",
    name: "Exam Photo Resizer",
    category: "Image & PDF",
    icon: "🪪",
    description: "Resize photos and signatures to the pixel size and file-size limit of common exam forms.",
    steps: [
      "Pick a preset or enter your own width, height and maximum KB.",
      "Choose your photo or signature.",
      "Download the result and check the size shown.",
    ],
    notes: [
      "Presets are typical values. Always compare with the current notification of your exam.",
      "The tool lowers JPEG quality step by step until the file is under the KB limit. Very large limits are met easily; very small limits may not be reachable.",
    ],
  },
  {
    slug: "image-cropper",
    name: "Image Cropper",
    category: "Image & PDF",
    icon: "✂️",
    description: "Crop an image to a fixed ratio or an exact area using simple controls.",
    steps: [
      "Choose an image.",
      "Pick a ratio or type the crop area in pixels.",
      "Download the cropped image as PNG.",
    ],
    notes: [
      "Crop is set with a ratio or numbers (X, Y, width, height), not by dragging a box.",
      "The original file is never changed.",
    ],
  },
  {
    slug: "image-watermark",
    name: "Image Watermark",
    category: "Image & PDF",
    icon: "💧",
    description: "Add a text watermark with your own size, opacity, colour and position.",
    steps: ["Choose an image.", "Type the watermark text and adjust style.", "Download the PNG."],
    notes: [
      "Text watermarks can be cropped out. Place them over the main subject if protection matters.",
    ],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    category: "Image & PDF",
    icon: "📄",
    description: "Combine JPG and PNG images into one PDF, one image per page.",
    steps: ["Add images, then reorder them with the arrow buttons.", "Pick a page size.", "Download the PDF."],
    notes: [
      "JPG and PNG are embedded as they are. Other formats your browser can open, such as WebP, are converted to PNG first.",
      "Images keep their original quality inside the PDF, so the PDF can be large.",
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    category: "Image & PDF",
    icon: "🧩",
    description: "Join several PDF files into one document in the order you set.",
    steps: ["Choose two or more PDFs.", "Reorder with the arrow buttons.", "Download the merged PDF."],
    notes: [
      "Password-protected PDFs cannot be merged. Remove the password first.",
      "Form fields and bookmarks may not be kept.",
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    category: "Image & PDF",
    icon: "🪓",
    description: "Extract chosen pages from a PDF, such as 1-3, 5, 8-10.",
    steps: ["Choose a PDF.", "Type the page ranges to keep.", "Download the new PDF."],
    notes: ["Page numbers start at 1.", "Password-protected PDFs are not supported."],
  },
  {
    slug: "gst-calculator",
    name: "GST Calculator",
    category: "Calculators",
    icon: "🧾",
    description: "Add or remove GST at 5, 12, 18, 28% or a custom rate and see the CGST/SGST split.",
    steps: ["Enter the amount.", "Select the GST rate and mode.", "Read the base, tax and total."],
    notes: [
      "The split into CGST and SGST (half each) applies to sales within one state. Interstate sales use IGST.",
      "This is an aid for quick checks, not tax advice.",
    ],
  },
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    category: "Calculators",
    icon: "🏦",
    description: "Work out monthly EMI, total interest and total payment for a loan.",
    steps: ["Enter loan amount, yearly interest rate and tenure.", "Read the EMI and totals.", "Check the first months of the schedule."],
    notes: [
      "Uses the standard reducing-balance formula. Banks may add fees, so your real EMI can differ slightly.",
    ],
  },
  {
    slug: "cgpa-to-percentage",
    name: "CGPA to Percentage",
    category: "Calculators",
    icon: "🎓",
    description: "Convert CGPA to percentage using the CBSE 9.5 multiplier or a custom one.",
    steps: ["Enter your CGPA.", "Choose the multiplier your board or university uses.", "Read the percentage."],
    notes: [
      "CBSE uses 9.5. Universities differ, so check your own rule before using the result on a form.",
    ],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "Calculators",
    icon: "％",
    description: "Find a percentage of a number, what percent one number is of another, or percentage change.",
    steps: ["Pick the type of question.", "Enter the two numbers.", "Read the answer."],
    notes: ["Percentage change is calculated as (new − old) ÷ old × 100."],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    category: "Calculators",
    icon: "📏",
    description: "Convert length, weight, temperature, area, volume and speed.",
    steps: ["Choose a unit type.", "Enter a value and the two units.", "Read the converted value."],
    notes: ["Results are rounded to 6 significant digits."],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    category: "Calculators",
    icon: "🎂",
    description: "Find exact age in years, months and days, and the days until the next birthday.",
    steps: ["Enter a date of birth.", "Optionally change the 'as on' date.", "Read the result."],
    notes: ["Uses your device date by default."],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    category: "Calculators",
    icon: "⚖️",
    description: "Calculate body mass index from height and weight and see the standard range.",
    steps: ["Enter height in cm and weight in kg.", "Read the BMI and range."],
    notes: [
      "BMI is a rough screening number. It does not measure body fat and is not medical advice.",
    ],
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    category: "Everyday",
    icon: "🔳",
    description: "Make a QR code for a link, text, phone number or WiFi details and download it as PNG.",
    steps: ["Type or paste the content.", "Choose size and error correction.", "Download the PNG."],
    notes: ["Test the code with a phone before printing.", "Codes do not expire and are not tracked."],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    category: "Everyday",
    icon: "🔐",
    description: "Create strong random passwords using your browser's secure random generator.",
    steps: ["Set length and character types.", "Click generate.", "Copy the password."],
    notes: [
      "Uses the Web Crypto API (crypto.getRandomValues). Passwords are never sent anywhere.",
      "Store passwords in a password manager.",
    ],
  },
  {
    slug: "text-to-speech",
    name: "Text to Speech",
    category: "Everyday",
    icon: "🔊",
    description: "Read text aloud using the voices installed on your device.",
    steps: ["Type or paste text.", "Choose a voice, speed and pitch.", "Press Speak."],
    notes: [
      "Available voices depend on your browser and operating system. Hindi voices exist only if your device has one.",
      "This tool plays audio; it cannot save an audio file.",
    ],
  },
  {
    slug: "stopwatch",
    name: "Stopwatch",
    category: "Everyday",
    icon: "⏱️",
    description: "A simple stopwatch with lap times.",
    steps: ["Press Start.", "Press Lap to record a split.", "Press Stop or Reset."],
    notes: ["Keep the tab open. Browsers may slow timers in background tabs, but elapsed time stays correct."],
  },
  {
    slug: "todo-list",
    name: "To-do List",
    category: "Everyday",
    icon: "✅",
    description: "A simple task list saved in your browser.",
    steps: ["Type a task and press Add.", "Tick tasks when done.", "Clear completed tasks when you like."],
    notes: [
      "Tasks are saved in this browser only (localStorage). Clearing site data or using another device will not show them.",
    ],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    category: "Developer",
    icon: "{ }",
    description: "Format, validate and minify JSON with clear error messages.",
    steps: ["Paste JSON.", "Press Format or Minify.", "Copy the result."],
    notes: ["Errors come from the browser's JSON parser and show the failing position."],
  },
  {
    slug: "base64-encoder-decoder",
    name: "Base64 Encoder / Decoder",
    category: "Developer",
    icon: "🔤",
    description: "Encode text to Base64 or decode it back, with UTF-8 support.",
    steps: ["Paste text.", "Press Encode or Decode.", "Copy the output."],
    notes: ["Base64 is an encoding, not encryption. Do not use it to hide secrets."],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    category: "Developer",
    icon: "🪙",
    description: "Read the header and payload of a JSON Web Token.",
    steps: ["Paste a JWT.", "Read the decoded header and payload."],
    notes: [
      "The tool decodes only. It does not verify the signature, so a decoded token is not proof that it is genuine.",
      "The token stays in your browser.",
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    category: "Developer",
    icon: "🎯",
    description: "Test JavaScript regular expressions and see every match and group.",
    steps: ["Enter a pattern and flags.", "Paste test text.", "Read the matches."],
    notes: ["Uses the JavaScript RegExp engine. Other languages may behave differently."],
  },
  {
    slug: "markdown-preview",
    name: "Markdown Preview",
    category: "Developer",
    icon: "📝",
    description: "Write Markdown and see a live preview.",
    steps: ["Type Markdown on the left.", "See the preview on the right."],
    notes: [
      "Supports headings, bold, italic, code, links, lists and quotes. Tables and images are not supported.",
    ],
  },
  {
    slug: "diff-checker",
    name: "Diff Checker",
    category: "Developer",
    icon: "🔀",
    description: "Compare two texts line by line and see what was added or removed.",
    steps: ["Paste the original text.", "Paste the changed text.", "Press Compare."],
    notes: ["Comparison is line by line. Very large texts (over a few thousand lines) may be slow."],
  },
  {
    slug: "css-html-minifier",
    name: "CSS / HTML Minifier",
    category: "Developer",
    icon: "📦",
    description: "Remove comments and extra spaces from CSS or HTML to shrink it.",
    steps: ["Choose CSS or HTML.", "Paste code.", "Copy the minified output."],
    notes: [
      "This is a simple minifier. Whitespace inside <pre> and <textarea> in HTML is not protected, so check the output.",
    ],
  },
  {
    slug: "csv-viewer",
    name: "CSV Viewer",
    category: "Developer",
    icon: "📊",
    description: "Open a CSV file or paste CSV text and view it as a table.",
    steps: ["Choose a CSV file or paste text.", "Pick the separator.", "Read the table."],
    notes: ["Quoted fields and commas inside quotes are handled. Only the first 500 rows are shown."],
  },
  {
    slug: "text-analyzer",
    name: "Text Analyzer",
    category: "Text",
    icon: "🔍",
    description: "Count words, characters, sentences and estimate reading time.",
    steps: ["Paste text.", "Read the counts as you type."],
    notes: ["Reading time assumes 200 words per minute."],
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    category: "Text",
    icon: "🔠",
    description: "Change text to upper, lower, title, sentence, camel, snake or kebab case.",
    steps: ["Paste text.", "Click a case button.", "Copy the result."],
    notes: ["Title case capitalises every word, including small words like 'of'."],
  },
  {
    slug: "color-converter",
    name: "Color Converter",
    category: "Text",
    icon: "🎨",
    description: "Convert colours between HEX, RGB and HSL.",
    steps: ["Pick a colour or type a HEX value.", "Copy the format you need."],
    notes: ["Values are rounded to whole numbers."],
  },
  {
    slug: "video-to-image",
    name: "Video to Image",
    category: "Media",
    icon: "🎞️",
    description: "Capture still frames from a video at the time you choose.",
    steps: ["Choose a video your browser can play.", "Seek to a moment and press Capture.", "Download the PNG frames."],
    notes: ["Only formats your browser can play will load (usually MP4/H.264 and WebM)."],
  },
  {
    slug: "image-to-video",
    name: "Image to Video",
    category: "Media",
    icon: "🎬",
    description: "Turn images into a simple slideshow video.",
    steps: ["Choose images.", "Set seconds per image.", "Press Create and download the video."],
    notes: [
      "Recorded in your browser with MediaRecorder. Output is WebM (or MP4 where the browser supports it).",
      "It records in real time, so a 10-second video takes about 10 seconds. Keep the tab open.",
    ],
  },
  {
    slug: "image-converter",
    name: "Image Converter",
    category: "Media",
    icon: "🔄",
    description: "Convert many images at once between PNG, JPG and WebP.",
    steps: ["Choose one or many images.", "Pick the output format.", "Download each file."],
    notes: ["Input formats must be ones your browser can open. HEIC is not supported on most browsers."],
  },
  {
    slug: "audio-recorder",
    name: "Audio Recorder",
    category: "Media",
    icon: "🎙️",
    description: "Record from your microphone and download the audio.",
    steps: ["Allow microphone access.", "Press Record, then Stop.", "Play back or download."],
    notes: [
      "Needs microphone permission and a secure (https) page.",
      "The recording stays in your browser until you download it.",
    ],
  },
];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export const MEDIA_SLUGS = ["video-to-image", "image-to-video", "image-converter", "audio-recorder"];
