# K2 Intelligence: Mobiles NLP FAQ Chatbot & Similarity Sandbox

An interactive, serverless, client-side Natural Language Processing (NLP) simulator and dual offline rule-based FAQ chatbot. This sandbox lets you query several specialized smartphone support modules regarding the **Mobiles** topic while watching the exact mathematical token extraction, morphological suffix stemming, relative stopword cleaning, TF-IDF vector mapping, and L2 Cosine coordinate distance similarity calculations.

The entire experience contains **exactly 100 high-quality preloaded Mobile & Smartphone FAQ items** divided into 5 specialized domains:
1. **Device Setup & Battery** (20 entries)
2. **Camera & Display Specs** (20 entries)
3. **Performance & OS Settings** (20 entries)
4. **Connections & Wireless Support** (20 entries)
5. **Repairs & Purchase FAQs** (20 entries)

The entire frontend experience is styled with the elegant **Sleek Interface** theme, utilizing premium modern typography, a compact and balanced multi-column layout, and micro-interaction states. No external APIs are used—all logic is executed in pure, highly efficient local TypeScript.

---

## 🚀 Key Architectural Components

1. **Deterministic Suffix Stemmer (Porter-lite)**
   - Normalizes plurals, suffixes, continuous verbs (`"ing"`), past tense words (`"ed"`), adverb markings (`"ly"`), and capitalization down to canonical word stumps to guarantee matching coverage.
2. **Stopwords Elimination Pipeline**
   - Automatically filters high-frequency semantic noise words (such as *"the"*, *"with"*, *"again"*, etc.) using a static set to highlight topic words.
3. **Sparse TF-IDF Term Modeling**
   - Accumulates local raw term frequency vectors scaled dynamically by inverse document frequencies of terms across the entire corpus.
4. **Normalized Cosine Space Coordinate Dot Matrix**
   - Evaluates the multidimensional cosine of angles between the query vector and mapped FAQ documents to mathematically match similarity context regardless of sentence lengths.
5. **Interactive NLP Laboratory & Database Creator**
   - Dynamic threshold adjustments, trace pipelines, token comparison boards, alongside full CRUD abilities to modify standard knowledge bases.

---

## 🛠️ Step-by-Step Guide: Running in VS Code

Follow these clear, step-by-step instructions to get the application compiling and running smoothly in your local VS Code setup.

### 📋 Prerequisites
Confirm that you have **Node.js** (v18.0.0 or higher is highly recommended) and **npm** installed on your system.
Check this by running the following commands in your computer terminal:
```bash
node -v
npm -v
```

### 1. Open the Project in VS Code
1. Open the **VS Code** application.
2. Click on **File > Open Folder...** from the top menu, Navigate to the directory where this project's code was downloaded/extracted, and select Open.

### 2. Open the Integrated Terminal
You can launch an integrated command prompt inside VS Code to make running CLI scripts simple:
- Press ``Ctrl + ` `` (Windows/Linux) or ``Cmd + ` `` (macOS) to toggle the terminal.
- Or, select **Terminal > New Terminal** from the menu.

### 3. Install Package Dependencies
Before you run the compiler or Vite dev script, clean packages must to be populated into your local `node_modules`. Run this command:
```bash
npm install
```
*Note: This downloads all standard React 19, Tailwind CSS v4, Lucide Icons, and compilation tools.*

### 4. Boot Up the Development Server
Launch Vite's instant HMR bundler to run and preview your website locally:
```bash
npm run dev
```

### 5. Access the Web Browser Preview
Once Vite starts up, look for the local URL logs within your terminal.
- Open your browser of choice (Chrome, Safari, Edge, or Firefox) and navigate to:
  `http://localhost:3000` (or the specific port shown in your terminal).
- Enjoy testing your local NLP chatbot!

---

## 📦 Production Builds & Compilation

To compile a highly optimized, single-bundle, minified production build suited for deployment (such as Netlify, Vercel, or AWS S3 buckets), execute:

```bash
# Build the code
npm run build

# Preview the compiled bundle locally
npm run preview-local
```
*(The build system compiles static distribution files cleanly into the `dist/` workspace directory.)*

---

## 💡 Recommended VS Code Extensions
Maximize your local experience by equipping VS Code with these standard free helper extensions:
1. **Tailwind CSS IntelliSense** by Tailwind Labs – For instant utility class autocomplete.
2. **ESLint** by Dirk Baeumer – For clean error debugging and syntax support.
3. **Simple React Snippets** by Burke Holland – For rapid React hooks scaffolding.
