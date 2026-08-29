import '../styles/globals.css';
import Head from 'next/head';
import { useEffect } from 'react';
import { useThemeStore } from '../store/themeStore';

export default function App({ Component, pageProps }) {
  const { applyTheme } = useThemeStore();

  // Apply the persisted theme on first render
  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  return (
    <>
      <Head>
        <title>CollegeRAG_AI - Grounded Campus Knowledge Assistant</title>
        <meta
          name="description"
          content="AI-powered college information assistant grounded in verified campus PDFs, policies, regulations, and fee structures."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
