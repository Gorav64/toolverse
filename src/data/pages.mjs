export const about = {
  slug: 'about',
  title: 'About ToolVerse — Free, Browser-Based Tools',
  h1: 'About ToolVerse',
  description:
    'ToolVerse is an independent collection of free browser-based tools for PDFs, images, text and everyday calculations.',
  lead:
    'ToolVerse is a focused collection of free online utilities built around one idea: the web can do more without sending your files to a server.',
  body: `
<p>Most online tools ask you to upload a file, wait in a queue, and trust an unknown service with a document that may contain personal or business information. ToolVerse takes a different route. The PDF and image tools run entirely in your browser using open-source libraries, and the text and calculator tools never need a server at all.</p>
<p>The site is deliberately small and opinionated. Instead of hundreds of thin pages, it starts with 26 tools that finish real jobs: merging a contract, shrinking a photo, converting an image format, counting an article, checking a loan payment. Each tool page explains what it does, how it works, and where it stops.</p>

<h2>What makes ToolVerse different</h2>
<div class="about-values">
  <article class="feature-card">
    <span class="feature-icon"><svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg></span>
    <h3>Local-first processing</h3>
    <p>Files are read with the browser’s File API and processed with pdf-lib, PDF.js and the Canvas API. They are not uploaded.</p>
  </article>
  <article class="feature-card">
    <span class="feature-icon"><svg class="icon" aria-hidden="true"><use href="#i-info"></use></svg></span>
    <h3>Honest limitations</h3>
    <p>PDF compression explains that pages are rasterised. Every calculator shows its formula. No tool pretends to be something it is not.</p>
  </article>
  <article class="feature-card">
    <span class="feature-icon"><svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg></span>
    <h3>No dark patterns</h3>
    <p>No sign-up wall, no fake usage counters, no invented testimonials, no watermarks on downloads. Free means free.</p>
  </article>
</div>

<h2>How the tools work</h2>
<p>The browser is a capable processing environment today. ToolVerse leans on that:</p>
<ul>
  <li><strong>PDF tools</strong> use <a href="https://pdf-lib.js.org/" rel="noopener" target="_blank">pdf-lib</a> to read and write documents, and <a href="https://mozilla.github.io/pdf.js/" rel="noopener" target="_blank">PDF.js</a> to render pages when an image is needed.</li>
  <li><strong>Image tools</strong> decode and encode files through the Canvas API, which also strips metadata such as GPS coordinates when an image is re-encoded.</li>
  <li><strong>Text tools</strong> operate on strings in the page as you type, with no requests.</li>
  <li><strong>Calculators</strong> use standard formulas shown next to each result so they can be checked.</li>
</ul>
<p>The libraries and fonts are self-hosted, so using a tool does not contact a third-party CDN. The one external service is Google AdSense, which loads on every page to serve advertising; the <a href="/privacy">privacy policy</a> explains what it may process.</p>

<h2>What ToolVerse will not do</h2>
<p>It will not show a fake progress bar, invent user statistics, publish a tool that only displays sample results, or claim a ranking or traffic outcome. Categories without working tools are marked “Coming soon” rather than filled with placeholders.</p>
<p>ToolVerse is also not trying to replace professional software. It handles common, bounded tasks well. For advanced editing, colour-managed print work or legal-grade document processing, use a dedicated desktop application and keep backups.</p>

<h2>About this project</h2>
<p>ToolVerse is an independent project. It has no published company registration or office address. The only genuine contact details are the ones published on the <a href="/contact">contact page</a>.</p>
`,
};

export const contact = {
  slug: 'contact',
  title: 'Contact ToolVerse',
  h1: 'Contact ToolVerse',
  description:
    'How to send feedback, report a problem or ask a question about ToolVerse and its browser-based tools.',
  lead:
    'Feedback makes the tools better. Here is how to get in touch, and what to include so a question can be answered quickly.',
  body: `
<div class="contact-grid">
  <section class="contact-card">
    <h2>Send a message</h2>
    <p>Email or call using the details below. Both channels are monitored, and a reply usually comes within a couple of working days.</p>
    <div data-contact-channel></div>
    <h2 style="margin-top:24px">What to include</h2>
    <ul class="contact-list">
      <li><svg class="icon" aria-hidden="true"><use href="#i-file-text"></use></svg><span>The tool name and the page URL.</span></li>
      <li><svg class="icon" aria-hidden="true"><use href="#i-info"></use></svg><span>What you expected to happen and what actually happened.</span></li>
      <li><svg class="icon" aria-hidden="true"><use href="#i-globe"></use></svg><span>Your browser and device, for example “Chrome on Android”.</span></li>
      <li><svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg><span>Do not attach sensitive documents. A description of the file type and size is enough.</span></li>
    </ul>
  </section>
  <section class="contact-card">
    <h2>Report a broken tool</h2>
    <p>If a button does nothing, a file fails to load or a result looks wrong, include the exact input values where possible. For calculator issues, the formula and expected result are especially useful.</p>
    <h2 style="margin-top:24px">Corrections and content</h2>
    <p>Spotted an inaccurate limitation, a misleading claim or a broken link? Corrections are welcome. ToolVerse aims to describe capabilities precisely, including the parts that are imperfect.</p>
    <h2 style="margin-top:24px">Privacy questions</h2>
    <p>Questions about local processing, metadata removal or optional analytics can be answered using the details in the <a href="/privacy">privacy policy</a>. The short version: the PDF and image tools process files in your browser.</p>
  </section>
</div>
<div class="notice notice-warn" style="margin-bottom:50px">
  <svg class="icon" aria-hidden="true"><use href="#i-alert"></use></svg>
  <span><strong>Only these details are genuine.</strong> ToolVerse publishes no street address or company registration. If someone contacts you from any other address or number claiming to represent ToolVerse, treat it as unofficial.</span>
</div>
`,
};

export const privacy = {
  slug: 'privacy',
  title: 'Privacy Policy — ToolVerse',
  h1: 'Privacy policy',
  description:
    'How ToolVerse handles files, text, analytics and cookies. The PDF and image tools process your files locally in your browser.',
  lead:
    'The short version: the PDF and image tools process files in your browser, text and calculations stay in the page, and this build sets no cookies of its own.',
  updated: '30 November 2026',
  body: `
<h2>1. Scope</h2>
<p>This policy explains what happens to information when you use ToolVerse. It applies to this website and its tools. It does not cover third-party sites linked from ToolVerse.</p>

<h2>2. Files you process</h2>
<p>The PDF and image tools are client-side. When you select a file, it is read by your browser and processed in memory on your device using libraries that are served from this site. The file is not uploaded to a ToolVerse server, and ToolVerse does not receive a copy.</p>
<p>Downloads are generated by your browser from the processed data. They are saved wherever your browser saves downloads. Closing or refreshing the tab clears the working data from memory; ToolVerse keeps no history of your files.</p>
<p>Your browser or operating system may keep its own cache or download history. That is outside ToolVerse’s control.</p>

<h2>3. Text and calculator inputs</h2>
<p>Text entered into the word counter, case converter, space remover, slug generator or Lorem Ipsum tool is processed as JavaScript strings in the page. Calculator values are handled the same way. They are not transmitted to ToolVerse and are not saved in a database. Refreshing the page clears them.</p>

<h2>4. Cookies and local storage</h2>
<p>ToolVerse's own code sets no cookies and does not use localStorage, sessionStorage or IndexedDB. It does not create an account, a session identifier or a saved tool history.</p>
<p>Google AdSense, which is enabled on this site, may set cookies or use similar technologies for ad delivery and measurement. You can limit these with your browser's third-party cookie controls or Google's ad settings. Where local law requires consent for advertising cookies, a consent mechanism should be added; this deployment does not include a consent banner.</p>

<h2>5. Analytics</h2>
<p>Google Analytics 4 is not enabled in this deployment unless a measurement ID has been configured. When enabled, Google receives standard usage information such as pages viewed, approximate location derived from IP, device and browser details, and interaction events. ToolVerse would use this only to understand which tools are useful and to improve the site.</p>
<p>Analytics is configured with IP anonymisation where the platform supports it. Google’s own privacy policy applies to data it processes. You can block analytics with a content blocker or browser privacy setting; the tools continue to work because they do not depend on analytics.</p>

<h2>6. Advertising</h2>
<p>This site uses Google AdSense to display advertising. Google and its partners may use cookies or similar technologies to serve and measure ads, which can include personalised advertising based on your visits to this and other sites. Google's privacy policy applies to that processing, and you can opt out of personalised advertising in Google's Ad Settings.</p>
<p>ToolVerse does not insert fake advertising IDs. Ads come from the configured Google account, and blocking third-party scripts with a content blocker or browser setting stops them without affecting any tool.</p>

<h2>7. Server and hosting logs</h2>
<p>The site is designed to be hosted as static files, for example on Cloudflare Pages. The hosting provider may process standard technical logs such as IP address, request path, timestamp and user agent for security, abuse prevention and reliability. ToolVerse does not combine those logs with the files you process, because it never receives those files.</p>

<h2>8. Third-party libraries and requests</h2>
<p>PDF processing libraries, fonts and icons are served from this site. Using a tool does not contact a third-party CDN. The exception is the Google AdSense script that loads with each page, plus requests Google makes to serve ads, as described above.</p>

<h2>9. Children</h2>
<p>ToolVerse is a general-purpose utility site and is not directed at children. It does not knowingly collect personal information from children. The tools can be used without creating an account.</p>

<h2>10. Your choices</h2>
<ul>
  <li>Use the tools without enabling analytics; they function fully.</li>
  <li>Block third-party scripts with a browser extension or privacy setting.</li>
  <li>Avoid processing documents you are not permitted to handle on the device you are using.</li>
  <li>Keep your own backups; downloads are not stored by ToolVerse.</li>
</ul>

<h2>11. Changes</h2>
<p>This policy may be updated when the site changes, for example if analytics or advertising is enabled. The date at the top of the page shows the latest revision. Material changes should be reflected here before the related feature goes live.</p>

<h2>12. Contact</h2>
<p>Privacy questions can be sent using the email address or phone number published on the <a href="/contact">contact page</a>.</p>
`,
};

export const terms = {
  slug: 'terms',
  title: 'Terms of Use — ToolVerse',
  h1: 'Terms of use',
  description:
    'The terms that apply when you use ToolVerse’s free browser-based tools, including acceptable use and limitations of liability.',
  lead:
    'These terms explain the basis on which ToolVerse is provided. By using the site, you agree to them. They are written to be readable, not to hide obligations in dense clauses.',
  updated: '30 November 2026',
  body: `
<h2>1. Acceptance</h2>
<p>By accessing ToolVerse or using any of its tools, you agree to these terms. If you do not agree, please do not use the site. If you use the site on behalf of an organisation, you confirm that you are authorised to accept these terms for it.</p>

<h2>2. The service</h2>
<p>ToolVerse provides free, browser-based utilities for tasks such as PDF manipulation, image conversion, text formatting and calculations. The tools are provided as-is. Features may be added, changed or removed without notice.</p>
<p>No account is required. There is no paid tier and no service-level commitment in this deployment.</p>

<h2>3. Acceptable use</h2>
<p>You agree not to use ToolVerse to:</p>
<ul>
  <li>process content you do not have the right to use, or that violates applicable law;</li>
  <li>attempt to disrupt, overload or reverse-engineer the site in a way that harms other users;</li>
  <li>remove or misrepresent ownership notices, or present ToolVerse as your own product;</li>
  <li>use automated means to scrape the site at a rate that degrades service.</li>
</ul>

<h2>4. Your content and output</h2>
<p>You retain all rights to the files and text you process. ToolVerse claims no ownership over them. Because processing happens in your browser, ToolVerse never receives your input files. You are responsible for keeping backups and for checking that output meets your requirements before relying on it.</p>

<h2>5. Intellectual property</h2>
<p>The ToolVerse name, design, written content and code are protected by applicable intellectual property laws. Open-source libraries used by the site remain under their respective licences. You may not copy the site wholesale or redistribute it as a competing service without permission.</p>

<h2>6. No warranty</h2>
<p>The tools are provided “as is” and “as available”, without warranties of any kind, express or implied, including fitness for a particular purpose, accuracy or non-infringement. File processing can fail because of browser limits, malformed files, memory constraints or unsupported features. Always verify output before using it for anything important.</p>

<h2>7. Limitation of liability</h2>
<p>To the maximum extent permitted by law, ToolVerse and its operator are not liable for indirect, incidental, special or consequential losses, or for loss of data, profits or business opportunity arising from use of the site. Nothing in these terms limits liability that cannot legally be limited.</p>

<h2>8. Third-party links</h2>
<p>The site may link to third-party websites or libraries. Those are provided for convenience. ToolVerse does not control them and is not responsible for their content, availability or privacy practices.</p>

<h2>9. Changes to the terms</h2>
<p>These terms may be updated as the site evolves. The revision date is shown at the top of the page. Continued use after a change means you accept the updated terms.</p>

<h2>10. General</h2>
<p>If any part of these terms is found unenforceable, the remaining parts continue to apply. These terms do not limit mandatory rights you may have under consumer protection law. Questions can be sent through the <a href="/contact">contact page</a>.</p>
`,
};

export const disclaimer = {
  slug: 'disclaimer',
  title: 'Disclaimer — ToolVerse',
  h1: 'Disclaimer',
  description:
    'Important limitations of ToolVerse tools, including file processing, PDF compression, calculators and professional advice.',
  lead:
    'ToolVerse is a set of practical utilities, not a professional advisory service. This page explains the limits clearly so results are used appropriately.',
  updated: '30 November 2026',
  body: `
<h2>General information only</h2>
<p>The content and results on ToolVerse are provided for general informational and practical purposes. They are not legal, financial, medical, tax or other professional advice. Always confirm important decisions with a qualified professional who understands your circumstances.</p>

<h2>File processing and backups</h2>
<p>PDF and image tools modify copies in your browser; they do not alter the original file on your disk. Even so, keep independent backups of important documents. Browser memory limits, malformed files or unexpected decoding errors can cause a tool to fail or produce an imperfect result.</p>
<p>ToolVerse cannot recover a file that your browser or device fails to save. Check downloads before deleting originals.</p>

<h2>PDF compression</h2>
<p>PDF Compress rebuilds pages as images. This can significantly reduce scanned documents, but selectable text, links, annotations and form fields are lost. Text-only PDFs may not shrink and can grow. The tool reports the size change, but it cannot judge whether the visual quality is acceptable for your purpose. Review the result before sharing.</p>

<h2>Calculators</h2>
<ul>
  <li><strong>BMI</strong> is a screening indicator, not a diagnosis. It does not measure body fat and is not suitable for children, pregnant people or some athletes.</li>
  <li><strong>EMI</strong> results exclude lender fees, insurance, taxes and floating-rate changes. They are an estimate, not a loan offer.</li>
  <li><strong>GST</strong> results do not model cess, exemptions or jurisdiction-specific rules. Confirm rates and rounding with a tax professional.</li>
  <li><strong>Age and percentage</strong> calculations use standard calendar and arithmetic rules; verify results for official or legal use.</li>
</ul>

<h2>Image quality and metadata</h2>
<p>Compression and conversion are lossy where noted. Re-encoding repeatedly reduces quality. Re-encoding through the Canvas API strips most metadata, including location data, which is often desirable but means camera settings are lost. Keep originals if metadata matters.</p>

<h2>No guarantee of availability or results</h2>
<p>The site is provided free and without a service-level agreement. Tools may be unavailable during hosting issues or browser updates. No guarantee is made about search rankings, traffic, business outcomes or the suitability of a tool for a particular task.</p>

<h2>External links</h2>
<p>Links to third-party resources are provided for reference. ToolVerse does not endorse or control those sites and is not responsible for their content or practices.</p>

<h2>Contact</h2>
<p>If a result looks wrong or a limitation is unclear, use the <a href="/contact">contact page</a> so the documentation or implementation can be reviewed.</p>
`,
};
