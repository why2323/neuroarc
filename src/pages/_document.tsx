import { Html, Head, Main, NextScript } from "next/document";

import { getThemeScript } from "@/lib/theme-script";

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head>
        <script
          id="neuroarc-theme-script"
          dangerouslySetInnerHTML={{ __html: getThemeScript() }}
        />
      </Head>
      <body className="antialiased bg-background text-foreground">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
